import {esc} from './mla.js'
export const keys='kind title author group date publisher site access page notes url entry style step id'.split(' ')
export function validLink(url){
 try{const u=new URL(url);return /^https?:\/\//i.test(url)&&!/\s/.test(url)&&!!u.hostname&&!u.username&&!u.password}catch{return false}
}
// The only text rendered or exported is the student's entry.
// Preserve literal stars in URLs.
export function runs(s){
 return (s.entry||'').split(/(https?:\/\/[^\s]+|\*[^*\n]+\*)/gi).filter(Boolean).map(v=>
  v.length>2&&v.startsWith('*')&&v.endsWith('*')?[v.slice(1,-1),true]:[v,false])
}
export const citation=s=>runs(s).map(([v,i])=>i?'<i>'+esc(v)+'</i>':esc(v)).join('')
// Fixed teaching examples. Each phrase points to a cue students can select.
const examples={
 MLA:{
 website:[['ma','Park, Mina.'],['mt','“How Wind Moves.”'],['ms','*Science Lab*,'],['md','8 May 2024,'],['ml','example.org/wind. Accessed 15 May 2024.']],
 book:[['ma','Park, Mina.'],['mb','*The Story of Wind*.'],['my','Field Press, 2024.']],
 report:[['ma','Park, Mina.'],['mb','*Wind Power in Cities*.'],['my','Field Press, 2024.']],
 video:[['mv','“How Wind Moves.”'],['upload','*YouTube*, uploaded by Science Lab,'],['md','8 May 2024,'],['ml','youtu.be/example.']],
 image:[['ma','Park, Mina.'],['mb','*Turbines at Dusk*.'],['md','8 May 2024.'],['ms','*Science Lab*,'],['ml','example.org/turbines.']],
 interview:[['ma','Park, Mina.'],['inter','Personal interview. 8 May 2024.']]
 },
 APA:{
 website:[['aa','Park, M.'],['ad','(2024, May 8).'],['at','*How wind moves*.'],['as','Science Lab.'],['al','https://example.org/wind']],
 book:[['aa','Park, M.'],['ay','(2024).'],['at','*The story of wind*.'],['pub','Field Press.']],
 report:[['aa','Park, M.'],['ay','(2024).'],['at','*Wind power in cities*.'],['pub','Field Press.']],
 video:[['channel','Science Lab.'],['ad','(2024, May 8).'],['at','*How wind moves*'],['videoTag','[Video]. YouTube.'],['al','https://youtu.be/example']],
 image:[['aa','Park, M.'],['ad','(2024, May 8).'],['at','*Turbines at dusk*'],['imgTag','[Photograph].'],['as','Science Lab.'],['al','https://example.org/turbines']],
 interview:[['person','(M. Park, personal communication, May 8, 2024)']]
 }
}
export function model(s,writing=false){
 const base=examples[s.style][s.kind]
 if(!writing||s.kind==='interview')return base
 const m=base.map(part=>part.slice())
 // Use alternate sample phrases when a byline or date is absent.
 // Never put the student's metadata in the example.
 if(s.kind!=='video'){
 if(!s.author){
 m.shift()
 if(s.style==='APA')m.unshift(...m.splice(1,1))
 }else if(s.group)m[0]=['group','Wind Research Center.']
 }
 if(!s.date){
 const i=m.findIndex(([key])=>['ay','ad','md','my'].includes(key))
 if(i>=0){
 if(s.style==='APA')m[i]=['noDate','(n.d.).']
 else if(m[i][0]==='my')m[i]=['pub','Field Press.']
 else m.splice(i,1)
 }
 }
 return m
}
const normal=v=>(v||'').toLowerCase().normalize('NFKC').replace(/[^\p{L}\p{N}]/gu,'')
export function check(s){
 const {kind,author='',title='',date='',site='',publisher='',url=''}=s
 const apa=s.style==='APA',talk=kind==='interview',video=kind==='video',web=kind==='website',book=['book','report'].includes(kind)
 const parts=runs(s),raw=parts.map(([v])=>v).join('').trim(),text=normal(raw)
 const italic=normal(parts.filter(([,i])=>i).map(([v])=>v).join(' '))
 const year=date.match(/\d{4}/)?.[0],name=author.trim().split(/\s+/),family=author.includes(',')?author.split(',')[0]:name.at(-1)
 const who=video||s.group?author:family
 const where=v=>normal(v)?text.indexOf(normal(v)):-1
 const issues=new Set(),hint=k=>issues.add(k)
 const missing=(v,k)=>{if(v&&where(v)<0)hint('missing|'+k)}
 if([model(s),model(s,true)].some(m=>normal(m.map(a=>a[1]).join(' '))===text))hint('same')
 if(parts.some(([v,i])=>!i&&!/^https?:/i.test(v)&&v.includes('*')))hint('pair')
 missing(who,video?'Channel or uploader':talk?'Person you interviewed':'author')
 if(where(who)>=0&&!video&&!s.group&&name.length>=2&&/^[\p{L}' -]+$/u.test(family)&&/^[a-z]/i.test(family)&&!(talk&&apa)){
 const start=raw.split(',')[0]
 if(normal(start)!==normal(family)||!raw.includes(',')||(apa&&!/^\s*\p{L}\./u.test(raw.split(',')[1]||'')))hint(apa?'aa':'ma')
 }
 if(year&&!text.includes(year))hint('missing|'+(talk?'Interview date':book?'Year published':'Date published'))
 if(talk){
 if(apa&&!/^\(.+personal communication,.+\)$/i.test(raw))hint('person')
 if(!apa&&!/personal interview\./i.test(raw))hint('inter')
 return [...issues]
 }
 missing(title,'title')
 if(site&&!(apa&&normal(site)===normal(author)))missing(site,'Website name')
 if(publisher&&normal(publisher)!==normal(apa?author:site))missing(publisher,'publisher')
 if(apa){
 if(!date&&!/\(n\.d\.\)\./i.test(raw))hint('noDate')
 if(year&&!new RegExp('\\('+year+'(?:, [^)]*)?\\)\\.').test(raw))hint(book?'ay':'ad')
 if(video&&!/\[video\]\./i.test(raw))hint('videoTag')
 if(kind==='image'&&!/\[.+?\]\./.test(raw))hint('imgTag')
 if(!italic.includes(normal(title)))hint('at')
 if(url&&!raw.endsWith(url))hint('al')
 }else{
 if(video&&!/uploaded by /i.test(raw))hint('upload')
 if((web||video)&&!/[“"][^”"]+[.?!][”"]/.test(raw))hint(web?'mt':'mv')
 if((web||video)&&!italic.includes(normal(site)))hint(web?'ms':'upload')
 if(!web&&!video&&!italic.includes(normal(title)))hint('mb')
 if(url&&!raw.includes(url.replace(/^https?:\/\//i,'').replace(/\/$/,'')))hint('ml')
 }
 if(!/[.!?]$/.test(raw)&&!(apa&&url))hint('end')
 const pos=where(title),time=year?where(year):raw.includes('(n.d.)')?where('nd'):-1
 if(!author&&pos>0)hint('noAuthor')
 if(author&&(apa||!video)&&where(who)>0&&!author.includes(';'))hint('order')
 if(pos>=0&&time>=0&&((apa&&author)?time>pos:time<pos))hint('order')
 if(!apa&&video&&pos>0)hint('order')
 if(site&&where(site)>0&&where(site)<pos)hint('order')
 return [...issues]
}
