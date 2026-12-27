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
  for(const r of c.releases??[]){if(!r.title)errors.push('Lanzamiento sin título');checkAsset(r.image);checkAsset(r.editorialImage);for(const l of r.links??[])checkLink(l.url)}
  for(const t of c.tracks??[]){if(!t.title||!t.genre)errors.push('Tema sin título o género');checkLink(t.url)}
  for(const e of c.events??[]){
    if(!e.title||!e.venue||!e.city||!/^\d{4}-\d{2}-\d{2}$/.test(e.date||"")||Number.isNaN(Date.parse(e.date))||new Date(e.date+"T00:00:00Z").toISOString().slice(0,10)!==e.date)errors.push('Actuación sin fecha o datos válidos: '+e.title);
    checkAsset(e.image);if(e.url)checkLink(e.url);if(e.ticketsUrl)checkLink(e.ticketsUrl);
  }
  for(const p of c.photos??[])checkAsset(p.src);
  for(const p of c.press??[])checkLink(p.url);
  const links=(c.tracks??[]).map(t=>t.url);
  if(new Set(links).size!==links.length)errors.push('Hay enlaces de temas duplicados.');
}
for(const name of ['index.html','press.html','radio.html','tools/editor.html']){
  for(const m of get(name).matchAll(/(?:src|href)="([^"]+)"/g)){
    const value=m[1];if(value.startsWith('#')||/^https?:\/\//i.test(value))continue;
    if(!fs.existsSync(path.resolve(root,path.dirname(name),value.split(/[?#]/)[0])))errors.push(name+': recurso inexistente '+value);
  }
}
for(const name of ['app.js','portfolio-data.js','press.js','radio-data.js','radio.js','tools/editor.js'])try{new vm.Script(get(name),{filename:name})}catch(e){errors.push(e.message)}
const radioContext={window:{}};
let numberOfEpisodes=0;
try {
  vm.runInNewContext(get('radio-data.js'),radioContext,{filename:'radio-data.js'});
  const episodes=radioContext.window.RADIO_ARCHIVE;
  if(!Array.isArray(episodes))throw Error('El archivo de radio no contiene una lista.');
  numberOfEpisodes=episodes.length;
  const ids=new Set(),numbers=new Set();
  for(const ep of episodes){
    if(!Number.isInteger(ep.number)||ep.number<1||!ep.roman||!/^\d{2}:[0-5]\d:[0-5]\d$/.test(ep.duration)||!/^[a-z0-9-]+$/.test(ep.slug)||!Number.isSafeInteger(ep.id)||ep.id<1)throw Error('Episodio de radio no válido: '+ep.number);
    if(ids.has(ep.id)||numbers.has(ep.number))throw Error('Episodio duplicado: '+ep.number);
    ids.add(ep.id);numbers.add(ep.number);
    if(ep.date&&(!/^\d{4}-\d{2}-\d{2}$/.test(ep.date)||Number.isNaN(Date.parse(ep.date))||new Date(ep.date+'T00:00:00Z').toISOString().slice(0,10)!==ep.date))throw Error('Fecha de episodio inválida: '+ep.number);
    checkLink('https://www.ivoox.com/en/cuarta-frekuenzia-'+ep.slug+'-audios-mp3_rf_'+ep.id+'_1.html');
  }
} catch(e){errors.push(e.message)}
if(errors.length){console.error(errors.join('\n'));process.exit(1)}
console.log('Datos, scripts y recursos correctos. '+(c?.tracks?.length??0)+' temas en el catálogo · '+(c?.events?.length??0)+' actuaciones · '+numberOfEpisodes+' episodios de radio.');
