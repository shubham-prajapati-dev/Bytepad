import {startRegistration,startAuthentication,browserSupportsWebAuthn} from '@simplewebauthn/browser';
import {createElement,Fingerprint,LockKeyhole,UserRound,ChartColumn,CodeXml,Mail,ArrowRight,Trophy,BookOpen} from 'lucide';
import {currentUser,logout,configuration,provider,post,rememberUser} from './session.js';

const $=sel=>document.querySelector(sel);
const page=$('#page');
const icon=g=>createElement(g,{width:19,height:19,'aria-hidden':true}).outerHTML;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let notice;
function message(text){
    const box=$('#notice');
    box.textContent=text;
    box.hidden=false;
    clearTimeout(notice);
    notice=setTimeout(()=>box.hidden=true,5800);
}
const redirect=location.origin+'/account.html';
const call=async promise=>{
    const {data,error}=await promise;
    if(error)throw error;
    return data;
};
async function busy(button,action){
    if(button?.disabled)return;
    const text=button?.innerHTML;
    if(button){button.disabled=true;button.textContent='Please wait…';}
    try{await action();}
    catch(err){
        const msg=err.name==='NotAllowedError'?'Passkey sign-in was cancelled. You can try again.':err.message;
        if($('#error'))$('#error').textContent=msg;
        else message(msg);
    }finally{if(button){button.innerHTML=text;button.disabled=false;}}
}
function resume(){
    const dest=sessionStorage.getItem('bytepad.return')||'';
    sessionStorage.removeItem('bytepad.return');
    if(/^(quiz\.html(#[a-f0-9]{36}\.[a-f0-9]{36})?|editor\.html(\?pending=1)?)$/.test(dest)){
        location.replace('./'+dest);
        return true;
    }
    return false;
}
let auth,options;
async function complete(){
    const user=await currentUser();
    if(!user)throw Error('Please verify your account and sign in again.');
    if(!resume())await dashboard();
}
async function usePasskey(register){
    const name=$('#name')?.value.trim();
    if(register && !name)return $('#name').reportValidity();
    const request=(action,data)=>post(action,data,'/api/account',false);
    const {options:optionsJSON}=await request('begin',{register,name});
    const response=await (register?startRegistration:startAuthentication)({optionsJSON});
    const {viewer}=await request('finish',{response});
    rememberUser(viewer);
    if(!resume())await dashboard();
}
function signin(mode='login',address='',note=''){
    const register=mode==='register',login=mode==='login',reset=mode==='reset',forgot=mode==='forgot',otp=mode==='otp',verify=mode==='verify';
    const title={register:'Create an account',login:'Welcome back',reset:'Choose a password',forgot:'Reset password',otp:'Email sign-in',verify:'Check your email'}[mode];
    const submit={register:'Sign up with email',login:'Sign in',reset:'Update password',forgot:'Send reset link',otp:'Send sign-in email',verify:'Verify code'}[mode];
    const passkey=(register||login)&&browserSupportsWebAuthn();
    const emailEnabled=auth && options.email;
    if(!note && !emailEnabled && !options.google){
        note=passkey?(login?'Use your device PIN, fingerprint or face to sign in.':'Set up a passkey on this device to save programs and join quizzes.'):'Use a browser with passkey support to continue.';
    }
    page.innerHTML='<div class="access"><section class="art"><div class="eyebrow">'+icon(LockKeyhole)+' BYTEPAD ACCOUNT</div>'+
        '<h1>Your code.<br><span>Your progress.</span></h1><p>Pick up a saved program, join your next quiz or see how you scored.</p>'+
        '<img src="./byte.svg" width="216" height="132" alt=""></section><section class="card sign">'+
        '<h2>'+esc(title)+'</h2><p class="muted small" id="hint">'+esc(note)+'</p>'+
        (register?'<label>Display name<input id="name" autocomplete="name" required maxlength="48" placeholder="Your name"></label>':'')+
        (passkey?'<button class="wide primary" id="passkey">'+icon(Fingerprint)+(register?' Create a passkey':' Sign in with a passkey')+'</button>':'')+
        (options.google && (login||register)?'<button id="google" class="wide">Continue with Google</button>':'')+
        (register&&passkey?'<p class="small muted">Keep this passkey synced in your password manager. You’ll need it to sign in on other devices.</p>':'')+
        (emailEnabled||reset?((passkey||options.google&&(login||register))?'<div class="or">or use email</div>':'')+
        '<form id="email-login">'+(!reset?'<label>Email<input id="email" type="email" autocomplete="email" required value="'+esc(address)+'" placeholder="you@example.com" '+(verify?'readonly':'')+'></label>':'')+
        (verify?'<label>Email code<input id="pin" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6,10}" required></label>':'')+
        (login||register||reset?'<label>Password<input id="password" type="password" autocomplete="'+(login?'current':'new')+'-password" required '+(login?'':'minlength="10" placeholder="At least 10 characters"')+'></label>':'')+
        '<button class="wide '+(passkey?'':'primary')+'" id="submit">'+esc(submit)+icon(ArrowRight)+'</button></form>':'')+
        (login&&emailEnabled?'<div class="row between"><button class="quiet" data-mode="otp">Email me a code</button><button class="quiet" data-mode="forgot">Forgot password?</button></div>':'')+
        '<div role="alert" id="error"></div><div class="center small">'+(login?'New to Bytepad? <button class="quiet" data-mode="register">Create account</button>':
        '<button class="quiet" data-mode="login">Back to sign in</button>')+'</div></section></div>';
    for(const button of page.querySelectorAll('[data-mode]'))button.onclick=()=>signin(button.dataset.mode,$('#email')?.value);
    if($('#passkey'))$('#passkey').onclick=e=>busy(e.currentTarget,()=>usePasskey(register));
    if($('#google'))$('#google').onclick=e=>busy(e.currentTarget,()=>call(auth.signInWithOAuth({provider:'google',options:{redirectTo:redirect}})));
    if(!$('#email-login'))return;
    $('#email-login').onsubmit=e=>{
        e.preventDefault();
        busy($('#submit'),async()=>{
            $('#error').textContent='';
            const email=$('#email')?.value.trim(),password=$('#password')?.value;
            if(register){
                const full_name=$('#name').value.trim();
                if(!full_name)return $('#name').reportValidity();
                const data=await call(auth.signUp({email,password,options:{emailRedirectTo:redirect,data:{full_name}}}));
                if(!data.session)return signin('verify',email,'Open the verification link in this browser or enter the code from your email.');
            }else if(otp){
                await call(auth.signInWithOtp({email,options:{shouldCreateUser:false,emailRedirectTo:redirect}}));
                return signin('verify',email,'Open the sign-in link in this browser or enter your one-time code.');
            }else if(verify){
                await call(auth.verifyOtp({email,token:$('#pin').value,type:'email'}));
            }else if(forgot){
                await call(auth.resetPasswordForEmail(email,{redirectTo:redirect+'?reset=1'}));
                return signin('login',email,'If your email is registered, open the reset link in this browser.');
            }else if(reset){
                await call(auth.updateUser({password}));
                message('Password updated.');
            }else await call(auth.signInWithPassword({email,password}));
            await complete();
        });
    };
}
const date=n=>new Date(n).toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'});
const pictures=['byte','calculator','steps','java','moon','logo'];
const image=i=>'<img src="./'+pictures[i]+'.svg" alt="" width="44" height="44">';
const tabs=[['Programs',CodeXml],['Quizzes',Trophy],['Practice',BookOpen],['Profile',UserRound]];
async function dashboard(active=0){
    const {viewer,profile,files,items}=await post('dashboard');
    const name=profile.name||viewer.name,avatar=profile.avatar||0;
    const practice=Object.entries(profile.practice||{}).sort((a,b)=>b[1].updated-a[1].updated);
    const solved=practice.filter(([,p])=>p.solved).length;
    const scored=items.filter(t=>!t.host && t.submitted && !t.pending);
    const total=scored.reduce((n,r)=>n+r.count,0);
    const correct=scored.reduce((n,r)=>n+r.solved,0);
    $('#logout').hidden=false;
    $('#logout').onclick=e=>busy(e.currentTarget,async()=>{await logout();location.replace('./');});
    page.innerHTML='<section class="dash"><div class="row person"><div class="avatar">'+image(avatar)+'</div><div class="spacer"><div class="eyebrow">MY ACCOUNT</div>'+
        '<h1>'+esc(name)+'</h1><p class="muted">'+esc(viewer.email||'Passkey account')+'</p></div></div>'+
        '<div class="stats">'+[[CodeXml,files.length,'Saved programs'],[BookOpen,solved,'Practice solved'],[Trophy,scored.length,'Quizzes taken'],
        [ChartColumn,total?Math.round(correct*100/total)+'%':'—','Quiz accuracy']].map(([glyph,value,label])=>
        '<div class="card">'+icon(glyph)+'<strong>'+value+'</strong><small>'+label+'</small></div>').join('')+
        '</div><nav class="account-tabs">'+tabs.map(([label,glyph],i)=>'<button data-tab="'+i+'">'+icon(glyph)+label+'</button>').join('')+
        '</nav><section class="card" id="content"></section></section>';
    const content=$('#content');
    const empty=(title,text,path,label)=>'<div class="empty-pane"><h2>'+title+'</h2><p>'+text+'</p><a class="btn" href="./'+path+'">'+label+' '+icon(ArrowRight)+'</a></div>';
    async function show(i){
        for(const b of page.querySelectorAll('[data-tab]'))b.setAttribute('aria-pressed',Number(b.dataset.tab)===i);
        if(i===0){
            content.innerHTML=files.map(f=>'<article class="row"><div class="spacer"><strong>'+esc(f.title)+'</strong><small>'+esc(f.lang.toUpperCase())+' · '+date(f.updated)+
                '</small></div><a class="btn" href="./editor.html?cloud='+f.id+'">Open</a><button data-remove="'+f.id+'">Delete</button></article>').join('')||
                empty('No saved programs yet','Choose Save online in the editor to access a program on another device.','editor.html','Open editor');
            for(const b of content.querySelectorAll('[data-remove]'))b.onclick=()=>{
                const f=files.find(f=>f.id===b.dataset.remove);
                if(confirm('Permanently delete “'+f.title+'” from this account?'))busy(b,async()=>{
                    await post('delete',{id:f.id,version:f.version});await dashboard();
                });
            };
        }else if(i===1){
            content.innerHTML=items.map(r=>'<article class="row"><div class="spacer"><strong>'+esc(r.title)+'</strong><small>'+
                (r.host?'Hosted':!r.submitted?'Participant':r.pending?'Grading':r.solved+' / '+r.count+' solved')+' · '+date(r.created)+'</small></div>'+
                '<a class="btn" href="./quiz.html#'+esc(r.code)+'">'+(r.host?'Leaderboard':r.submitted?'Results':'Open')+'</a></article>').join('')||
                empty('Ready for a quiz?','Create a timed quiz or join with a personal link.','quiz.html','Open quizzes');
        }else if(i===2){
            content.innerHTML='<p class="muted">Loading practice…</p>';
            const {byId,companies}=await import('./catalog.js');
            if($('[data-tab="2"]').getAttribute('aria-pressed')!=='true')return;
            const records=practice.filter(([id])=>byId.has(id));
            let limit=20;
            function render(){
                content.innerHTML=records.length?'<p class="small muted">'+solved+' solved · '+(records.length-solved)+' in progress. Practice is self-tracked. Quiz scores use private tests.</p>'+
                    records.slice(0,limit).map(([id,p])=>{
                        const q=byId.get(id);
                        return '<article class="row"><div class="spacer"><strong>'+esc(q.title)+'</strong><small>'+esc(companies[q.company]?.name)+' · '+
                            (p.solved?'Solved':'In progress')+'</small></div><button data-track="'+id+'">'+(p.solved?'Reopen':'Mark solved')+'</button>'+
                            '<a class="btn" href="./editor.html?problem='+id+'">Practice</a></article>';
                    }).join('')+(limit<records.length?'<button id="more">Show more</button>':''):
                    empty('Start practicing','Run a company exercise in the editor to track your progress.','index.html#examples','Browse questions');
                for(const b of content.querySelectorAll('[data-track]'))b.onclick=()=>busy(b,async()=>{
                    const id=b.dataset.track;
                    await post('progress',{id,manual:true,solved:!profile.practice[id].solved});await dashboard(2);
                });
                if($('#more'))$('#more').onclick=()=>{limit+=20;render();};
            }
            render();
        }else{
            content.innerHTML='<form id="profile"><label>Display name<input id="display" value="'+esc(name)+'" maxlength="48" required></label>'+
                '<p class="muted small">'+esc(viewer.email||'Signed in with a passkey')+'</p><strong>Choose your avatar</strong><div class="avatars">'+
                pictures.map((name,n)=>'<label><input type="radio" name="avatar" value="'+n+'" aria-label="'+name+'" '+(avatar===n?'checked':'')+'>'+image(n)+'</label>').join('')+
                '</div><button class="primary">Save changes</button></form>';
            $('#profile').onsubmit=e=>{
                e.preventDefault();
                busy($('#profile button'),async()=>{
                    await post('profile',{name:$('#display').value,avatar:Number($('[name=avatar]:checked').value)});
                    await dashboard(3);message('Profile saved.');
                });
            };
        }
    }
    for(const b of page.querySelectorAll('[data-tab]'))b.onclick=()=>busy(b,()=>show(Number(b.dataset.tab)));
    await show(active);
}

try{
    options=await configuration();
    auth=await provider();
    const params=new URLSearchParams(location.search);
    const code=params.get('code');
    if(code || params.has('error'))history.replaceState(null,'',location.pathname);
    if(params.has('error'))throw Error('This sign-in link has expired. Please request a new one.');
    if(code)await call(auth.exchangeCodeForSession(code));
    const user=await currentUser();
    if(code && user && params.get('reset')==='1')signin('reset');
    else if(user){if(!resume())await dashboard();}
    else signin();
}catch(error){
    if(options && auth && $('#logout').hidden){
        signin('login','','Could not complete sign-in. Try again in the browser that requested the link.');
    }else page.innerHTML='<p class="center">Unable to open your account. <a class="btn" href="./account.html">Retry</a></p>';
    message(error.message);
}
