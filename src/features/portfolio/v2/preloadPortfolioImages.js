// Bounded image preparation before first paint. No new network API or storage writes.
export function prepareImage(url,{signal,timeout=15000}={}){
 return new Promise(resolve=>{
  if(signal?.aborted){resolve(false);return}
  const image=new Image()
  let done=false
  const finish=ok=>{
   if(done)return
   done=true;clearTimeout(timer);signal?.removeEventListener('abort',abort)
   image.onload=null;image.onerror=null
   if(!ok)image.removeAttribute('src')
   resolve(ok)
  }
  const abort=()=>finish(false)
  const timer=setTimeout(abort,timeout)
  signal?.addEventListener('abort',abort,{once:true})
  image.decoding='async'
  image.onload=async()=>{
   try{if(typeof image.decode==='function')await image.decode();finish(image.naturalWidth>0)}
   catch{finish(false)}
  }
  image.onerror=()=>finish(false)
  image.src=url
 })
}
export async function preloadPortfolioImages(urls,{signal,concurrency=4,onProgress=()=>{},load=prepareImage,timeout=45000}={}){
 const queue=[...new Set(urls.filter(Boolean))]
 const controller=new AbortController()
 const abort=()=>controller.abort()
 if(signal?.aborted)abort()
 else signal?.addEventListener('abort',abort,{once:true})
 const timer=setTimeout(abort,timeout)
 let next=0,completed=0,failed=0
 const report=()=>onProgress({total:queue.length,completed,failed})
 try{
  report()
  async function worker(){
   while(next<queue.length&&!controller.signal.aborted){
    const url=queue[next++]
    let ok=false
    try{ok=await load(url,{signal:controller.signal})}catch{}
    if(!ok)failed++
    completed++
    if(!signal?.aborted)report()
   }
  }
  await Promise.all(Array.from({length:Math.min(queue.length,Math.max(1,concurrency))},worker))
  // A stalled connection must not leave the portfolio blocked indefinitely.
  failed+=queue.length-completed
  completed=queue.length
  if(!signal?.aborted)report()
  return {total:queue.length,completed,failed}
 }finally{clearTimeout(timer);signal?.removeEventListener('abort',abort)}
}
