import {get,put,BlobPreconditionFailedError} from '@vercel/blob';
import {quizHandler,Conflict} from '../server/quiz.mjs';

export default quizHandler({
    async read(path){
        // Use the original representation for conditional writes. Compressed
        // responses can have weak or transformed ETags on larger attempts.
        const entry=await get(path,{access:'private',useCache:false,headers:{'Accept-Encoding':'identity'}});
        if(!entry)return null;
        return {value:await new Response(entry.stream).json(),etag:entry.blob.etag};
    },
    async write(path,value,etag){
        try{
            const saved=await put(path,Buffer.from(JSON.stringify(value)),{access:'private',contentType:'application/octet-stream',
                addRandomSuffix:false,ttlDays:30,...(etag?{ifMatch:etag,allowOverwrite:true}:{})});
            return saved.etag;
        }catch(error){
            if(error instanceof BlobPreconditionFailedError)throw new Conflict();
            throw error;
        }
    }
});
