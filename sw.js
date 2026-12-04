'use strict';
const CACHE='void-survivor-v12';
const ASSETS=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim()))});
function integrateRiftWarden(html){
 const edits=[
  ["if(wave%4===0&&bossWave!==wave){bossWave=wave;spawn('boss');banner('👑 BOSS-WELLE '+wave);AudioFX.play('boss')}", "if(wave%5===0&&bossWave!==wave){bossWave=wave;spawn('rift');banner('🌀 RIFT WARDEN · WELLE '+wave);AudioFX.play('boss')}"],
  ["type==='boss'?550:type==='tank'?85", "type==='boss'?550:type==='rift'?900:type==='tank'?85"],
  ["r:type==='boss'?35:type==='tank'?22", "r:type==='boss'||type==='rift'?35:type==='tank'?22"],
  ["speed:type==='boss'?56:type==='tank'?49", "speed:type==='boss'?56:type==='rift'?68:type==='tank'?49"],
  ["let boss=e.type==='boss',tank=e.type==='tank'", "let boss=e.type==='boss'||e.type==='rift',tank=e.type==='tank'"],
  ["if(e.type==='shooter'||e.type==='boss'){e.fireT-=dt;if(e.fireT<=0){let n=e.type==='boss'?12:1;", "if(e.type==='shooter'||e.type==='boss'||e.type==='rift'){e.fireT-=dt;if(e.fireT<=0){let n=e.type==='rift'?16:e.type==='boss'?12:1;"],
  ["let aa=e.type==='boss'?time*.8+i*2*Math.PI/n:a;", "let aa=e.type==='boss'?time*.8+i*2*Math.PI/n:e.type==='rift'?time*1.1+i*2*Math.PI/n:a;"],
  ["e.type==='boss'?165:205", "e.type==='boss'?165:e.type==='rift'?190:205"],
  ["r:e.type==='boss'?6:5,damage:e.type==='boss'?19:13", "r:e.type==='boss'||e.type==='rift'?6:5,damage:e.type==='boss'?19:e.type==='rift'?16:13"],
  ["e.type==='boss'?24:e.type==='tank'?18:10", "e.type==='boss'||e.type==='rift'?24:e.type==='tank'?18:10"],
  ["e.type==='boss'?'#ff4e7f':'#ff829e'", "e.type==='boss'?'#ff4e7f':e.type==='rift'?'#bc7bff':'#ff829e'"],
  ["e.type==='boss'?'BOSS BESIEGT!'", "e.type==='boss'?'BOSS BESIEGT!':e.type==='rift'?'RIFT WARDEN BESIEGT!'"],
  ["e.type==='boss'?'#ff4b77':e.type==='tank'", "e.type==='boss'?'#ff4b77':e.type==='rift'?'#c06cff':e.type==='tank'"]
 ];
 for(const [from,to] of edits)if(html.includes(from))html=html.replace(from,to);
 return html;
}
self.addEventListener('fetch',event=>{
 const request=event.request,url=new URL(request.url);
 if(request.method!=='GET'||url.origin!==self.location.origin)return;
 if(request.mode==='navigate'||url.pathname.endsWith('/index.html')||url.pathname==='/'){
  event.respondWith(fetch(request).then(response=>{
   if(!response.ok)return response;
   return response.text().then(text=>new Response(integrateRiftWarden(text),{status:response.status,statusText:response.statusText,headers:new Headers(response.headers)}));
  }).catch(()=>caches.match('./index.html').then(response=>response?response.text().then(text=>new Response(integrateRiftWarden(text),{headers:{'Content-Type':'text/html; charset=utf-8'}})):Response.error()));
  return;
 }
 event.respondWith(caches.match(request).then(cached=>cached||fetch(request)));
});
