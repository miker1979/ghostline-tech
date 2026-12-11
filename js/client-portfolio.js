"use strict";
document.addEventListener("DOMContentLoaded",async()=>{
 const year=document.getElementById("currentYear");if(year)year.textContent=new Date().getFullYear();
 const list=document.getElementById("portfolio-list"),empty=document.getElementById("portfolio-empty"),status=document.getElementById("portfolio-status");
 const make=(tag,text,cls)=>{const node=document.createElement(tag);node.textContent=text;if(cls)node.className=cls;return node;};
 const safeLink=value=>{if(!value.trim())return null;try{const url=new URL(value,location.href);return url.protocol==="https:"?url.href:null;}catch{return null;}};
 try{
  const res=await fetch("https://ghostline-admin.mike-robinson1979.workers.dev/api/public/projects",{credentials:"omit",cache:"no-store"});if(!res.ok)throw Error("Unavailable");
  const data=await res.json();if(!Array.isArray(data))throw Error("Invalid catalog");
  const valid=data.filter(p=>p&&typeof p.title==="string"&&p.title.trim()&&typeof p.summary==="string"&&p.summary.trim()&&typeof p.service==="string");
  if(!valid.length){status.textContent="Case studies will be shared here with client approval. In the meantime, explore our services and development capabilities.";return;}
  list.replaceChildren(...valid.map(p=>{
   const card=make("article","","review-panel");
   if(typeof p.image==="string"&&/^images\/[a-zA-Z0-9_./-]+$/.test(p.image)&&!p.image.includes("..")){const img=document.createElement("img");img.src=p.image;img.alt=typeof p.imageAlt==="string"?p.imageAlt:p.title;img.loading="lazy";img.addEventListener("error",()=>img.remove());card.append(img);}
   card.append(make("p",p.service,"reviews-kicker"),make("h3",p.title),make("p",p.summary));
   if(Array.isArray(p.deliverables)){const ul=document.createElement("ul");p.deliverables.filter(x=>typeof x==="string").forEach(x=>ul.append(make("li",x)));card.append(ul);}
   if(typeof p.url==="string"){const url=safeLink(p.url);if(url){const a=make("a","Visit project ↗");a.href=url;a.target="_blank";a.rel="noopener noreferrer";card.append(a);}}
   return card;
  }));empty.hidden=true;
 }catch{status.textContent="The client showcase is temporarily unavailable. Explore our services or contact us for more information.";}
});
