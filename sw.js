// Each push is just a nudge: read the game and show the forfeits this phone has not shown yet
const URL_='https://firestore.googleapis.com/v1/projects/wc-2026-score-predictor/databases/(default)/documents/pubdraw/state?key=AIzaSyBTSlVrSd_w97EKRUGfuNVZ5IoZlyzVyAY';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
self.addEventListener('push',e=>e.waitUntil((async()=>{
 const c=await caches.open('pubdraw'),r=await c.match('shown'),shown=r?await r.json():[];let items=[],test=false;
 try{const j=await (await fetch(URL_,{cache:'no-store'})).json(),s=JSON.parse(j.fields.json.stringValue);test=s.ping&&Math.abs(Date.now()-s.ping.ts)<12e4;items=s.q.filter(q=>!q.done&&!shown.includes(q.id)&&Date.now()-(q.ts||0)<10*6e4).slice(-4)}catch(x){}
 const o={icon:'icon-192.png',badge:'icon-192.png',vibrate:[300,120,300]};
 if(!items.length&&test)return self.registration.showNotification('Test',{...o,tag:'test',renotify:true,body:'Notifications are working. Forfeits will show up like this.'});
 if(!items.length)return self.registration.showNotification('Pub draw',{...o,tag:'any',renotify:true,body:'There is a new forfeit. Open the game to see it.'});
 await c.put('shown',new Response(JSON.stringify([...shown,...items.map(q=>q.id)].slice(-200))));
 for(const q of items)await self.registration.showNotification(q.k==='all'?'Everyone!':'Forfeit: '+q.n,{...o,tag:q.id,body:q.t});
})()));
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>l.length?l[0].focus():clients.openWindow('./')))});
