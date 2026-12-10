// Static assets are inserted by scripts/build-worker.mjs.
const ASSETS = /* ASSET_MAP */ {};
const MAX_BYTES = 8_000_000;
const PUBLIC_APP_ORIGIN='https://anhquant.github.io';
const keyAllowed = key => /^(?:exam-studio\.(?:learn-profiles\.v1|setup-format|bottom-up|theme|practice-migrated\.v1)|exam-studio\.practice-profile\.v1:[A-Z])$/.test(key);
const cors=origin=>origin===PUBLIC_APP_ORIGIN?{'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Methods':'GET, PUT, OPTIONS','Access-Control-Allow-Headers':'Authorization, Content-Type','Access-Control-Max-Age':'600','Vary':'Origin'}:{};
const responseJSON = (value, status = 200, origin) => new Response(JSON.stringify(value), {
 status, headers: {'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store, private','X-Content-Type-Options':'nosniff',...cors(origin)}
});
const accountId = async id => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(id))),b=>b.toString(16).padStart(2,'0')).join('');
function validState(state) {
 return state && typeof state === 'object' && !Array.isArray(state) &&
  Object.keys(state).length <= 32 && Object.entries(state).every(([key,value])=>keyAllowed(key) && typeof value === 'string');
}
export async function readAccount(db, owner) {
 const rows = await db.prepare('SELECT a.revision, c.payload FROM study_accounts a LEFT JOIN study_chunks c ON c.owner_id=a.owner_id AND c.revision=a.revision WHERE a.owner_id=? ORDER BY c.part').bind(owner).all();
 if (!rows.results.length) return {revision:null,state:{}};
 const revision=rows.results[0].revision;
 return {revision:revision||null,state:JSON.parse(rows.results.map(row=>row.payload||'').join('')||'{}')};
}
export async function writeAccount(db, owner, baseRevision, state) {
 const revision=crypto.randomUUID(), serialized=JSON.stringify(state), parts=[];
 // Bound each SQLite value and avoid breaking a UTF-16 surrogate pair.
 for(let i=0;i<serialized.length;){
  let end=Math.min(i+160_000,serialized.length);
  if(end<serialized.length && /[\uD800-\uDBFF]/.test(serialized[end-1]))end--;
  parts.push(serialized.slice(i,end));i=end;
 }
 const statements=[
  db.prepare('INSERT INTO study_accounts(owner_id,revision,updated_at) VALUES(?,\'\',0) ON CONFLICT(owner_id) DO NOTHING').bind(owner),
  db.prepare('UPDATE study_accounts SET revision=?,updated_at=? WHERE owner_id=? AND revision=?').bind(revision,Date.now(),owner,baseRevision||''),
  ...parts.map((part,index)=>db.prepare('INSERT INTO study_chunks(owner_id,revision,part,payload) SELECT ?,?,?,? WHERE EXISTS (SELECT 1 FROM study_accounts WHERE owner_id=? AND revision=?)').bind(owner,revision,index,part,owner,revision)),
  db.prepare('DELETE FROM study_chunks WHERE owner_id=? AND revision<> (SELECT revision FROM study_accounts WHERE owner_id=?)').bind(owner,owner)
 ];
 const results=await db.batch(statements);
 return results[1].meta.changes===1?revision:null;
}
export default {async fetch(request, env) {
 const url=new URL(request.url);
 if(url.pathname==='/api/sync'){
  const origin=request.headers.get('origin'),json=(value,status=200)=>responseJSON(value,status,origin);
  if(request.method==='OPTIONS')return origin===PUBLIC_APP_ORIGIN?new Response(null,{status:204,headers:cors(origin)}):new Response(null,{status:403});
  // Each workspace has an unguessable 256-bit device-link capability. The
  // database stores its SHA-256 hash, never the link itself. A profile letter
  // is not an identity or authorization credential.
  const token=request.headers.get('authorization')?.match(/^Bearer ([A-Za-z0-9_-]{43})$/)?.[1];
  if(!token)return json({error:'Private device link required'},401);
  const owner=await accountId(token);
  if(!env.DB)return json({error:'Cloud storage is temporarily unavailable.'},503);
  try {
   if(request.method==='GET')return json({signedIn:true,accountKey:owner,...await readAccount(env.DB,owner)});
   if(request.method!=='PUT')return json({error:'Method not allowed'},405);
   if(origin!==url.origin&&origin!==PUBLIC_APP_ORIGIN)return json({error:'Invalid request origin'},403);
   if(!request.headers.get('content-type')?.startsWith('application/json'))return json({error:'Expected JSON'},415);
   if(Number(request.headers.get('content-length')||0)>MAX_BYTES)return json({error:'Progress exceeds the sync size limit. Export a backup.'},413);
   // Read with a running limit rather than accepting an unbounded body.
   const reader=request.body?.getReader();if(!reader)return json({error:'Missing body'},400);
   const buffers=[];let total=0;
   for(;;){const {value,done}=await reader.read();if(done)break;total+=value.byteLength;if(total>MAX_BYTES){await reader.cancel();return json({error:'Progress exceeds the sync size limit. Export a backup.'},413);}buffers.push(value);}
   let body;try{body=JSON.parse(await new Response(new Blob(buffers)).text());}catch{return json({error:'Invalid JSON'},400);}
   if(!body||body.accountKey!==owner||!(body.revision===null||typeof body.revision==='string'&&/^[a-f0-9-]{36}$/.test(body.revision))||!validState(body.state))return json({error:'Invalid account or progress snapshot'},400);
   const revision=await writeAccount(env.DB,owner,body.revision,body.state);
   if(!revision)return json({conflict:true,...await readAccount(env.DB,owner)},409);
   return json({signedIn:true,revision});
  }catch(error){console.error('Exam Studio sync error',error?.message||'unknown');return json({error:'Sync temporarily unavailable. Your local changes will be retried.'},503);}
 }
 if(!['GET','HEAD'].includes(request.method))return new Response('Method not allowed',{status:405});
 const key=url.pathname==='/'||url.pathname==='/index.html'?'index.html':url.pathname.slice(1);
 const asset=Object.hasOwn(ASSETS,key)?ASSETS[key]:null;
 if(!asset)return new Response('Not found',{status:404});
 return new Response(request.method==='HEAD'?null:asset.body,{headers:{
  'Content-Type':asset.type,'Cache-Control':key==='index.html'||key==='sw.js'?'no-cache':'public, max-age=300',
  'X-Content-Type-Options':'nosniff','Referrer-Policy':'same-origin'
 }});
}};
