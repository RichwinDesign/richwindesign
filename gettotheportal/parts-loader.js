/* RichwinDesign – stream the original Godot Web export from GitHub Pages parts. */
(() => {
  'use strict';
  const base = new URL('./', document.currentScript.src);
  const files = {"index.wasm":[{"path":"parts/index.wasm.00.bin","size":5000000},{"path":"parts/index.wasm.01.bin","size":10000000},{"path":"parts/index.wasm.02.bin","size":10000000},{"path":"parts/index.wasm.03.bin","size":10000000},{"path":"parts/index.wasm.04.bin","size":4509339}],"index.pck":[{"path":"parts/index.pck.00.bin","size":10000000},{"path":"parts/index.pck.01.bin","size":10000000},{"path":"parts/index.pck.02.bin","size":10000000},{"path":"parts/index.pck.03.bin","size":10000000},{"path":"parts/index.pck.04.bin","size":10000000},{"path":"parts/index.pck.05.bin","size":10000000},{"path":"parts/index.pck.06.bin","size":10000000},{"path":"parts/index.pck.07.bin","size":10000000},{"path":"parts/index.pck.08.bin","size":6441412}]};
  const realFetch = window.fetch.bind(window);
  const matches = new Map(Object.keys(files).map(name=>[new URL(name,base).href,name]));
  window.fetch = function(input, init) {
    const url = new URL(input instanceof Request ? input.url : input,base);
    const name = matches.get(url.origin+url.pathname);
    if (!name) return realFetch(input,init);
    const parts=files[name];
    const total=parts.reduce((n,p)=>n+p.size,0);
    let next=0;
    let scheduled=0;
    const pending=[];
    const controller=new AbortController();
    const signal=init?.signal || (input instanceof Request ? input.signal : undefined);
    if (signal?.aborted) controller.abort(signal.reason);
    else signal?.addEventListener('abort',()=>controller.abort(signal.reason),{once:true});
    // Load up to LOOKAHEAD parts in parallel, but hand them to the engine strictly in order.
    const LOOKAHEAD=3;
    const load=async part=>{
      const response=await realFetch(new URL(part.path,base),{signal:controller.signal});
      if(!response.ok) throw new Error('Spieldatei fehlt: '+part.path+' ('+response.status+')');
      const data=new Uint8Array(await response.arrayBuffer());
      if(data.byteLength!==part.size) throw new Error('Unvollständige Spieldatei: '+part.path);
      return data;
    };
    const fill=()=>{
      while(pending.length<LOOKAHEAD && scheduled<parts.length){
        const job=load(parts[scheduled++]);
        job.catch(()=>{});
        pending.push(job);
      }
    };
    const stream = new ReadableStream({
      async pull(target) {
        if(next===parts.length){target.close();return;}
        fill();
        const job=pending.shift();
        next++;
        try{
          target.enqueue(await job);
          fill();
          if(next===parts.length) target.close();
        }catch(e){controller.abort(e);target.error(e);}
      },
      cancel(reason){controller.abort(reason);}
    });
    return Promise.resolve(new Response(stream,{status:200,headers:{
      'Content-Type':name.endsWith('.wasm')?'application/wasm':'application/octet-stream',
      'Content-Length':String(total)
    }}));
  };
})();
