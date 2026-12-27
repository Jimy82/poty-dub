(() => {
  "use strict";
  const $=id=>document.getElementById(id);
  if(!window.PORTFOLIO?.artist){$("status").textContent="No se ha podido cargar portfolio-data.js.";return}
  let content=structuredClone(window.PORTFOLIO);
  const lists=["social","releases","tracks","events","press","photos"];
  const defaults={
    social:()=>({name:"",url:""}),
    releases:()=>({title:"",label:"",collection:"",date:"",duration:"",image:"",imageAlt:"",featured:false,editorialImage:"",links:[]}),
    tracks:()=>({title:"",genre:"Dub",url:""}),
    events:()=>({title:"",date:"",venue:"",city:"",lineup:"",image:"",imageAlt:{es:"",en:""},url:"",ticketsUrl:""}),
    press:()=>({name:"",text:{es:"",en:""},url:""}),
    photos:()=>({src:"",alt:{es:"",en:""},caption:{es:"",en:""}})
  };
  const make=(tag,txt,cls)=>{const e=document.createElement(tag);e.textContent=txt??"";if(cls)e.className=cls;return e};
  function field(label,get,set,{type="text",wide=false,placeholder=""}={}){
    const wrapper=make("label",label,wide?"wide":"");
    const input=document.createElement(type==="textarea"?"textarea":"input");
    if(type!=="textarea")input.type=type;
    input.value=get()??"";input.placeholder=placeholder;
    input.addEventListener("input",()=>set(input.value));
    wrapper.append(input);return wrapper;
  }
  function bind(obj,key,label,opts={}){return field(label,()=>obj[key],v=>obj[key]=v,opts)}
  function langFields(obj,key,label,opts={}){
    if(typeof obj[key]!=="object"||!obj[key])obj[key]={es:String(obj[key]??""),en:""};
    return [bind(obj[key],"es",label+" (ES)",opts),bind(obj[key],"en",label+" (EN)",opts)];
  }
  function renderArtist(){
    const a=content.artist,box=$("artist");box.replaceChildren();
    if(!Array.isArray(a.nameLines))a.nameLines=["POTY","DUB"];
    box.append(bind(a,"name","Nombre artístico"),bind(a,"role","Descripción profesional"),
      field("Nombre principal: línea 1",()=>a.nameLines[0],v=>a.nameLines[0]=v),
      field("Nombre principal: línea 2",()=>a.nameLines[1],v=>a.nameLines[1]=v),
      ...langFields(a,"location","Localización"),
      ...langFields(a,"bio","Biografía",{type:"textarea",wide:true}),
      bind(a,"heroImage","Imagen de portada",{wide:true,placeholder:"assets/photos/ignacio.jpg"}),
      ...langFields(a,"heroAlt","Texto alternativo"),...langFields(a,"heroCredit","Crédito de la imagen"),
      bind(a,"email","Correo de contacto",{type:"email"}),bind(a,"copyrightYear","Año del copyright"));
    const radio=make("label","","wide check"),toggle=document.createElement("input");toggle.type="checkbox";toggle.checked=a.showRadioArchive!==false;toggle.addEventListener("change",()=>a.showRadioArchive=toggle.checked);radio.append(toggle,document.createTextNode("Mostrar el enlace discreto al archivo de Cuarta Frekuenzia"));box.append(radio);
  }
  function cardFields(type,obj){
    if(type==="social")return [bind(obj,"name","Plataforma"),bind(obj,"url","Enlace",{type:"url"})];
    if(type==="tracks")return [bind(obj,"title","Título"),bind(obj,"genre","Género"),bind(obj,"url","Enlace",{wide:true,type:"url"})];
    if(type==="releases"){
      const check=make("label","","wide check"),cb=document.createElement("input");cb.type="checkbox";cb.checked=!!obj.featured;cb.addEventListener("change",()=>obj.featured=cb.checked);check.append(cb,document.createTextNode("Destacar en la portada"));
      return [bind(obj,"title","Título"),bind(obj,"label","Sello"),bind(obj,"collection","Recopilatorio o álbum",{wide:true}),bind(obj,"date","Fecha",{type:"date"}),bind(obj,"duration","Duración"),bind(obj,"image","Portada autorizada",{wide:true,placeholder:"assets/photos/cover.jpg"}),bind(obj,"imageAlt","Descripción de la portada",{wide:true}),bind(obj,"editorialImage","Ilustración editorial opcional (no portada oficial)",{wide:true,placeholder:"assets/pirate-ship-art.webp"}),
        field("Enlaces (una línea por plataforma: Spotify | https://...)",()=> (obj.links??[]).map(x=>x.name+" | "+x.url).join("\n"),v=>obj.links=v.split("\n").filter(x=>x.trim()).map(line=>{const [name,...url]=line.split("|");return {name:name.trim(),url:url.join("|").trim()}}),{type:"textarea",wide:true}),check];
    }
    if(type==="events")return [bind(obj,"title","Nombre de la sesión"),bind(obj,"date","Fecha",{type:"date"}),bind(obj,"venue","Sala o festival"),bind(obj,"city","Ciudad"),bind(obj,"lineup","Artistas en el cartel",{wide:true}),bind(obj,"image","Foto o cartel autorizado",{wide:true,placeholder:"assets/photos/cartel.jpg"}),...langFields(obj,"imageAlt","Texto alternativo"),bind(obj,"url","Enlace a la ficha o referencia",{type:"url",wide:true}),bind(obj,"ticketsUrl","Enlace a entradas (si procede)",{type:"url",wide:true})];
    if(type==="press")return [bind(obj,"name","Medio o publicación"),bind(obj,"url","Enlace",{type:"url"}),...langFields(obj,"text","Descripción",{type:"textarea",wide:true})];
    return [bind(obj,"src","Ruta de la imagen",{wide:true,placeholder:"assets/photos/ignacio.jpg"}),...langFields(obj,"alt","Texto alternativo"),...langFields(obj,"caption","Pie de foto")];
  }
  function renderList(type,openIdx=-1){
    const arr=content[type]??(content[type]=[]),box=$(type);box.replaceChildren();
    if(!arr.length)box.append(make("p","No hay elementos. Usa el botón Añadir.","empty"));
    arr.forEach((obj,i)=>{
      const card=document.createElement("details");card.open=i===openIdx;
      const title=make("summary",obj.title||obj.name||obj.src||"Nuevo elemento");card.append(title);
      const body=make("div","","card-body"),fields=make("div","","fields");
      for(const f of cardFields(type,obj)){fields.append(f)}
      fields.addEventListener("input",()=>title.textContent=obj.title||obj.name||obj.src||"Nuevo elemento");
      const actions=make("div","","row-actions");
      const up=make("button","Subir","secondary"),down=make("button","Bajar","secondary"),remove=make("button","Eliminar","danger");
      for(const button of [up,down,remove])button.type="button";up.disabled=i===0;down.disabled=i===arr.length-1;
      up.addEventListener("click",()=>{[arr[i-1],arr[i]]=[arr[i],arr[i-1]];renderList(type,i-1)});
      down.addEventListener("click",()=>{[arr[i+1],arr[i]]=[arr[i],arr[i+1]];renderList(type,i+1)});
      remove.addEventListener("click",()=>{if(confirm("¿Eliminar este elemento de la copia que estás editando?")){arr.splice(i,1);renderList(type)}});
      actions.append(up,down,remove);body.append(fields,actions);card.append(body);box.append(card);
    });
  }
  function render(){renderArtist();lists.forEach(x=>renderList(x))}
  function checkUrl(raw){try{return ["http:","https:"].includes(new URL(raw).protocol)}catch{return false}}
  function checkImage(raw){return !raw||(raw.startsWith("assets/")&&!raw.includes(".."))||checkUrl(raw)}
  function validate(c){
    const errors=[];
    if(!c||typeof c!=="object"||!c.artist||typeof c.artist.name!=="string"||!c.artist.name.trim())return ["El nombre artístico es obligatorio."];
    for(const list of lists){if(!Array.isArray(c[list]))errors.push(list+": se esperaba una lista.");}
    if(errors.length)return errors;
    const a=c.artist;
    if(a.email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(a.email))errors.push("Correo no válido.");
    if(!checkImage(a.heroImage))errors.push("La ruta de la imagen principal no es válida.");
    for(const [i,s] of c.social.entries()){if(!s?.name?.trim()||!checkUrl(s?.url))errors.push("Enlace "+(i+1)+": nombre o URL no válidos.")}
    for(const [i,r] of c.releases.entries()){
      if(!r?.title?.trim())errors.push("Lanzamiento "+(i+1)+": falta título.");
      if(r?.date&&!/^\d{4}-\d{2}-\d{2}$/.test(r.date))errors.push("Lanzamiento "+(i+1)+": fecha no válida.");
      if(!checkImage(r?.editorialImage))errors.push("Lanzamiento "+(i+1)+": ruta de ilustración no válida.");
      if(!checkImage(r?.image))errors.push("Lanzamiento "+(i+1)+": ruta de portada no válida.");
      if(!Array.isArray(r?.links))errors.push("Lanzamiento "+(i+1)+": no tiene lista de enlaces.");
      else for(const l of r.links)if(!l?.name?.trim()||!checkUrl(l?.url))errors.push("Lanzamiento "+(i+1)+": enlace no válido.");
    }
    for(const [i,x] of c.tracks.entries())if(!x?.title?.trim()||!x?.genre?.trim()||!checkUrl(x?.url))errors.push("Tema "+(i+1)+": título, género o URL no válidos.");
    for(const [i,e] of c.events.entries()){
      if(!e?.title?.trim()||!e?.venue?.trim()||!e?.city?.trim()||!/^\d{4}-\d{2}-\d{2}$/.test(e.date||"")||Number.isNaN(Date.parse(e.date))||new Date(e.date+"T00:00:00Z").toISOString().slice(0,10)!==e.date)errors.push("Actuación "+(i+1)+": título, fecha, sala y ciudad son obligatorios.");
      if(!checkImage(e?.image))errors.push("Actuación "+(i+1)+": imagen no válida.");
      for(const link of [e?.url,e?.ticketsUrl])if(link&&!checkUrl(link))errors.push("Actuación "+(i+1)+": enlace no válido.");
    }
    for(const [i,x] of c.press.entries())if(!x?.name?.trim()||!checkUrl(x?.url))errors.push("Mención "+(i+1)+": nombre o URL no válidos.");
    for(const [i,x] of c.photos.entries())if(!x?.src||!checkImage(x.src))errors.push("Foto "+(i+1)+": ruta no válida.");
    return errors;
  }
  document.querySelectorAll("[data-add]").forEach(b=>b.addEventListener("click",()=>{const type=b.dataset.add;content[type].push(defaults[type]());renderList(type,content[type].length-1)}));
  $("export").addEventListener("click",()=>{
    const errs=validate(content);
    if(errs.length){$("status").textContent="Corrige estos campos:\n"+errs.join("\n");return}
    const source="/* Datos de Poty Dub — actualizados con el editor local. */\nwindow.PORTFOLIO = "+JSON.stringify(content,null,2)+";\n";
    const blob=new Blob([source],{type:"text/javascript;charset=utf-8"}),url=URL.createObjectURL(blob),a=document.createElement("a");
    a.href=url;a.download="portfolio-data.js";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
    $("status").textContent="Archivo exportado. Sustituye el fichero portfolio-data.js de la raíz del proyecto por esta copia.";
  });
  $("import").addEventListener("change",async e=>{
    const f=e.target.files?.[0];if(!f)return;
    try{
      const data=await f.text();const prefix=/window\.PORTFOLIO\s*=\s*/;
      let raw=data.trim();if(prefix.test(raw))raw=raw.slice(raw.search(prefix)).replace(prefix,"").trim().replace(/;\s*$/,"");
      const next=JSON.parse(raw);
      if(next&&typeof next==="object"&&!Object.hasOwn(next,"events"))next.events=[];
      const errs=validate(next);if(errs.length)throw Error(errs.join("\n"));
      content=next;render();$("status").textContent="Datos importados. Los cambios son locales hasta que exportes y reemplaces el archivo.";
    }catch(error){$("status").textContent="No se ha importado el archivo. "+error.message}
    e.target.value="";
  });
  render();
})();
