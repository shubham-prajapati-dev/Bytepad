import {createClient} from '@supabase/supabase-js';

export function provider(url,key){
    return createClient(url,key,{auth:{
        flowType:'pkce',detectSessionInUrl:false,persistSession:true,
        autoRefreshToken:true,storageKey:'bytepad.auth'
    }}).auth;
}
