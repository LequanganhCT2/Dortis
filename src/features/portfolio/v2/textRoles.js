// Text role is semantic, shared by both devices, and does not alter geometry.
export const TEXT_ROLES=[['title','Tiêu đề chính'],['eyebrow','Biệt hiệu'],['body','Mô tả'],['note','Chữ trang trí'],['button','Nút']]
export const ROLE_LABELS=Object.fromEntries(TEXT_ROLES)
export const subtitleNumber=role=>{const m=typeof role==='string'&&role.match(/^subtitle([1-9]\d*)$/);return m&&Number.isSafeInteger(Number(m[1]))?Number(m[1]):0}
export const validTextRole=role=>TEXT_ROLES.some(([id])=>id===role)||subtitleNumber(role)>0
export function roleLabel(role){return subtitleNumber(role)?'Tiêu đề phụ '+subtitleNumber(role):ROLE_LABELS[role]||({image:'Ảnh',shape:'Hình khối'})[role]||'Chữ'}
export function nextSubtitleRole(roles=[]){
 const max=roles.reduce((n,role)=>Math.max(n,subtitleNumber(role)),0)
 if(max>=Number.MAX_SAFE_INTEGER)throw Error('Đã đạt giới hạn số tiêu đề phụ')
 return 'subtitle'+(max+1)
}
export function roleOptions(roles=[]){
 const subtitles=[...new Set([...roles.filter(r=>subtitleNumber(r)),nextSubtitleRole(roles)])].sort((a,b)=>subtitleNumber(a)-subtitleNumber(b))
 return [...TEXT_ROLES.slice(0,2),...subtitles.map(role=>[role,roleLabel(role)]),...TEXT_ROLES.slice(2)]
}
export const ADD_LAYER_TYPES=[['title','Tiêu đề chính'],['eyebrow','Biệt danh'],['subtitle','Tiêu đề phụ'],['body','Mô tả'],['text','Chữ'],['image','Ảnh'],['shape','Hình khối'],['button','Nút']]
export function creationSpec(request,existingRoles=[]){
 if(request==='subtitle'){const role=nextSubtitleRole(existingRoles);return {kind:'title',textRole:role}}
 if(request==='eyebrow')return {kind:'text',textRole:'eyebrow'}
 return {kind:request}
}
const safe=id=>typeof id==='string'&&/^[a-zA-Z0-9:_-]{1,128}$/.test(id)
export const roleKey=(section,id)=>safe(section)&&safe(id)?'role/'+section+'/'+id:null
export function defaultRole(item){
 if(!item)return null
 const kind=item.kind||(/^image:\d+$/.test(item.id)?'image':item.id)
 if(kind==='image'||kind==='shape')return kind
 if(validTextRole(item.textRole))return item.textRole
 if(kind==='title'||kind==='eyebrow'||kind==='button')return kind
 if(kind==='body'||kind==='text')return 'body'
 if(String(kind).startsWith('note:'))return 'note'
 return null
}
export function layerRole(item,section,records={}){
 const fallback=defaultRole(item)
 if(!fallback||fallback==='image'||fallback==='shape')return fallback
 const saved=records[roleKey(section,item.id)]
 return saved?.kind==='role'&&validTextRole(saved.role)?saved.role:fallback
}
export function roleRule(section,id,role){
 if(!roleKey(section,id)||!validTextRole(role))throw Error('Vai trò chữ không hợp lệ')
 return '.dv2 [data-text-section="'+section+'"][data-text-id="'+id+'"]{--dt-role:'+role+';}'
}
export function parseRoleRule(line){
 const m=line.match(/^\.dv2 \[data-text-section="([a-zA-Z0-9:_-]{1,128})"\]\[data-text-id="([a-zA-Z0-9:_-]{1,128})"\]\{--dt-role:([a-z0-9]+);\}$/)
 if(!m)return null
 if(!validTextRole(m[3]))throw Error('Vai trò chữ không hợp lệ')
 return {key:roleKey(m[1],m[2]),value:{kind:'role',role:m[3]}}
}
