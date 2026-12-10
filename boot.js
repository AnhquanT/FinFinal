import {beginAccountSync,linkTokenFromLocation,storedToken} from './cloud-sync.js?v=sync5';
let token=linkTokenFromLocation();
if(token&&storedToken()&&storedToken()!==token&&!confirm('Connect this device to the profiles in this private link? Your current profile group stays separate.'))token=null;
addEventListener('hashchange',()=>{
 const next=linkTokenFromLocation();if(!next)return;
 // Reload before applying a different workspace to keep local study state isolated.
 location.replace(location.pathname+location.search+'#sync='+next);location.reload();
});
async function launch(){
 try{
  globalThis.examStudioSync=await beginAccountSync(token);
  await import('./app.js?v=6-navigation-dock');
 }catch(error){
  const app=document.querySelector('#app');
  app.innerHTML='<main class="wrap start-menu"><section class="card" style="margin-top:32px"><h1>Connecting to Exam Studio</h1><p class="muted" style="margin:12px 0">Cloud storage could not start. Retry or use local-only study until the connection is restored.</p><div class="row"><button id="retry-sync" class="primary">Retry connection</button><button id="guest-sync">Study on this device</button></div></section></main>';
  document.querySelector('#retry-sync').addEventListener('click',()=>location.reload());
  document.querySelector('#guest-sync').addEventListener('click',async()=>{
   globalThis.examStudioSync={signedIn:false,storage:localStorage,status:'Device only'};
   await import('./app.js?v=6-navigation-dock');
  });
 }
}
launch();
