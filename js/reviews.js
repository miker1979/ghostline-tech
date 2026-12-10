"use strict";
document.addEventListener("DOMContentLoaded", async () => {
 const year=document.getElementById("currentYear"); if(year) year.textContent=new Date().getFullYear();
 const status=document.getElementById("reviews-status"), list=document.getElementById("reviews-list");
 const empty=document.getElementById("reviews-empty"), count=document.getElementById("reviews-count");
 const rating=document.getElementById("review-rating"), hint=document.getElementById("rating-hint");
 if(rating&&hint){
  const stars=Array.from(rating.querySelectorAll(".rating-star"));
  const selected=()=>Number(rating.querySelector("input:checked")?.value||0);
  const paint=value=>stars.forEach((star,i)=>{star.classList.toggle("is-filled",i<value);star.querySelector("span").textContent=i<value?"★":"☆";});
  const sync=()=>{const value=selected();paint(value);hint.textContent=value?value+" out of 5 stars selected.":"Select a star to rate your experience.";};
  rating.addEventListener("change",sync);
  stars.forEach((star,i)=>star.addEventListener("pointerenter",e=>{if(e.pointerType==="mouse")paint(i+1);}));
  rating.addEventListener("pointerleave",()=>paint(selected()));
  rating.closest("form")?.addEventListener("reset",()=>requestAnimationFrame(sync));
  sync();
 }
 const make=(tag,text,cls)=>{const node=document.createElement(tag);node.textContent=text;if(cls)node.className=cls;return node;};
 try {
  const res=await fetch("data/customer-reviews.json"); if(!res.ok)throw Error("Reviews unavailable");
  const records=await res.json();if(!Array.isArray(records))throw Error("Invalid catalog");
  const valid=records.filter(r=>r&&typeof r.displayName==="string"&&r.displayName.trim()&&typeof r.service==="string"&&typeof r.review==="string"&&r.review.trim()&&Number.isInteger(r.rating)&&r.rating>=1&&r.rating<=5);
  if(!valid.length)return;
  count.textContent=valid.length+" published customer review"+(valid.length===1?"":"s")+".";count.hidden=false;empty.hidden=true;
  list.replaceChildren(...valid.map(r=>{const card=make("article","","review-panel");const stars=make("p","★".repeat(r.rating)+"☆".repeat(5-r.rating),"review-stars");stars.setAttribute("aria-label",r.rating+" out of 5 stars");card.append(stars,make("h3",r.displayName),make("p",r.service),make("blockquote",r.review,"review-quote"));return card;}));
 } catch(e){status.textContent="Customer reviews are temporarily unavailable. You can still submit feedback below.";empty.querySelector("h3").textContent="We are still listening."; }
});