// Keep the existing localStorage list readable. Larger payloads and versions live here.
const DraftStore = (() => {
  let connection;
  function open() {
    if (!connection) connection = new Promise((resolve,reject)=>{
      const request=indexedDB.open('xiaodian-director',1);
      request.onupgradeneeded=()=>{
        request.result.createObjectStore('drafts');
        request.result.createObjectStore('versions');
      };
      request.onsuccess=()=>resolve(request.result);
      request.onerror=()=>reject(request.error);
    });
    return connection;
  }

  async function transaction(name,mode,work) {
    const db=await open();
    return new Promise((resolve,reject)=>{
      const tx=db.transaction(name,mode);
      tx.onabort=()=>reject(tx.error);
      const request=work(tx.objectStore(name));
      tx.oncomplete=()=>resolve(request?.result);
    });
  }

  const read=(name,id)=>transaction(name,'readonly',store=>store.get(id));
  function archive(snapshot) {
    const version=structuredClone({...snapshot,pendingPromo:null,savedAt:Date.now(),targetStep:4});
    return transaction('versions','readwrite',store=>{
      const request=store.get(version.id);
      request.onsuccess=()=>{
        const history=request.result||[];
        const index=history.findIndex(v=>version.demoVersion ? v.demoVersion===version.demoVersion : v.composition.videoUrl===version.composition.videoUrl);
        if(index<0)history.unshift(version);
        else history[index]={...version,savedAt:history[index].savedAt};
        store.put(history.slice(0,5),version.id);
      };
    });
  }
  return {
    archive,
    versions:id=>read('versions',id),
    get:id=>read('drafts',id),
    put:snapshot=>transaction('drafts','readwrite',store=>store.put(snapshot,snapshot.id)),
    remove:id=>Promise.all(['drafts','versions'].map(name=>transaction(name,'readwrite',store=>store.delete(id))))
  };
})();
