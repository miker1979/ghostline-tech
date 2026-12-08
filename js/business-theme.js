document.addEventListener("DOMContentLoaded", () => {
 const button=document.getElementById("themeToggle");
 const key="ghostlineTheme";
 let saved=null;
 try { saved=localStorage.getItem(key)||localStorage.getItem("ghostlineBusinessTheme"); } catch {}
 function apply(dark) {
  document.documentElement.classList.toggle("business-dark",dark);
  document.body.classList.toggle("light-mode",!dark);
  document.body.classList.toggle("dark-mode",dark);
  if(button){button.textContent=dark?"Light Mode":"Dark Mode";button.setAttribute("aria-pressed",String(dark));button.setAttribute("aria-label",dark?"Switch to light mode":"Switch to dark mode");}
 }
 apply(saved==="dark");
 if(button)button.addEventListener("click",()=>{const dark=!document.documentElement.classList.contains("business-dark");apply(dark);try{localStorage.setItem(key,dark?"dark":"light");localStorage.setItem("ghostlineBusinessTheme",dark?"dark":"light");}catch{}});
});