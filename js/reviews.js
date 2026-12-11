"use strict";
document.addEventListener("DOMContentLoaded", async () => {
 const year=document.getElementById("currentYear"); if(year) year.textContent=new Date().getFullYear();
 const status=document.getElementById("reviews-status"), list=document.getElementById("reviews-list");
 const empty=document.getElementById("reviews-empty"), count=document.getElementById("reviews-count");
 const make=(tag,text,cls)=>{const node=document.createElement(tag);node.textContent=text;if(cls)node.className=cls;return node;};
 try {
  const res=await fetch("https://ghostline-admin.mike-robinson1979.workers.dev/api/public/reviews",{credentials:"omit",cache:"no-store"}); if(!res.ok)throw Error("Reviews unavailable");
  const records=await res.json();if(!Array.isArray(records))throw Error("Invalid catalog");
  const valid=records.filter(r=>r&&typeof r.displayName==="string"&&r.displayName.trim()&&typeof r.service==="string"&&typeof r.review==="string"&&r.review.trim()&&Number.isInteger(r.rating)&&r.rating>=1&&r.rating<=5);
  if(!valid.length){status.textContent="No customer reviews have been published yet. Be among the first to share your experience.";return;}
  count.textContent=valid.length+" published customer review"+(valid.length===1?"":"s")+".";count.hidden=false;empty.hidden=true;
  list.replaceChildren(...valid.map(r=>{const card=make("article","","review-panel");const stars=make("p","★".repeat(r.rating)+"☆".repeat(5-r.rating),"review-stars");stars.setAttribute("aria-label",r.rating+" out of 5 stars");card.append(stars,make("h3",r.displayName),make("p",r.service),make("blockquote",r.review,"review-quote"));return card;}));
 } catch(e){status.textContent="Customer reviews are temporarily unavailable. You can still open the secure feedback form below.";empty.querySelector("h3").textContent="We are still listening."; }
});