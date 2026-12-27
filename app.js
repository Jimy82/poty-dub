(() => {
  "use strict";
  const config = window.PORTFOLIO;
  if (!config || !config.artist) return;
  const $ = id => document.getElementById(id);
  const translations = {
    es:{skip:"Saltar al contenido",music:"Música",about:"Sobre mí",radioArchive:"Cuarta Frekuenzia · archivo de radio (2017–2020)",press:"Prensa",gallery:"Fotos",contact:"Contacto",explore:"Escuchar música",live:"Directos",upcoming:"Próximas fechas",past:"Archivo de actuaciones",eventSource:"Ver ficha del evento",tickets:"Entradas",downloadLogo:"Descargar logotipo",releases:"Lanzamientos",catalogue:"Catálogo",fullProfile:"Perfil en SoundCloud",search:"Buscar canción",all:"Todos",noResults:"No hay canciones que coincidan con la búsqueda.",showAll:"Ver todo el catálogo",showLess:"Mostrar menos",featured:"Último lanzamiento",label:"Sello",date:"Publicación",duration:"Duración",listen:"Escuchar en",pressKitTitle:"Ficha de prensa",pressKitDescription:"Biografía, catálogo y contacto, en un formato preparado para medios y sellos.",openPress:"Abrir ficha de prensa",contactDesc:"Para colaboraciones, medios y contrataciones.",source:"Ver referencia",tracks:"temas",noReleases:"No hay lanzamientos publicados.",close:"Cerrar"},
    en:{skip:"Skip to content",music:"Music",about:"About",radioArchive:"Cuarta Frekuenzia · radio archive (2017–2020)",press:"Press",gallery:"Gallery",contact:"Contact",explore:"Listen to music",live:"Live",upcoming:"Upcoming dates",past:"Show archive",eventSource:"View event",tickets:"Tickets",downloadLogo:"Download logo",releases:"Releases",catalogue:"Catalogue",fullProfile:"SoundCloud profile",search:"Search tracks",all:"All",noResults:"No tracks match your search.",showAll:"View full catalogue",showLess:"Show less",featured:"Latest release",label:"Label",date:"Release date",duration:"Duration",listen:"Listen on",pressKitTitle:"Press kit",pressKitDescription:"Biography, catalogue and contact details for media and labels.",openPress:"Open press kit",contactDesc:"For collaborations, media and bookings.",source:"View reference",tracks:"tracks",noReleases:"No releases available.",close:"Close"}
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
    $("hero-role").textContent=a.role||"";$("hero-role").hidden=!a.role;$("hero-location").textContent=local(a.location);$("hero-location").hidden=!local(a.location);
    $("hero-credit").textContent=local(a.heroCredit);$("hero-credit").hidden=!local(a.heroCredit);
    const hero=$("hero-picture");hero.replaceChildren();
    const src=localImage(a.heroImage);
    hero.parentElement.classList.toggle("has-artist-photo", Boolean(src && !["assets/soundsystem.webp","assets/soundwall.webp"].includes(src)));
    if(src){const im=document.createElement("img");im.src=src;im.alt=local(a.heroAlt);im.fetchPriority="high";im.addEventListener("error",()=>{im.remove()});hero.append(im)}
    addSocial("hero-social");
  }
  function renderReleases(){
    const target=$("release-list");target.replaceChildren();const releases=releaseOrder();
    $("release-heading").textContent=t(releases.length===1?"featured":"releases");
    if(!releases.length){target.append(text("p",t("noReleases"),"section-subtitle"));return}
    for(const release of releases){
      const card=text("article","","release-card");
      const image=localImage(release.image),illustration=localImage(release.editorialImage);
      const art=text("div","","release-art");
      const fallbackArt=()=>{
        art.className="release-art empty";art.setAttribute("aria-hidden","true");art.replaceChildren();
        if(illustration){
          art.classList.add("illustrated");const bg=document.createElement("img");bg.src=illustration;bg.alt="";bg.className="release-illustration";bg.loading="lazy";
          bg.addEventListener("error",()=>{bg.remove();art.classList.remove("illustrated")});art.append(bg);
        }
        art.append(text("div",release.title,"release-title-art"));
      };
      if(image){const im=document.createElement("img");im.src=image;im.alt=release.imageAlt||release.title;im.className="cover";im.loading="lazy";im.addEventListener("error",fallbackArt);art.append(im)}
      else fallbackArt();
      const detail=text("div","","release-details");
      const head=document.createElement("div");head.append(text("h3",release.title));if(release.collection)head.append(text("p",release.collection,"collection"));
      const meta=text("div","","release-meta");
      const pairs=[[t("label"),release.label],[t("date"),formatDate(release.date)],[t("duration"),release.duration]];
      for(const [name,value] of pairs){if(!value)continue;const group=document.createElement("div");group.append(text("span",name),text("strong",value));meta.append(group)}
      const actions=text("div","","release-actions");
      for(const link of release.links??[]){const a=external(t("listen")+" "+link.name,link.url,"button dark-button");if(a){const arrow=text("span","↗","button-arrow");arrow.setAttribute("aria-hidden","true");a.append(arrow);actions.append(a)}}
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
  function renderEvents(){
    const list=$("event-list");list.replaceChildren();
    const events=(config.events??[]).filter(e=>e&&e.title&&/^\d{4}-\d{2}-\d{2}$/.test(e.date||"")&&!Number.isNaN(Date.parse(e.date))&&new Date(e.date+"T00:00:00Z").toISOString().slice(0,10)===e.date);
    $("live").hidden=!events.length;$("live-nav").hidden=!events.length;
    if(!events.length)return;
    const d=new Date(),today=[d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");
    const groups=[
      ["upcoming",events.filter(e=>e.date>=today).sort((a,b)=>a.date.localeCompare(b.date))],
      ["past",events.filter(e=>e.date<today).sort((a,b)=>b.date.localeCompare(a.date))]
    ];
    for(const [kind,items] of groups){
      if(!items.length)continue;
      const group=text("div","","event-group "+kind);
      if(groups.every(([,arr])=>arr.length)||kind==="upcoming")group.append(text("h3",t(kind),"event-group-title"));
      for(const event of items){
        const row=text("article","","event-row");
        const date=document.createElement("time");date.className="event-date";date.dateTime=event.date;
        const [year,month,day]=event.date.split("-");date.append(text("span",day,"event-day"),text("span",new Intl.DateTimeFormat(lang==="es"?"es-ES":"en-GB",{month:"short",year:"numeric",timeZone:"UTC"}).format(new Date(event.date+"T00:00:00Z")),"event-month"));
        const image=localImage(event.image);
        const info=text("div","","event-info");info.append(text("h3",event.title,"event-title"));
        info.append(text("p",[event.venue,event.city].filter(Boolean).join(" · "),"event-venue"));
        if(event.lineup)info.append(text("p",event.lineup,"event-lineup"));
        const actions=text("div","","event-actions");
        if(kind==="upcoming"&&event.ticketsUrl){const link=external(t("tickets"),event.ticketsUrl,"button");if(link)actions.append(link)}
        if(event.url){const link=external(t("eventSource")+" ↗",event.url,"event-link");if(link)actions.append(link)}
        row.append(date);
        if(image){const photo=document.createElement("img");photo.src=image;photo.alt=local(event.imageAlt);photo.loading="lazy";photo.className="event-image";row.classList.add("with-photo");photo.addEventListener("error",()=>{photo.remove();row.classList.remove("with-photo")});row.append(photo)}
        row.append(info,actions);group.append(row);
      }
      list.append(group);
    }
  }
  function renderStructuredData(){
    const canonical="https://jimy82.github.io/poty-dub/",a=config.artist;
    const artist={"@type":"Person","@id":canonical+"#artist",name:a.name,url:canonical,jobTitle:a.role||"Musician",description:local(a.bio)};
    const profiles=(config.social??[]).filter(s=>["SoundCloud","Bandcamp","Instagram","YouTube","Facebook"].includes(s.name)&&validLink(s.url)).filter(s=>!s.url.includes("/track/")).map(s=>validLink(s.url));
    if(profiles.length)artist.sameAs=profiles;
    const recordings=releaseOrder().map(r=>{
      const rec={"@type":"MusicRecording",name:r.title,byArtist:{"@id":artist["@id"]}};
      if(r.collection)rec.inAlbum={"@type":"MusicAlbum",name:r.collection};
      if(r.date)rec.datePublished=r.date;
      if(/^\d+:\d{2}$/.test(r.duration||"")){const [m,s]=r.duration.split(":");rec.duration="PT"+Number(m)+"M"+Number(s)+"S"}
      const url=(r.links??[]).map(l=>validLink(l.url)).find(Boolean);if(url)rec.url=url;
      return rec;
    });
    $("structured-data").textContent=JSON.stringify({"@context":"https://schema.org","@graph":[artist,...recordings]});
  }
  function renderAbout(){
    const a=config.artist;
    $("about-name").replaceChildren(document.createTextNode(a.name),text("span","."));
    $("role").textContent=a.role||"";$("role").hidden=!a.role;
    $("bio").textContent=local(a.bio);
    const radio=$("radio-archive-link");radio.hidden=a.showRadioArchive===false;radio.href="radio.html?lang="+lang;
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
    document.title=config.artist.name+" — "+(config.artist.role||t("music"))+(local(config.artist.location)?" · "+local(config.artist.location):"");
    renderHero();renderReleases();renderFilters();renderTracks();renderEvents();renderAbout();renderGallery();renderPress();renderContact();renderStructuredData();
    try{localStorage.setItem("potydub-language",lang)}catch(e){}
  }
  document.querySelectorAll("[data-lang]").forEach(b=>b.addEventListener("click",()=>setLanguage(b.dataset.lang)));
  $("track-search").addEventListener("input",e=>{query=e.target.value;renderTracks()});
  $("show-more").addEventListener("click",()=>{expanded=!expanded;renderTracks()});
  setLanguage(lang);
})();
