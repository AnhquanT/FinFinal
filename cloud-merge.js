const LEARN='exam-studio.learn-profiles.v1', PRACTICE='exam-studio.practice-profile.v1:';
export const syncKey=key=>key===LEARN||key.startsWith(PRACTICE)&&/^[A-Z]$/.test(key.slice(PRACTICE.length))||
 ['exam-studio.setup-format','exam-studio.bottom-up','exam-studio.theme','exam-studio.practice-migrated.v1'].includes(key);
const own=(o,k)=>Object.hasOwn(o||{},k);
const plain=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const safeKeys=(...objects)=>[...new Set(objects.flatMap(o=>Object.keys(o||{})))].filter(k=>!['__proto__','prototype','constructor'].includes(k));
const equal=(a,b)=>a===b||JSON.stringify(a)===JSON.stringify(b);
export const stateEqual=(a,b)=>safeKeys(a,b).every(k=>a[k]===b[k]);
function objectMerge(base,local,remote,path=[]){
 if(equal(local,base))return remote;
 if(equal(remote,base)||equal(local,remote))return local;
 if(local===undefined||remote===undefined){
  // A removal after the last common save wins over an edit of the removed item.
  if(base!==undefined)return undefined;
  return local??remote;
 }
 const field=path.at(-1);
 if(['attempts','history'].includes(field)&&Array.isArray(local)&&Array.isArray(remote)){
  const keyed=xs=>Object.fromEntries((Array.isArray(xs)?xs:[]).filter(x=>plain(x)&&typeof x.id==='string').map(x=>[x.id,x]));
  const b=keyed(base),l=keyed(local),r=keyed(remote);
  return safeKeys(l,r,b).map(id=>objectMerge(b[id],l[id],r[id],[...path,id])).filter(Boolean).sort((a,b)=>(b.updated||b.started||0)-(a.updated||a.started||0));
 }
 if(field==='reviewed'&&Array.isArray(local)&&Array.isArray(remote))return [...new Set([...local,...remote])];
 if(field==='seen'&&Array.isArray(local)&&Array.isArray(remote)){
  // A deliberate restart shrinks the old pass. Do not resurrect old completions.
  if(Array.isArray(base)&&(local.length<base.length||remote.length<base.length))return local.length<base.length?local:remote;
  return [...new Set([...local,...remote])];
 }
 if(['count','ms','updated','finishedAt'].includes(field)&&Number.isFinite(local)&&Number.isFinite(remote))return Math.max(local,remote);
 if(field==='finished'&&(local===true||remote===true))return true;
 if(plain(local)&&plain(remote)){
  // A reset/re-created letter has a new generation. Do not merge stale
  // pre-deletion Learn data into that new profile.
  if(path.length===3&&path[0]===LEARN&&path[1]==='profiles'){
   if(local.syncEpoch!==remote.syncEpoch){
    if(local.syncEpoch!==base?.syncEpoch&&local.syncEpoch)return local;
    if(remote.syncEpoch!==base?.syncEpoch&&remote.syncEpoch)return remote;
   }
  }
  const result=Object.create(null);
  for(const key of safeKeys(base,local,remote)){
   const value=objectMerge(plain(base)?base[key]:undefined,local[key],remote[key],[...path,key]);
   if(value!==undefined)result[key]=value;
  }
  return result;
 }
 // For overlapping edits, retain the locally edited value; distinct sessions,
 // questions, and profiles above are merged independently.
 return local;
}
function parse(value){try{return JSON.parse(value);}catch{return undefined;}}
export function mergeStates(base={},local={},remote={}){
 const result=Object.create(null);
 for(const key of safeKeys(base,local,remote).filter(syncKey)){
  const b=base[key],l=local[key],r=remote[key];
  if(l===b){if(r!==undefined)result[key]=r;continue;}
  if(r===b||l===r){if(l!==undefined)result[key]=l;continue;}
  if(key===LEARN||key.startsWith(PRACTICE)){
   const merged=objectMerge(parse(b),parse(l),parse(r),[key]);
   if(merged!==undefined)result[key]=JSON.stringify(merged);
  }else if(l!==undefined)result[key]=l;
 }
 // A deleted letter cannot be resurrected by an older device's practice row.
 const registry=parse(result[LEARN]);
 const bRegistry=parse(base[LEARN]),lRegistry=parse(local[LEARN]),rRegistry=parse(remote[LEARN]);
 for(const [letter,profile] of Object.entries(registry?.profiles||{})){
  const epoch=profile?.syncEpoch,previous=bRegistry?.profiles?.[letter]?.syncEpoch;
  if(!epoch||epoch===previous)continue;
  const source=lRegistry?.profiles?.[letter]?.syncEpoch===epoch?local:rRegistry?.profiles?.[letter]?.syncEpoch===epoch?remote:null;
  // The old letter's practice history belongs to the previous generation.
  if(source&&lRegistry?.profiles?.[letter]?.syncEpoch!==rRegistry?.profiles?.[letter]?.syncEpoch){
   const key=PRACTICE+letter;if(source[key]!==undefined)result[key]=source[key];else delete result[key];
  }
 }
 if(plain(registry?.profiles)){
  for(const key of Object.keys(result))if(key.startsWith(PRACTICE)&&!own(registry.profiles,key.slice(PRACTICE.length)))delete result[key];
  if(!own(registry.profiles,registry.active)){
   registry.active=Object.keys(registry.profiles).filter(x=>/^[A-Z]$/.test(x)).sort()[0]||'A';
   result[LEARN]=JSON.stringify(registry);
  }
 }
 return result;
}
export function backupToState(backup,validAttempt){
 if(backup?.kind!=='exam-studio-account-backup'||backup.schema!==1||backup.course!=='bus170'||!plain(backup.registry?.profiles)||!plain(backup.practice))throw Error('Choose an Exam Studio all-profile backup.');
 const profiles=Object.fromEntries(Object.entries(backup.registry.profiles).filter(([id,v])=>/^[A-Z]$/.test(id)&&plain(v)));
 if(!Object.keys(profiles).length)throw Error('The backup does not contain any profiles.');
 const active=own(profiles,backup.registry.active)?backup.registry.active:Object.keys(profiles)[0];
 const state={[LEARN]:JSON.stringify({active,profiles}),'exam-studio.practice-migrated.v1':'yes'};
 for(const id of Object.keys(profiles)){
  const db=backup.practice[id];
  if(db!=null){
   if(!plain(db)||!Array.isArray(db.attempts)||!db.attempts.every(validAttempt))throw Error('Profile '+id+' has an incompatible practice backup.');
   state[PRACTICE+id]=JSON.stringify(db);
  }
 }
 for(const key of ['exam-studio.setup-format','exam-studio.bottom-up','exam-studio.theme']){
  if(typeof backup.settings?.[key]==='string')state[key]=backup.settings[key];
 }
 return state;
}
