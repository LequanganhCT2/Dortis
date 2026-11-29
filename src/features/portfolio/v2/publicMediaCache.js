// Only reuse signed URLs for the currently verified public publication.
// No private draft data is stored. Never extend a URL beyond its actual lifetime.
const PREFIX='dortis:public-media:v1:'
export const MEDIA_CACHE_TTL=45*60*1000
function manifest(paths){return [...new Set(paths.filter(p=>typeof p==='string'&&p))].sort()}
export function readPublicMediaCache(storage,id,version,paths,now=Date.now()){
 try{
  if(!version)return null
  const cached=JSON.parse(storage.getItem(PREFIX+id)||'null')
  if(!cached||cached.version!==version||!Number.isFinite(cached.until)||cached.until<=now||cached.until>now+MEDIA_CACHE_TTL)return null
  const expected=manifest(paths)
  if(JSON.stringify(cached.paths)!==JSON.stringify(expected)||!cached.urls)return null
  const entries=expected.map(p=>[p,cached.urls[p]])
  if(entries.some(([,u])=>typeof u!=='string'||!u.startsWith('https://')))return null
  return Object.fromEntries(entries)
 }catch{return null}
}
export function writePublicMediaCache(storage,id,version,paths,urls,now=Date.now()){
 try{
  const expected=manifest(paths)
  if(!version||expected.some(p=>typeof urls[p]!=='string'||!urls[p].startsWith('https://')))return
  storage.setItem(PREFIX+id,JSON.stringify({version,paths:expected,urls:Object.fromEntries(expected.map(p=>[p,urls[p]])),until:now+MEDIA_CACHE_TTL}))
 }catch{}
}
export function clearPublicMediaCache(storage,id){try{storage.removeItem(PREFIX+id)}catch{}}
export function mediaLoadingPolicy(sectionIndex,linkedIndex=-1){
 const eager=sectionIndex<2||(linkedIndex>=0&&Math.abs(sectionIndex-linkedIndex)<=1)
 return {loading:eager?'eager':'lazy',priority:eager?'auto':'low'}
}
