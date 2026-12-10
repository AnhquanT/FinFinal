import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import worker from '../worker/index.js';
import {mergeStates,backupToState} from '../dist/cloud-merge.js';
const LEARN='exam-studio.learn-profiles.v1', P='exam-studio.practice-profile.v1:';
function makeDB(){
 const db=new DatabaseSync(':memory:');
 db.exec(readFileSync(new URL('../drizzle/0000_account_sync.sql',import.meta.url),'utf8'));
 const wrap=(sql,args=[])=>({bind(...values){return wrap(sql,values)},async all(){return {results:db.prepare(sql).all(...args)}},run(){return {meta:{changes:db.prepare(sql).run(...args).changes}}}});
 return {prepare:wrap,async batch(stmts){db.exec('BEGIN');try{const r=stmts.map(s=>s.run());db.exec('COMMIT');return r;}catch(e){db.exec('ROLLBACK');throw e;}}};
}
const enc=JSON.stringify;
const registry=(profiles,active='A')=>enc({active,profiles});
const practice=(...attempts)=>enc({attempts,practiceProgress:{},preferences:{}});
const request=(db,token='',method='GET',body,origin='https://example.test')=>worker.fetch(new Request('https://example.test/api/sync',{
 method,headers:{...(token?{Authorization:'Bearer '+token}:{}),...(body?{'Content-Type':'application/json','Origin':origin}:{})},...(body?{body:enc(body)}:{})
}),{DB:db});
test('private device links share only their own workspace, persist all letters, and reject unauthorized writes',async()=>{
 const db=makeDB(),a='A'.repeat(43),b='B'.repeat(43);
 assert.equal((await request(db)).status,401);
 const fresh=await (await request(db,a)).json();assert.equal(fresh.revision,null);
 const state={[LEARN]:registry({A:{reviewed:['term1']},B:{reviewed:['term2'],history:[{id:'history'}]}}),[P+'A']:practice({id:'a'}),[P+'B']:practice({id:'b'}),'exam-studio.bottom-up':'on'};
 const saved=await (await request(db,a,'PUT',{accountKey:fresh.accountKey,revision:null,state})).json();
 assert.ok(saved.revision);
 const otherDevice=await (await request(db,a)).json();assert.deepEqual(otherDevice.state,state);assert.equal(otherDevice.revision,saved.revision);
 const otherUser=await (await request(db,b)).json();assert.deepEqual(otherUser.state,{});assert.notEqual(otherUser.accountKey,fresh.accountKey);
 assert.equal((await request(db,b,'PUT',{accountKey:fresh.accountKey,revision:null,state})).status,400);
 assert.equal((await request(db,a,'PUT',{accountKey:fresh.accountKey,revision:saved.revision,state},'https://evil.test')).status,403);
 const remote=await request(db,a,'PUT',{accountKey:fresh.accountKey,revision:null,state});
 assert.equal(remote.status,409);assert.deepEqual((await remote.json()).state,state);
 const removed={[LEARN]:registry({A:{reviewed:['term1']}}),[P+'A']:practice({id:'a'})};
 assert.equal((await request(db,a,'PUT',{accountKey:fresh.accountKey,revision:saved.revision,state:removed})).status,200);
 assert.deepEqual((await (await request(db,a)).json()).state,removed);
});
test('chunked account snapshots preserve large history and Unicode',async()=>{
 const db=makeDB(),token='C'.repeat(43),initial=await (await request(db,token)).json();
 const value='hello 🐱 '.repeat(85000),state={[LEARN]:registry({A:{history:[{text:value}]}})};
 const res=await request(db,token,'PUT',{accountKey:initial.accountKey,revision:null,state});assert.equal(res.status,200);
 assert.deepEqual((await (await request(db,token)).json()).state,state);
});
test('three-way updates merge distinct sessions and profiles, preserving deletions',()=>{
 const base={[LEARN]:registry({A:{reviewed:['x']},B:{reviewed:['b']}}),[P+'A']:practice({id:'first'}),[P+'B']:practice({id:'old'})};
 const local={[LEARN]:registry({A:{reviewed:['x','y']}}),[P+'A']:practice({id:'first'},{id:'second'})};
 const remote={[LEARN]:registry({A:{reviewed:['x','z']},B:{reviewed:['b','c']},C:{reviewed:['c']}}),[P+'A']:practice({id:'first'},{id:'third'}),[P+'B']:practice({id:'remote'})};
 const merged=mergeStates(base,local,remote);
 assert.deepEqual(new Set(JSON.parse(merged[LEARN]).profiles.A.reviewed),new Set(['x','y','z']));
 assert.deepEqual(Object.keys(JSON.parse(merged[LEARN]).profiles).sort(),['A','C']);
 assert.deepEqual(new Set(JSON.parse(merged[P+'A']).attempts.map(x=>x.id)),new Set(['first','second','third']));
 assert.equal(merged[P+'B'],undefined);
});
test('deletion of the final profile cannot be undone by another device stale edits',()=>{
 const base={[LEARN]:registry({A:{reviewed:['x'],syncEpoch:'old'}}),[P+'A']:practice({id:'old'})};
 const reset={[LEARN]:registry({A:{syncEpoch:'new'}}),[P+'A']:practice()};
 const remote={[LEARN]:registry({A:{reviewed:['x','z'],syncEpoch:'old'}}),[P+'A']:practice({id:'old'},{id:'newer'})};
 const merged=mergeStates(base,reset,remote);assert.equal(JSON.parse(merged[LEARN]).profiles.A.syncEpoch,'new');assert.deepEqual(JSON.parse(merged[P+'A']).attempts,[]);
});
test('migration backup retains separate profiles and counters',()=>{
 const state=backupToState({kind:'exam-studio-account-backup',schema:1,course:'bus170',registry:{active:'B',profiles:{A:{},B:{reviewed:['term'],moduleRuns:{study:{m1:{count:2}}}}}},practice:{A:{attempts:[{id:'hello'}]},B:{attempts:[]}}},x=>!!x.id);
 assert.equal(JSON.parse(state[LEARN]).active,'B');assert.equal(JSON.parse(state[LEARN]).profiles.B.moduleRuns.study.m1.count,2);
 assert.equal(JSON.parse(state[P+'A']).attempts[0].id,'hello');
});
test('client automatically saves and resumes the same profiles on a different simulated browser',async()=>{
 const db=makeDB(), {beginAccountSync}=await import('../dist/cloud-sync.js');
 globalThis.location={origin:'https://example.test',pathname:'/'};
 globalThis.document={querySelectorAll:()=>[]};
 globalThis.fetch=async (url,options={})=>worker.fetch(new Request('https://example.test'+url,{...options,headers:{...options.headers,...(options.method==='PUT'?{Origin:'https://example.test'}:{})}}),{DB:db});
 const browserStorage=()=>{const map=new Map();return {getItem:k=>map.get(k)||null,setItem:(k,v)=>map.set(k,v)}};
 globalThis.localStorage=browserStorage();
 const device1=await beginAccountSync();
 const state=registry({A:{reviewed:['a']},B:{reviewed:['b'],history:[{id:'s'}]}});device1.storage.setItem(LEARN,state);
 device1.storage.setItem(P+'B',practice({id:'test-attempt'}));
 assert.equal(await device1.sync(),true);assert.equal(device1.status,'Synced across devices');
 const token=device1.deviceLink().split('#sync=')[1];assert.match(token,/^[A-Za-z0-9_-]{43}$/);
 globalThis.localStorage=browserStorage();const device2=await beginAccountSync(token);
 assert.equal(device2.storage.getItem(LEARN),state);assert.equal(device2.storage.getItem(P+'B'),practice({id:'test-attempt'}));
 device2.storage.setItem(P+'B',practice({id:'test-attempt'},{id:'second'}));assert.equal(await device2.sync(),true);
 assert.equal(await device1.sync(true),true);assert.equal(JSON.parse(device1.storage.getItem(P+'B')).attempts.length,2);
});

test('GitHub Pages is the only cross-origin client permitted by the worker',async()=>{
 const db=makeDB(),token='D'.repeat(43),origin='https://anhquant.github.io';
 const preflight=await worker.fetch(new Request('https://example.test/api/sync',{method:'OPTIONS',headers:{Origin:origin}}),{DB:db});
 assert.equal(preflight.status,204);assert.equal(preflight.headers.get('access-control-allow-origin'),origin);
 const response=await request(db,token,'GET',undefined);
 const initial=await response.json();
 const state={[LEARN]:registry({A:{reviewed:['previous']}})};
 const write=await request(db,token,'PUT',{accountKey:initial.accountKey,revision:null,state},origin);
 assert.equal(write.status,200);assert.equal(write.headers.get('access-control-allow-origin'),origin);
 const denied=await worker.fetch(new Request('https://example.test/api/sync',{method:'OPTIONS',headers:{Origin:'https://other.example'}}),{DB:db});
 assert.equal(denied.status,403);assert.equal(denied.headers.get('access-control-allow-origin'),null);
});

test('first-time cloud migration of old A and B keeps their original answers and counters',async()=>{
 const db=makeDB(), {beginAccountSync}=await import('../dist/cloud-sync.js');
 const {animalName}=await import('../dist/animals.js');
 globalThis.location={origin:'https://example.test',pathname:'/'};
 globalThis.document={querySelectorAll:()=>[]};
 globalThis.fetch=async (url,options={})=>worker.fetch(new Request('https://example.test'+url,{...options,headers:{...options.headers,...(options.method==='PUT'?{Origin:'https://example.test'}:{})}}),{DB:db});
 const old=registry({A:{reviewed:['term'],moduleRuns:{study:{m1:{count:3}}}},B:{reviewed:['another']}}),oldPractice=practice({id:'saved',responses:{q1:{choice:'a'}}});
 const map=new Map([[LEARN,old],[P+'A',oldPractice]]);
 globalThis.localStorage={getItem:k=>map.get(k)||null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};
 const device=await beginAccountSync();
 assert.equal(animalName('A'),'Monkey');
 assert.equal(JSON.parse(device.storage.getItem(LEARN)).profiles.A.moduleRuns.study.m1.count,3);
 assert.equal(JSON.parse(device.storage.getItem(P+'A')).attempts[0].id,'saved');
 assert.equal(await device.sync(),true);
 assert.equal(map.get(P+'A'),oldPractice); // retain the old local data as a backup
 const token=device.deviceLink().split('#sync=')[1];
 const other=new Map();
 globalThis.localStorage={getItem:k=>other.get(k)||null,setItem:(k,v)=>other.set(k,v),removeItem:k=>other.delete(k)};
 const restored=await beginAccountSync(token);
 assert.equal(JSON.parse(restored.storage.getItem(P+'A')).attempts[0].id,'saved');
 assert.equal(JSON.parse(restored.storage.getItem(LEARN)).profiles.A.moduleRuns.study.m1.count,3);
});
