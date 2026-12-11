import { jwtVerify, createRemoteJWKSet } from "jose";
import { adminPage, reviewPage, style } from "./pages.js";
import { adminScript } from "./admin-ui.js";
const jwks = new Map();
const headers = {"Cache-Control":"no-store","X-Content-Type-Options":"nosniff","Referrer-Policy":"same-origin","X-Frame-Options":"DENY"};
const send=(body,status=200,type="text/plain; charset=utf-8",extra={})=>new Response(body,{status,headers:{...headers,"Content-Type":type,...extra}});
const json=(body,status=200,extra={})=>send(JSON.stringify(body),status,"application/json; charset=utf-8",extra);
const html=(body,status=200,publicForm=false)=>send(body,status,"text/html; charset=utf-8",{"Content-Security-Policy":"default-src 'none'; style-src 'self'; script-src 'self'"+(publicForm?" https://challenges.cloudflare.com":"")+"; frame-src "+(publicForm?"https://challenges.cloudflare.com":"'none'")+"; connect-src 'self'"+(publicForm?" https://challenges.cloudflare.com":"")+"; form-action 'self'; base-uri 'none'; frame-ancestors 'none'"});
const clean=(value,max)=>typeof value==="string"?value.trim().slice(0,max):"";
const validEmail=value=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
const safeUrl=value=>{if(!value)return "";try{const u=new URL(value);return u.protocol==="https:"&&!u.username&&!u.password?u.href:null;}catch{return null;}};
async function authenticate(req,env){
 try{
  const issuer=new URL(env.ACCESS_TEAM_URL).origin;
  if(!/^https:\/\/[a-z0-9-]+\.cloudflareaccess\.com$/.test(issuer)||!env.ACCESS_AUD||!validEmail(env.ADMIN_EMAIL||""))return false;
  const token=req.headers.get("Cf-Access-Jwt-Assertion");if(!token)return false;
  if(!jwks.has(issuer))jwks.set(issuer,createRemoteJWKSet(new URL(issuer+"/cdn-cgi/access/certs")));
  const {payload}=await jwtVerify(token,jwks.get(issuer),{issuer,audience:env.ACCESS_AUD,algorithms:["RS256"],requiredClaims:["exp","iat","sub"]});
  return typeof payload.email==="string"&&payload.email.toLowerCase()===env.ADMIN_EMAIL.trim().toLowerCase();
 }catch{return false;}
}
async function readJson(req){if(!req.headers.get("Content-Type")?.includes("application/json"))return null;const raw=await req.text();if(raw.length>24000)return null;try{return JSON.parse(raw);}catch{return null;}}
async function verifiedChallenge(req,env,token){
 if(!env.TURNSTILE_SECRET||!token||token.length>2048)return false;
 const body=new URLSearchParams({secret:env.TURNSTILE_SECRET,response:token});
 const result=await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify",{method:"POST",body});
 const data=await result.json();return data.success===true&&data.hostname===env.REVIEW_HOST&&data.action==="customer_review";
}
// These origins may read only the consent-filtered public GET endpoints. No credentialed CORS or admin CORS.
function cors(req,env){const o=req.headers.get("Origin");const allowed=[env.PUBLIC_ORIGIN,"https://www.ghostlinetech.com","http://127.0.0.1:5500","http://localhost:5500"];return o&&allowed.includes(o)?{"Access-Control-Allow-Origin":o,"Vary":"Origin"}:{"Vary":"Origin"};}
export default {async fetch(req,env){
 const u=new URL(req.url),p=u.pathname,m=req.method;
 try{
  if(p==="/style.css"&&m==="GET")return send(style,200,"text/css; charset=utf-8");
  if(p==="/review"&&m==="GET"){
   if(!env.TURNSTILE_SECRET||!env.TURNSTILE_SITE_KEY||u.hostname!==env.REVIEW_HOST)return html(reviewPage("Review submission is not configured yet."),503);
   return html(reviewPage("",env.TURNSTILE_SITE_KEY),200,true);
  }
  if(p==="/review"&&m==="POST"){
   if(req.headers.get("Origin")!==u.origin||u.hostname!==env.REVIEW_HOST)return send("Forbidden",403);
   if(!req.headers.get("Content-Type")?.startsWith("application/x-www-form-urlencoded")||Number(req.headers.get("Content-Length")||0)>24000)return send("Invalid request",400);
   const raw=await req.text();if(raw.length>24000)return send("Request too large",413);const form=new URLSearchParams(raw);
   const name=clean(form.get("name"),120),email=clean(form.get("email"),254),display=clean(form.get("display_name"),120),service=clean(form.get("service"),120),rating=Number(form.get("rating")),message=clean(form.get("message"),2000),consent=form.get("consent")==="yes"?1:0;
   if(!name||!validEmail(email)||!service||!message||!Number.isInteger(rating)||rating<1||rating>5||form.get("_gotcha"))return html(reviewPage("Invalid submission. Please return and check your fields."),400);
   if(!await verifiedChallenge(req,env,form.get("cf-turnstile-response")))return html(reviewPage("Verification failed. Please return and try again."),400);
   await env.DB.prepare("INSERT INTO reviews(id,name,email,display_name,service,rating,message,consent) VALUES(?,?,?,?,?,?,?,?)").bind(crypto.randomUUID(),name,email,display,service,rating,message,consent).run();
   return html(reviewPage("Thank you. Your feedback has been received privately. It is not published automatically."));
  }
  if(p==="/api/public/reviews"&&m==="GET"){
   const {results}=await env.DB.prepare("SELECT CASE WHEN display_name='' THEN 'Anonymous customer' ELSE display_name END AS displayName,service,rating,message AS review FROM reviews WHERE status='published' AND consent=1 ORDER BY created_at DESC LIMIT 200").all();
   return json(results,200,cors(req,env));
  }
  if(p==="/api/public/projects"&&m==="GET"){
   const {results}=await env.DB.prepare("SELECT title,service,summary,deliverables,url FROM projects WHERE published=1 AND permission=1 ORDER BY updated_at DESC LIMIT 200").all();
   return json(results.map(x=>({...x,deliverables:JSON.parse(x.deliverables)})),200,cors(req,env));
  }
  if(p==="/admin")return Response.redirect(u.origin+"/admin/",302);
  if(p.startsWith("/admin/")){
   if(!await authenticate(req,env))return send("Administrator authorization required.",403);
   if(m!=="GET"&&req.headers.get("Origin")!==u.origin)return json({error:"Invalid origin"},403);
   if(p==="/admin/"&&m==="GET")return html(adminPage);
   if(p==="/admin/app.js"&&m==="GET")return send(adminScript,200,"text/javascript; charset=utf-8");
   if(p==="/admin/api/reviews"&&m==="GET"){const {results}=await env.DB.prepare("SELECT * FROM reviews ORDER BY created_at DESC LIMIT 500").all();return json(results);}
   if(p==="/admin/api/projects"&&m==="GET"){const {results}=await env.DB.prepare("SELECT * FROM projects ORDER BY updated_at DESC LIMIT 500").all();return json(results.map(x=>({...x,deliverables:JSON.parse(x.deliverables)})));}
   if(p==="/admin/api/reviews"&&m==="POST"){
    const b=await readJson(req);if(!b||typeof b.id!=="string"||!["published","rejected","hidden","pending"].includes(b.status))return json({error:"Invalid review action"},400);
    const result=await env.DB.prepare("UPDATE reviews SET status=? WHERE id=? AND (? <> 'published' OR consent=1)").bind(b.status,b.id,b.status).run();
    return result.meta.changes===1?json({ok:true}):json({error:"Review not found or publication consent missing"},409);
   }
   if(p==="/admin/api/reviews/delete"&&m==="POST"){
    const b=await readJson(req);
    if(!b||typeof b.id!=="string"||!b.id||b.id.length>128||b.confirm!==true)return json({error:"Invalid deletion request"},400);
    const result=await env.DB.prepare("DELETE FROM reviews WHERE id=? AND status='rejected'").bind(b.id).run();
    return result.meta.changes===1?json({ok:true}):json({error:"Only rejected reviews can be deleted; review may have changed or already been removed."},409);
   }
   if(p==="/admin/api/projects"&&m==="POST"){
    const b=await readJson(req);if(!b||typeof b!=="object")return json({error:"Invalid project"},400);
    const title=clean(b.title,120),service=clean(b.service,120),summary=clean(b.summary,3000),url=safeUrl(clean(b.url,2048)),permission=b.permission===true?1:0,published=b.published===true?1:0;
    const deliverables=Array.isArray(b.deliverables)?b.deliverables.slice(0,20).map(x=>clean(x,300)).filter(Boolean):[];
    if(!title||!service||!summary||url===null||(published&&!permission))return json({error:"Required fields or client permission missing; URL must use HTTPS"},400);
    const id=typeof b.id==="string"&&b.id?b.id:crypto.randomUUID();
    await env.DB.prepare("INSERT INTO projects(id,title,service,summary,deliverables,url,permission,published) VALUES(?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET title=excluded.title,service=excluded.service,summary=excluded.summary,deliverables=excluded.deliverables,url=excluded.url,permission=excluded.permission,published=excluded.published,updated_at=datetime('now')").bind(id,title,service,summary,JSON.stringify(deliverables),url,permission,published).run();
    return json({ok:true,id});
   }
   return json({error:"Not found"},404);
  }
  return send("Not found",404);
 }catch(e){console.error("Ghostline admin request failed",e?.name);return json({error:"Service temporarily unavailable"},503);}
}};
