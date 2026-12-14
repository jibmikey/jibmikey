import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
const read = name => readFileSync('src/'+name,'utf8');
const html = read('index.html').replace('/* CSS */',()=>read('style.css')).replace('/* APP */',()=>[read('calendar.js'),read('app.js'),read('property-layout.js'),'start();'].join('\n'));
mkdirSync('dist/server',{recursive:true});
writeFileSync('dist/server/index.js','const html = '+JSON.stringify(html)+';\n'+read('worker.js'));
