import {languages,translator} from './languages.js'
import {legacy} from './doc.js'
import {books,search,extract,url,suggest,webpage} from './find.js'
import {esc,word,documentHTML} from './mla.js'
import * as mla from './mla.js'
import * as apa from './apa.js'
const $=id=>document.getElementById(id), icons=GLYPHS
const sourceNames=()=>({website:t('website'),book:t('book'),video:t('video'),other:t('more'),interview:t('interview'),image:t('image'),report:t('Report or handout'),article:t('Online article')})
let names
const image=k=>icons[({website:'globe',book:'book-open',video:'circle-play',other:'layout-grid',shelf:'library-big',image:'image',article:'file-text',interview:'mic',report:'notebook-pen'})[k]]
const btn=(id,text,icon='',cl='')=>'<button type="button" id="'+id+'" class="'+cl+'">'+(icons[icon]||'')+text+'</button>'
const field=(id,label,v='',hint='',attr='',guide='')=>guide?
 '<div class="guided"><label for="f-'+id+'">'+label+'</label><small id="hint-'+id+'">'+guide+'</small><input maxlength="1000" aria-describedby="hint-'+id+'" id="f-'+id+'" name="'+id+'" value="'+esc(v)+'" placeholder="'+esc(hint)+'" '+attr+'></div>':
 '<label>'+label+'<input maxlength="1000" id="f-'+id+'" name="'+id+'" value="'+esc(v)+'" placeholder="'+esc(hint)+'" '+attr+'></label>'
const tip=t=>'<div class="tip">'+esc(t)+'</div>'
const click=(id,fn)=>$(id).onclick=fn
const today=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
const modal=$('modal')
function dialog(title,body,wide=false){
 stop()
 modal.classList.toggle('wide',wide)
 modal.innerHTML='<div class="line"><h2 id="dialogTitle">'+esc(title)+'</h2>'+(body.startsWith('<form id="review"')?languageMenu('reviewLanguage'):'')+'<button class="square" aria-label="'+t('close')+'"  id="close">'+icons.x+'</button></div><div class="stack">'+body+'</div>'
 if(!modal.open)modal.showModal()
 click('close',()=>modal.close())
 modal.scrollTop=0
}
let timer
function toast(t){clearTimeout(timer);$('toast').textContent=t;timer=setTimeout(()=>$('toast').textContent='',4000)}
const empty=(name,auto=false)=>({name,auto,sources:[],style:'MLA'})
let state={projects:[empty('My Project',true)],current:0,dark:true}
const storage='source-shelf.v1'
try{const old=JSON.parse(localStorage.getItem(storage));if(old?.projects?.[old.current])state=old}catch{}
if(!state.lang)for(const p of state.projects)if(p.name==='My Project')p.auto=true
const project=()=>state.projects[state.current]
const isAPA=()=>project().style==='APA'
const format=()=>isAPA()?apa:mla
const heading=()=>isAPA()?'References':'Works Cited'
const personal=s=>isAPA()&&s.kind==='interview'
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
function save(){download(labelOf(project())+' - Auto.sources',JSON.stringify({app:'Source Shelf',version:1,...project(),name:labelOf(project())}),'application/json')}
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
function switchTo(i){state.current=i;modal.close();start('website');draw()}
$('load').onchange=async e=>{
 const f=e.target.files[0];e.target.value='';if(!f)return
 try{
 if(f.size>12000000)throw Error()
 const p=JSON.parse(await f.text())
 if(p.app!=='Source Shelf'||p.version!==1||typeof p.name!=='string'||!Array.isArray(p.sources))throw Error()
 const sources=p.sources.map(s=>{
 if(!s||!Object.hasOwn(names,s.kind)||s.kind==='other'||typeof s.title!=='string'||!s.title||Object.values(s).some(v=>typeof v!=='string'))throw Error()
 return Object.fromEntries(Object.entries(s).filter(([k])=>'kind title author org channel date publisher site access page notes url isbn apaTitle'.split(' ').includes(k)))
 })
 let n=p.name.slice(0,80),suffix=1
 while(state.projects.some(p=>labelOf(p)===n))n=p.name.slice(0,70)+' ('+(++suffix)+')'
 switchTo(state.projects.push({name:n,sources,style:p.style==='APA'?'APA':'MLA'})-1);toast(t('opened').replace('{name}',()=>n))
 }catch{dialog(t('Couldn’t open this project'),tip(t('chooseBackup')))}
}
const count=p=>t(p.sources.length===1?'one':'many').replace('{n}',p.sources.length)
function draw(){
 $('print').replaceChildren()
 const p=project()
 const {key,inline}=format()
 $('MLA').setAttribute('aria-pressed',!isAPA())
 $('APA').setAttribute('aria-pressed',isAPA())
 $('listTitle').textContent=t(heading())
 p.sources.sort((a,b)=>key(a).localeCompare(key(b),'en',{sensitivity:'base',ignorePunctuation:true}))
 $('name').textContent=labelOf(p);$('count').textContent=p.sources.length?count(p):'';$('count').hidden=!p.sources.length;$('works').disabled=!p.sources.length
 $('sources').innerHTML=p.sources.length?p.sources.map((s,i)=>'<div class="source">'+image(s.kind)+'<div><strong>'+esc(s.title)+'</strong><small>'+esc([s.org||s.author||s.channel||s.site||names[s.kind],s.date].filter(Boolean).join(' · '))+'</small>'+(personal(s)?'<small class="personal">'+t('inTextOnly')+' '+esc(inline(s))+'</small>':'')+'<div class="row">'+btn('edit'+i,t('edit'),'pencil','plain')+btn('note'+i,s.notes?t('My notes'):t('Add note'),'notebook-pen','plain')+'<button class="plain" aria-label="'+esc(t('removeTitle').replace('{name}',()=>s.title))+'"  id="del'+i+'">'+icons['trash-2']+'</button></div></div></div>').join(''):'<div class="empty">'+image('shelf')+'<p>'+t('No sources yet')+'</p></div>'
 p.sources.forEach((s,i)=>{
 click('edit'+i,()=>review(s,i))
 click('note'+i,()=>{
 dialog(t('Research notes'),'<strong>'+esc(s.title)+'</strong><label>'+t('What did you learn?')+'<textarea id="memo" rows="5" maxlength="12000" placeholder="'+esc(t('Use your own words.'))+'">'+esc(s.notes)+'</textarea></label>'+field('page',t('Page number, if shown'),s.page,'12')+'<div class="tip" id="inline"></div>'+btn('done',t('Save notes'),'check','primary'))
 const update=()=>$('inline').textContent=t('In your writing')+'  '+inline({...s,page:$('f-page').value.trim()})
 $('f-page').oninput=update;update()
 click('done',()=>{s.notes=$('memo').value.trim();s.page=$('f-page').value.trim();modal.close();draw()})
 })
 click('del'+i,()=>{
 dialog(t('Remove this source?'),tip(s.title)+btn('keep',t('Keep it'))+btn('delete',t('Remove from shelf'),'trash-2','danger'))
 click('keep',()=>modal.close());click('delete',()=>{p.sources.splice(i,1);modal.close();draw()})
 })
 })
 persist()
}
function works(notes=false){
 const options=isAPA()?apa.options:{}
 const rows=project().sources.filter(s=>notes||!personal(s))
 const doc=documentHTML(rows,notes,options),title=notes?'Research Notes':heading()
 const notice=!notes&&rows.length<project().sources.length?tip(t('interviewAPA')):''
 dialog(labelOf(project()),notice+'<div class="row">'+btn('switch',notes?t(heading()):t('Research notes'),'notebook-pen')+btn('copy',t('copy'),'copy')+btn('pdf',t('Print / PDF'),'printer')+btn('word','Word','download','primary')+'</div><div id="formats" hidden>'+btn('docx','Word (.docx)','file-text')+btn('doc','Word 97–2003 (.doc)','file-text')+'</div><div id="paper"  class="paper">'+doc+'</div>',true)
 if(!rows.length){
 $('paper').hidden=true
 for(const id of ['copy','word','pdf'])$(id).disabled=true
 }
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
let active='website',request
const stop=()=>{request?.abort();request=null}
function start(kind){
 stop();active=kind
 for(const b of $('types').children)b.setAttribute('aria-pressed',b.id===kind)
 const target=$('entry')
 if(kind==='other'){
 target.innerHTML=['article','image','interview','report'].map(k=>btn(k,names[k],'plus','pick')).join('')
 for(const b of target.children)b.onclick=()=>review({kind:b.id})
 return
 }
 const book=kind==='book',video=kind==='video'
 target.innerHTML='<form id="find"><label for="query">'+(book?t('Book title, author or ISBN'):video?t('Video link'):t('Website link'))+'</label><div class="bar">'+icons[book?'search':'link']+'<input id="query" maxlength="2000" placeholder="'+(book?t('Search for your book'):'https://...')+'" required autocomplete="off" '+(book?'':'inputmode="url" autocapitalize="off"')+'></div><button id="go" class="primary">'+(book?t('Find my book'):t('Find details'))+icons['arrow-right']+'</button></form><div id="results" class="stack" hidden></div><div class="rule">'+t('or')+'</div><div class="alts">'+(book?btn('class',t('Class books'),'library-big'):btn('paste',video?t('Paste text'):t('Paste article'),'clipboard-paste')+btn('import',t('Import page'),'file-up'))+btn('manual',t('Add manually'),'pencil-line')+'</div>'
 $('find').onsubmit=e=>{e.preventDefault();lookup()}
 $('query').oninput=()=>{stop();$('results').hidden=true;$('query').setCustomValidity('')}
 click('manual',()=>review({kind,...(book?{}:{url:url($('query').value)})}))
 if(book)click('class',()=>{stop();results(books,t('Energy books'))})
 else{click('paste',paste);click('import',()=>$('page').click())}
}
function results(matches,message){
 const box=$('results');box.hidden=false
 box.innerHTML='<p class="sub" role="status">'+esc(message)+'</p>'+matches.map((b,i)=>'<button class="pick" id="result'+i+'"><span>'+esc(b.title)+'<small>'+esc([b.author,b.publisher,b.date,b.isbn].filter(Boolean).join(' · '))+'</small></span>'+icons['chevron-right']+'</button>').join('')
 matches.forEach((b,i)=>click('result'+i,()=>review({kind:'book',...b},-1,t('verifyBook'))))
}
async function lookup(){
 stop()
 const raw=$('query').value.trim(),book=active==='book',link=url(raw)
 if(!raw||!book&&!link){$('query').setCustomValidity(book?t('bookRequired'):t('linkRequired'));$('query').reportValidity();return}
 const c=request=new AbortController()
 const timeout=setTimeout(()=>c.abort(),6500)
 const local=book?books.filter(b=>Object.values(b).join(' ').toLowerCase().includes(raw.toLowerCase())||b.isbn===raw.replaceAll('-','')):[]
 if(book)results(local,t('Checking Open Library…'))
 else results([],t('Checking the page…'))
 try{
 if(book){
 let more=await search(raw,c.signal)
 if(request!==c)return
 let all=[...local,...more.filter(b=>!local.some(l=>l.isbn===b.isbn))]
 results(all,all.length?t('selectEdition'):t('noBooks'))
 }else{
 let data={}
 try{data=await webpage(link,c.signal)}catch{}
 if(request!==c)return
 const got=Object.keys(data).length>0
 review({kind:active,...suggest(link),...data},-1,got?t('Check these details.'):t('linkOnly'))
 }
 }catch(e){if(request===c)results(local,t('libraryUnavailable'))}
 finally{clearTimeout(timeout)}
}

function capture(html,plain){
 const data=extract(html,plain),link=url($('query').value)||data.url
 review({kind:active,...(link?suggest(link):{}),...data,url:link||''},-1,t('verifyPage'))
}
function paste(){
 stop();$('results').hidden=true
 dialog(t('Paste from your page'),'<p>'+t('pasteHelp')+'</p><label>'+t('Article text')+'<textarea id="articleText" rows="6" maxlength="500000"></textarea></label>'+btn('read',t('Find details'),'search','primary'))
 let rich=''
 $('articleText').onpaste=e=>{rich=e.clipboardData.getData('text/html')}
 $('articleText').oninput=e=>{if(e.inputType!=='insertFromPaste')rich=''}
 click('read',()=>capture(rich,$('articleText').value))
 $('articleText').focus()
}
$('page').onchange=async e=>{
 const file=e.target.files[0];e.target.value='';if(!file)return
 stop()
 if(file.size>12000000||!/[.]html?$/i.test(file.name))return toast(t('importLimit'))
 capture(await file.text(),'')
}
function review(s,index=-1,message=''){
 stop();if($('results'))$('results').hidden=true
 const k=s.kind,book=k==='book',interview=k==='interview',video=k==='video',web=['website','image','article','video'].includes(k)
 const {citation}=format()
 const webText=k==='website'||k==='article'
 const clue=key=>webText?t('hint'+key):''
 const author=video?t('Channel or uploader'):interview?t('Person you interviewed'):k==='image'?t('Artist or photographer'):t('author')
 const form='<form id="review">'+(message?'<div class="tip guide">'+esc(message)+(message===t('linkOnly')?btn('clues',t('Paste article'),'clipboard-paste'):'')+'</div>':'')+
 (web?field('url',t('Page link'),s.url,'https://...',k==='image'?'':'required',clue('Link')):'')+
 (interview?'':field('title',book?t('Book title'):video?t('Video title'):k==='image'?t('Image title or description'):web?t('Page title'):t('title'),s.title,'','required',clue('Title')))+
 field('author',author,s.org||s.channel||s.author,'',interview?'required':'',clue('Author'))+
 (!video&&!interview?'<label class="check"><input type="checkbox" name="isOrg" '+(s.org?'checked':'')+'>'+t('isGroup')+'</label>':'')+
 (web?'<div class="pair">':'')+
 (web?field('site',video?t('Video platform'):t('Website name'),s.site,'',k==='image'?'':'required',clue('Website')):'')+
 (!video&&!interview?field('publisher',web?t('Publisher, if different'):t('publisher'),s.publisher,'','',clue('Publisher')):'')+
 (web&&!video?'</div><div class="pair">':'')+
 field('date',book?t('Year published'):interview?t('Interview date'):t('Date published'),s.date,book?'2025':t('Day month year'),interview?'required':'',clue('Date'))+
 (web?field('access',t('Date you visited'),s.access??today(),'','type="date"',clue('Access')):'')+
 (web?'</div>':'')+
 (book?field('isbn',t('ISBN, if known'),s.isbn):'')+
 (!interview?'<p class="sub">'+t('missingInfo')+'</p>':'')+
 '<details><summary>'+t('Where do I find this?')+'</summary><p>'+(book?t('bookHelp'):interview?t('interviewHelp'):video?t('videoHelp'):t('pageHelp'))+'</p>'+(!video&&!interview?'<p>'+t('authorsHelp')+'</p>':'')+'</details>'+
 (isAPA()&&!interview?'<details id="apaEdit"><summary>'+t('apaCaps')+'</summary>'+field('apaTitle',t('apaTitle'),s.apaTitle,'','',t('apaNames'))+'</details>':'')+
 (isAPA()&&interview?tip(t('interviewAPA')):'')+
 '<div class="preview"><strong>'+t(isAPA()?'APA preview':'MLA preview')+'</strong><article id="preview"></article></div><div role="alert" id="error" class="danger" hidden></div><button class="primary">'+(index<0?t('Add to my shelf'):t('Save changes'))+icons.check+'</button></form>'
 dialog(index<0?t('Check your source'):t('Edit source'),form,web)
 $('reviewLanguage').onchange=e=>{
 const values=[...$('review').elements].filter(el=>el.name).map(el=>[el.name,el.value,el.checked])
 const onlyLink=message===t('linkOnly')
 const scroll=modal.scrollTop,help=modal.querySelector('details').open,caps=$('apaEdit')?.open
 changeLanguage(e.target.value)
 review(s,index,onlyLink?t('linkOnly'):message?t('Check these details.'):'')
 for(const [name,value,checked] of values){
 const el=$('review').elements.namedItem(name)
 el.value=value
 if(el.type==='checkbox')el.checked=checked
 }
 modal.querySelector('details').open=help
 if($('apaEdit'))$('apaEdit').open=caps
 $('review').dispatchEvent(new Event('input'))
 $('reviewLanguage').focus({preventScroll:true});modal.scrollTop=scroll
 }
 if($('clues'))click('clues',()=>{$('query').value=$('f-url').value;paste()})
 const get=()=>{
 const data=Object.fromEntries([...new FormData($('review'))].map(([n,v])=>[n,v.trim()]))
 if(data.isOrg){data.org=data.author;delete data.author;delete data.isOrg}
 if(video){data.channel=data.author;delete data.author}
 if(interview)data.title=data.author
 if(!isAPA()&&s.apaTitle&&s.title===data.title)data.apaTitle=s.apaTitle
 return {...data,kind:k,notes:s.notes||'',page:s.page||''}
 }
 const display=()=>{const v=get()
 if($('f-apaTitle'))$('f-apaTitle').placeholder=apa.sentence({...v,apaTitle:''})
 $('preview').innerHTML=v.title?citation(v):t('Enter the details above.');$('error').hidden=true}
 if($('f-apaTitle')){
 const input=$('f-apaTitle')
 $('f-title').oninput=()=>{input.value=''}
 $('apaEdit').ontoggle=()=>{if($('apaEdit')?.open&&!input.value)input.value=input.placeholder}
 }
 $('review').oninput=display;display()
 $('review').onsubmit=e=>{
 e.preventDefault()
 let v=get()
 const error=t=>{$('error').hidden=false;$('error').textContent=t}
 if(interview&&!v.date)return error(t('Enter the interview date.'))
 if(!v.title||web&&k!=='image'&&(!v.site||!v.url))return error(t('missingTitle'))
 if(v.url){v.url=url(v.url);if(!v.url)return error(t('invalidLink'))}
 if(book&&v.date&&!/^\d{4}$/.test(v.date))return error(t('Use a four-digit year.'))
 const rows=project().sources
 const same=(a,b)=>a&&b&&a.trim().toLowerCase()===b.trim().toLowerCase()
 if(rows.some((r,i)=>i!==index&&(same(r.url?.split('#')[0],v.url?.split('#')[0])&&r.kind===k&&k!=='image'||same(r.isbn,v.isbn)||same(citation(r),citation(v)))))return error(t('duplicateSource'))
 if(index<0)rows.push(v);else rows[index]=v
 modal.close();draw();start(active);if(matchMedia('(max-width:820px)').matches)toast(index<0?t('Source added'):t('saved'))
 }
}
let t
function languageMenu(id){
 return '<label class="langPick">'+icons.languages+'<select id="'+id+'" aria-label="'+t('language')+'">'+Object.entries(languages).map(([code,name])=>'<option lang="'+code+'" value="'+code+'"'+(code===state.lang?' selected':'')+'>'+name+'</option>').join('')+'</select>'+icons['chevron-down']+'</label>'
}
function changeLanguage(code){
 const query=$('query')?.value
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
 $('toast').textContent=''


$('types').innerHTML=['website','book','video','other'].map(k=>btn(k,image(k)+names[k])).join('')
for(const b of $('types').children)b.onclick=()=>start(b.id)
start(active)
 if(query&&$('query'))$('query').value=query
 draw()
}
document.querySelectorAll('[data-i]').forEach(i=>i.outerHTML=icons[i.dataset.i])
document.addEventListener('invalid',e=>{
 if(e.target.validity?.valueMissing)e.target.setCustomValidity(t('requiredField'))
},true)
document.addEventListener('input',e=>{if(e.target.setCustomValidity)e.target.setCustomValidity('')})
for(const style of ['MLA','APA'])click(style,()=>{project().style=style;draw()})
click('save',save);click('open',()=>$('load').click());click('projects',projects)
click('dark',()=>theme(true));click('light',()=>theme(false));click('works',()=>works())
click('help',()=>dialog(t('Using Source Shelf')+' Auto',
 '<h3>'+t('Add what you used')+'</h3><p>'+t('sourceGuide')+'</p>'+
 '<h3>'+t('When a link doesn’t work')+'</h3><p>'+t('linkGuide')+'</p>'+
 '<h3>'+t('Keep your work')+'</h3><p>'+t('backupGuide')+'</p>'+
 '<h3>'+t('Where does my work go?')+'</h3><p>'+t('privacyGuide')+'</p>'+
 (location.protocol==='https:'?'<a class="primary" href="./index.html" download="Source Shelf Auto.html">'+icons.download+t('Download offline app')+'</a>':'')))
changeLanguage(state.lang);theme(state.dark)

