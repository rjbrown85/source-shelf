import fs from 'node:fs'
import {buildSync} from 'esbuild'
import {art} from './src/art.js'
const read=p=>fs.readFileSync(p,'utf8')
const icons='folder-open chevron-down moon sun circle-help arrow-right link clipboard-paste file-up pencil-line plus x check download copy trash-2 file-text printer search book-open pencil folder-down chevron-left globe book-marked video notebook-pen library-big save chevron-right'.split(' ')
const glyphs=Object.fromEntries(icons.map(name=>[name,read('node_modules/lucide-static/icons/'+name+'.svg').replace(/<!--[\s\S]*?-->/,'').replace('<svg','<svg aria-hidden="true"').trim()]))
const font=fs.readFileSync('node_modules/@fontsource-variable/nunito/files/nunito-latin-wght-normal.woff2').toString('base64')
const images=Object.fromEntries(Object.entries(art).map(([k,v])=>[k,'data:image/svg+xml;base64,'+Buffer.from(v).toString('base64')]))
const script=buildSync({entryPoints:['src/app.js'],bundle:true,write:false,format:'iife',target:'es2020',minify:true,define:{GLYPHS:JSON.stringify(glyphs),ART:JSON.stringify(images)}}).outputFiles[0].text
const legal=['@fontsource-variable/nunito','lucide-static','fflate'].map(n=>n+'\n'+read('node_modules/'+n+'/LICENSE')).join('\n')
fs.writeFileSync('index.html',read('src/shell.html').replace('FAVICON',images.logo).replace('STYLES',()=>read('src/style.css').replace('FONTDATA',font)).replace('SCRIPTBODY',()=>script.replace(/<\/script/gi,'<\\/script')).replace('LICENSES',()=>legal.replaceAll('--','- -')))

