// The legacy production worker clears CacheStorage on activation. Keep preview assets in IndexedDB.
function previewStore(store) {
  const opening = new Promise((resolve,reject)=>{
    const req=indexedDB.open('life-preview-assets-20261205',1);
    req.onupgradeneeded=()=>{req.result.createObjectStore('shell');req.result.createObjectStore('voice');};
    req.onsuccess=()=>resolve(req.result);
    req.onerror=()=>reject(req.error);
  });
  async function run(mode,issue) {
    const db=await opening;
    return new Promise((resolve,reject)=>{
      const tx=db.transaction(store,mode), req=issue(tx.objectStore(store));
      tx.oncomplete=()=>resolve(req.result);tx.onabort=()=>reject(tx.error);tx.onerror=()=>reject(tx.error);
    });
  }
  return {
    has: key=>run('readonly',s=>s.count(key)),
    async match(key){const v=await run('readonly',s=>s.get(key));return v?new Response(v.body,{headers:{'Content-Type':v.type}}):undefined;},
    async put(key,response){const body=await response.arrayBuffer(),type=response.headers.get('Content-Type') || 'application/octet-stream';await run('readwrite',s=>s.put({type,body},key));},
    clear: ()=>run('readwrite',s=>s.clear())
  };
}
