// Convert the complete original SVG into one bounded static bitmap.
export function silkBitmapSize(width,height){
 const w=Math.max(1,Math.round(width)),h=Math.max(1,Math.round(height))
 const scale=Math.min(1,4096/w,8192/h,Math.sqrt(8000000/(w*h)))
 return {width:Math.max(1,Math.floor(w*scale)),height:Math.max(1,Math.floor(h*scale))}
}
export function rasterizeSilk(svg,canvas,width,height,{signal,timeout=8000}={}){
 return new Promise(resolve=>{
  if(!svg||!canvas||signal?.aborted){resolve(false);return}
  let url
  try{
   const size=silkBitmapSize(width,height),copy=svg.cloneNode(true)
   copy.setAttribute('xmlns','http://www.w3.org/2000/svg')
   copy.setAttribute('width',String(size.width));copy.setAttribute('height',String(size.height))
   copy.removeAttribute('class')
   const originals=svg.querySelectorAll('.pt-silk-stage__fabric')
   copy.querySelectorAll('.pt-silk-stage__fabric').forEach((group,i)=>group.setAttribute('opacity',getComputedStyle(originals[i]).opacity))
   url=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(copy)],{type:'image/svg+xml;charset=utf-8'}))
   const image=new Image()
   let done=false
   const finish=ok=>{
    if(done)return
    done=true;clearTimeout(timer);signal?.removeEventListener('abort',abort)
    image.onload=null;image.onerror=null;URL.revokeObjectURL(url)
    resolve(ok)
   }
   const abort=()=>finish(false)
   const timer=setTimeout(abort,timeout)
   signal?.addEventListener('abort',abort,{once:true})
   image.onload=()=>{
    if(done)return
    try{
     const context=canvas.getContext('2d')
     if(!context){finish(false);return}
     canvas.width=size.width;canvas.height=size.height
     context.drawImage(image,0,0,size.width,size.height);finish(true)
    }catch{finish(false)}
   }
   image.onerror=()=>finish(false)
   image.src=url
  }catch{if(url)URL.revokeObjectURL(url);resolve(false)}
 })
}
