import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
const base=fileURLToPath(new URL('../',import.meta.url));
const html=fs.readFileSync(path.join(base,'index.html'),'utf8');
const data=JSON.parse(fs.readFileSync(path.join(base,'referencia/conteudo.json'),'utf8'));
const normalize=s=>s.replace(/\s+/g,' ').trim();
const visible=normalize(html.match(/<main[\s\S]*?<\/main>/)[0].replace(/<[^>]+>/g,' ').replaceAll('&quot;','"').replaceAll('&amp;','&').replaceAll('&lt;','<').replaceAll('&gt;','>'));
const phrases=[...data.hero,...data.about.blocks,data.skills.eyebrow,data.skills.title,...data.skills.items,data.work.eyebrow,data.work.title,...data.academic.items.flatMap(c=>[c.title,c.institution,c.year]),data.academic.eyebrow,data.academic.title,...data.methodology.blocksInDomOrder];
for(const job of data.work.items)phrases.push(job.title,job.company,job.location,job.period,...job.description.split(/\n\s*\n/),...job.skills);
for(const phrase of phrases)assert(visible.includes(normalize(phrase)),`Texto ausente ou alterado: ${phrase}`);
const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length,'IDs duplicados');
for(const [,id] of html.matchAll(/href="#([^"]+)"/g))assert(ids.includes(id),`Âncora sem destino: ${id}`);
const files=new Set([...html.matchAll(/(?:src|href)="([^"#]+)"/g)].map(m=>m[1]).filter(s=>!s.includes(':')).map(s=>s.split('?')[0]));
for(const [,value] of html.matchAll(/srcset="([^"]+)"/g))for(const item of value.split(','))files.add(item.trim().split(' ')[0]);
const css=fs.readFileSync(path.join(base,'styles.css'),'utf8');for(const [,file]of css.matchAll(/url\("([^"]+)"\)/g))files.add(file);
for(const file of files)assert(fs.statSync(path.join(base,file)).isFile(),`Arquivo ausente: ${file}`);
assert.equal((html.match(/data-water/g)||[]).length,6);
assert.equal((html.match(/class="method-step /g)||[]).length,5);
assert.equal((html.match(/class="skill"/g)||[]).length,10);
assert.equal((html.match(/class="work-item"/g)||[]).length,4);
assert.equal((html.match(/class="academic-item"/g)||[]).length,2);
assert(!html.includes('bruce@banner.com'));
for(const url of ['mailto:murilo.pintopereira@gmail.com','https://wa.me/5551997738316','https://www.behance.net/murilopereira'])assert(html.includes(url));
console.log(`${phrases.length} trechos originais preservados; ${files.size} recursos locais existentes; âncoras e estrutura válidas.`);
if(process.argv.includes('--http')){
  for(const file of ['/',...files]){const response=await fetch(new URL(file,'http://127.0.0.1:3000/'));assert.equal(response.status,200,`${file}: ${response.status}`);await response.arrayBuffer();}
  console.log('Todas as rotas de produção responderam HTTP 200.');
}
