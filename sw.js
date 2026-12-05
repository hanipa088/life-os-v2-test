importScripts('./preview-store.js');
const files=['./','index.html','app.js','styles.css','manifest.webmanifest','preview-store.js','voice-test.html','icon.svg','icon-192.png','icon-512.png','apple-touch-icon.png','voice/panel.js','voice/worker.js','voice/silero.js','voice/ort.js','voice/manifest.json'];
const shell=previewStore('shell');
const urls=files.map(p=>new URL(p,self.registration.scope).href);
self.addEventListener('install',event=>event.waitUntil((async()=>{
  for(const url of urls){
    const res=await fetch(url,{cache:'reload'});if(!res.ok)throw Error('Missing app asset');
    await shell.put(url,res);
  }
  await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET')return;
  const url=new URL(event.request.url);url.search='';url.hash='';
  if(urls.includes(url.href))event.respondWith(shell.match(url.href).then(hit=>hit || fetch(event.request)));
});

