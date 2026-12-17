import fs from 'node:fs'
import {buildSync} from 'esbuild'

const read=p=>fs.readFileSync(p,'utf8')
const icons='languages image mic circle-play layout-grid library folder-open chevron-down moon sun circle-help arrow-right link clipboard-paste file-up pencil-line plus x check download copy trash-2 file-text printer search book-open pencil folder-down chevron-left globe book-marked video notebook-pen library-big save chevron-right'.split(' ')
const guided=process.argv.includes('--guided')
if(guided)icons.push('italic','external-link')
const glyphs=Object.fromEntries(icons.map(name=>[name,read('node_modules/lucide-static/icons/'+name+'.svg').replace(/<!--[\s\S]*?-->/,'').replace('<svg','<svg aria-hidden="true"').trim()]))
const font=fs.readFileSync('node_modules/@fontsource-variable/nunito/files/nunito-latin-wght-normal.woff2').toString('base64')
const favicon='data:image/svg+xml;base64,'+Buffer.from(glyphs.library.replace('currentColor','#3988df')).toString('base64')
const script=buildSync({entryPoints:[guided?'src/guided.js':'src/app.js'],bundle:true,write:false,format:'iife',target:'es2020',minify:true,define:{GLYPHS:JSON.stringify(glyphs)}}).outputFiles[0].text
const legal=['@fontsource-variable/nunito','lucide-static','fflate','cfb','adler-32','crc-32'].map(n=>n+'\n'+read('node_modules/'+n+'/LICENSE')).join('\n')
if(guided)fs.mkdirSync('guided',{recursive:true})
fs.writeFileSync(guided?'guided/index.html':'index.html',read(guided?'src/guided.html':'src/shell.html').replace('FAVICON',favicon).replace('STYLES',()=>read('src/style.css').replace('FONTDATA',font)+(guided?read('src/guided.css'):'')).replace('SCRIPTBODY',()=>script.replace(/<\/script/gi,'<\\/script')).replace('LICENSES',()=>legal.replaceAll('--','- -')))

