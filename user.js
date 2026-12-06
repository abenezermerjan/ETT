import {auth,db,ref,get,set,update,push,onValue,onChildAdded,onAuthStateChanged,signOut,login,compress,t,fm,$,esc,key,toast,notifyLocal,askPerm,setLang,lang,IC,pl,act,tg,pic,when} from "./core.js";
import {PAY} from "./config.js";
const D={ts:{},games:{},inbox:[],rooms:{},sub:new Set()},U={tab:0,g:"all",fe:"all",bg:null,u:null,me:null,shot:null,load:true,started:false},boot=Date.now(),L={};
const TL=()=>Object.entries(D.ts).map(([id,x])=>({id,...x})).filter(x=>x.status!=="closed").sort((a,b)=>a.start-b.start);
const GL=()=>[...new Set([...Object.keys(D.games),...TL().map(x=>x.game)])];
const mp=x=>(x.players||{})[U.u.uid];
const nm=(p)=>p.uid===U.u.uid?"You":esc(p.name);
const H=window.H={login,
 tab:i=>{U.tab=i;render()},fg:i=>{U.g=i<0?"all":GL()[i];render()},fe:v=>{U.fe=v;render()},bg:i=>{U.bg=GL()[i];render()},
 out:()=>signOut(auth),cm:()=>{$("modal").innerHTML=""},
 perm:async()=>{await askPerm();H.cm();render()},
 join(id){U.shot=null;const x=D.ts[id];$("modal").innerHTML=`<div class="sheet"><div><div class="row"><h3 style="margin:0">${t("pay")} – ${esc(x.name)}</h3><button onclick="H.cm()" style="border:0;background:none;font-size:22px;color:var(--tx)">✕</button></div><p class="mu">${t("method")}</p><select id="pm" onchange="H.pn(${x.fee})"><option value="telebirr">Telebirr</option><option value="cbe">CBE Birr</option></select><p id="pi" class="mu"></p><input id="px" placeholder="${t("txn")}"><label class="btn o w" style="display:block;text-align:center;margin:6px 0"><span id="sbt">📷 ${t("shot")}</span><input type="file" accept="image/*" hidden onchange="H.shot(this)"></label><button class="btn w" onclick="H.sub('${id}')">${t("submit")}</button></div></div>`;H.pn(x.fee)},
 pn(f){$("pi").textContent=fm("send",{f,n:PAY[$("pm").value]})},
 async shot(i){const f=i.files[0];if(!f)return;U.shot=await compress(f);$("sbt").textContent=t("shotOk")},
 async sub(id){const v=$("px").value.trim(),x=D.ts[id],u=U.u;if(!v||!U.shot)return toast(t("need"));if(U.busy)return;U.busy=1;
  try{await set(ref(db,"txns/"+key(v)),u.uid)}catch(e){U.busy=0;return toast(t("dup"))}
  const pid=push(ref(db,"payments")).key,now=Date.now();
  try{await update(ref(db),{["payments/"+pid]:{tid:id,uid:u.uid,name:U.me.name,method:$("pm").value==="cbe"?"CBE Birr":"Telebirr",txn:v,shot:U.shot,status:"pending",ts:now},["tournaments/"+id+"/players/"+u.uid]:{name:U.me.name,status:"pending",ts:now}});H.cm();U.tab=2;toast(fm("n_paid",{n:x.name}))}catch(e){toast(e.message)}
  U.busy=0;render()},
 async ss(id,i){const f=i.files[0];if(!f)return;const u=U.u.uid;try{await update(ref(db),{[`results/${id}/${u}`]:{shot:await compress(f),ts:Date.now()},[`tournaments/${id}/players/${u}/status`]:"submitted"});toast(t("s_submitted"))}catch(e){toast(e.message)}}
};
function start(){if(U.started)return;U.started=true;const uid=U.u.uid;
 onValue(ref(db,"users/"+uid),s=>{U.me=s.val();render()});
 onValue(ref(db,"games"),s=>{D.games=s.val()||{};render()});
 onValue(ref(db,"tournaments"),s=>{D.ts=s.val()||{};for(const[id,x]of Object.entries(D.ts)){const m=(x.players||{})[uid];if(m&&m.status!=="pending"&&!D.sub.has(id)){D.sub.add(id);onValue(ref(db,"rooms/"+id),r=>{D.rooms[id]=r.val();render()},()=>{})}}render()},e=>toast(e.message));
 onChildAdded(ref(db,"notifications/"+uid),s=>{const v={id:s.key,...s.val()};D.inbox.unshift(v);if(v.ts>boot-3000)notifyLocal(fm(v.k,v.p),v.id);render()});
 setInterval(tick,10000);setInterval(render,60000)}
function tick(){if(!U.u)return;for(const x of TL()){const m=mp(x);if(!m||m.status==="pending"||x.status!=="open")continue;const r=Math.ceil((x.start-Date.now())/6e4);if(r>0&&r<=10&&r%2===0&&!L[x.id+"_"+r]){L[x.id+"_"+r]=1;notifyLocal(fm("n_rem",{n:x.name,m:r}),x.id+r)}}}
function tbl(x){const r=pl(x);return `<div style="overflow-x:auto"><table class="tbl"><tr><th>#</th><th>${t("pl")}</th><th>${t("st")}</th></tr>${r.length?r.map((y,i)=>`<tr class="${y.uid===U.u.uid?"me":""}"><td>${i+1}</td><td><b>${nm(y)}</b></td><td>${tg(y.status)}</td></tr>`).join(""):`<tr><td colspan=3 class="mu">${t("noP")}</td></tr>`}</table></div>`}
function render(){
 const A=$("app"),N=$("nav");$("out").style.display=U.u?"":"none";$("out").textContent=t("out");$("l-en").className=lang==="en"?"on":"";$("l-am").className=lang==="am"?"on":"";document.documentElement.lang=lang==="am"?"am":"en";
 if(!U.u){N.style.display="none";A.innerHTML=U.load?`<p class="mu" style="text-align:center;margin-top:40vh">${t("wait")}</p>`:`<div class="login"><span class="logo">ETT</span><h2 style="margin:0">ETT Tournaments</h2><p class="mu">${t("tag")}</p><button class="gbtn" onclick="H.login()"><b style="color:#4285F4;font-size:20px">G</b>${t("goog")}</button></div>`;return}
 if(!U.me){A.innerHTML=`<p class="mu" style="text-align:center;margin-top:40vh">${t("wait")}</p>`;return}
 if(U.me.banned){N.style.display="none";A.innerHTML=`<div class="login"><h2>🚫</h2><p>${t("bannedMsg")}</p></div>`;return}
 const uid=U.u.uid,np=typeof Notification!=="undefined"&&Notification.permission==="granted",gs=GL(),g0=U.bg||gs[0];
 N.style.display="flex";N.innerHTML=[["🏆",t("tour")],["🎮",t("games")],["🎟",t("mine")],["🔔",t("alerts")]].map((x,i)=>`<button class="${U.tab===i?"on":""}" onclick="H.tab(${i})"><span>${x[0]}</span>${x[1]}${i===3&&D.inbox.length?`<b>${D.inbox.length}</b>`:""}</button>`).join("");
 let h="";
 if(U.tab===0)h=`<h2>${t("tour")}</h2>${np?"":`<div class="warn">⚠️ ${t("nOff")} <a href="#" onclick="H.perm();return false" style="color:var(--tint)">${t("allow")}</a></div>`}<div class="chips"><button class="${U.g==="all"?"on":""}" onclick="H.fg(-1)">${t("all")}</button>${gs.map((g,i)=>`<button class="${U.g===g?"on":""}" onclick="H.fg(${i})">${esc(g)}</button>`).join("")}</div><div class="chips">${[["all",t("anyF")],["low",t("low")],["high",t("high")]].map(f=>`<button class="${U.fe===f[0]?"on":""}" onclick="H.fe('${f[0]}')">${f[1]}</button>`).join("")}</div>`+
  TL().filter(x=>(U.g==="all"||x.game===U.g)&&(U.fe==="all"||(U.fe==="low"?x.fee<100:x.fee>=100))).map(x=>{const n=pl(x).length,full=n>=x.max,m=mp(x);return `<div class="card">${pic(x)}<div class="row"><b style="font-size:19px">${esc(x.name)}</b><span class="gold">${x.prize} ${t("birr")}</span></div><div class="bar"><i style="width:${Math.min(100,Math.round(n/x.max*100))}%"></i></div><div class="row"><span class="mu">${t("fee")}: ${x.fee} · ${n}/${x.max}<br>${when(x)}</span>${m?tg(m.status):`<button class="btn" ${full||x.status!=="open"?"disabled":""} onclick="H.join('${x.id}')">${full?t("full"):t("join")}</button>`}</div></div>`}).join("")||`<p class="mu">${t("none")}</p>`;
 if(U.tab===1)h=`<h2>${t("games")}</h2><div class="chips">${gs.map((g,i)=>`<button class="${g0===g?"on":""}" onclick="H.bg(${i})">${esc(g)}</button>`).join("")}</div><div class="card">${pic({game:g0})}<b>${t("desc")}</b><p class="mu" style="margin:6px 0 0">${esc((D.games[g0]||{}).desc||t("noD"))}</p></div>`+TL().filter(x=>x.game===g0).map(x=>`<div class="card"><div class="row"><h3 style="margin:0">${esc(x.name)}</h3>${tg(x.status)}</div><p class="mu" style="margin:2px 0 8px">${fm("slots",{a:act(x).length,b:x.max})} · ${when(x)}</p>${tbl(x)}</div>`).join("");
 if(U.tab===2){const L2=TL().filter(mp);h=`<h2>${t("mine")}</h2>`+(L2.length?L2.map(x=>{const m=mp(x),a=act(x),i=a.findIndex(p=>p.uid===uid),o=i>=0?a[i^1]:null,rm=D.rooms[x.id];return `<div class="card"><div class="row"><b>${esc(x.name)}</b>${tg(m.status)}</div><div class="mu">${when(x)}${o?`<br>${t("vs")}: <b>${esc(o.name)}</b>`:""}</div>${x.status==="live"&&rm?`<div class="gold" style="margin-top:8px">${fm("room2",{r:esc(rm.id),w:esc(rm.pass)})}</div>`:""}${x.status==="ended"&&(m.status==="confirmed"||m.status==="redo")?`<label class="btn w" style="display:block;text-align:center;margin-top:10px">📷 ${t("shotM")}<input type="file" accept="image/*" hidden onchange="H.ss('${x.id}',this)"></label>`:""}</div>`}).join(""):`<p class="mu">${t("none")}</p>`)}
 if(U.tab===3)h=`<h2>${t("alerts")}</h2>`+(D.inbox.length?D.inbox.map(a=>`<div class="card">${a.tid&&D.ts[a.tid]?`<span class="tag" style="margin-bottom:6px;display:inline-block">${esc(D.ts[a.tid].name)}</span><br>`:""}${esc(fm(a.k,a.p))}</div>`).join(""):`<p class="mu">${t("none")}</p>`);
 A.innerHTML=h}
$("l-en").onclick=()=>{setLang("en");render()};$("l-am").onclick=()=>{setLang("am");render()};
onAuthStateChanged(auth,async u=>{U.load=false;U.u=u;if(!u){render();return}
 try{const r=ref(db,"users/"+u.uid);if(!(await get(r)).exists())await set(r,{name:u.displayName||u.email||"Player",email:u.email||"",banned:false,ts:Date.now()})}catch(e){toast(e.message)}
 start();render();
 if(typeof Notification!=="undefined"&&Notification.permission==="default")$("modal").innerHTML=`<div class="sheet"><div style="text-align:center"><div style="font-size:54px">🔔</div><h2 style="font-size:26px">${t("nTitle")}</h2><p class="mu">${t("nBody")}</p><button class="btn w" onclick="H.perm()">${t("allow")}</button><p><a href="#" class="mu" onclick="H.cm();return false">${t("later")}</a></p></div></div>`});
render();
