import {readFileSync as read,writeFileSync as write,mkdirSync,rmSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const m=JSON.parse(read('../data/manifest.json'))
assert.match(m.id,/^[a-f0-9]{64}$/)
const plugins=new Map()
let count=0
for(const part of m.parts){
  assert(part.path.startsWith('data/exports/'+m.id+'/') && /^\d{4}\.json$/.test(part.path.slice(78)))
  const bytes=read('../'+part.path)
  assert.equal(createHash('sha256').update(bytes).digest('hex'),part.sha256)
  const rows=JSON.parse(bytes)
  assert.equal(rows.length,part.rows)
  count+=rows.length
  for(const {id,categoryId,ordinal,payload} of rows){
    assert.match(id,/^plugin_[A-Za-z0-9_-]+$/)
    assert(payload.id===id && payload.officialUrl==='https://chatgpt.com/plugins/'+id && m.categories[categoryId])
    if(!plugins.has(id)){
      const {name,description,developer,availability,translationStatus,officialUrl,summaryOriginal,longDescription,longDescriptionOriginal,information,checkedAt,contentStatus,icon}=payload
      plugins.set(id,{id,name,description,developer,availability,translationStatus,officialUrl,summaryOriginal,longDescription,longDescriptionOriginal,information,checkedAt,contentStatus,icon,categories:[],order:{}})
    }
    const p=plugins.get(id)
    if(!p.categories.includes(m.categories[categoryId])) p.categories.push(m.categories[categoryId])
    p.order[m.categories[categoryId]]=ordinal
  }
}
assert.equal(count,m.rows)
assert.equal(plugins.size,m.stats.total)
const all=[...plugins.values()],active=all.filter(p=>p.availability==='active')
const translated=active.filter(p=>p.translationStatus==='translated').length
const categories=m.categories.map((name,i)=>({name,kind:i<3?'collection':'category',count:active.filter(p=>p.categories.includes(name)).length}))
const generation=m.id
rmSync('public/data',{recursive:true,force:true})
const dir='public/data/'+generation
mkdirSync(dir,{recursive:true})
function save(file,data){write(file+'.json',JSON.stringify(data))}
save('public/data/meta',{ready:true,generation,generatedAt:m.generatedAt,sourceCommit:process.env.SOURCE_COMMIT||'',categories,stats:{total:active.length,translated,pending:active.length-translated,missing:all.length-active.length,archived:all.length}})
const list=[]
for(let i=0;i<all.length;i+=48){
  const chunk=all.slice(i,i+48)
  save(dir+'/'+i,chunk.map(({icon,...rest})=>rest))
  for(const {id,name,description,developer,availability,translationStatus,categories,order,summaryOriginal,longDescription,longDescriptionOriginal} of chunk){
    list.push({id,name,description,developer,availability,translationStatus,categories,order,summaryOriginal,part:i,detailPreview:(longDescription||longDescriptionOriginal||'').slice(0,160),detailPreviewLanguage:longDescription?'zh':'en'})
  }
}
save(dir+'/list',list)
console.log({total:list.length,active:active.length,translated})

if(process.env.FETCH_ICONS==='1'){
  const {default:sharp}=await import('sharp')
  const {existsSync,copyFileSync}=await import('node:fs')
  mkdirSync('.icons',{recursive:true})
  mkdirSync('public/data/icons',{recursive:true})
  let next=0,success=0
  const deadline=Date.now()+15*60*1000
  async function worker(){
    while(next<all.length){
      const {id,icon}=all[next++]
      if(!icon)continue
      try{
        const url=new URL(icon)
        if(url.origin!=='https://files.openai.com'||url.pathname!=='/content')continue
        const key=createHash('sha256').update(url.searchParams.get('id')||icon).digest('hex')
        const cache='.icons/'+key+'.webp'
        if(!existsSync(cache)){
          if(Date.now()>deadline)continue
          const res=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(8000)})
          if(!res.ok||!/^image\/(png|jpeg|webp|gif|avif)/.test(res.headers.get('content-type')||''))continue
          let bytes=0
          const chunks=[]
          for await(const chunk of res.body){
            bytes+=chunk.length
            if(bytes>4000000)throw Error()
            chunks.push(chunk)
          }
          const img=await sharp(Buffer.concat(chunks),{limitInputPixels:16000000}).resize(96,96,{fit:'inside'}).webp().toBuffer()
          write(cache,img)
        }
        copyFileSync(cache,'public/data/icons/'+id+'.webp')
        success++
      }catch{ /* Missing icons fall back to the first letter. */ }
    }
  }
  await Promise.all(Array.from({length:6},worker))
  console.log({icons:success})
}
