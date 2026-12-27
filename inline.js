import fs from 'node:fs'
const read=f=>fs.readFileSync('web/'+f,'utf8')
let css=read('style.css').replace(/url\((\w+.woff)\)/g,(_,file)=>'url(data:font/woff;base64,'+fs.readFileSync('web/'+file).toString('base64')+')')
let html=read('index.html').replace(/<script async.*?<\/script>/,'').replace(/<link rel="stylesheet"[^>]*>/,()=>'<style>'+css+'</style>').replace('<script src="game.js"></script>',()=>'<script>'+read('game.js').replaceAll('</script','<\\/script')+'</script>')
fs.writeFileSync('Dont-Drop-It.html',html)
