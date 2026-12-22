// Monta somente os arquivos públicos do site, sem estudos ou originais do Drive.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root=fileURLToPath(new URL('../',import.meta.url));
const destination=path.join(root,'dist');
fs.mkdirSync(destination,{recursive:true});
for(const file of ['index.html','styles.css','script.js','surf-story.js','presentation.js','presentation.css','scene-design.js','touch-presentation.js','touch-presentation.css','.nojekyll']){
  fs.copyFileSync(path.join(root,file),path.join(destination,file));
}
for(const directory of ['fontes','fotos']){
  fs.cpSync(path.join(root,'assets',directory),path.join(destination,'assets',directory),{recursive:true});
}
// Prova da prancha, em /v2/. Não altera a página principal.
fs.cpSync(path.join(root,'v2'),path.join(destination,'v2'),{recursive:true});
// Mesma prancha, com a Morena, em /v3/.
fs.cpSync(path.join(root,'v3'),path.join(destination,'v3'),{recursive:true});
// Página original com o capítulo de projetos, em /v4/.
fs.cpSync(path.join(root,'v4'),path.join(destination,'v4'),{recursive:true});
console.log('Publicação estática preparada em dist/.');
