export const adminScript = String.raw`
"use strict";
const q=s=>document.querySelector(s),notice=q("#notice"),form=q("#project-form");
const el=(tag,text)=>{const n=document.createElement(tag);n.textContent=text;return n;};
async function api(path,body){const res=await fetch("/admin/api/"+path,body===undefined?{cache:"no-store"}:{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});if(!res.ok){let detail;try{detail=(await res.json()).error;}catch{}throw Error(typeof detail==="string"?detail:"Request failed ("+res.status+"). Check your session and permissions.");}return res.json();}
function button(text,fn,disabled=false){const b=el("button",text);b.type="button";b.disabled=disabled;b.addEventListener("click",async()=>{b.disabled=true;try{const message=await fn();if(message!==false)notice.textContent=typeof message==="string"?message:"Saved.";}catch(e){notice.textContent=e.message;}finally{b.disabled=disabled;}});return b;}
const reviewViews={pending:"Pending",published:"Published",rejected:"Rejected",hidden:"Unpublished",all:"All reviews"};
const reviewList=q("#review-list"),filter=el("select",""),label=el("label","Show reviews");
filter.id="review-filter";
label.htmlFor=filter.id;
reviewList.before(label,filter);
let reviews=[];
filter.addEventListener("change",()=>{notice.textContent="";renderReviews();});
async function loadReviews(){
 reviews=await api("reviews");
 const selected=filter.value||"pending";
 filter.replaceChildren();
 for(const [key,title] of Object.entries(reviewViews)){
  const count=key==="all"?reviews.length:reviews.filter(r=>r.status===key).length;
  const option=el("option",title+" ("+count+")");
  option.value=key;
  filter.append(option);
 }
 filter.value=selected;
 renderReviews();
}
function renderReviews(){
 const list=reviewList;
 const data=reviews.filter(r=>filter.value==="all"||r.status===filter.value);
 list.replaceChildren();
 if(!data.length)list.append(el("p",filter.value==="pending"?"No reviews waiting for approval.":"No reviews in this view."));
 data.forEach(r=>{const card=el("article","");card.append(el("h3",r.rating+"/5 — "+r.status),el("p",r.name+" | "+r.email+" | "+r.service),el("p","Public display: "+(r.display_name||"Anonymous customer")+" | Consent: "+(r.consent?"Yes":"No")),el("p",r.message));for(const [label,status] of [["Approve & publish","published"],["Reject","rejected"],["Unpublish","hidden"],["Return to pending","pending"]]){card.append(button(label,async()=>{await api("reviews",{id:r.id,status});await loadReviews();return "Review moved to "+reviewViews[status]+".";},r.status===status||(status==="published"&&!r.consent)));}if(r.status==="rejected"){const remove=button("Delete permanently",async()=>{if(!window.confirm("Permanently delete this rejected review and its contact details from the active database? This cannot be undone in the dashboard."))return false;await api("reviews/delete",{id:r.id,confirm:true});await loadReviews();return "Rejected review deleted.";});remove.classList.add("danger-button");card.append(remove);}list.append(card);});}
async function loadProjects(){const data=await api("projects"),list=q("#project-list");list.replaceChildren();if(!data.length)list.append(el("p","No client projects."));data.forEach(p=>{const card=el("article","");card.append(el("h3",p.title),el("p",p.service+" | "+(p.published?"Published":"Draft")),el("p",p.summary),button("Edit",()=>{for(const k of ["id","title","service","summary","url"])form.elements[k].value=p[k]||"";form.elements.deliverables.value=p.deliverables.join("\n");form.elements.permission.checked=!!p.permission;form.elements.published.checked=!!p.published;form.scrollIntoView();}));list.append(card);});}
form.addEventListener("submit",async e=>{e.preventDefault();const b=Object.fromEntries(new FormData(form));b.deliverables=b.deliverables.split("\n").filter(Boolean);b.permission=form.elements.permission.checked;b.published=form.elements.published.checked;try{await api("projects",b);notice.textContent="Project saved.";form.reset();await loadProjects();}catch(err){notice.textContent=err.message;}});
Promise.all([loadReviews(),loadProjects()]).catch(e=>notice.textContent=e.message);
`;
