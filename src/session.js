// Load the auth SDK only on the account page or for authenticated requests.
let settings,client;
export function cachedUser(){
    try{return JSON.parse(localStorage.getItem('bytepad.viewer'))?.id||'';}catch{return '';}
}
export function rememberUser(user){
    if(user)localStorage.setItem('bytepad.viewer',JSON.stringify({id:user.id}));
    else localStorage.removeItem('bytepad.viewer');
}
export const workspaceKey=()=>cachedUser()?'bytepad.work.'+cachedUser():'bytepad.v1';
export function signIn(destination){
    if(destination)sessionStorage.setItem('bytepad.return',destination);
    location.assign('./account.html');
}
export async function post(action,data={},path='/api/account',withAuth=true){
    const headers={'Content-Type':'application/json'};
    if(withAuth && localStorage.getItem('bytepad.auth')){
        const auth=await provider();
        const session=(await auth?.getSession())?.data?.session;
        if(session)headers.Authorization='Bearer '+session.access_token;
    }
    const response=await fetch(path,{method:'POST',headers,credentials:'same-origin',
        body:JSON.stringify({...data,action}),signal:AbortSignal.timeout(action==='grade'?65000:24000)});
    const result=await response.json().catch(()=>({error:'Bytepad could not reach the account service.'}));
    if(!response.ok||result.error){
        if(response.status===401 && withAuth)rememberUser(null);
        throw Object.assign(Error(result.error||'Please try again.'),{status:response.status});
    }
    return result;
}
export function configuration(){
    return settings??=post('config',{},'/api/account',false);
}
export async function provider(){
    const {url,key}=await configuration();
    if(!url)return null;
    return client??=(await import('./provider.js')).provider(url,key);
}
export async function currentUser(){
    try{
        const {viewer}=await post('me');
        rememberUser(viewer);
        return viewer;
    }catch(error){if(error.status===401)return null;throw error;}
}
export async function logout(){
    const id=cachedUser();
    await post('logout',{},'/api/account',false);
    if(localStorage.getItem('bytepad.auth'))await (await provider())?.signOut({scope:'local'});
    localStorage.removeItem('bytepad.auth');
    if(id)localStorage.removeItem('bytepad.work.'+id);
    rememberUser(null);
    sessionStorage.removeItem('bytepad.return');
    sessionStorage.removeItem('bytepad.pending');
}
window.addEventListener('storage',event=>{
    if(event.key==='bytepad.viewer' && event.newValue!==event.oldValue)location.reload();
});
window.addEventListener('pageshow',e=>{if(e.persisted && !location.pathname.endsWith('/editor.html'))location.reload();});
