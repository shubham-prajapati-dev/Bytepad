import {get,put,BlobPreconditionFailedError} from '@vercel/blob';
import {quizHandler,Conflict} from '../server/quiz.mjs';

export default quizHandler({
    async read(path){
        const entry=await get(path,{access:'private',useCache:false});
        if(!entry)return null;
        return {value:await new Response(entry.stream).json(),etag:entry.blob.etag};
    },
    async write(path,value,etag){
        try{
            await put(path,JSON.stringify(value),{access:'private',contentType:'application/json',
                addRandomSuffix:false,ttlDays:30,...(etag?{ifMatch:etag,allowOverwrite:true}:{})});
        }catch(error){
            if(error instanceof BlobPreconditionFailedError)throw new Conflict();
            throw error;
        }
    }
});
