import test from 'node:test'
import assert from 'node:assert/strict'
import {unzipSync,strFromU8} from 'fflate'
import {books} from '../src/find.js'
import {citation,inline,options,apaDate} from '../src/apa.js'
import * as mla from '../src/mla.js'

const page=Object.freeze({kind:'website',title:'How Wind Moves',author:'Nina M. Park',date:'2024-05-08',site:'Science Lab',publisher:'Example Group',url:'https://example.org/wind',access:'2025-03-01'})
test('APA preview and Word use the same source without altering MLA',()=>{
 const before=mla.citation(page)
 assert.equal(citation(page),'Park, N. M. (2024, May 8). <i>How wind moves</i>. Science Lab. https://example.org/wind')
 assert.equal(inline({...page,page:'12'}),'(Park, 2024, p. 12)')
 assert.equal(inline({...page,page:'12–14'}),'(Park, 2024, pp. 12–14)')
 const xml=strFromU8(unzipSync(mla.word([page],false,options))['word/document.xml'])
 for(const part of ['References','<w:b/>','<w:i/>','w:hanging="720"','Park, N. M.', 'How wind moves'])assert(xml.includes(part))
 assert(!xml.includes('Accessed'))
 assert.equal(mla.citation(page),before)
})
test('missing author, group author, no date, and contributor order',()=>{
 const item={...page,author:'',date:''}
 assert.equal(citation(item),'<i>How wind moves</i>. (n.d.). Science Lab. https://example.org/wind')
 assert.equal(citation({...item,org:item.site}),'Science Lab. (n.d.). <i>How wind moves</i>. https://example.org/wind')
 const many={...page,author:'Park, Mina; Sam Jones；Linh Tran'}
 assert.match(citation(many),/^Park, M., Jones, S., &amp; Tran, L\./)
 assert.equal(inline(many),'(Park et al., 2024)')
})
test('class books, channels and private interviews',()=>{
 assert.match(citation({...books[0],kind:'book'}),/the world’s biggest solar plant/)
 assert.match(citation({...books[1],kind:'book'}),/Electrical wizard: How Nikola Tesla lit up the world/)
 assert.equal(citation({...page,kind:'video',author:'',channel:'Wind Lab',site:'YouTube'}),'Wind Lab. (2024, May 8). <i>How wind moves</i> [Video]. YouTube. https://example.org/wind')
 assert.equal(citation({...page,kind:'interview'}),'(N. M. Park, personal communication, May 8, 2024)')
})
test('localized dates, title overrides and HTML escaping',()=>{
 for(const value of ['24 mars 2025','2025年3月24日','2025년 3월 24일','2025-03-24','March 24, 2025'])assert.equal(apaDate(value),'2025, March 24')
 assert.match(citation({...page,apaTitle:'Wind in <Shanghai>'}),/<i>Wind in &lt;Shanghai&gt;<\/i>/)
})
