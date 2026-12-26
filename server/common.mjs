import {randomBytes} from 'node:crypto';

export const secret=()=>randomBytes(18).toString('hex');
export const clean=(s,max)=>typeof s==='string' && s.trim().length<=max && s.trim();
export class Failure extends Error{
    constructor(message,status=400){super(message);this.status=status;}
}
export class Conflict extends Failure{
    constructor(){super('Changed on another device. Refresh to get the latest version.',409);}
}
export function ensure(ok,msg,status){
    if(!ok)throw new Failure(msg,status);
}
export function memoryStore(){
    const data=new Map();
    return {
        async read(path){return structuredClone(data.get(path));},
        async write(path,value,etag){
            if(data.get(path)?.etag!==etag)throw new Conflict();
            const next=secret();
            data.set(path,{value:structuredClone(value),etag:next});
            return next;
        }
    };
}
async function bodyOf(req){
    ensure(req.method==='POST','POST required.',405);
    ensure(req.headers['content-type']?.split(';')[0]==='application/json','Send JSON.',415);
    ensure(!req.headers['sec-fetch-site'] || req.headers['sec-fetch-site']==='same-origin','Invalid request origin.',403);
    let body=req.body;
    if(body===undefined){
        const chunks=[];
        let size=0;
        for await(const chunk of req){
            size+=chunk.length;
            ensure(size<=450000,'Request too large.',413);
            chunks.push(chunk);
        }
        body=Buffer.concat(chunks).toString();
    }
    if(typeof body==='string' || Buffer.isBuffer(body)){
        try{body=JSON.parse(body);}catch{throw new Failure('Invalid JSON.');}
    }
    ensure(body && typeof body==='object' && !Array.isArray(body),'Invalid request.');
    return body;
}
export const handle=action=>async(req,res)=>{
    res.setHeader('Cache-Control','private, no-store');
    res.setHeader('Content-Type','application/json');
    try{
        const result=await action(await bodyOf(req),req,res);
        res.end(JSON.stringify({...result,serverNow:Date.now()}));
    }catch(err){
        const known=err instanceof Failure;
        if(!known)console.error('Bytepad API',err.name,err.code);
        res.statusCode=known?err.status:503;
        res.end(JSON.stringify({error:known?err.message:'Service unavailable. Please retry.'}));
    }
};
