"use strict";
document.addEventListener("DOMContentLoaded", async () => {
 const year=document.getElementById("currentYear"); if(year) year.textContent=new Date().getFullYear();
 const status=document.getElementById("reviews-status"), list=document.getElementById("reviews-list");
 const make=(tag,text,cls)=>{const node=document.createElement(tag);node.textContent=text;if(cls)node.className=cls;return node;};
 try {
  const res=await fetch("data/customer-reviews.json"); if(!res.ok)throw Error("Reviews unavailable");
  const records=await res.json();if(!Array.isArray(records))throw Error("Invalid catalog");
  const valid=records.filter(r=>r&&typeof r.displayName==="string"&&r.displayName.trim()&&typeof r.service==="string"&&typeof r.review==="string"&&r.review.trim()&&Number.isInteger(r.rating)&&r.rating>=1&&r.rating<=5);
  if(!valid.length)return;
  status.textContent=valid.length+" published customer review"+(valid.length===1?"":"s")+".";
  list.replaceChildren(...valid.map(r=>{const card=make("article","","review-panel");const stars=make("p","★".repeat(r.rating)+"☆".repeat(5-r.rating),"review-stars");stars.setAttribute("aria-label",r.rating+" out of 5 stars");card.append(stars,make("h3",r.displayName),make("p",r.service),make("blockquote",r.review,"review-quote"));return card;}));
 } catch(e){status.textContent="Customer reviews are temporarily unavailable. You can still submit feedback below.";}
});