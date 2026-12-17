import test from 'node:test'
import assert from 'node:assert/strict'
import {check,citation,model,runs,validLink} from '../src/practice.js'
import {documentHTML} from '../src/mla.js'
import {messages} from '../src/languages.js'
import '../src/guided-language.js'

const page={kind:'website',style:'MLA',title:'Sea Ice',author:'Lin Chen',site:'Science Desk',date:'12 March 2021',url:'https://example.com/ice'}
test('The student writes their own entry. Details never supply text to the preview or list.',()=>{
 assert.equal(citation(page),'')
 assert.deepEqual(runs({...page,entry:'My *own* words'}),[['My ',false],['own',true],[' words',false]])
 const html=documentHTML([{...page,entry:'<img> *My source*'}],false,{citation,heading:'References',bold:true})
 assert.match(html,/<b>References<\/b>/)
 assert.match(html,/&lt;img&gt; <i>My source<\/i>/)
 assert.doesNotMatch(html,/Sea Ice|Lin Chen|Science Desk/)
})
test('MLA and APA prompt for different parts',()=>{
 assert.deepEqual(check({...page,entry:'Chen, Lin. “Sea Ice.” *Science Desk*, 12 Mar. 2021, example.com/ice.'}),[])
 assert.deepEqual(check({...page,style:'APA',entry:'Chen, L. (2021, March 12). *Sea ice*. Science Desk. https://example.com/ice'}),[])
 assert(check({...page,entry:'Sea Ice'}).includes('mt'))
 assert(check({...page,style:'APA',entry:'Chen, Lin. *Sea ice*.'}).includes('aa'))
 const unknown={...page,style:'APA',author:'',date:''}
 assert.deepEqual(check({...unknown,entry:'*Sea ice*. (n.d.). Science Desk. https://example.com/ice'}),[])
 assert.equal(model(unknown,true)[0][0],'at')
 assert.equal(model(unknown,true)[1][1],'(n.d.).')
})
test('All six source types have practice examples with four-language prompts',()=>{
 for(const style of ['MLA','APA'])for(const kind of ['book','report','image','website','video','interview']){
 for(const [cue,text] of model({style,kind})){
 assert(messages[cue].length===4&&messages[cue].every(Boolean))
 assert(text)
 }
 }
 for(const [key,labels] of Object.entries(messages))assert.equal(labels.length,4,key)
})
test('The source link only accepts a web address',()=>{
 for(const bad of ['file:///local','javascript:alert(1)','https://user:pass@example.org','bad link'])assert(!validLink(bad))
 assert(validLink(page.url))
})

