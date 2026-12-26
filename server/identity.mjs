import {createHash,randomBytes} from 'node:crypto';
import {createClient} from '@supabase/supabase-js';
import {clean,ensure,secret} from './common.mjs';

const digest=s=>createHash('sha256').update(s).digest('hex');
const fail='Please sign in to continue.';
const url=process.env.SUPABASE_URL;
const key=process.env.SUPABASE_PUBLISHABLE_KEY;
const configured=url?.startsWith('https://') && key?.startsWith('sb_publishable_');
const supabase=configured?createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}}):null;

let settings;
export async function config(){
    if(!configured)return {};
    if(!settings || settings.until<Date.now()){
        try{
            const response=await fetch(url+'/auth/v1/settings',{headers:{apikey:key},signal:AbortSignal.timeout(4500)});
            if(response.ok)settings={google:!!(await response.json()).external?.google,until:Date.now()+60000};
        }catch{/* Passkeys still work if the provider is unavailable. */}
    }
    return {url,key,google:settings?.google||false,email:process.env.BYTEPAD_EMAIL_ENABLED==='true'};
}
function site(req){
    const local=!process.env.VERCEL && /^(localhost|127\.0\.0\.1):\d+$/.test(req.headers.host);
    const origin=local?'http://'+req.headers.host:(process.env.BYTEPAD_ORIGIN || 'https://bytepad-code.vercel.app');
    ensure(req.headers.origin===origin,'Sign in from the main Bytepad website.',403);
    return {origin,rpID:new URL(origin).hostname,local};
}
function cookie(req,type){
    const {local}=site(req);
    const name=(local?'':'__Host-')+'bytepad-'+type+'=';
    const token=req.headers.cookie?.split(/;\s*/).find(item=>item.startsWith(name))?.slice(name.length);
    const path=token && /^[a-f0-9]{64}$/.test(token)?'identity/'+type+'/'+digest(token)+'.json':null;
    return {path,set(res,value,seconds){
        res.setHeader('Set-Cookie',name+value+'; HttpOnly; SameSite=Strict; Path=/; Max-Age='+seconds+(local?'':'; Secure'));
    }};
}
async function issue(store,req,res,type,record,seconds){
    const token=randomBytes(32).toString('hex');
    await store.write('identity/'+type+'/'+digest(token)+'.json',{...record,expires:Date.now()+seconds*1000},
        undefined,Math.ceil(seconds/86400));
    cookie(req,type).set(res,token,seconds);
}
export async function identify(store,req){
    const authorization=req.headers.authorization;
    if(authorization){
        ensure(supabase && /^Bearer \S+$/.test(authorization),fail,401);
        const {data:{user},error}=await supabase.auth.getUser(authorization.slice(7));
        ensure(!error && user?.email_confirmed_at && user?.email && !user.is_anonymous,fail,401);
        return {id:'sb-'+user.id,email:user.email,name:clean(user.user_metadata?.full_name,50)||user.email.split('@')[0]};
    }
    const {path}=cookie(req,'session');
    const session=path && (await store.read(path))?.value;
    ensure(session?.expires>Date.now() && session.viewer,fail,401);
    return session.viewer;
}
export async function signOut(store,req,res){
    const c=cookie(req,'session');
    if(c.path){
        const active=await store.read(c.path);
        if(active)await store.write(c.path,{expires:0},active.etag,1);
    }
    c.set(res,'',0);
    return {};
}
export async function passkey(store,req,res,data){
    const {origin,rpID}=site(req);
    const web=await import('@simplewebauthn/server');
    if(data.action==='begin'){
        const register=data.register===true;
        const name=clean(data.name,48);
        ensure(!register || name,'Enter a display name up to 48 characters.');
        const id='pk-'+secret();
        const options=register?await web.generateRegistrationOptions({
            rpName:'Bytepad',rpID,userID:Buffer.from(id),userName:name+' · '+id.slice(-6),userDisplayName:name,
            authenticatorSelection:{residentKey:'required',userVerification:'required'},attestationType:'none'
        }):await web.generateAuthenticationOptions({rpID,userVerification:'required'});
        await issue(store,req,res,'challenge',{register,name,id,challenge:options.challenge},180);
        return {options};
    }
    const {path}=cookie(req,'challenge');
    const entry=path && await store.read(path);
    ensure(entry?.value?.expires>Date.now(),'This sign-in attempt expired. Start again.',401);
    await store.write(path,{expires:0},entry.etag,1);
    const {challenge,id,name,register}=entry.value;
    const {response}=data;
    const check={response,expectedChallenge:challenge,expectedOrigin:origin,expectedRPID:rpID,requireUserVerification:true};
    const invalid='Passkey verification failed. Try again.';
    ensure(typeof response?.id==='string' && /^[\w-]{1,2048}$/.test(response.id),invalid,401);
    const credPath='identity/credentials/'+digest(response.id)+'.json';
    let viewer;
    if(register){
        const result=await web.verifyRegistrationResponse(check).catch(()=>null);
        const cred=result?.registrationInfo?.credential;
        ensure(result?.verified && cred?.id===response.id,invalid,401);
        viewer={id,name};
        await store.write(credPath,{viewer,publicKey:Buffer.from(cred.publicKey).toString('base64url'),counter:cred.counter});
    }else{
        const record=await store.read(credPath);
        ensure(record && response.response?.userHandle===Buffer.from(record.value.viewer.id).toString('base64url'),invalid,401);
        const {publicKey,counter}=record.value;
        const result=await web.verifyAuthenticationResponse({...check,credential:{
            id:response.id,publicKey:Buffer.from(publicKey,'base64url'),counter
        }}).catch(()=>null);
        ensure(result?.verified,invalid,401);
        viewer=record.value.viewer;
        const next=result.authenticationInfo.newCounter;
        if(next!==counter)await store.write(credPath,{...record.value,counter:next},record.etag);
    }
    await issue(store,req,res,'session',{viewer},7*86400);
    return {viewer};
}
