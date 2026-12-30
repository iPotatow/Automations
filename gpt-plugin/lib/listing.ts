import type { Plugin } from './catalog'
type Item=Plugin & {order:Record<string,number>, search:string}
let index:Promise<Item[]>|undefined
export async function fetchListing(params:URLSearchParams){
  const generation=params.get('generation')!
  index??=fetch('./data/'+generation+'/list.json').then(async r=>{
    if(!r.ok)throw Error()
    const items:Item[]=await r.json()
    return items.map(p=>({...p,generation,search:[p.id,p.name,p.description,p.summaryOriginal,p.developer,...p.categories,p.detailPreview].join(' ').toLowerCase()}))
  }).catch(err=>{index=undefined;throw err})
  const category=params.get('category')!,status=params.get('status')
  const words=(params.get('q')||'').trim().toLowerCase().split(/\s+/)
  const rows=(await index).filter(p=>p.availability===params.get('availability') &&
    (status==='all'||p.translationStatus===status) &&
    (category==='全部插件'||p.categories.includes(category)) &&
    words.every(w=>p.search.includes(w)))
  if(category!=='全部插件')rows.sort((a,b)=>a.order[category]-b.order[category])
  const pages=Math.max(1,Math.ceil(rows.length/24))
  const page=Math.min(pages,Number(params.get('page'))||1)
  return {items:rows.slice((page-1)*24,page*24),total:rows.length,page,pages}
}
