import http from 'node:http'
import fs from 'node:fs'
const root='dist/publish/'
const files=new Map(fs.readdirSync(root+'art').filter(x=>x.endsWith('.webp')).map(name=>['/art/'+name,root+'art/'+name]))
files.set('/',root+'index.html')
files.set('/index.html',root+'index.html')
http.createServer((req,res)=>{
  const file=files.get(req.url.split('?')[0])
  if(!file){res.writeHead(404);res.end();return}
  res.writeHead(200,{'Content-Type':file.endsWith('.webp')?'image/webp':'text/html; charset=utf-8','Cache-Control':file.endsWith('.webp')?'private, max-age=600':'no-cache'})
  fs.createReadStream(file).pipe(res)
}).listen(5185,'127.0.0.1',()=>console.log('Grand Voyage at http://127.0.0.1:5185/'))
