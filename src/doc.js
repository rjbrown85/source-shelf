import CFB from 'cfb'
import {runs,inline} from './mla.js'
import {layout} from './format.js'
// Word 97 binary, single Unicode piece. FIB offsets refer to the layout in format.js.
const decode=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0))
const put=(bytes,pos,n)=>new DataView(bytes.buffer).setUint32(pos,n,true)
const size=512,start=2048
function pages(records,paragraph,firstPage){
 const limit=paragraph?25:90,stride=paragraph?13:1
 const count=Math.ceil(records.length/limit)
 const index=new Uint8Array(8*count+4),content=new Uint8Array(size*count)
 for(let page=0;page<count;page++){
 const chunk=records.slice(page*limit,(page+1)*limit),n=chunk.length
 const bytes=new Uint8Array(size)
 put(index,page*4,chunk[0].from)
 put(index,(count+1+page)*4,firstPage+page)
 for(let j=0;j<n;j++){
 const r=chunk[j]
 put(bytes,4*j,r.from)
 bytes[4*(n+1)+j*stride]=r.style/2
 }
 put(bytes,4*n,chunk.at(-1).end)
 bytes.set(decode(paragraph?layout.pap:layout.ch),paragraph?456:482)
 // Reuse the 12 pt italic run with Word's bold property for APA headings.
 if(!paragraph&&chunk.some(r=>r.style===466)){bytes.copyWithin(466,482,498);bytes[471]=0x35}
 bytes[511]=n
 content.set(bytes,page*size)
 }
 put(index,4*count,records.at(-1).end)
 return {index,content,count}
}
export function legacy(sources,notes=false,options={}){
 let text='',chars=[],paras=[]
 const pos=()=>start+2*text.length
 function add(value,italic=false,bold=false){
 const style=bold?466:italic?482:498,from=pos()
 text+=value
 if(pos()===from)return
 if(chars.at(-1)?.style===style)chars.at(-1).end=pos()
 else chars.push({from,end:pos(),style})
 }
 function paragraph(parts,heading=false){
 const from=pos()
 for(const [t,i] of parts)add(t.replace(/[\x00-\x1f]/g,' '),i,heading&&!notes&&options.bold)
 add('\r')
 paras.push({from,end:pos(),style:heading?484:456})
 }
 paragraph([[notes?'Research Notes':(options.heading||'Works Cited')]],true)
 for(const s of sources){
 paragraph((options.runs||runs)(s))
 if(notes)for(const line of ((s.notes||'')+' '+(options.inline||inline)(s)).split('\n'))paragraph([[line]])
 }
 const first=Math.ceil(pos()/size),ch=pages(chars,false,first),pa=pages(paras,true,first+ch.count)
 const section=Math.max(8,first+ch.count+pa.count)*size
 const sep=decode(layout.sep),w=new Uint8Array(section+sep.length)
 w.set(decode(layout.fib))
 const view=new DataView(w.buffer)
 for(let i=0;i<text.length;i++)view.setUint16(start+i*2,text.charCodeAt(i),true)
 w.set(ch.content,first*size);w.set(pa.content,(first+ch.count)*size);w.set(sep,section)
 for(const [offset,num] of [[28,pos()],[64,w.length],[76,text.length],[112,first],[116,ch.count],[124,first+ch.count],[128,pa.count]])put(w,offset,num)
 // Replace the two PLCs, then relocate the remaining table entries.
 const old=decode(layout.table),shift=ch.index.length+pa.index.length-24,t=new Uint8Array(old.length+shift)
 t.set(old.slice(0,430));t.set(ch.index,430);t.set(pa.index,430+ch.index.length);t.set(old.slice(454),454+shift)
 put(w,254,ch.index.length);put(w,258,430+ch.index.length);put(w,262,pa.index.length)
 for(let i=14;i<136;i++){
 const p=154+i*8,fc=view.getUint32(p,true)
 if(fc>=454)put(w,p,fc+shift)
 }
 put(t,414,text.length);put(t,420,section)
 put(t,458+shift,text.length);put(t,475+shift,text.length)
 const doc=CFB.utils.cfb_new()
 for(const [name,bytes] of [['WordDocument',w],['1Table',t],['\x01CompObj',decode(layout.comp)],['\x01Ole',decode(layout.ole)]])CFB.utils.cfb_add(doc,name,bytes)
 return Uint8Array.from(CFB.write(doc,{type:'binary'}),ch=>ch.charCodeAt(0))
}
