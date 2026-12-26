import {clean,ensure,handle,secret,Conflict} from './common.mjs';
import {config,identify,passkey,signOut} from './identity.mjs';
import {validProgram} from '../src/languages.js';

const age=30*86400000;
const root=user=>'accounts/v1/'+user.id+'/';
const location=(user,kind)=>root(user)+kind+'.json';
async function edit(store,path,initial,update){
    for(let i=0;;i++){
        const record=await store.read(path);
        const data=record?.value??structuredClone(initial);
        const result=update(data);
        try{
            await store.write(path,data,record?.etag);
            return result;
        }catch(err){
            if(!(err instanceof Conflict)||i>=2)throw err;
        }
    }
}
export async function rememberQuiz(store,user,quiz){
    await edit(store,location(user,'quizzes'),[],list=>{
        const index=list.findIndex(r=>r.code===quiz.code);
        if(index>=0)list.splice(index,1);
        list.unshift(quiz);
        list.splice(50);
    });
}
export function score(a,expired){
    const submitted=a?.submitted || expired || null;
    const answers=Object.keys(a?.answers||{});
    const results=a?.results||{};
    const pending=!!submitted && answers.some(id=>!results[id]);
    const solved=Object.values(results).filter(r=>r.sample && r.passed===r.privateCount && !r.issue).length;
    return {submitted,pending,answered:answers.length,solved};
}
async function quizList(store,user){
    const list=(await store.read(location(user,'quizzes')))?.value||[];
    return list.filter(r=>r.created+age>Date.now());
}
async function history(store,user){
    const list=await quizList(store,user);
    return Promise.all(list.map(async r=>{
        if(r.host)return r;
        const path='quiz/v1/'+r.code.split('.')[0]+'/';
        const [room,attempt]=await Promise.all([store.read(path+'room.json'),store.read(path+'seat-'+r.seat+'.json')]);
        const end=room?.value.start && room.value.start+room.value.minutes*60000;
        return {...r,...score(attempt?.value,end && Date.now()>=end?end:null)};
    }));
}
function publicProgram({id,title,updated,file,version}){
    return {id,title,updated,lang:file.lang,version};
}
export async function accountAction(store,user,data){
    const info=location(user,'profile'),programs=location(user,'programs');
    const read=async(path,fallback)=>(await store.read(path))?.value??fallback;
    const {action}=data;
    if(action==='me')return {viewer:user};
    if(action==='recent')return {items:await quizList(store,user)};
    if(action==='dashboard'){
        const [profile,files,items]=await Promise.all([read(info,{}),read(programs,[]),history(store,user)]);
        return {viewer:user,profile,files:files.map(publicProgram),items};
    }
    if(action==='profile'){
        const name=clean(data.name,48);
        ensure(name && Number.isInteger(data.avatar) && data.avatar>=0 && data.avatar<6,'Choose a name and avatar.');
        return edit(store,info,{},v=>{v.name=name;v.avatar=data.avatar;return {};});
    }
    if(action==='progress'){
        const {id,solved}=data;
        ensure(typeof id==='string' && /^(?:[a-z]+-\d{3}|lc-[a-z0-9-]{1,32}-\d{1,6})$/.test(id)
            && typeof solved==='boolean','Invalid exercise.');
        return edit(store,info,{},v=>{
            v.practice??={};
            ensure(Object.hasOwn(v.practice,id)||Object.keys(v.practice).length<20000,'Progress limit reached.');
            v.practice[id]={solved:data.manual?solved:!!v.practice[id]?.solved||solved,updated:Date.now()};
            return {solved:v.practice[id].solved};
        });
    }
    if(action==='open'){
        const match=(await read(programs,[])).find(f=>f.id===data.id);
        ensure(match,'Saved program not found.',404);
        return {program:match};
    }
    ensure(action==='save'||action==='delete','Unknown action.');
    return edit(store,programs,[],list=>{
        const index=list.findIndex(p=>p.id===data.id);
        if(data.id || action==='delete'){
            ensure(index>=0,'Program not found.',404);
            if(list[index].version!==data.version)throw new Conflict();
            list.splice(index,1);
        }
        if(action==='delete')return {};
        const title=clean(data.title,70);
        ensure(title && validProgram(data.file),'Enter a valid program and title.');
        const {lang,std,name,source,input,problem}=data.file;
        ensure(list.length<40 && source.length+input.length<=60000,'Save up to 40 programs and 60,000 characters per program.');
        const entry={title,id:data.id||secret(),updated:Date.now(),version:secret(),file:{lang,std,name,source,input,problem}};
        list.unshift(entry);
        ensure(Buffer.byteLength(JSON.stringify(list))<3000000,'Storage full. Remove an older program to save this one.');
        return {program:publicProgram(entry)};
    });
}
export const accountHandler=store=>handle(async(data,req,res)=>{
    if(data.action==='config')return config();
    if(data.action==='logout')return signOut(store,req,res);
    if(['begin','finish'].includes(data.action))return passkey(store,req,res,data);
    const user=await identify(store,req);
    return accountAction(store,user,data);
});
