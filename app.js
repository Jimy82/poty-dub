(() => {
  "use strict";
  const config = window.PORTFOLIO;
  if (!config || !config.artist) return;
  const $ = id => document.getElementById(id);
  const translations = {
    es:{skip:"Saltar al contenido",music:"Música",about:"Sobre mí",press:"Prensa",gallery:"Fotos",contact:"Contacto",explore:"Descubrir música",releases:"Lanzamientos",catalogue:"Catálogo",fullProfile:"Perfil en SoundCloud",search:"Buscar canción",all:"Todos",noResults:"No hay canciones que coincidan con la búsqueda.",showAll:"Ver todo el catálogo",showLess:"Mostrar menos",featured:"Último lanzamiento",label:"Sello",date:"Publicación",duration:"Duración",listen:"Escuchar en",pressKitTitle:"Ficha de prensa",pressKitDescription:"Biografía, catálogo y contacto, en un formato preparado para medios y sellos.",openPress:"Abrir ficha de prensa",contactDesc:"Para colaboraciones, medios y contrataciones.",source:"Ver referencia",tracks:"temas",noReleases:"No hay lanzamientos publicados.",close:"Cerrar"},
    en:{skip:"Skip to content",music:"Music",about:"About",press:"Press",gallery:"Gallery",contact:"Contact",explore:"Explore music",releases:"Releases",catalogue:"Catalogue",fullProfile:"SoundCloud profile",search:"Search tracks",all:"All",noResults:"No tracks match your search.",showAll:"View full catalogue",showLess:"Show less",featured:"Latest release",label:"Label",date:"Release date",duration:"Duration",listen:"Listen on",pressKitTitle:"Press kit",pressKitDescription:"Biography, catalogue and contact details for media and labels.",openPress:"Open press kit",contactDesc:"For collaborations, media and bookings.",source:"View reference",tracks:"tracks",noReleases:"No releases available.",close:"Close"}
  };
  let lang="es", genre="all", query="", expanded=false;
  try { const saved=localStorage.getItem("potydub-language"); if(saved==="en")lang="en"; } catch(e){}
  const t = key => translations[lang][key] || key;
  const local = value => (typeof value==="string"?value:(value?.[lang]??value?.es??value?.en??""));
  const text = (tag, value, cls) => {const e=document.createElement(tag);e.textContent=value??"";if(cls)e.className=cls;return e};
  function validLink(value, allowMail=false) {
    try{const u=new URL(String(value));return (u.protocol==="https:"||u.protocol==="http:"||(allowMail&&u.protocol==="mailto:"))?u.href:""}catch{return ""}
  }
  function localImage(value) {
    if(typeof value !== "string" || !value.trim()) return "";
    if(/^assets\/[a-zA-Z0-9_./()áéíóúÁÉÍÓÚñÑüÜ -]+$/u.test(value)&&!value.includes(".."))return value;
    return validLink(value);
  }
  function external(name,url,cls="") {
    const safe=validLink(url);
    if(!safe)return null;
    const a=text("a",name,cls);a.href=safe;a.target="_blank";a.rel="noopener noreferrer";return a;
  }
  function addSocial(id) {
    const el=$(id);el.replaceChildren();for(const link of config.social??[]){const node=external(link.name,link.url);if(node)el.append(node)}
  }
  function formatDate(v) {
    if(!v)return "";
    if(!/^\d{4}-\d{2}-\d{2}$/.test(v))return String(v);
    const date=new Date(v+"T00:00:00Z");
    if(Number.isNaN(date.getTime()))return v;
    return new Intl.DateTimeFormat(lang==="es"?"es-ES":"en-GB",{day:"numeric",month:"long",year:"numeric",timeZone:"UTC"}).format(date);
  }
  function releaseOrder(){
    return (config.releases??[]).slice().sort((a,b)=>Number(Boolean(b.featured))-Number(Boolean(a.featured))||String(b.date??"").localeCompare(String(a.date??"")));
  }
  function renderHero(){
    const a=config.artist;
    const lines=a.nameLines?.length>=2?a.nameLines:a.name.trim().split(/\s+/,2);
    $("hero-title").setAttribute("aria-label",a.name);
    $("name-first").textContent=lines[0]??a.name;
    const last=$("name-last");last.replaceChildren(document.createTextNode(lines[1]??""),text("b","."));
    $("hero-location").textContent=local(a.location);$("hero-location").parentElement.hidden=!local(a.location);
    $("hero-credit").textContent=local(a.heroCredit);$("hero-credit").hidden=!local(a.heroCredit);
    const hero=$("hero-picture");hero.replaceChildren();
    const src=localImage(a.heroImage);
    if(src){const im=document.createElement("img");im.src=src;im.alt=local(a.heroAlt);im.fetchPriority="high";im.addEventListener("error",()=>{im.remove()});hero.append(im)}
    const featured=releaseOrder()[0];
    const stamp=$("hero-feature");stamp.replaceChildren();
    if(featured){
      const link=document.createElement("a");link.href="#music";
      link.append(text("span",t("featured"),"stamp-label"),text("span",featured.title,"stamp-title"),text("span",featured.label||formatDate(featured.date),"stamp-meta"));
      stamp.append(link);
    }
    stamp.hidden=!featured;
    addSocial("hero-social");
  }
  function renderReleases(){
    const target=$("release-list");target.replaceChildren();const releases=releaseOrder();
    if(!releases.length){target.append(text("p",t("noReleases"),"section-subtitle"));return}
    for(const release of releases){
      const card=text("article","","release-card");
      const image=localImage(release.image);
      const art=text("div","",image?"release-art":"release-art empty");
      if(image){const im=document.createElement("img");im.src=image;im.alt=release.imageAlt||release.title;im.className="cover";im.loading="lazy";im.addEventListener("error",()=>{art.className="release-art empty";art.replaceChildren(text("div",release.title,"release-title-art"))});art.append(im)}
      else {art.setAttribute("aria-hidden","true");art.append(text("div",release.title,"release-title-art"))}
      const detail=text("div","","release-details");
      const head=document.createElement("div");head.append(text("h3",release.title));if(release.collection)head.append(text("p",release.collection,"collection"));
      const meta=text("div","","release-meta");
      const pairs=[[t("label"),release.label],[t("date"),formatDate(release.date)],[t("duration"),release.duration]];
      for(const [name,value] of pairs){if(!value)continue;const group=document.createElement("div");group.append(text("span",name),text("strong",value));meta.append(group)}
      const actions=text("div","","release-actions");
      for(const link of release.links??[]){const a=external(t("listen")+" "+link.name,link.url,"button");if(a)actions.append(a)}
      detail.append(head,meta,actions);card.append(art,detail);target.append(card);
    }
  }
  function renderFilters(){
    const target=$("genre-filters");target.replaceChildren();
    const genres=["all",...new Set((config.tracks??[]).map(x=>x.genre).filter(Boolean))];
    for(const g of genres){const b=text("button",g==="all"?t("all"):g,"filter"+(genre===g?" selected":""));b.type="button";b.setAttribute("aria-pressed",String(genre===g));b.addEventListener("click",()=>{genre=g;expanded=false;renderFilters();renderTracks()});target.append(b)}
  }
  function renderTracks(){
    const tracks=config.tracks??[];
    const normalized = value => (value??"").trim().toLocaleLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
    const matching=tracks.filter(x=>(genre==="all"||x.genre===genre)&&(!query||normalized(x.title+" "+x.genre).includes(normalized(query))));
    $("catalogue-count").textContent=tracks.length+" "+t("tracks")+" · SoundCloud";
    const list=$("track-list");list.replaceChildren();
    const shown=expanded||query||genre!=="all"?matching:matching.slice(0,6);
    for(const track of shown){const a=external("",""+track.url,"track-row");if(!a)continue;a.setAttribute("aria-label",track.title+" — "+t("listen")+" SoundCloud");a.append(text("h3",track.title),text("span",track.genre??"","track-genre"),text("span","↗","track-action"));list.append(a)}
    if(!shown.length)list.append(text("p",t("noResults"),"no-results"));
    const more=$("show-more");more.hidden=matching.length<=6||!!query||genre!=="all";more.textContent=expanded?t("showLess"):t("showAll")+" ("+matching.length+")";more.setAttribute("aria-expanded",String(expanded));
  }
  function renderAbout(){
    const a=config.artist;
    $("about-name").replaceChildren(document.createTextNode(a.name),text("span","."));
    $("role").textContent=a.role||"";$("role").hidden=!a.role;
    $("bio").textContent=local(a.bio);
    const tags=$("about-tags");tags.replaceChildren();
    const genres=[...new Set((config.tracks??[]).map(x=>x.genre).filter(Boolean))];
    for(const g of genres)tags.append(text("span",g));
  }
  function renderGallery(){
    const photos=(config.photos??[]).filter(p=>localImage(p.src));
    $("gallery").hidden=photos.length===0;$("gallery-nav").hidden=photos.length===0;
    const list=$("gallery-list");list.replaceChildren();
    for(const p of photos){const fig=document.createElement("figure"),im=document.createElement("img");im.src=localImage(p.src);im.alt=local(p.alt);im.loading="lazy";im.addEventListener("error",()=>{fig.remove()});fig.append(im);if(local(p.caption))fig.append(text("figcaption",local(p.caption)));list.append(fig)}
  }
  function renderPress(){
    $("press-link").href="press.html?lang="+lang;
    const box=$("press-mentions");box.replaceChildren();
    for(const mention of config.press??[]){const card=text("article","","mention");card.append(text("h3",mention.name),text("p",local(mention.text)));const link=external(t("source"),mention.url);if(link)card.append(link);box.append(card)}
    $("press-mentions").hidden=!((config.press??[]).length);
  }
  function renderContact(){
    const artist=config.artist, email=String(artist.email||"").trim();
    const good=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    const link=$("email-link");
    if(good){link.href="mailto:"+email;link.textContent=email}
    $("contact").hidden=!good;$("contact-nav").hidden=!good;
    $("copyright").textContent="© "+(artist.copyrightYear||new Date().getFullYear())+" "+artist.name;
    addSocial("footer-social");
  }
  function setLanguage(next){
    lang=next==="en"?"en":"es";document.documentElement.lang=lang;
    for(const e of document.querySelectorAll("[data-text]"))e.textContent=t(e.dataset.text);
    for(const b of document.querySelectorAll("[data-lang]")){const active=b.dataset.lang===lang;b.classList.toggle("selected",active);b.setAttribute("aria-pressed",String(active))}
    const search=$("track-search");search.placeholder=t("search");search.setAttribute("aria-label",t("search"));
    const sc=config.social?.find(x=>x.name.toLowerCase()==="soundcloud");const scLink=$("catalogue-link");
    if(sc&&validLink(sc.url))scLink.href=validLink(sc.url);else scLink.hidden=true;
    document.title=config.artist.name+" — "+t("music");
    renderHero();renderReleases();renderFilters();renderTracks();renderAbout();renderGallery();renderPress();renderContact();
    try{localStorage.setItem("potydub-language",lang)}catch(e){}
  }
  document.querySelectorAll("[data-lang]").forEach(b=>b.addEventListener("click",()=>setLanguage(b.dataset.lang)));
  $("track-search").addEventListener("input",e=>{query=e.target.value;renderTracks()});
  $("show-more").addEventListener("click",()=>{expanded=!expanded;renderTracks()});
  setLanguage(lang);
})();
