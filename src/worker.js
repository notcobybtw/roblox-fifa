// Cloudflare Worker: serves the site from /public and a password-protected admin API (D1 binding "DB", secret "ADMIN_PASSWORD")
const COLS={nations:['name','flag','assoc','status','c1','c2','roblox','discord','published'],matches:['comp','stage','kid','home','away','date','time','venue','hg','ag','pens','published']};
const J=(o,s=200)=>new Response(JSON.stringify(o),{status:s,headers:{'content-type':'application/json','cache-control':'no-store'}});
const enc=new TextEncoder();
async function sign(env,exp){const k=await crypto.subtle.importKey('raw',enc.encode(env.ADMIN_PASSWORD),{name:'HMAC',hash:'SHA-256'},false,['sign']);
 return exp+'.'+btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.sign('HMAC',k,enc.encode(String(exp))))))}
async function authed(req,env){if(!env.ADMIN_PASSWORD)return false;const t=(req.headers.get('authorization')||'').replace('Bearer ','');const exp=+t.split('.')[0];return exp>Date.now()&&t===await sign(env,exp)}
async function handle(request,env,p){
 const m=request.method;
 if(!env.DB)return J({error:'Database not connected. Add the D1 binding named DB.'},500);
 if(p==='data'&&m==='GET'){const [n,x]=await Promise.all([env.DB.prepare('SELECT * FROM nations WHERE published=1 ORDER BY name').all(),env.DB.prepare('SELECT * FROM matches WHERE published=1').all()]);return J({nations:n.results,matches:x.results})}
 if(p==='login'&&m==='POST'){if(!env.ADMIN_PASSWORD)return J({error:'ADMIN_PASSWORD is not set.'},500);const b=await request.json().catch(()=>({}));
  if(b.password!==env.ADMIN_PASSWORD)return J({error:'Incorrect password.'},401);return J({token:await sign(env,Date.now()+12*3600*1000)})}
 if(!(await authed(request,env)))return J({error:'Please sign in again.'},401);
 if(p==='admin'&&m==='GET'){const [n,x]=await Promise.all([env.DB.prepare('SELECT * FROM nations ORDER BY name').all(),env.DB.prepare('SELECT * FROM matches ORDER BY date').all()]);return J({nations:n.results,matches:x.results})}
 if(p==='save'&&m==='POST'){const{kind,row}=await request.json(),cols=COLS[kind];if(!cols||!row)return J({error:'Bad request.'},400);
  const v=cols.map(c=>c==='published'?(row.published?1:0):(row[c]===''||row[c]===undefined?null:row[c]));
  if(row.id)await env.DB.prepare(`UPDATE ${kind} SET ${cols.map(c=>c+'=?').join(',')} WHERE id=?`).bind(...v,row.id).run();
  else await env.DB.prepare(`INSERT INTO ${kind}(${cols.join(',')}) VALUES(${cols.map(()=>'?').join(',')})`).bind(...v).run();
  return J({ok:1})}
 if(p==='delete'&&m==='POST'){const{kind,id}=await request.json();if(!COLS[kind])return J({error:'Bad request.'},400);await env.DB.prepare(`DELETE FROM ${kind} WHERE id=?`).bind(id).run();return J({ok:1})}
 return J({error:'Not found.'},404)}

export default{async fetch(request,env){const u=new URL(request.url);return u.pathname.startsWith('/api/')?handle(request,env,u.pathname.slice(5)):env.ASSETS.fetch(request)}};

