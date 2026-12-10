import {syncKey,stateEqual,mergeStates} from './cloud-merge.js?v=sync1';
const API=globalThis.location?.hostname==='anhquant.github.io'?'https://exam-studio-finance-170.sociablebream7.chatgpt.site/api/sync':'/api/sync', CACHE='exam-studio-sync-cache-v1', TOKEN_KEY='exam-studio.private-device-link.v1';
const cloneState=state=>Object.assign(Object.create(null),state);
function openCache(){
 return new Promise((resolve,reject)=>{
  let req;try{req=indexedDB.open(CACHE,1);}catch(error){return reject(error);}
  req.onupgradeneeded=()=>req.result.createObjectStore('accounts');
  req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);req.onblocked=()=>reject(Error('Local sync cache is busy.'));
 });
}
async function readCache(key){
 const db=await openCache();try{return await new Promise((resolve,reject)=>{
  const request=db.transaction('accounts','readonly').objectStore('accounts').get(key);
  request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error);
 });}finally{db.close();}
}
async function writeCache(key,value){
 const db=await openCache();try{await new Promise((resolve,reject)=>{
  const tx=db.transaction('accounts','readwrite');tx.objectStore('accounts').put(value,key);
  tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);
 });}finally{db.close();}
}
function migrateBrowserData(){
 const out={},prefix='exam-studio.practice-profile.v1:',registryKey='exam-studio.learn-profiles.v1';
 try{
  const registry=JSON.parse(localStorage.getItem(registryKey)||'{}')||{};
  let profiles=registry.profiles&&typeof registry.profiles==='object'?{...registry.profiles}:{};
  for(const letter of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'){
   const raw=localStorage.getItem(prefix+letter);
   if(!raw)continue;
   const db=JSON.parse(raw);
   if(Object.hasOwn(profiles,letter)||db?.attempts?.length||Object.keys(db?.practiceProgress||{}).length){out[prefix+letter]=raw;profiles[letter]??={};}
  }
  if(!out[prefix+'A']&&!localStorage.getItem('exam-studio.practice-migrated.v1')){
   const db=JSON.parse(localStorage.getItem('exam-studio.bus170.v1')||'null');
   if(db?.attempts?.length){db.preferences=JSON.parse(localStorage.getItem('exam-studio.practice-preferences.v1')||'{}');out[prefix+'A']=JSON.stringify(db);profiles.A??={};}
  }
  if(Object.keys(profiles).length)out[registryKey]=JSON.stringify({active:Object.hasOwn(profiles,registry.active)?registry.active:Object.keys(profiles)[0],profiles});
  for(const name of ['exam-studio.setup-format','exam-studio.bottom-up','exam-studio.theme']){const value=localStorage.getItem(name);if(value!==null)out[name]=value;}
  if(out[registryKey])out['exam-studio.practice-migrated.v1']='yes';
 }catch{}
 return out;
}
function makeToken(){
 const bytes=crypto.getRandomValues(new Uint8Array(32));
 return btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replaceAll('=','');
}
export function storedToken(){
 try{const value=localStorage.getItem(TOKEN_KEY);return /^[A-Za-z0-9_-]{43}$/.test(value||'')?value:null;}catch{return null;}
}
export function linkTokenFromLocation(){
 const match=location.hash.match(/^#sync=([A-Za-z0-9_-]{43})$/);
 if(match)history.replaceState({},'',location.pathname+location.search);
 return match?.[1]||null;
}
export async function beginAccountSync(linkToken=null){
 const old=storedToken();
 const token=linkToken||old||makeToken();
 if(linkToken&&old&&old!==linkToken){try{localStorage.setItem('exam-studio.previous-device-link.v1',old);}catch{}}
 let remembered=true,migrating=false;
 try{
  if(!old&&!linkToken)localStorage.setItem('exam-studio.cloud-migration-pending',token);
  localStorage.setItem(TOKEN_KEY,token);
  migrating=!linkToken&&localStorage.getItem('exam-studio.cloud-migration-pending')===token;
 }catch{remembered=false;}
 const key=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token))),b=>b.toString(16).padStart(2,'0')).join('');
 const auth={'Authorization':'Bearer '+token};
 const get=async()=>{const response=await fetch(API,{cache:'no-store',credentials:'omit',headers:auth,signal:AbortSignal.timeout(8000)});
  if(!response.ok)throw Error('Cloud sync unavailable');
  return response.json();
 };
 let saved=null,initial=null;
 try{saved=await readCache(key);}catch{}
 try{initial=await get();}catch{}
 if(initial&&initial.accountKey!==key)throw Error('Cloud identity mismatch');
 let base=cloneState(initial?.state||saved?.base||{}), revision=initial?initial.revision??null:saved?.revision??null, snapshot=cloneState(base);
 if(saved&&!stateEqual(saved.base||{},saved.snapshot||{}))snapshot=mergeStates(saved.base||{},saved.snapshot||{},base);
 if(migrating){
  const oldState=migrateBrowserData();
  snapshot=mergeStates({},oldState,snapshot);
 }
 const initiallyOffline=!initial;
 let pendingTimer,cacheChain=Promise.resolve(), running=null, retryDelay=1000, stopped=false, cacheOk=true, connected=!!initial;
 const api={signedIn:true,accountKey:key,status:'Synced across devices',state:'synced',remembered,beforeSnapshot:null,onMerge:null,deviceLink:()=>location.origin+location.pathname+'#sync='+token};
 const setStatus=(message,state)=>{
  api.status=message;api.state=state;
  for(const node of document.querySelectorAll('[data-cloud-status]')){node.textContent=message;node.dataset.state=state;}
 };
 const dirty=()=>!stateEqual(base,snapshot);
 const cache=()=>{
  const entry={base:cloneState(base),snapshot:cloneState(snapshot),revision};
  cacheChain=cacheChain.catch(()=>{}).then(()=>writeCache(key,entry)).then(()=>{cacheOk=true;},()=>{cacheOk=false;});
  return cacheChain;
 };
 function queue(ms=350){
  clearTimeout(pendingTimer);
  if(stopped)return;
  pendingTimer=setTimeout(()=>sync(false),ms);
 }
 function changed(){
  setStatus('Saving to cloud…','saving');cache();
  // A cloud acknowledgement, rather than a local write, changes the status to Synced.
  if(!running)queue();
 }
 api.storage={
  getItem(name){return Object.hasOwn(snapshot,name)?snapshot[name]:null;},
  setItem(name,value){if(!syncKey(name))return;const text=String(value);if(snapshot[name]!==text){snapshot[name]=text;changed();}},
  removeItem(name){if(Object.hasOwn(snapshot,name)){delete snapshot[name];changed();}}
 };
 api.exportState=()=>cloneState(snapshot);
 api.mergeBackup=incoming=>{
  snapshot=mergeStates({},incoming,snapshot);changed();
 };
 async function reconcile(remote){
  if(remote.accountKey&&remote.accountKey!==key||remote.signedIn===false){
   stopped=true;clearTimeout(pendingTimer);setStatus('Device link changed · reload','error');throw Error('Account changed');
  }
  api.beforeSnapshot?.();
  const previous=snapshot;
  const incoming=cloneState(remote.state||{});
  snapshot=mergeStates(base,snapshot,incoming);
  base=incoming;revision=remote.revision??null;
  if(!stateEqual(previous,snapshot))api.onMerge?.();
  await cache();
 }
 async function run(checkRemote=false){
  try{
   api.beforeSnapshot?.();
   if(checkRemote||!connected){
    const remote=await get();
    if(!remote.signedIn||remote.accountKey!==key){stopped=true;setStatus('Device link changed · reload','error');return false;}
    connected=true;if(remote.revision!==revision)await reconcile(remote);
   }
   // More changes can happen while a request is in flight. Acknowledge only the
   // exact snapshot sent, never discard pending keystrokes or newer sessions.
   for(let attempts=0;dirty()&&attempts<5;attempts++){
    setStatus('Saving to cloud…','saving');
    const sent=cloneState(snapshot),payload=JSON.stringify({accountKey:key,revision,state:sent});
    if(new TextEncoder().encode(payload).byteLength>8_000_000){setStatus('Cloud limit reached · export backup','error');return false;}
    const response=await fetch(API,{method:'PUT',credentials:'omit',cache:'no-store',headers:{...auth,'Content-Type':'application/json'},body:payload,keepalive:payload.length<32_000,signal:AbortSignal.timeout(20000)});
    if(response.status===401||response.status===403){stopped=true;setStatus('Device link could not be verified','error');return false;}
    const result=await response.json();
    if(response.status===409){await reconcile(result);continue;}
    if(!response.ok||!result.revision)throw Error('Unable to sync');
    base=sent;revision=result.revision;await cache();
   }
   if(dirty()){queue(1000);return false;}
   retryDelay=1000;
   if(migrating){try{localStorage.removeItem('exam-studio.cloud-migration-pending');}catch{}migrating=false;}
   setStatus('Synced across devices','synced');return true;
  }catch{
   connected=false;
   if(!stopped){
    await cache();
    setStatus(cacheOk?'Offline · saved on this device; will retry':'Sync unavailable · keep this page open','error');
    queue(retryDelay);retryDelay=Math.min(30000,retryDelay*2);
   }
   return false;
  }
 }
 function sync(checkRemote=false){
  if(stopped)return Promise.resolve(false);
  if(running)return running;
  clearTimeout(pendingTimer);
  running=Promise.resolve().then(()=>run(checkRemote)).finally(()=>{running=null;if(dirty()&&!stopped&&api.state!=='error')queue();});
  return running;
 }
 api.sync=sync;
 api.start=()=>{
  setStatus(initiallyOffline?'Offline · reconnect to sync':dirty()?'Saving to cloud…':'Synced across devices',initiallyOffline?'error':dirty()?'saving':'synced');
  if(initiallyOffline)sync(true);else if(dirty())queue(0);
  addEventListener('online',()=>sync(true));
  addEventListener('focus',()=>sync(true));
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')sync(true);else sync(false);});
  addEventListener('pagehide',()=>{api.beforeSnapshot?.();cache();sync(false);});
  setInterval(()=>{if(document.visibilityState==='visible')sync(true);},45000);
 };
 return api;
}
