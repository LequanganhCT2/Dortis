// Text role is semantic, shared by both devices, and does not alter geometry.
export const TEXT_ROLES=[['title','Tiêu đề chính'],['eyebrow','Biệt hiệu'],['subtitle1','Tiêu đề phụ 1'],['subtitle2','Tiêu đề phụ 2'],['subtitle3','Tiêu đề phụ 3'],['body','Mô tả'],['note','Chữ trang trí'],['button','Nút']]
export const ROLE_LABELS=Object.fromEntries(TEXT_ROLES)
export const validTextRole=role=>TEXT_ROLES.some(([id])=>id===role)
const safe=id=>typeof id==='string'&&/^[a-zA-Z0-9:_-]{1,128}$/.test(id)
export const roleKey=(section,id)=>safe(section)&&safe(id)?'role/'+section+'/'+id:null
export function defaultRole(item){
 if(!item)return null
 const kind=item.kind||(/^image:\d+$/.test(item.id)?'image':item.id)
 if(kind==='image'||kind==='shape')return kind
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
