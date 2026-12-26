import {handle,secret,clean,ensure,Conflict} from './common.mjs';
import {identify} from './identity.mjs';
import {rememberQuiz,score} from './accounts.mjs';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {languages} from '../src/languages.js';
import {grade} from './judge.mjs';

const ttl=30*86400000;
let bank,cases;
function loadBank(){
    bank??=JSON.parse(readFileSync('server/runtime/quiz-questions.json','utf8'));
    ensure(process.env.QUIZ_CASES_V1,'Private grading needs QUIZ_CASES_V1 on the server.',503);
    cases??=JSON.parse(gunzipSync(Buffer.from(process.env.QUIZ_CASES_V1,'base64')));
    ensure(bank.length===cases.length,'Quiz data is incomplete.',503);
}
function answersFor(room,answers){
    ensure(answers && typeof answers==='object' && !Array.isArray(answers),'Invalid draft.');
    const draft={};
    for(const id of room.ids){
        const a=answers[id];
        if(!a)continue;
        ensure(typeof a.lang==='string' && Object.hasOwn(languages,a.lang) &&
            typeof a.source==='string' && a.source.length<=20000,'Use a supported language and up to 20,000 characters per answer.');
        if(a.source.trim())draft[id]={lang:a.lang,source:a.source};
    }
    return draft;
}

export async function quizAction(store,data,user,now=Date.now,judge=grade){
    ensure(user?.id,'Please sign in to continue.',401);
    loadBank();
    const {action,code,minutes,ids,names}=data;
    if(action==='create'){
        const title=clean(data.title,70);
        ensure(title,'Give the quiz a title of up to 70 characters.');
        ensure(Array.isArray(names) && names.length && names.length<=12 &&
            names.every(s=>clean(s,40)) && new Set(names.map(s=>s.trim().toLowerCase())).size===names.length,
            'Enter 1–12 distinct names of up to 40 characters each.');
        ensure(Number.isInteger(minutes) && minutes>=1 && minutes<=180,'Choose 1–180 whole minutes.');
        ensure(Array.isArray(ids) && ids.length && ids.length<=5 && new Set(ids).size===ids.length &&
            ids.every(id=>Number.isInteger(id) && bank[id-1]?.id===id),'Select 1–5 different questions.');
        const key=secret(),owner=secret();
        await store.write('quiz/v1/'+key+'/room.json',{owner,hostId:user.id,title,ids,minutes,created:now(),
            roster:names.map(name=>({name:name.trim(),token:secret()}))});
        const hostCode=key+'.'+owner;
        await rememberQuiz(store,user,{code:hostCode,host:true,count:ids.length,title,created:now()});
        return {code:hostCode};
    }

    ensure(typeof code==='string' && /^[a-f0-9]{36}\.[a-f0-9]{36}$/.test(code),'Invalid quiz link.',404);
    const [key,token]=code.split('.');
    const prefix='quiz/v1/'+key+'/';
    const entry=await store.read(prefix+'room.json');
    const room=entry?.value;
    const host=room?.owner===token;
    const seat=host ? data.seat : room?.roster.findIndex(p=>p.token===token);
    ensure(room && (host || seat>=0),'Quiz link not found.',404);
    ensure(room.created+ttl>now(),'This quiz has expired.',410);
    // Pre-account rooms keep their original link access until their 30-day expiry.
    if(room.hostId){
        if(host)ensure(user.id===room.hostId,'Only the quiz creator can use this host link.',403);
        else {
            const seatPath=prefix+'participant-'+seat+'.json';
            const record=await store.read(seatPath);
            if(!record){
                if(action==='state')return {invite:true,name:room.roster[seat].name,title:room.title,minutes:room.minutes,count:room.ids.length};
                ensure(action==='join','Accept the invitation first.',403);
                ensure(!room.start || now()<room.start+room.minutes*60000,'This quiz is over.',410);
                await store.write(seatPath,{id:user.id});
            }else ensure(record.value.id===user.id,'This invitation belongs to another account.',403);
            if(action==='join'){
                await rememberQuiz(store,user,{code,seat,host:false,title:room.title,count:room.ids.length,created:room.created});
                return {};
            }
        }
    }
    if(action==='start'){
        ensure(host,'Only the host can start this quiz.',403);
        if(!room.start){
            room.start=now()+5000;
            await store.write(prefix+'room.json',room,entry.etag);
        }
    }
    const end=room.start?room.start+room.minutes*60000:null;
    const started=!!end && now()>=room.start;
    const expired=!!end && now()>=end;
    const meta={title:room.title,minutes:room.minutes,host,start:room.start||null,end,
        count:room.ids.length,ids:host||started?room.ids:[]};
    const path=i=>prefix+'seat-'+i+'.json';
    const summary=attempt=>score(attempt,expired?end:null);
    if(host && (action==='state'||action==='start')){
        const roster=await Promise.all(room.roster.map(async(p,i)=>{
            const a=started?(await store.read(path(i)))?.value:null;
            const claimed=room.hostId && (await store.read(prefix+'participant-'+i+'.json'))?.value.id;
            return {name:p.name,code:key+'.'+p.token,claimed:!!claimed,mine:claimed===user.id,...summary(a)};
        }));
        return {...meta,roster};
    }
    ensure(Number.isInteger(seat) && seat>=0 && seat<room.roster.length,'Invalid participant.');
    ensure(!host || action==='grade','Use a participant invitation for this action.',403);
    const file=path(seat);
    const old=started?await store.read(file):null;
    const a=old?.value||{answers:{},revision:0,results:{}};
    if(action==='save' || action==='submit'){
        ensure(started,'Wait for the host to start.',409);
        ensure(!a.submitted && now()<end,'The attempt has closed.',409);
        if(data.revision!==a.revision)throw new Conflict();
        a.answers=answersFor(room,data.answers);
        a.revision++;
        if(action==='submit')a.submitted=now();
        await store.write(file,a,old?.etag);
        return {revision:a.revision,submitted:a.submitted};
    }
    if(action==='grade'){
        const status=summary(a);
        ensure(status.submitted,'Submit before grading.',409);
        if(!status.pending || a.lease>now())return {busy:status.pending};
        // One question per request, with a recoverable lock if an invocation dies.
        const id=room.ids.find(id=>a.answers[id] && !a.results[id]);
        a.submitted=status.submitted;
        a.lease=now()+55000;
        const leaseTag=await store.write(file,a,old.etag);
        ensure(leaseTag,'Could not lock the submission. Please retry.',503);
        let result;
        try{
            result=await judge(bank[id-1],a.answers[id],cases[id-1]);
        }finally{
            // Only the lease holder may commit a result. If another worker
            // has since acquired the seat, this conditional write will fail.
            if(result)a.results[id]=result;
            delete a.lease;
            await store.write(file,a,leaseTag);
        }
        return {busy:false};
    }
    ensure(action==='state','Unknown action.');
    return {...meta,name:room.roster[seat].name,...summary(a),revision:a.revision,
        answers:a.answers,results:a.results};
}

export const quizHandler=store=>handle(async(request,req)=>{
    const viewer=await identify(store,req);
    try{return await quizAction(store,request,viewer);}
    catch(error){
        if(request.action==='grade' && error instanceof Conflict)return {busy:true};
        throw error;
    }
});
