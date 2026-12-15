import {legacy} from './doc.js'
import {books,search,extract,url,suggest,webpage} from './find.js'
import {esc,key,inline,citation,word,documentHTML} from './mla.js'
const $=id=>document.getElementById(id), icons=GLYPHS
const names={website:'Website',book:'Book',video:'Video',other:'More',interview:'Interview',image:'Image',report:'Report or handout',article:'Online article'}
const image=k=>icons[({website:'globe',book:'book-open',video:'circle-play',other:'layout-grid',shelf:'library-big',image:'image',article:'file-text',interview:'mic',report:'notebook-pen'})[k]]
const btn=(id,text,icon='',cl='')=>'<button type="button" id="'+id+'" class="'+cl+'">'+(icons[icon]||'')+text+'</button>'
const field=(id,label,v='',hint='',attr='')=>'<label>'+label+'<input maxlength="1000" id="f-'+id+'" name="'+id+'" value="'+esc(v)+'" placeholder="'+esc(hint)+'" '+attr+'></label>'
const tip=t=>'<div class="tip">'+esc(t)+'</div>'
const click=(id,fn)=>$(id).onclick=fn
const today=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
const modal=$('modal')
function dialog(title,body,wide=false){
 stop()
 modal.classList.toggle('wide',wide)
 modal.innerHTML='<div class="line"><h2 id="dialogTitle">'+esc(title)+'</h2><button class="square" aria-label="Close" id="close">'+icons.x+'</button></div><div class="stack">'+body+'</div>'
 if(!modal.open)modal.showModal()
 click('close',()=>modal.close())
 modal.scrollTop=0
}
let timer
function toast(t){clearTimeout(timer);$('toast').textContent=t;timer=setTimeout(()=>$('toast').textContent='',4000)}
const empty=name=>({name,sources:[]})
let state={projects:[empty('My Project')],current:0,dark:true}
const storage='source-shelf.v1'
try{const old=JSON.parse(localStorage.getItem(storage));if(old?.projects?.[old.current])state=old}catch{}
const project=()=>state.projects[state.current]
function persist(){
 try{localStorage.setItem(storage,JSON.stringify(state));$('autosave').textContent=''}
 catch{$('autosave').textContent='Use Save project to keep your work.'}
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
function save(){download(project().name+'.sources',JSON.stringify({app:'Source Shelf',version:1,...project()}),'application/json')}
function projects(){
 dialog('My projects','<form id="rename">'+field('name','Project name',project().name,'','required')+'<div class="row">'+btn('new','New project','plus')+'<button class="primary">Rename</button></div></form><hr style="margin:0;border:0;border-top:1px solid var(--line)">'+state.projects.map((p,i)=>'<button class="pick" id="p'+i+'">'+icons['folder-open']+'<span>'+esc(p.name)+'<small>'+count(p)+'</small></span>'+(i===state.current?icons.check:'')+'</button>').join('')+'<div class="row">'+btn('backup','Save project','save')+btn('restore','Open file','folder-open')+'</div><p class="sub">Save a .sources file before changing devices or clearing your browser.</p>'+btn('remove','Remove this project','trash-2','plain danger'))
 $('rename').onsubmit=e=>{e.preventDefault();project().name=$('f-name').value.trim().slice(0,80)||project().name;modal.close();draw()}
 click('new',()=>{
 dialog('New project','<form id="create">'+field('name','Project name','','My research','required')+'<button class="primary">Create project</button></form>')
 $('create').onsubmit=e=>{e.preventDefault();switchTo(state.projects.push(empty($('f-name').value.trim().slice(0,80)||'My Project'))-1)}
 })
 state.projects.forEach((p,i)=>click('p'+i,()=>switchTo(i)))
 click('backup',save);click('restore',()=>$('load').click())
 click('remove',()=>{
 dialog('Remove project?',tip('This removes '+project().name+' and its sources from this browser. Save a copy first if you need it.')+btn('back','Keep project')+btn('yes','Remove project','trash-2','danger'))
 click('back',projects);click('yes',()=>{state.projects.splice(state.current,1);if(!state.projects.length)state.projects.push(empty('My Project'));switchTo(0)})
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
 return Object.fromEntries(Object.entries(s).filter(([k])=>'kind title author org channel date publisher site access page notes url isbn'.split(' ').includes(k)))
 })
 let n=p.name.slice(0,80),suffix=1
 while(state.projects.some(p=>p.name===n))n=p.name.slice(0,70)+' ('+(++suffix)+')'
 switchTo(state.projects.push({name:n,sources})-1);toast('Opened '+n)
 }catch{dialog('Couldn’t open this project',tip('Choose a .sources file saved from Source Shelf.'))}
}
const count=p=>p.sources.length+' source'+(p.sources.length===1?'':'s')
function draw(){
 $('print').replaceChildren()
 const p=project()
 p.sources.sort((a,b)=>key(a).localeCompare(key(b),'en',{sensitivity:'base',ignorePunctuation:true}))
 $('name').textContent=p.name;$('count').textContent=p.sources.length?count(p):'';$('count').hidden=!p.sources.length;$('works').disabled=!p.sources.length
 $('sources').innerHTML=p.sources.length?p.sources.map((s,i)=>'<div class="source">'+image(s.kind)+'<div><strong>'+esc(s.title)+'</strong><small>'+esc([s.org||s.author||s.channel||s.site||names[s.kind],s.date].filter(Boolean).join(' · '))+'</small><div class="row">'+btn('edit'+i,'Edit','pencil','plain')+btn('note'+i,s.notes?'My notes':'Add note','notebook-pen','plain')+'<button class="plain" aria-label="Remove '+esc(s.title)+'" id="del'+i+'">'+icons['trash-2']+'</button></div></div></div>').join(''):'<div class="empty">'+image('shelf')+'<p>No sources yet</p></div>'
 p.sources.forEach((s,i)=>{
 click('edit'+i,()=>review(s,i))
 click('note'+i,()=>{
 dialog('Research notes','<strong>'+esc(s.title)+'</strong><label>What did you learn?<textarea id="memo" rows="5" maxlength="12000" placeholder="Use your own words.">'+esc(s.notes)+'</textarea></label>'+field('page','Page number, if shown',s.page,'12')+'<div class="tip" id="inline"></div>'+btn('done','Save notes','check','primary'))
 const update=()=>$('inline').textContent='In your writing  '+inline({...s,page:$('f-page').value.trim()})
 $('f-page').oninput=update;update()
 click('done',()=>{s.notes=$('memo').value.trim();s.page=$('f-page').value.trim();modal.close();draw()})
 })
 click('del'+i,()=>{
 dialog('Remove this source?',tip(s.title)+btn('keep','Keep it')+btn('delete','Remove from shelf','trash-2','danger'))
 click('keep',()=>modal.close());click('delete',()=>{p.sources.splice(i,1);modal.close();draw()})
 })
 })
 persist()
}
function works(notes=false){
 const rows=project().sources,doc=documentHTML(rows,notes),title=notes?'Research Notes':'Works Cited'
 dialog(project().name,'<div class="row">'+btn('switch',notes?'Works Cited':'Research notes','notebook-pen')+btn('copy','Copy','copy')+btn('pdf','Print / PDF','printer')+btn('word','Word','download','primary')+'</div><div id="formats" hidden>'+btn('docx','Word (.docx)','file-text')+btn('doc','Word 97–2003 (.doc)','file-text')+'</div><div id="paper"  class="paper">'+doc+'</div>',true)
 click('switch',()=>works(!notes))
 $('word').setAttribute('aria-expanded','false')
 click('word',()=>{$('formats').hidden=!$('formats').hidden;$('word').setAttribute('aria-expanded',!$('formats').hidden)})
 click('doc',()=>download(project().name+' - '+title+'.doc',legacy(rows,notes),'application/msword'))
 click('docx',()=>download(project().name+' - '+title+'.docx',word(rows,notes),'application/vnd.openxmlformats-officedocument.wordprocessingml.document'))
 click('pdf',()=>{modal.close();$('print').innerHTML=doc;window.print()})
 click('copy',async()=>{
 const selection=window.getSelection(),range=document.createRange()
 range.selectNodeContents($('paper'));selection.removeAllRanges();selection.addRange(range)
 try{
 if(!document.execCommand('copy'))await navigator.clipboard.write([new ClipboardItem({'text/html':new Blob([doc],{type:'text/html'}),'text/plain':new Blob([selection.toString()],{type:'text/plain'})})])
 $('copy').textContent='Copied';selection.removeAllRanges()
 }catch{$('copy').textContent='Use ⌘C or Ctrl+C'}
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
 target.innerHTML='<form id="find"><label for="query">'+(book?'Book title, author or ISBN':video?'Video link':'Website link')+'</label><div class="bar">'+icons[book?'search':'link']+'<input id="query" maxlength="2000" placeholder="'+(book?'Search for your book':'https://...')+'" required autocomplete="off" '+(book?'':'inputmode="url" autocapitalize="off"')+'></div><button id="go" class="primary">'+(book?'Find my book':'Find details')+icons['arrow-right']+'</button></form><div id="results" class="stack" hidden></div><div class="rule">or</div><div class="alts">'+(book?btn('class','Class books','library-big'):btn('paste',video?'Paste text':'Paste article','clipboard-paste')+btn('import','Import page','file-up'))+btn('manual','Add manually','pencil-line')+'</div>'
 $('find').onsubmit=e=>{e.preventDefault();lookup()}
 $('query').oninput=()=>{stop();$('results').hidden=true;$('query').setCustomValidity('')}
 click('manual',()=>review({kind,...(book?{}:{url:url($('query').value)})}))
 if(book)click('class',()=>{stop();results(books,'Energy books')})
 else{click('paste',paste);click('import',()=>$('page').click())}
}
function results(matches,message){
 const box=$('results');box.hidden=false
 box.innerHTML='<p class="sub" role="status">'+esc(message)+'</p>'+matches.map((b,i)=>'<button class="pick" id="result'+i+'"><span>'+esc(b.title)+'<small>'+esc([b.author,b.publisher,b.date,b.isbn].filter(Boolean).join(' · '))+'</small></span>'+icons['chevron-right']+'</button>').join('')
 matches.forEach((b,i)=>click('result'+i,()=>review({kind:'book',...b},-1,'Check the title and year against your copy.')))
}
async function lookup(){
 stop()
 const raw=$('query').value.trim(),book=active==='book',link=url(raw)
 if(!raw||!book&&!link){$('query').setCustomValidity(book?'Enter a title, author or ISBN.':'Paste a full link, such as https://www.nasa.gov/');$('query').reportValidity();return}
 const c=request=new AbortController()
 const timeout=setTimeout(()=>c.abort(),6500)
 const local=book?books.filter(b=>Object.values(b).join(' ').toLowerCase().includes(raw.toLowerCase())||b.isbn===raw.replaceAll('-','')):[]
 if(book)results(local,'Checking Open Library…')
 else results([],'Checking the page…')
 try{
 if(book){
 let more=await search(raw,c.signal)
 if(request!==c)return
 let all=[...local,...more.filter(b=>!local.some(l=>l.isbn===b.isbn))]
 results(all,all.length?'Choose the edition you used.':'No match. Try the ISBN or enter the book by hand.')
 }else{
 let data={}
 try{data=await webpage(link,c.signal)}catch{}
 if(request!==c)return
 const got=Object.keys(data).length>0
 review({kind:active,...suggest(link),...data},-1,got?'Check these details.':'Suggestions from the link only.')
 }
 }catch(e){if(request===c)results(local,'Open Library is unavailable. Try the class books or enter the details by hand.')}
 finally{clearTimeout(timeout)}
}

function capture(html,plain){
 const data=extract(html,plain),link=url($('query').value)||data.url
 review({kind:active,...(link?suggest(link):{}),...data,url:link||''},-1,'Check the details against your page.')
}
function paste(){
 stop();$('results').hidden=true
 dialog('Paste from your page','<p>Copy the heading, author and date from the page. Paste them here.</p><label>Article text<textarea id="articleText" rows="6" maxlength="500000"></textarea></label>'+btn('read','Find details','search','primary'))
 let rich=''
 $('articleText').onpaste=e=>{rich=e.clipboardData.getData('text/html')}
 $('articleText').oninput=e=>{if(e.inputType!=='insertFromPaste')rich=''}
 click('read',()=>capture(rich,$('articleText').value))
 $('articleText').focus()
}
$('page').onchange=async e=>{
 const file=e.target.files[0];e.target.value='';if(!file)return
 stop()
 if(file.size>12000000||!/[.]html?$/i.test(file.name))return toast('Choose a saved HTML webpage under 12 MB.')
 capture(await file.text(),'')
}
function review(s,index=-1,message=''){
 stop();if($('results'))$('results').hidden=true
 const k=s.kind,book=k==='book',interview=k==='interview',video=k==='video',web=['website','image','article','video'].includes(k)
 const author=video?'Channel or uploader':interview?'Person you interviewed':k==='image'?'Artist or photographer':'Author'
 const form='<form id="review">'+(message?'<div class="tip guide">'+esc(message)+(message.includes('link only')?btn('clues','Paste article','clipboard-paste'):'')+'</div>':'')+
 (web?field('url','Page link',s.url,'https://...',k==='image'?'':'required'):'')+
 (interview?'':field('title',book?'Book title':video?'Video title':k==='image'?'Image title or description':web?'Page title':'Title',s.title,'','required'))+
 field('author',author,s.org||s.channel||s.author,'',interview?'required':'')+
 (!video&&!interview?'<label class="check"><input type="checkbox" name="isOrg" '+(s.org?'checked':'')+'>The author is an organization</label>':'')+
 (web?'<div class="pair">':'')+
 (web?field('site',video?'Video platform':'Website name',s.site,'',k==='image'?'':'required'):'')+
 (!video&&!interview?field('publisher',web?'Publisher, if different':'Publisher',s.publisher):'')+
 (web&&!video?'</div><div class="pair">':'')+
 field('date',book?'Year published':interview?'Interview date':'Date published',s.date,book?'2025':'Day month year',interview?'required':'')+
 (web?field('access','Date you visited',s.access??today(),'','type="date"'):'')+
 (web?'</div>':'')+
 (book?field('isbn','ISBN, if known',s.isbn):'')+
 (!interview?'<p class="sub">If the author or date isn’t listed, leave it blank.</p>':'')+
 '<details><summary>Where do I find this?</summary><p>'+(book?'Check the title page and its back for the full title, publisher and year.':interview?'Use the date you spoke to the person.':video?'Look under the player for the channel name and upload date.':'Look under the heading for the author and date. Check the logo for the site name. Use the link to the page you read.')+'</p>'+(!video&&!interview?'<p>For several authors, separate names with a semicolon. You can also enter a name as Last, First.</p>':'')+'</details>'+
 '<div class="preview"><strong>MLA preview</strong><article id="preview"></article></div><div role="alert" id="error" class="danger" hidden></div><button class="primary">'+(index<0?'Add to my shelf':'Save changes')+icons.check+'</button></form>'
 dialog(index<0?'Check your source':'Edit source',form,web)
 if($('clues'))click('clues',()=>{$('query').value=$('f-url').value;paste()})
 const get=()=>{
 const data=Object.fromEntries([...new FormData($('review'))].map(([n,v])=>[n,v.trim()]))
 if(data.isOrg){data.org=data.author;delete data.author;delete data.isOrg}
 if(video){data.channel=data.author;delete data.author}
 if(interview)data.title=data.author
 return {...data,kind:k,notes:s.notes||'',page:s.page||''}
 }
 const display=()=>{const v=get();$('preview').innerHTML=v.title?citation(v):'Enter the details above.';$('error').hidden=true}
 $('review').oninput=display;display()
 $('review').onsubmit=e=>{
 e.preventDefault()
 let v=get()
 const error=t=>{$('error').hidden=false;$('error').textContent=t}
 if(interview&&!v.date)return error('Enter the interview date.')
 if(!v.title||web&&k!=='image'&&(!v.site||!v.url))return error('Fill in the title and website details.')
 if(v.url){v.url=url(v.url);if(!v.url)return error('Check the page link. It should start with https:// or http://.')}
 if(book&&v.date&&!/^\d{4}$/.test(v.date))return error('Use a four-digit year.')
 const rows=project().sources
 const same=(a,b)=>a&&b&&a.trim().toLowerCase()===b.trim().toLowerCase()
 if(rows.some((r,i)=>i!==index&&(same(r.url?.split('#')[0],v.url?.split('#')[0])&&r.kind===k&&k!=='image'||same(r.isbn,v.isbn)||same(citation(r),citation(v)))))return error('This source is already on your shelf. You can edit it there.')
 if(index<0)rows.push(v);else rows[index]=v
 modal.close();draw();start(active);if(matchMedia('(max-width:820px)').matches)toast(index<0?'Source added':'Saved')
 }
}
document.querySelectorAll('[data-i]').forEach(i=>i.outerHTML=icons[i.dataset.i])

$('types').innerHTML=['website','book','video','other'].map(k=>btn(k,image(k)+names[k])).join('')
for(const b of $('types').children)b.onclick=()=>start(b.id)
click('save',save);click('open',()=>$('load').click());click('projects',projects)
click('dark',()=>theme(true));click('light',()=>theme(false));click('works',()=>works())
click('help',()=>dialog('Using Source Shelf',
 '<h3>Add what you used</h3><p>Choose a source type. Check the title and names before adding it. For a PDF, try More → Report or handout.</p>'+
 '<h3>When a link doesn’t work</h3><p>Keep the link in the box. Choose Paste article and paste the heading, name and date. You can also import a saved HTML page or type the details.</p>'+
 '<h3>Keep your work</h3><p>Open the folder above to switch projects. Use Save project for a backup, then Open project on another computer. On a shared device, remove your project after saving.</p>'+
 '<h3>Where does my work go?</h3><p>Your shelf stays in this browser. Find details contacts the page you enter. Find my book sends your search to Open Library. Use only public links. Pasting, file imports and manual entry work offline.</p>'+
 (location.protocol==='https:'?'<a class="primary" href="./index.html" download="Source Shelf.html">'+icons.download+'Download offline app</a>':'')))
theme(state.dark);start('website');draw()

