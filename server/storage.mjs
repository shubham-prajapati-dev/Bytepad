import {get,put,BlobPreconditionFailedError} from '@vercel/blob';
import {Conflict} from './common.mjs';

export const storage={
    async read(path){
        const entry=await get(path,{access:'private',useCache:false,headers:{'Accept-Encoding':'identity'}});
        if(!entry)return null;
        return {value:await new Response(entry.stream).json(),etag:entry.blob.etag};
    },
    async write(path,value,etag,days=path.startsWith('quiz/')?30:0){
        try{
            const saved=await put(path,Buffer.from(JSON.stringify(value)),{access:'private',contentType:'application/octet-stream',
                addRandomSuffix:false,...(days?{ttlDays:days}:{}),...(etag?{ifMatch:etag,allowOverwrite:true}:{})});
            return saved.etag;
        }catch(error){
            if(error instanceof BlobPreconditionFailedError || error.name==='BlobAlreadyExistsError')throw new Conflict();
            throw error;
        }
    }
};
