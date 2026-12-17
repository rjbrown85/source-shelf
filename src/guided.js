import {languages,translator} from './languages.js'
import {legacy} from './doc.js'
import {esc,word,documentHTML} from './mla.js'
import './guided-language.js'
import {runs,citation,check,model,keys,validLink} from './practice.js'
const $=id=>document.getElementById(id), icons=GLYPHS
const sourceNames=()=>({website:t('website'),book:t('book'),video:t('video'),interview:t('interview'),image:t('image'),report:t('Report or handout')})
let names
const image=k=>icons[({website:'globe',book:'book-open',video:'circle-play',other:'layout-grid',shelf:'library-big',image:'image',article:'file-text',interview:'mic',report:'notebook-pen'})[k]]
const btn=(id,text,icon='',cl='')=>'<button type="button" id="'+id+'" class="'+cl+'">'+(icons[icon]||'')+text+'</button>'
const field=(id,label,v='',hint='',attr='',guide='')=>guide?
 '<div class="guided"><label for="f-'+id+'">'+label+'</label><small id="hint-'+id+'">'+guide+'</small><input maxlength="1000" aria-describedby="hint-'+id+'" id="f-'+id+'" name="'+id+'" value="'+esc(v)+'" placeholder="'+esc(hint)+'" '+attr+'></div>':
 '<label>'+label+'<input maxlength="1000" id="f-'+id+'" name="'+id+'" value="'+esc(v)+'" placeholder="'+esc(hint)+'" '+attr+'></label>'
const tip=t=>'<div class="tip">'+esc(t)+'</div>'
const click=(id,fn)=>$(id).onclick=fn
const modal=$('modal')
function dialog(title,body,wide=false){
 modal.classList.toggle('wide',wide)
 modal.innerHTML='<div class="line"><h2 id="dialogTitle">'+esc(title)+'</h2>'+(body.startsWith('<form id="review"')?languageMenu('reviewLanguage'):'')+'<button class="square" aria-label="'+t('close')+'"  id="close">'+icons.x+'</button></div><div class="stack">'+body+'</div>'
 if(!modal.open)modal.showModal()
 click('close',()=>modal.close())
 modal.scrollTop=0
}
let timer
function toast(t){clearTimeout(timer);$('toast').textContent=t;timer=setTimeout(()=>$('toast').textContent='',4000)}
const empty=(name,auto=false)=>({name,auto,sources:[],style:'MLA',drafts:{}})
let state={projects:[empty('My Project',true)],current:0,dark:true}
const storage='source-shelf.guided.v1'
try{const old=JSON.parse(localStorage.getItem(storage));if(old?.projects?.[old.current])state=old}catch{}
if(!state.lang)for(const p of state.projects)if(p.name==='My Project')p.auto=true
const project=()=>state.projects[state.current]
const labelOf=p=>p.auto?t('My Project'):p.name
function persist(){
 try{localStorage.setItem(storage,JSON.stringify(state));$('autosave').textContent=''}
 catch{$('autosave').textContent=t('saveWarning')}
}
function theme(dark){
 state.dark=dark;document.documentElement.classList.toggle('dark',dark)
 $('dark').setAttribute('aria-pressed',dark);$('light').setAttribute('aria-pressed',!dark)
 persist()
}
function download(filename,data,type){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([data],{type}));a.download=filename.replace(/[\\/:?*"<>|]/g,'-')
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
}
function save(){download(labelOf(project())+' - Guided.sources',JSON.stringify({app:'Source Shelf Guided',version:1,...project(),name:labelOf(project())}),'application/json')}
function projects(){
 dialog(t('My projects'),'<form id="rename">'+field('name',t('Project name'),labelOf(project()),'','required')+'<div class="row">'+btn('new',t('New project'),'plus')+'<button class="primary">'+t('rename')+'</button></div></form><hr style="margin:0;border:0;border-top:1px solid var(--line)">'+state.projects.map((p,i)=>'<button class="pick" id="p'+i+'">'+icons['folder-open']+'<span>'+esc(labelOf(p))+'<small>'+count(p)+'</small></span>'+(i===state.current?icons.check:'')+'</button>').join('')+'<div class="row">'+btn('backup',t('Save project'),'save')+btn('restore',t('Open file'),'folder-open')+'</div><p class="sub">'+t('backupHint')+'</p>'+btn('remove',t('Remove this project'),'trash-2','plain danger'))
 $('rename').onsubmit=e=>{e.preventDefault();project().auto=false;project().name=$('f-name').value.trim().slice(0,80)||project().name;modal.close();draw()}
 click('new',()=>{
 dialog(t('New project'),'<form id="create">'+field('name',t('Project name'),'',t('My research'),'required')+'<button class="primary">'+t('Create project')+'</button></form>')
 $('create').onsubmit=e=>{e.preventDefault();switchTo(state.projects.push(empty($('f-name').value.trim().slice(0,80)||t('My Project')))-1)}
 })
 state.projects.forEach((p,i)=>click('p'+i,()=>switchTo(i)))
 click('backup',save);click('restore',()=>$('load').click())
 click('remove',()=>{
 dialog(t('Remove project?'),tip(t('confirmProject').replace('{name}',()=>labelOf(project())))+btn('back',t('Keep project'))+btn('yes',t('Remove project'),'trash-2','danger'))
 click('back',projects);click('yes',()=>{state.projects.splice(state.current,1);if(!state.projects.length)state.projects.push(empty('My Project',true));switchTo(0)})
 })
}
let t
function languageMenu(id){
 return '<label class="langPick">'+icons.languages+'<select id="'+id+'" aria-label="'+t('language')+'">'+Object.entries(languages).map(([code,name])=>'<option lang="'+code+'" value="'+code+'"'+(code===state.lang?' selected':'')+'>'+name+'</option>').join('')+'</select>'+icons['chevron-down']+'</label>'
}
function changeLanguage(code){
 state.lang=Object.hasOwn(languages,code)?code:'en'
 t=translator(state.lang)
 names=sourceNames()
 document.documentElement.lang=state.lang
 $('languageSlot').innerHTML=languageMenu('language')
 $('language').onchange=e=>{changeLanguage(e.target.value);$('language').focus()}
 document.querySelectorAll('[data-l10n]').forEach(el=>el.textContent=t(el.dataset.l10n))
 for(const id of ['dark','light','help']){
 const word=t(id==='help'?'help':id==='dark'?'Dark mode':'Light mode')
 $(id).title=word;$(id).setAttribute('aria-label',word)
 }
 $('themes').setAttribute('aria-label',t('appearance'))
 $('projects').title=t('projectsHint')
 draw()
}
const count=p=>t(p.sources.length===1?'one':'many').replace('{n}',p.sources.length)
const style=()=>project().style
const apa=()=>style()==='APA'
const heading=()=>apa()?'References':'Works Cited'
const rowsForStyle=()=>project().sources.filter(s=>s.style===style())
const personal=s=>s.kind==='interview'&&s.style==='APA'
function shelf(){
 const rows=rowsForStyle()
 dialog(style()+' · '+t('My shelf'),'<div id="sources"></div>'+btn('works',heading(),'file-text','primary'),true)
 $('works').disabled=!rows.some(s=>!personal(s))
 click('works',()=>works())
 $('sources').innerHTML=rows.length?rows.map((s,i)=>'<div class="source">'+image(s.kind)+'<div><strong>'+esc(s.title)+'</strong><small>'+esc([s.org||s.author||s.channel||s.site||names[s.kind],s.date].filter(Boolean).join(' · '))+'</small><div class="snippet">'+(personal(s)?t('inText')+' · ':'')+citation(s)+'</div><div class="row">'+btn('edit'+i,t('edit'),'pencil','plain')+btn('note'+i,s.notes?t('My notes'):t('Add note'),'notebook-pen','plain')+'<button class="plain" aria-label="'+esc(t('removeTitle').replace('{name}',()=>s.title))+'"  id="del'+i+'">'+icons['trash-2']+'</button></div></div></div>').join(''):'<div class="empty">'+image('shelf')+'<p>'+t('No sources yet')+'</p></div>'
 rows.forEach((s,i)=>{
 click('edit'+i,()=>edit(s))
 click('note'+i,()=>{
 dialog(t('Research notes'),'<strong>'+esc(s.title)+'</strong><label>'+t('What did you learn?')+'<textarea id="memo" rows="5" maxlength="12000" placeholder="'+esc(t('Use your own words.'))+'">'+esc(s.notes)+'</textarea></label>'+field('page',t('Page number, if shown'),s.page,'12')+btn('done',t('Save notes'),'check','primary'))
 click('done',()=>{s.notes=$('memo').value.trim();s.page=$('f-page').value.trim();draw();shelf()})
 })
 click('del'+i,()=>{
 dialog(t('Remove this source?'),tip(s.title)+btn('keep',t('Keep it'))+btn('delete',t('Remove from shelf'),'trash-2','danger'))
 click('keep',shelf);click('delete',()=>{project().sources.splice(project().sources.indexOf(s),1)
 if(draft().id===s.id)delete draft().id
 draw();shelf()})
 })
 })
}
function works(notes=false){
 const rows=rowsForStyle().filter(s=>!personal(s)),title=notes?'Research Notes':heading()
 const options={heading:heading(),bold:apa(),runs,citation,inline:s=>s.page?'p. '+s.page:''}
 const doc=documentHTML(rows,notes,options)
 dialog(labelOf(project()),'<div class="row">'+btn('switch',notes?heading():t('Research notes'),'notebook-pen')+btn('copy',t('copy'),'copy')+btn('pdf',t('Print / PDF'),'printer')+btn('word','Word','download','primary')+'</div><div id="formats" hidden>'+btn('docx','Word (.docx)','file-text')+btn('doc','Word 97–2003 (.doc)','file-text')+'</div><div id="paper"  class="paper">'+doc+'</div>',true)
 click('switch',()=>works(!notes))
 $('word').setAttribute('aria-expanded','false')
 click('word',()=>{$('formats').hidden=!$('formats').hidden;$('word').setAttribute('aria-expanded',!$('formats').hidden)})
 click('doc',()=>download(labelOf(project())+' - '+title+'.doc',legacy(rows,notes,options),'application/msword'))
 click('docx',()=>download(labelOf(project())+' - '+title+'.docx',word(rows,notes,options),'application/vnd.openxmlformats-officedocument.wordprocessingml.document'))
 click('pdf',()=>{modal.close();$('print').innerHTML=doc;window.print()})
 click('copy',async()=>{
 const selection=window.getSelection(),range=document.createRange()
 range.selectNodeContents($('paper'));selection.removeAllRanges();selection.addRange(range)
 try{
 if(!document.execCommand('copy'))await navigator.clipboard.write([new ClipboardItem({'text/html':new Blob([doc],{type:'text/html'}),'text/plain':new Blob([selection.toString()],{type:'text/plain'})})])
 $('copy').textContent=t('copied');selection.removeAllRanges()
 }catch{$('copy').textContent=t('Use ⌘C or Ctrl+C')}
 })
}
function switchTo(i){state.current=i;modal.close();draw()}
$('load').onchange=async e=>{
 const f=e.target.files[0];e.target.value='';if(!f)return
 try{
 if(f.size>12000000)throw Error()
 const p=JSON.parse(await f.text())
 if(p.app!=='Source Shelf Guided'||p.version!==1||typeof p.name!=='string'||!Array.isArray(p.sources)||!['MLA','APA'].includes(p.style))throw Error()
 const clean=s=>{
 if(!s||!Object.hasOwn(names,s.kind)||Object.values(s).some(v=>typeof v!=='string')||!['MLA','APA'].includes(s.style))throw Error()
 return Object.fromEntries(Object.entries(s).filter(([k])=>keys.includes(k)))
 }
 const sources=p.sources.map(clean),drafts={}
 if(sources.some(s=>!s.id||!s.entry||!s.title)||new Set(sources.map(s=>s.id)).size!==sources.length)throw Error()
 for(const code of ['MLA','APA'])if(p.drafts?.[code]){
 const d=clean(p.drafts[code])
 if(d.style!==code||(d.id&&!sources.some(s=>s.id===d.id&&s.style===code))||!['1','2','3'].includes(d.step))throw Error()
 drafts[code]=d
 }
 let n=p.name.slice(0,80),suffix=1
 while(state.projects.some(p=>labelOf(p)===n))n=p.name.slice(0,70)+' ('+(++suffix)+')'
 switchTo(state.projects.push({name:n,sources,drafts,style:p.style})-1);toast(t('opened').replace('{name}',()=>n))
 }catch{dialog(t('Couldn’t open this project'),tip(t('chooseBackup')))}
}

const draft=()=>project().drafts[style()]??={kind:'website',step:'1',style:style()}
const isWeb=s=>['website','image','video'].includes(s.kind)
const dirty=d=>!!(d.url||d.title||d.author||d.id||d.entry)
function changeDraft(next){
 const apply=()=>{modal.close();project().drafts[style()]=next;draw()}
 if(!dirty(draft()))return apply()
 dialog(t('replace'),tip(t('loss'))+btn('stay',t('back'))+btn('replace',t('reset'),'','danger'))
 click('stay',()=>modal.close());click('replace',apply)
}
function edit(s){changeDraft({...s,step:'3'})}
function labels(k){
 const book=k==='book'||k==='report',talk=k==='interview',video=k==='video'
 return {url:video?'Video link':'Page link',title:k==='book'?'Book title':video?'Video title':k==='image'?'Image title or description':k==='website'?'Page title':'title',
 author:talk?'Person you interviewed':video?'Channel or uploader':k==='image'?'Artist or photographer':'author',
 date:talk?'Interview date':book?'Year published':'Date published',publisher:book?'publisher':'Publisher, if different',site:video?'Video platform':'Website name',access:'Date you visited'}
}
function link(s){
 return validLink(s.url)?'<a class="plain" target="_blank" rel="noopener noreferrer" href="'+esc(s.url)+'">'+icons['external-link']+t('openLink')+'</a>':''
}
function guide(s){
 const writing=s.step==='3',m=model(s,writing),k=s.kind
 const cues=m.map(([key])=>key)
 const details=Object.entries(labels(k)).filter(([key])=>key!=='url'&&s[key]&&!(key==='title'&&k==='interview'))
 const notes=[]
 if(writing&&k!=='interview'){
 if(!s.author)notes.push(t('noAuthor'))
 if(!s.date)notes.push(t(apa()?'noDate':'skip'))
 }
 $('guide').innerHTML='<div class="line"><h2>'+t('practice')+'</h2><strong>'+style()+' · '+names[k]+'</strong></div>'+
 (personal(s)?tip(t('talk')):'')+
 '<div class="sample" lang="en">'+m.map(([,entry],i)=>'<span id="part'+i+'">'+citation({entry})+'</span>').join(' ')+'</div>'+
 '<small class="cueHelp">'+t('also')+'</small><div class="steps">'+cues.map((key,i)=>btn('cue'+i,'<b>'+(i+1)+'</b><span>'+t(key)+'</span>')).join('')+'</div>'+
 (notes.length?tip(notes.join(' ')):'')+
 (writing?'<div class="line fact"><h3>'+t('myDetails')+'</h3>'+link(s)+'</div><dl>'+details.map(([key,name])=>'<dt>'+t(name)+'</dt><dd>'+esc(s[key])+'</dd>').join('')+(s.url?'<dt>'+t('Page link')+'</dt><dd>'+esc(s.url)+'</dd>':'')+'</dl>':'')
 let selected=-1
 function highlight(n){
 cues.forEach((_,i)=>{$('part'+i).classList.toggle('mark',n===i);$('cue'+i).setAttribute('aria-pressed',n===i)})
 }
 cues.forEach((_,i)=>{
 const b=$('cue'+i)
 b.onmouseenter=()=>highlight(i);b.onmouseleave=()=>highlight(selected)
 b.onclick=()=>{selected=selected===i?-1:i;highlight(selected)}
 })
}
function go(n){
 draft().step=String(n);draw()
 $('current').focus({preventScroll:true})
 if($('work').getBoundingClientRect().top<0) $('work').scrollIntoView({block:'start'})
}
function draw(){
 const p=project(),s=draft(),step=Number(s.step)
 $('print').replaceChildren()
 const order=s=>s.entry.replace(/^[*“"‘' ]+/,'').replace(/^(the|an|a)\s+/i,'')
 p.sources.sort((a,b)=>order(a).localeCompare(order(b),'en',{sensitivity:'base',ignorePunctuation:true}))
 $('name').textContent=labelOf(p)
 $('count').textContent=rowsForStyle().length
 for(const code of ['MLA','APA']) $(code).setAttribute('aria-pressed',code===style())
 $('progress').innerHTML=['pick','find','write'].map((key,i)=>'<button id="step'+i+'" '+(i+1===step?'aria-current="step"':'')+(i+1>=step?' disabled':'')+'><span>'+(i+1<step?icons.check:i+1)+'</span>'+t(key)+'</button>').join('')
 for(let i=0;i<step-1;i++)click('step'+i,()=>go(i+1))
 guide(s)
 if(step===3)write(s)
 else collect(s,step===1)
 persist()
}
function collect(s,first){
 const k=s.kind,web=isWeb(s),talk=k==='interview',video=k==='video',book=!web&&!talk
 const fields=labels(k),main=web?'url':talk?'author':'title'
 const box=(key,hint='',required=false,placeholder='')=>field(key,t(fields[key]),s[key],placeholder,(required?'required ':'')+(key==='url'?'inputmode="url" autocapitalize="off"':''),hint?t(hint):'')
 const primary=box(main,web?'hintLink':'',true,web?'https://…':'')
 const help=book?'bookHelp':talk?'interviewHelp':video?'videoHelp':'pageHelp'
 let form=''
 if(first){
 form='<div class="types" id="types">'+['website','book','video','image','report','interview'].map(id=>btn(id,image(id)+names[id])).join('')+'</div>'+primary+
 '<div class="hint">'+icons['search']+'<span>'+t(help)+'</span></div>'
 }else{
 form='<div class="line summary">'+image(k)+'<strong>'+esc(s[main])+'</strong>'+link(s)+'</div>'+
 (web?box('title',k==='website'?'hintTitle':'sourceTitle',true):'')+
 (!talk?box('author','hintAuthor',video):'')+
 (!talk&&!video?'<label class="check"><input type="checkbox" name="group" '+(s.group?'checked':'')+'>'+t('isGroup')+'</label>':'')+
 (web?box('site','hintWebsite',true):'')+
 (book||(!apa()&&k==='website')?box('publisher','hintPublisher'):'')+
 '<div '+(!apa()&&web?'class="pair"':'')+'>'+box('date',talk?'interviewHelp':'hintDate',talk,book?'2024':t('Day month year'))+
 (!apa()&&web?box('access','hintAccess',false,t('Day month year')):'')+'</div>'+
 (!talk?'<p class="sub">'+(video?t(apa()?'noDate':'skip'):t('missingInfo'))+'</p>':'')
 }
 $('entry').innerHTML='<h3 tabindex="-1" id="current">'+t(first?'which':'see')+'</h3><form id="collect">'+form+
 '<div class="line controls">'+(first?'':btn('back',t('back'),'chevron-left'))+'<button class="primary" id="next">'+t(first?'next':'compose')+icons['arrow-right']+'</button></div></form>'
 if(first)for(const b of $('types').children){
 b.setAttribute('aria-pressed',b.id===k)
 b.onclick=()=>{if(b.id!==k)changeDraft({step:'1',kind:b.id,style:style()})}
 }
 else click('back',()=>go(1))
 $('collect').oninput=e=>{
 const el=e.target
 if(el.name){s[el.name]=el.type==='checkbox'?(el.checked?'yes':''):el.value;persist()}
 }
 $('collect').onsubmit=e=>{
 e.preventDefault()
 for(const el of $('collect').elements){
 if(!el.name||el.type==='checkbox')continue
 const v=el.value.trim()
 s[el.name]=v
 const issue=el.required&&!v?'requiredField':el.name==='url'&&!validLink(v)?'invalidLink':
 el.name==='date'&&book&&v&&!/^\d{4}$/.test(v)?'Use a four-digit year.':''
 if(issue){el.setCustomValidity(t(issue));el.reportValidity();return}
 }
 go(first?2:3)
 }
}
function write(s){
 $('entry').innerHTML='<h3 tabindex="-1" id="current">'+t(personal(s)?'inText':'compose')+'</h3><p>'+t('own')+'</p>'+
 '<div class="line"><label for="writing">'+t('draft')+'</label>'+btn('italic',t('italics'),'italic')+'</div>'+
 '<textarea id="writing" rows="5" maxlength="4500" aria-describedby="select">'+esc(s.entry)+'</textarea>'+
 '<small id="select">'+t('select')+'</small><div id="preview" class="sample" hidden></div>'+
 '<div class="line controls">'+btn('back',t('back'),'chevron-left')+btn('check',t('check'),'check','primary')+'</div>'+
 '<div id="feedback" role="status"></div>'+btn('reset',t('reset'),'','plain')
 click('reset',()=>changeDraft(null))
 click('back',()=>go(2))
 const input=$('writing')
 function preview(){
 $('preview').hidden=!s.entry?.trim()
 $('preview').innerHTML=citation(s)
 $('feedback').replaceChildren()
 $('check').disabled=!normalText(s.entry)
 }
 const normalText=v=>/[\p{L}\p{N}]/u.test(v||'')
 input.oninput=()=>{s.entry=input.value;preview();persist()}
 preview()
 click('italic',()=>{
 let a=input.selectionStart,b=input.selectionEnd,v=input.value
 if(a===b){input.focus();toast(t('select'));return}
 while(a<b&&/\s/.test(v[b-1]))b--
 while(a<b&&/\s/.test(v[a]))a++
 if(a===b)return
 if(v[a-1]==='*'&&v[b]==='*'){a--;b++}
 const val=v.slice(a,b),off=val.startsWith('*')&&val.endsWith('*')
 input.setRangeText(off?val.slice(1,-1):'*'+val+'*',a,b,'select')
 input.focus();input.oninput()
 })
 click('check',()=>{
 const hints=check(s).slice(0,3)
 $('feedback').innerHTML='<h3>'+t(hints.length?'focus':'review')+'</h3>'+(hints.length?'<ul>'+hints.map(key=>'<li>'+key.split('|').map(t).join(' · ')+'</li>').join('')+'</ul>':'')+
 '<p class="sub">'+t('compare')+'</p><div class="row">'+btn('revise',t('revise'),'pencil')+btn('finish',t(s.id?'Save changes':'Add to my shelf'),'check','primary')+'</div>'
 click('revise',()=>input.focus())
 click('finish',()=>finish(s))
 $('feedback').scrollIntoView({block:'nearest'})
 })
}
function finish(s){
 const p=project()
 if(rowsForStyle().some(r=>r.id!==s.id&&r.entry.trim()===s.entry.trim()))return toast(t('duplicateSource'))
 const item={...s,entry:s.entry.trim(),id:s.id||crypto.randomUUID()}
 if(s.kind==='interview')item.title=s.author
 const i=p.sources.findIndex(r=>r.id===item.id)
 if(i>=0){const {notes,page}=p.sources[i];p.sources[i]={...item,notes,page}}
 else p.sources.push(item)
 delete p.drafts[style()]
 draw();shelf()
}
document.querySelectorAll('[data-i]').forEach(i=>i.outerHTML=icons[i.dataset.i])
document.addEventListener('invalid',e=>{if(e.target.validity?.valueMissing)e.target.setCustomValidity(t('requiredField'))},true)
document.addEventListener('input',e=>{if(e.target.setCustomValidity)e.target.setCustomValidity('')})
click('save',save);click('open',()=>$('load').click());click('projects',projects)
click('dark',()=>theme(true));click('light',()=>theme(false));click('shelf',shelf)
for(const code of ['APA','MLA'])click(code,()=>{project().style=code;draw()})
click('help',()=>dialog(t('Using Source Shelf'),'<p>'+t('how')+'</p><h3>'+t('Keep your work')+'</h3><p>'+t('backupGuide')+'</p><p>'+t('safe')+'</p>'+
 (location.protocol==='https:'?'<a class="primary" href="./index.html" download="Source Shelf Guided.html">'+icons.download+t('Download offline app')+'</a>':'')))
changeLanguage(state.lang);theme(state.dark)

