(() => {
  "use strict";
  const $=id=>document.getElementById(id);
  const records=Array.isArray(window.RADIO_ARCHIVE)?window.RADIO_ARCHIVE:[];
  const translations={
    es:{skip:"Saltar a los episodios",back:"Volver a Poty Dub",intro:"Archivo de un programa de radio autogestionado dedicado a la música underground en vinilo, con entrevistas, cine, humor, noticias y sesiones.",source:"Ver el programa en iVoox",archive:"Episodios",search:"Buscar",order:"Orden",newest:"Más recientes",oldest:"Más antiguos",placeholder:"Episodio, artista, estilo…",episode:"Episodio",episodes:"episodios",listen:"Escuchar",noResults:"Ningún episodio coincide con la búsqueda.",note:"Archivo de enlaces. Las grabaciones se escuchan en la plataforma de origen.",title:"Cuarta Frekuenzia — Archivo de radio"},
    en:{skip:"Skip to episodes",back:"Back to Poty Dub",intro:"Archive of an independent radio show dedicated to underground vinyl music, featuring interviews, film, humour, news and DJ sessions.",source:"View the show on iVoox",archive:"Episodes",search:"Search",order:"Order",newest:"Newest first",oldest:"Oldest first",placeholder:"Episode, artist, genre…",episode:"Episode",episodes:"episodes",listen:"Listen",noResults:"No episodes match your search.",note:"Link archive. Recordings are available on the original platform.",title:"Cuarta Frekuenzia — Radio archive"}
  };
  let lang="es";
  try{const requested=new URLSearchParams(location.search).get("lang");lang=requested==="en"?"en":requested==="es"?"es":localStorage.getItem("potydub-language")==="en"?"en":"es"}catch{}
  const t=k=>translations[lang][k];
  const local=v=>v?.[lang]??v?.es??"";
  const el=(tag,txt,cls)=>{const e=document.createElement(tag);e.textContent=txt??"";if(cls)e.className=cls;return e};
  const normalize=s=>String(s??"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
  const seconds=s=>String(s).split(":").reduce((n,x)=>n*60+Number(x),0);
  const formatDate=d=>new Intl.DateTimeFormat(lang==="es"?"es-ES":"en-GB",{day:"numeric",month:"long",year:"numeric",timeZone:"UTC"}).format(new Date(d+"T00:00:00Z"));
  const valid=records.filter(r=>Number.isInteger(r.number)&&typeof r.roman==="string"&&/^\d{2}:[0-5]\d:[0-5]\d$/.test(r.duration)&&/^[a-z0-9-]+$/.test(r.slug)&&Number.isSafeInteger(r.id)&&r.id>0);
  function render(){
    const totalMinutes=Math.round(valid.reduce((sum,r)=>sum+seconds(r.duration),0)/60);
    $("totals").textContent=valid.length+" "+t("episodes")+" · "+Math.floor(totalMinutes/60)+" h "+totalMinutes%60+" min";
    const q=normalize($("query").value.trim()),asc=$("sort").value==="asc";
    const filtered=valid.filter(r=>!q||normalize([r.number,r.roman,t("episode"),local(r.special),local(r.summary),r.date].join(" ")).includes(q)).sort((a,b)=>asc?a.number-b.number:b.number-a.number);
    const list=$("episode-list");list.replaceChildren();
    for(const r of filtered){
      const row=el("li","","episode-row"),a=el("a","","episode-link");
      a.href="https://www.ivoox.com/en/cuarta-frekuenzia-"+r.slug+"-audios-mp3_rf_"+r.id+"_1.html";
      a.target="_blank";a.rel="noopener noreferrer";
      const title=t("episode")+" "+r.roman+(local(r.special)?" · "+local(r.special):"");
      const num=el("span",String(r.number).padStart(2,"0"),"ep-number");num.setAttribute("aria-hidden","true");
      const info=el("div","","ep-info");info.append(el("h3",title,"ep-title"));
      const details=[local(r.summary),r.date?formatDate(r.date):""].filter(Boolean).join(" · ");if(details)info.append(el("p",details,"ep-summary"));
      const play=el("span",t("listen"),"ep-play");const arrow=el("span","↗");arrow.setAttribute("aria-hidden","true");play.append(arrow);
      a.append(num,info,el("span",r.duration,"ep-duration"),play);
      row.append(a);list.append(row);
    }
    $("status").textContent=filtered.length===0?t("noResults"):q?filtered.length+" / "+valid.length+" "+t("episodes"):"";
  }
  function setLang(next){
    lang=next==="en"?"en":"es";document.documentElement.lang=lang;document.title=t("title");
    document.querySelectorAll("[data-i18n]").forEach(node=>node.textContent=t(node.dataset.i18n));
    document.querySelectorAll("[data-lang]").forEach(node=>{const selected=node.dataset.lang===lang;node.classList.toggle("selected",selected);node.setAttribute("aria-pressed",String(selected))});
    $("query").placeholder=t("placeholder");render();
    try{localStorage.setItem("potydub-language",lang)}catch{}
  }
  $("archive-tools").hidden=false;
  $("query").addEventListener("input",render);$("sort").addEventListener("change",render);
  document.querySelectorAll("[data-lang]").forEach(b=>b.addEventListener("click",()=>setLang(b.dataset.lang)));
  setLang(lang);
})();
