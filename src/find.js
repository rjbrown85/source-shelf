export const books=[
 {title:'Solar Story: How One Community Lives Alongside the World’s Biggest Solar Plant',author:'Allan Drummond',publisher:'Farrar, Straus and Giroux',date:'2020',isbn:'9780374308995'},
 {title:'Electrical Wizard: How Nikola Tesla Lit Up the World',author:'Elizabeth Rusch',publisher:'Candlewick Press',date:'2015',isbn:'9780763679798'},
 {title:'Electrical Wizard: How Nikola Tesla Lit Up the World',author:'Elizabeth Rusch',publisher:'Candlewick Press',date:'2013',isbn:'9780763658557'}
]
const names={'eia.gov':'U.S. Energy Information Administration','nationalgeographic.com':'National Geographic','kids.nationalgeographic.com':'National Geographic Kids','kids.britannica.com':'Britannica Kids','britannica.com':'Encyclopaedia Britannica','nasa.gov':'NASA','ducksters.com':'Ducksters','youtube.com':'YouTube','youtu.be':'YouTube','vimeo.com':'Vimeo','khanacademy.org':'Khan Academy','getepic.com':'Epic','wikipedia.org':'Wikipedia','worldbookonline.com':'World Book Online','wonderopolis.org':'Wonderopolis','newsela.com':'Newsela','britannica.school':'Britannica School','bbc.com':'BBC','bbc.co.uk':'BBC','sciencekids.co.nz':'Science Kids','kidshealth.org':'Nemours KidsHealth','brainpop.com':'BrainPOP','toddleapp.cn':'Toddle'}
export function url(raw){
 if(!raw.trim())return ''
 try{
 const u=new URL(/^[\w+.-]+:/.test(raw)?raw:'https://'+raw.trim())
 if(!/^https?:$/.test(u.protocol)||u.username||u.password||!u.hostname.includes('.')||/(\.local|\.localhost|\.\d+)$/i.test(u.hostname))return ''
 for(const k of [...u.searchParams.keys()])if(/^utm_|^fbclid$|^gclid$/i.test(k))u.searchParams.delete(k)
 return u.href
 }catch{return ''}
}
export function suggest(link){
 const u=new URL(link),host=u.hostname.replace(/^www\./,'')
 let site=names[Object.keys(names).find(k=>k===host||host.endsWith('.'+k))]||host
 let part=u.pathname.split('/').filter(Boolean).pop()||''
 try{part=decodeURIComponent(part)}catch{}
 let title=part.replace(/\.(html?|aspx?|php|pdf)$/i,'').replace(/[-_+]+/g,' ').replace(/\s+\d{5,}$/,'').trim()
 if(/^(index|home|watch|default|\d+)$/i.test(title)||site==='YouTube'||(!title.includes(' ')&&/\d/.test(title)))title=''
 title=title.replace(/\b[a-z]/g,(m,i)=>i&&/^(a|an|the|to|for|on|in|at|by|and|of|or|with)\b/.test(title.slice(i))?m:m.toUpperCase())
 const s={title,site,url:link}
 if(host==='eia.gov'&&u.pathname.startsWith('/kids/'))Object.assign(s,{site:'Energy Kids',publisher:'U.S. Energy Information Administration'})
 return s
}
const tidy=v=>typeof v==='string'?v.replace(/\s+/g,' ').trim().slice(0,500):''
export function extract(html='',text=''){
 // Inert template. No imported node is attached to the page.
 const box=document.createElement('template')
 box.innerHTML=html.slice(0,4000000)
 const root=box.content
 const meta=(...keys)=>keys.map(k=>tidy(root.querySelector('meta[name="'+k+'" i],meta[property="'+k+'" i]')?.content)).find(Boolean)||''
 let objects=[]
 for(const tag of root.querySelectorAll('script[type="application/ld+json"]')){
 try{const data=JSON.parse(tag.textContent);objects.push(...[data].flat().flatMap(d=>d?.['@graph']||d))}catch{}
 }
 let article=objects.find(o=>/Article|Posting|VideoObject|Report/.test(o?.['@type']))||objects.find(o=>o?.headline)||{}
 const person=o=>tidy(o?.name||o)
 const authors=[article.author].flat().map(person).filter(Boolean).join('; ')
 const lines=text.split(/\r?\n/).map(tidy).filter(Boolean).slice(0,70)
 const authorLabel=/^(?:by|written by|author|av|författare|skribent|글쓴이|작성자|기자|作者|撰文)[：:\s]+/i
 const dateLabel=/^(?:last updated|published(?: on)?|posted|updated|date|publicerad(?: den)?|uppdaterad|datum|发布日期|发布时间|发表时间|日期|게시일|작성일|등록일)[：:\s]+/i
 const by=lines.find(l=>authorLabel.test(l)&&l.length<95)
 const published=lines.find(l=>dateLabel.test(l)&&l.length<65)
 const first=lines.find(l=>l.length>=2&&l.length<140&&!authorLabel.test(l)&&!dateLabel.test(l)&&!/^(menu|search|skip |sign |home$|advertisement)/i.test(l))
 const link=url(meta('og:url')||root.querySelector('link[rel="canonical"]')?.getAttribute('href')||tidy(article.url))
 const site=meta('og:site_name')||tidy(article.isPartOf?.name)
 let title=tidy(article.headline)||meta('og:title','twitter:title')||tidy(root.querySelector('h1')?.textContent)||tidy(root.querySelector('title')?.textContent)||first||''
 if(site&&title.endsWith(site)&&title!==site)title=title.slice(0,-site.length).replace(/[\s|–—-]+$/,'')
 const author=authors||meta('author','byl','citation_author')||tidy(root.querySelector('[rel="author"],[itemprop="author"]')?.textContent)||by||''
 const date=tidy(article.datePublished||article.uploadDate)||meta('article:published_time','date','citation_publication_date','datePublished')||tidy(root.querySelector('time[datetime]')?.getAttribute('datetime'))||published||''
 return Object.fromEntries(Object.entries({title,site,url:link,author:author.replace(authorLabel,''),publisher:person(article.publisher),date:date.replace(dateLabel,'').split(/T\d\d:/)[0]}).filter(([,v])=>v))
}
async function request(address,signal,asJSON=false){
 const res=await fetch(address,{mode:'cors',credentials:'omit',referrerPolicy:'no-referrer',signal})
 if(!res.ok||Number(res.headers.get('content-length'))>6000000)throw Error('Unavailable')
 return asJSON?res.json():res.text()
}
export async function webpage(link,signal){
 const host=new URL(link)
 if(suggest(link).site==='YouTube'){
 const data=await request('https://www.youtube.com/oembed?format=json&url='+encodeURIComponent(link),signal,true)
 return {title:tidy(data.title),site:'YouTube',author:tidy(data.author_name)}
 }
 if(host.protocol!=='https:'||host.port)return {}
 const {url:ignored,...details}=extract(await request(link,signal))
 return details
}
const cache=new Map()
let last=0
export async function search(q,signal){
 const isbn=q.replace(/[\s-]/g,'')
 const query=/^(\d{9}[\dxX]|\d{13})$/.test(isbn)?'isbn:'+isbn:q
 if(cache.has(query))return cache.get(query)
 if(Date.now()-last<1100)throw Error('Wait a moment and search again.')
 last=Date.now()
 const result=await request('https://openlibrary.org/search.json?q='+encodeURIComponent(query)+'&fields=key,title,author_name,editions,editions.key,editions.title,editions.publisher,editions.publish_date,editions.isbn&limit=6',signal,true)
 const found=result.docs.map(work=>{
 let ed=work.editions?.docs?.[0]||{}
 return {title:tidy(ed.title||work.title).replace(/\s+:/g,':'),author:(work.author_name||[]).slice(0,5).map(tidy).join('; '),publisher:tidy(ed.publisher?.[0]),date:ed.publish_date?.[0]?.match(/\d{4}/)?.[0]||'',isbn:ed.isbn?.find(n=>n.length===13)||ed.isbn?.[0]||''}
 }).filter(b=>b.title)
 cache.set(query,found)
 return found
}
