/* Comprobación opcional (Node 18+). No se necesita para publicar. */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const get = name => fs.readFileSync(path.join(root, name), 'utf8');
const errors = [];
let c;
try {
  const match = get('portfolio-data.js').match(/window\.PORTFOLIO\s*=\s*([\s\S]*);\s*$/);
  if (!match) throw Error('No se encuentra la asignación de PORTFOLIO');
  c = JSON.parse(match[1]);
} catch(e) { errors.push('Datos no válidos: '+e.message); }
const checkAsset = value => {
  if (!value) return;
  if (/^https?:\/\//i.test(value)) return;
  if (!value.startsWith('assets/') || value.includes('..') || !fs.existsSync(path.join(root, value))) errors.push('Recurso inexistente: '+value);
};
const checkLink = raw => {
  try { const u=new URL(raw); if(!['https:','http:'].includes(u.protocol)) throw Error(); }
  catch { errors.push('Enlace no válido: '+raw); }
};
if(c){
  if (!c.artist?.name?.trim()) errors.push('Falta el nombre artístico.');
  checkAsset(c.artist?.heroImage);
  for(const s of c.social??[])checkLink(s.url);
  for(const r of c.releases??[]){if(!r.title)errors.push('Lanzamiento sin título');checkAsset(r.image);for(const l of r.links??[])checkLink(l.url)}
  for(const t of c.tracks??[]){if(!t.title||!t.genre)errors.push('Tema sin título o género');checkLink(t.url)}
  for(const p of c.photos??[])checkAsset(p.src);
  for(const p of c.press??[])checkLink(p.url);
  const links=(c.tracks??[]).map(t=>t.url);
  if(new Set(links).size!==links.length)errors.push('Hay enlaces de temas duplicados.');
}
for(const name of ['index.html','press.html','tools/editor.html']){
  for(const m of get(name).matchAll(/(?:src|href)="([^"]+)"/g)){
    const value=m[1];if(value.startsWith('#')||/^https?:\/\//i.test(value))continue;
    if(!fs.existsSync(path.resolve(root,path.dirname(name),value)))errors.push(name+': recurso inexistente '+value);
  }
}
for(const name of ['app.js','portfolio-data.js','press.js','tools/editor.js'])try{new vm.Script(get(name),{filename:name})}catch(e){errors.push(e.message)}
if(errors.length){console.error(errors.join('\n'));process.exit(1)}
console.log('Datos, scripts y recursos correctos. '+(c?.tracks?.length??0)+' temas en el catálogo.');
