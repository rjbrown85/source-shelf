import test from 'node:test'
import assert from 'node:assert/strict'
import {unzipSync,strFromU8} from 'fflate'
import {citation,key,word,inline} from '../src/mla.js'
import {suggest,url,books} from '../src/find.js'
const book={...books[0],kind:'book',notes:'Do not print'}
test('author, punctuation, italic title and edition',()=>{
 assert.equal(citation(book),'Drummond, Allan. <i>'+book.title+'</i>. Farrar, Straus and Giroux, 2020.')
 assert.equal(inline({...book,page:'7'}),'(Drummond 7)')
})
test('unknown author and date, URL cleanup and retrieval date',()=>{
 const s={...suggest(url('www.eia.gov/kids/energy-sources/solar/?utm_source=school')),kind:'website',access:'2026-09-17'}
 assert.equal(citation(s),'“Solar.” <i>Energy Kids</i>, U.S. Energy Information Administration, www.eia.gov/kids/energy-sources/solar/. Accessed 17 Sept. 2026.')
 assert.ok(key(book)<key(s))
 assert.equal(url('javascript:alert(1)'),'')
})
test('names, interviews and no doubled punctuation',()=>{
 assert.equal(citation({kind:'interview',author:'Priya Shah',date:'2026-01-02'}),'Shah, Priya. Personal interview. 2 Jan. 2026.')
 assert.equal(citation({kind:'book',author:'Jane Lee;Sam King',title:'Why?',date:'2025'}),'Lee, Jane, and Sam King. <i>Why?</i> 2025.')
})
test('Word document includes hanging indents and double spacing, omits notes',()=>{
 const xml=strFromU8(unzipSync(word([book]))['word/document.xml'])
 for(const s of ['w:hanging="720"','w:line="480"','Drummond, Allan.','<w:i/>'])assert.ok(xml.includes(s))
 assert.ok(!xml.includes(book.notes))
})
import {legacy} from '../src/doc.js'
import CFB from 'cfb'
test('legacy Word binary has Unicode text, correct length and multi-page formatting tables',()=>{
 const data=legacy(Array(65).fill(book))
 const doc=CFB.read(Buffer.from(data),{type:'buffer'})
 const w=CFB.find(doc,'WordDocument').content
 const text=w.subarray(2048,w.readUInt32LE(28)).toString('utf16le')
 assert.equal(text.length,w.readUInt32LE(76))
 assert.equal(text.split('Drummond, Allan').length,66)
 assert.ok(!text.includes(book.notes))
 assert.ok(w.readUInt32LE(128)>1)
})
import {languages,messages,translator} from '../src/languages.js'
import {date} from '../src/mla.js'
test('all four menus have translations with matching placeholders',()=>{
 assert.deepEqual(Object.keys(languages),['en','zh-Hans','ko','sv'])
 for(const [key,row] of Object.entries(messages)){
 assert.equal(row.length,4,key)
 for(const s of row){
 assert.ok(s.trim(),key)
 assert.deepEqual(s.match(/{\w+}/g),row[0].match(/{\w+}/g),key)
 }
 }
 assert.equal(translator('en')('hintLink'),'Put your link here.')
 assert.equal(translator('unknown')('website'),'Website')
})
test('local publication dates produce the same MLA date',()=>{
 for(const s of ['24 mars 2025','2025年3月24日','2025년 3월 24일','2025-03-24'])assert.equal(date(s),'24 Mar. 2025')
})
