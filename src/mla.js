import {zipSync,strToU8} from 'fflate'
export const esc=s=>String(s??'').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const months=['Jan.','Feb.','Mar.','Apr.','May','June','July','Aug.','Sept.','Oct.','Nov.','Dec.']
export function date(s=''){
 if(!s||/^\d{4}$/.test(s))return s
 const east=s.match(/^(\d{4})\s*[年년]\s*(\d{1,2})\s*[月월](?:\s*(\d{1,2})\s*[日일])?$/)
 if(east&&months[east[2]-1])return [east[3]?+east[3]:'',months[east[2]-1],east[1]].filter(Boolean).join(' ')
 const swedish=s.match(/^(?:(\d{1,2})\s+)?([a-z]+)\s+(\d{4})$/i)
 if(swedish){
 const number='januari februari mars april maj juni juli augusti september oktober november december'.split(' ').indexOf(swedish[2].toLowerCase())
 if(number>=0)return [swedish[1]?+swedish[1]:'',months[number],swedish[3]].filter(Boolean).join(' ')
 }
 let m=s.match(/^(\d{4})-(\d\d)(?:-(\d\d))?/)
 if(m&&months[m[2]-1])return [m[3]?Number(m[3]):'',months[m[2]-1],m[1]].filter(Boolean).join(' ')
 if(/^[a-z]+\.? \d{4}$/i.test(s))return s
 let d=new Date(s)
 return isNaN(d)||!/[a-z]/i.test(s)||!/\d{4}/.test(s)?s: d.getDate()+' '+months[d.getMonth()]+' '+d.getFullYear()
}
function author(s,short=false){
 if(s.org)return s.org===s.publisher||s.org===s.site?'':s.org
 const parts=(s.author||'').split(/[;；]/).map(a=>a.trim()).filter(Boolean)
 if(!parts.length)return ''
 const name=a=>{if(a.includes(','))return a.split(',').map(p=>p.trim()).slice(0,2).reverse()
 let tokens=a.split(/\s+/);return [tokens.slice(0,-1).join(' '),tokens.at(-1)]}
 const [given,family]=name(parts[0])
 return (short?family:[family,given].filter(Boolean).join(', '))+(parts.length>2?', et al.':parts.length===2?(short?' and ':', and ')+(short?name(parts[1])[1]:name(parts[1]).join(' ')):'')
}
export function key(s){return (author(s)||s.title.replace(/^(the|an|a)\s+/i,'')).toLowerCase()+' '+s.title}
export function inline(s){return '('+(author(s,true).replace(', et al.',' et al.')||(s.kind==='book'?s.title:'“'+s.title+'”'))+(s.page?' '+s.page:'')+')'}
const dot=s=>/[.!?]$/.test(s)?s:s+'.'
export function runs(s){
 const out=[],add=(t,i=false)=>out.push([t,i])
 let a=author(s)
 if(a)add(dot(a)+' ')
 if(s.kind==='interview'){add('Personal interview'+(s.date?'. '+dot(date(s.date)):'.'));return out}
 if(s.kind==='book'||s.kind==='report'||s.kind==='image'){
 add(s.title,true);add(/[.?!]$/.test(s.title)?' ':'. ')
 }else add('“'+dot(s.title)+'” ')
 const tail=[]
 if(s.site)tail.push([s.site,true])
 if(s.channel)tail.push(['uploaded by '+s.channel])
 if(s.publisher&&s.publisher!==s.site)tail.push([s.publisher])
 if(s.date)tail.push([date(s.date)])
 if(s.url)tail.push([s.url.replace(/^https?:\/\//i,'')])
 tail.forEach(([v,i],n)=>{if(n)add(', ');add(v,i)})
 if(tail.length&&!/[.!?]$/.test(tail.at(-1)[0]))add('.')
 if(s.access)add(' Accessed '+dot(date(s.access)))
 return out
}
export function citation(s){return runs(s).map(([v,i])=>i?'<i>'+esc(v)+'</i>':esc(v)).join('').trim()}
export function documentHTML(sources,notes=false,options={}){
 return '<div style="color:black;font:12pt/2 Times New Roman,serif;overflow-wrap:anywhere"><p style="text-align:center;margin:0">'+(notes?'Research Notes':options.bold?'<b>'+esc(options.heading)+'</b>':esc(options.heading||'Works Cited'))+'</p>'+sources.map(s=>'<p style="margin:0;padding-left:0.5in;text-indent:-0.5in">'+(options.citation||citation)(s)+'</p>'+(notes?'<p style="white-space:pre-wrap;margin:0 0 1em">'+esc(s.notes||'')+' '+esc((options.inline||inline)(s))+'</p>':'')).join('')+'</div>'
}
export function word(sources,notes=false,options={}){
 const p=(parts,style='')=>'<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="480" w:lineRule="auto"/>'+style+'</w:pPr>'+parts.map(([v,i,b])=>'<w:r><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman"/>'+(b?'<w:b/>':'')+(i?'<w:i/>':'')+'<w:sz w:val="24"/></w:rPr><w:t xml:space="preserve">'+esc(v)+'</w:t></w:r>').join('')+'</w:p>'
 const body=p([[notes?'Research Notes':(options.heading||'Works Cited'),false,!notes&&options.bold]],'<w:jc w:val="center"/>')+sources.map(s=>p((options.runs||runs)(s),'<w:ind w:left="720" w:hanging="720"/>')+(notes?((s.notes||'')+' '+(options.inline||inline)(s)).split('\n').map(t=>p([[t]])).join(''):'')).join('')
 return zipSync({
 '[Content_Types].xml':strToU8('<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>'),
 '_rels/.rels':strToU8('<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>'),
 'word/document.xml':strToU8('<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'+body+'<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1440" w:bottom="1440" w:left="1440" w:right="1440"/></w:sectPr></w:body></w:document>')
 })
}
