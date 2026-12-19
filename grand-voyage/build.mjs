import fs from 'node:fs'
import {buildSync} from 'esbuild'

const data=(file,mime)=>'data:'+mime+';base64,'+fs.readFileSync(file).toString('base64')
const code=buildSync({entryPoints:['main.js'],bundle:true,loader:{'.png':'dataurl','.pdf':'binary'},write:false,minify:true,legalComments:'inline'}).outputFiles[0].text
const css=fs.readFileSync('style.css','utf8').replace(/FONT\((.*?),(.+?)\)/g,(_,name,style)=>
  data('node_modules/@fontsource/'+name+'/files/'+name+'-latin-400-'+style+'.woff2','font/woff2'))
const licenses=['three','@fontsource/anton','@fontsource/bodoni-moda','@fontsource/dm-sans']
  .map(n=>fs.readFileSync('node_modules/'+n+'/LICENSE','utf8')).join('\n')
const source=fs.readFileSync('index.html','utf8')
  .replace('<!--STYLE-->',()=>'<style>'+css+'</style>')
  .replace('<!--CODE-->',()=>'<script>'+code.replaceAll('</script','<\\/script')+'</script>')+'\n<!--\n'+licenses+'\n-->'
const assets=['01-set-sail','02-world-map','03-captain-and-crew',null,
  '05-automaton-island','06-captains-journal','07-whirlpool','08-treasure-island']
const file=i=>'art/'+assets[i]+'.webp'
fs.mkdirSync('dist/publish/art',{recursive:true})
const page=source.replace(/ART(\d)/g,(_,i)=>{
  fs.copyFileSync(file(i),'dist/publish/'+file(i))
  return './'+file(i)
})
const offline=source.replace(/ART(\d)/g,(_,i)=>data(file(i),'image/webp'))
fs.writeFileSync('dist/publish/index.html',page)
fs.writeFileSync('dist/Grand-Voyage.html',offline)
fs.writeFileSync('dist/index.html',offline)
console.log('Built dist/publish and dist/Grand-Voyage.html')
