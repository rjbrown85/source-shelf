import {date,esc} from './mla.js'

const months='January February March April May June July August September October November December'.split(' ')
export function apaDate(value='',personal=false){
 const text=date(value)
 const parts=text.match(/^(?:(\d{1,2}) )?([a-z]+)\.? (\d{4})$/i)
 if(!parts)return text||'n.d.'
 const month=months.find(m=>m.toLowerCase().startsWith(parts[2].toLowerCase()))
 if(!month)return text
 const day=month+(parts[1]?' '+Number(parts[1]):'')
 return personal?day+', '+parts[3]:parts[3]+', '+day
}
function person(raw){
 const [family,given='']=raw.includes(',')?raw.split(',').map(p=>p.trim()):[raw.split(/\s+/).at(-1),raw.split(/\s+/).slice(0,-1).join(' ')]
 const initials=given.split(/\s+/).filter(Boolean).map(n=>n.split('-').map(p=>p?p[0].toUpperCase()+'.':'').join('-')).join(' ')
 return {family,initials,full:[family,initials].filter(Boolean).join(', ')}
}
const people=s=>(s.author||'').split(/[;；]/).map(p=>p.trim()).filter(Boolean).map(person)
function author(s,short=false){
 if(s.org||s.channel)return s.org||s.channel
 const list=people(s)
 if(!list.length)return ''
 if(short)return list.length>=3?list[0].family+' et al.':list.map(p=>p.family).join(' & ')
 const names=list.map(p=>p.full)
 if(names.length>20)return names.slice(0,19).join(', ')+', … '+names.at(-1)
 return names.length===1?names[0]:names.slice(0,-1).join(', ')+', & '+names.at(-1)
}
const year=s=>s.date?.match(/\d{4}/)?.[0]||'n.d.'
const period=v=>/[.!?]$/.test(v)?v:v+'.'
const same=(a,b)=>a?.trim().toLowerCase()===b?.trim().toLowerCase()
// Only change the displayed title. The student can correct proper names independently.
export function sentence(s){
 if(s.apaTitle)return s.apaTitle
 const text=s.title||''
 // The class collection has known proper names. Keep them intact in the reference.
 if(text==='Electrical Wizard: How Nikola Tesla Lit Up the World')return 'Electrical wizard: How Nikola Tesla lit up the world'
 return text.replace(/[A-Za-z]+(?:[’'][A-Za-z]+)*/g,(w,i)=>{
 const before=text.slice(0,i)
 if(!/\p{L}|\d/u.test(before)||/[:!?–—]\s*["“‘']?\s*$/.test(before))return w[0].toUpperCase()+w.slice(1)
 if(/^[A-Z][a-z]+(?:[’'][a-z]+)?$/.test(w)&&!/[\p{L}]/u.test(text.slice(i-1,i))&&!/\d/.test(text[i+w.length]||''))return w.toLowerCase()
 return w
 })
}
export function key(s){
 const a=author(s),title=(s.title||'').replace(/^(the|an|a)\s+/i,'')
 return a?a+' '+(year(s)==='n.d.'?'0000':year(s))+' '+title:title
}
export function inline(s){
 if(s.kind==='interview'){
 const p=people(s)[0]
 return '('+(p?[p.initials,p.family].filter(Boolean).join(' '):s.title)+', personal communication, '+apaDate(s.date,true)+')'
 }
 const page=s.page?.trim()
 return '('+(author(s,true)||s.title)+', '+year(s)+(page?', '+(/^(?:p{1,2}\.)/i.test(page)?'':/[-–,]/.test(page)?'pp. ':'p. ')+page:'')+')'
}
export function runs(s){
 if(s.kind==='interview')return [[inline(s),false]]
 const a=author(s),book=['book','report'].includes(s.kind),title=sentence(s)
 const tag=s.kind==='video'?' [Video]':s.kind==='image'?' [Image]':''
 const out=[],add=(v,i=false)=>out.push([v,i])
 function addTitle(){
 add(title,true)
 if(tag)add(tag+'.')
 else if(!/[.!?]$/.test(title))add('.')
 }
 if(a)add(period(a))
 else addTitle()
 add(' ('+(book?year(s):apaDate(s.date))+').')
 if(a){add(' ');addTitle()}
 const source=book?s.publisher:s.site
 if(source&&!same(a,source))add(' '+period(source))
 if(s.url)add(' '+s.url)
 return out
}
export function citation(s){return runs(s).map(([v,i])=>i?'<i>'+esc(v)+'</i>':esc(v)).join('')}
export const options={heading:'References',bold:true,inline:s=>s.kind==='interview'?'':inline(s),runs,citation}
