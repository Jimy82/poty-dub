(() => {
  "use strict";
  const c=window.PORTFOLIO;if(!c?.artist)return;
  const $=id=>document.getElementById(id);
  const langs={
    es:{back:"Volver a la web",print:"Imprimir / Guardar PDF",bio:"Biografía",releases:"Lanzamientos",tracks:"Música",live:"Directos",mentions:"Prensa",contact:"Contacto y enlaces",trackCount:"temas en SoundCloud",label:"Sello",date:"Publicación",duration:"Duración"},
    en:{back:"Back to website",print:"Print / Save PDF",bio:"Biography",releases:"Releases",tracks:"Music",live:"Live",mentions:"Press",contact:"Contact & links",trackCount:"tracks on SoundCloud",label:"Label",date:"Release",duration:"Duration"}
  };
  let lang=new URLSearchParams(location.search).get("lang")==="en"?"en":"es";
  const local=v=>typeof v==="string"?v:v?.[lang]??v?.es??v?.en??"";
  const node=(tag,value,cls)=>{const e=document.createElement(tag);e.textContent=value??"";if(cls)e.className=cls;return e};
  function validLink(raw){try{const u=new URL(String(raw));return ["https:","http:","mailto:"].includes(u.protocol)?u.href:""}catch{return ""}}
  function addLink(parent,label,url){const safe=validLink(url);if(!safe)return;const a=node("a",label);a.href=safe;a.target="_blank";a.rel="noopener noreferrer";parent.append(a)}
  function fmt(v){if(!v)return "";if(!/^\d{4}-\d{2}-\d{2}$/.test(v))return String(v);const d=new Date(v+"T00:00:00Z");return Number.isNaN(d.getTime())?v:new Intl.DateTimeFormat(lang==="en"?"en-GB":"es-ES",{dateStyle:"long",timeZone:"UTC"}).format(d)}
  function render(){
    const t=langs[lang],a=c.artist;document.documentElement.lang=lang;
    $("back").textContent=t.back;$("print").textContent=t.print;
    ["es","en"].forEach(x=>$(x).setAttribute("aria-pressed",String(x===lang)));
    $("artist-name").replaceChildren(document.createTextNode(a.name),node("span","."));
    $("artist-location").textContent=local(a.location);$("artist-role").textContent=a.role||"";
    $("bio-heading").textContent=t.bio;$("artist-bio").textContent=local(a.bio);
    const photo=c.photos?.find(p=>typeof p.src==="string"&&p.src.startsWith("assets/")&&!p.src.includes(".."));
    $("artist-photo").hidden=!photo;if(photo){$("artist-photo").src=photo.src;$("artist-photo").alt=local(photo.alt)}
    $("release-heading").textContent=t.releases;
    const releases=$("release-info");releases.replaceChildren();
    for(const r of c.releases??[]){const article=document.createElement("article");article.append(node("h3",r.title));if(r.collection)article.append(node("p",r.collection));
      const meta=[r.label&&t.label+": "+r.label,r.date&&t.date+": "+fmt(r.date),r.duration&&t.duration+": "+r.duration].filter(Boolean).join(" · ");article.append(node("p",meta,"foot-meta"));
      for(const l of r.links??[]){const p=document.createElement("p");addLink(p,l.name,l.url);article.append(p)}releases.append(article)}
    $("release-section").hidden=!((c.releases??[]).length);
    $("tracks-heading").textContent=t.tracks;$("track-info").textContent=(c.tracks??[]).length+" "+t.trackCount;
    const tracks=$("track-list");tracks.replaceChildren();for(const x of c.tracks??[]){const p=node("p",x.title+" · "+x.genre);tracks.append(p)}$("track-section").hidden=!((c.tracks??[]).length);
    $("live-heading").textContent=t.live;
    const live=$("live-list");live.replaceChildren();
    for(const e of (c.events??[]).slice().sort((a,b)=>b.date.localeCompare(a.date))){
      const p=node("p","");p.append(node("strong",e.title+" — "),document.createTextNode([fmt(e.date),e.venue,e.city,e.lineup].filter(Boolean).join(" · ")+" "));if(e.url)addLink(p,lang==="en"?"Reference":"Referencia",e.url);live.append(p);
    }
    $("live-section").hidden=!(c.events??[]).length;
    $("mention-heading").textContent=t.mentions;
    const mentions=$("mention-list");mentions.replaceChildren();for(const m of c.press??[]){const p=document.createElement("p");p.append(node("strong",m.name+" — "),document.createTextNode(local(m.text)+" "));addLink(p,lang==="en"?"Reference":"Referencia",m.url);mentions.append(p)}$("mention-section").hidden=!((c.press??[]).length);
    $("contact-heading").textContent=t.contact;
    const links=$("links");links.replaceChildren();
    if(a.email){const p=document.createElement("p");addLink(p,a.email,"mailto:"+a.email);links.append(p)}
    for(const s of c.social??[]){const p=document.createElement("p");p.append(node("strong",s.name+": "));addLink(p,s.url,s.url);links.append(p)}
  }
  $("es").addEventListener("click",()=>{lang="es";render()});
  $("en").addEventListener("click",()=>{lang="en";render()});
  $("print").addEventListener("click",()=>window.print());
  render();
})();
