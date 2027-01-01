// The page is the law on a date. Everything else lives in one sheet that opens when asked for.
(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],L=window.LAW||{},P=window.PAGE;
const esc=s=>(s||"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const today=L.today,fmt=d=>new Date(d+"T00:00").toLocaleDateString("en-IN",{day:"numeric",month:"long",year:"numeric"}),yr=d=>d.slice(0,4);
const text=$(".text"),els=$$(".el",text),reader=$(".reader"),store=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch{return null}};
const low=t=>{t=t.trim();if(t!==t.toUpperCase())t=t.toLowerCase()===t?t:t.replace(/\b(And|Of|The|To|By|In|For|On|Or|With)\b/g,m=>m.toLowerCase());else t=t.toLowerCase();t=t.replace(/\bindia\b/g,'India').replace(/data protection board/g,'Data Protection Board').replace(/data (principal|fiduciary)/g,m=>m.replace(/\b\w/g,c=>c.toUpperCase()));return t[0]?t[0].toUpperCase()+t.slice(1):t};
// Lower-case a heading without losing the terms, references and corrections marked inside it.
const relow=h=>{const o=h.textContent,l=low(o),lead=o.length-o.trimStart().length;if(!h.children.length||l.length!==o.trim().length){h.textContent=l;return}const f=" ".repeat(lead)+l+" ".repeat(o.length-lead-l.length),w=document.createTreeWalker(h,4);let i=0,n;while(n=w.nextNode()){const k=n.data.length;n.data=f.slice(i,i+k);i+=k}};
$$(".chap",text).forEach(h=>{const n=$(".num",h),t=$(".h",h);if(n)n.textContent=n.textContent.trim().replace(/^(CHAPTER|PART)/i,m=>low(m));if(t)relow(t)});
// An order or a notification has paragraphs where an Act has sections.
const headH=()=>{const m=$("#marks");return($(".top")?.offsetHeight||0)+(m&&!m.hidden?m.offsetHeight:0)};
const setHead=()=>document.documentElement.style.setProperty("--head",headH()+"px");new ResizeObserver(setHead).observe($("#marks"));
const KIND=$(".el.section,.el.rule",text)?".section,.rule,.schedule":".paragraph,.schedule";
const isUnit=e=>e.matches(KIND)&&!e.parentElement.closest(KIND);
const units=els.filter(isUnit),unitOf=e=>{let u=null;for(;e;e=e.parentElement?.closest(".el"))if(isUnit(e))u=e;return u};
const up=(e,k)=>{for(;e&&e.dataset;e=e.parentElement)if(e.dataset[k])return e.dataset[k];return null};
const versions=els.some(e=>e.id.includes("__ver_"));
const cite=e=>{const u=unitOf(e)||e,k=u.matches(".rule")?"Rule ":u.matches(".schedule")?"":u.matches(".paragraph")?"Paragraph ":"Section ";return(k+(e.dataset.cite||"").replace(/^,?\s*(s\.|r\.|para )/,"").replace(/\((\d{8})\)/,"")).trim()};
const S={d:today,st:"",cmp:false,one:null};let H=null,pin=null;let stack=[];
const secs=(e,l)=>$$(`:scope>.dossier>.d-sec[data-layer="${l}"]`,e);
const amends=e=>$$(":scope>.dossier .fx-amended[data-from]",e).map(f=>({d:f.dataset.from,t:$("b",f)?.textContent||""}));

/* ---- past wordings: every version of each section, from <slug>.versions.json ---- */
const day=(d,n)=>{const x=new Date(d+"T00:00Z");x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10)};
const vers=e=>H&&H.units[e.id]||null,at=(e,d)=>{const v=vers(e);return v?v.find(x=>x.from<=d&&(!x.to||d<x.to))||null:undefined};
// Before the law began there is no text in force: the page then shows, in grey, the wording it began with.
// A law since replaced altogether shows, in the same way, how it last read.
const END=(()=>{const u=units.filter(e=>e.dataset.never!=="1"&&!(e.matches(".removed")&&/__ver_/.test(e.id)));return u.length&&u.every(e=>e.dataset.until&&e.dataset.until<=today)?u.map(e=>e.dataset.until).sort().pop():null})();
const ended=()=>!!END&&S.d>=END,held=()=>H&&S.d<H.start?H.start:ended()?day(END,-1):S.d,old=()=>!!H&&(S.d<today||ended());
const cut=w=>w.length>110?w.slice(0,108)+"…":w,span=v=>v.to?`${fmt(v.from)} to ${fmt(day(v.to,-1))}`:`${fmt(v.from)} to today`;
const byWhom=d=>(H.by[d]||[]).map(x=>x[0].replace(/, amendments? to .*/,"").replace(/ \((?:S\.O|G\.S\.R).*\)$/,"")+(x[1]==="inferred"?" (date inferred)":"")).filter((x,i,a)=>x&&a.indexOf(x)===i).join("; ");
// Longest common run of two lists, as [op, item]: "=" kept, "-" only in a, "+" only in b.
function lcs(a,b,eq=(x,y)=>x===y){let p=0,q=0;while(p<a.length&&p<b.length&&eq(a[p],b[p]))p++;while(q<a.length-p&&q<b.length-p&&eq(a[a.length-1-q],b[b.length-1-q]))q++;
  const A=a.slice(p,a.length-q),B=b.slice(p,b.length-q),n=A.length,m=B.length,mid=[];
  if(n*m>6e6)mid.push(...A.map(x=>["-",x]),...B.map(x=>["+",x]));else{const w=m+1,T=new Uint16Array((n+1)*w);for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)T[i*w+j]=eq(A[i],B[j])?T[(i+1)*w+j+1]+1:Math.max(T[(i+1)*w+j],T[i*w+j+1]);
    let i=0,j=0;while(i<n||j<m)if(i<n&&j<m&&eq(A[i],B[j])){mid.push(["=",B[j]]);i++;j++}else if(i<n&&(j>=m||T[(i+1)*w+j]>=T[i*w+j+1]))mid.push(["-",A[i++]]);else mid.push(["+",B[j++]])}
  return[...b.slice(0,p).map(x=>["=",x]),...mid,...b.slice(b.length-q).map(x=>["=",x])]}
const words=(o,n)=>{const w=t=>t.split(/\s+/).filter(Boolean);let out="",op="=",run=[];const D=lcs(w(o),w(n));
  // a stray common word between two changes reads as noise: count it as changed
  const flush=()=>{if(run.length){const t=esc(run.join(" "));out+=(op==="="?t:op==="-"?`<del>${t}</del>`:`<ins>${t}</ins>`)+" ";run=[]}};for(const[k,x]of D){if(k!==op){flush();op=k}run.push(x)}flush();return out};
const para=([l,n,t],html,c="")=>`<p class="wl ${n?"wn":""} ${c}" style="--l:${l}">${n?`<span class="pnum">${esc(n)}</span> `:""}${html??esc(t)}</p>`;
const own=(e,v)=>v.t.map((x,i)=>i===0&&x[1]===v.n&&!x[0]?[0,"",x[2]]:x).filter(x=>x[1]||x[2]);
function body(e,v,old){const t=own(e,v);if(!old)return t.map(x=>para(x)).join("");const o=own(e,old);let out="",D=lcs(o,t,(x,y)=>x[1]===y[1]&&x[2]===y[2]),i=0;
  const alike=(x,y)=>{if(x[1]&&x[1]===y[1]||!x[1]&&!y[1]){const a=new Set(x[2].toLowerCase().split(/\s+/)),b=y[2].toLowerCase().split(/\s+/);return b.filter(w=>a.has(w)).length/Math.max(a.size,b.length,1)>.4}return false};
  while(i<D.length){if(D[i][0]==="="){out+=para(D[i++][1]);continue}const A=[],B=[];while(i<D.length&&D[i][0]!=="="){(D[i][0]==="-"?A:B).push(D[i][1]);i++}
    if(!B.some(y=>A.some(x=>alike(x,y))))out+=A.splice(0).map(x=>para(x,`<del>${esc(x[2])}</del>`,"wdel")).join("");
    for(const y of B){const k=A.findIndex(x=>alike(x,y));if(k>=0){out+=A.splice(0,k).map(x=>para(x,`<del>${esc(x[2])}</del>`,"wdel")).join("");const x=A.shift();out+=para(y,words(x[2],y[2]))}else out+=para(y,`<ins>${esc(y[2])}</ins>`,"wins")}
    out+=A.map(x=>para(x,`<del>${esc(x[2])}</del>`,"wdel")).join("")}return out}
const undraw=e=>{e.classList.remove("past");$$(":scope>.was",e).forEach(x=>x.remove())};
// Put a past wording of section e in its place in the text; with old, mark what changed from old to v.
function draw(e,v,old,note=""){undraw(e);e.classList.remove("hide","gonebit","dim","nolaw");$$(":scope>.gonetext",e).forEach(g=>g.remove());const s=e.dataset.struck?.split("|")[0],last=v.to?day(v.to,-1):today,isS=e.matches(".schedule");
  e.classList.add("past");const h=old&&old.h!==v.h?words(old.h,v.h):esc(v.h);
  e.insertAdjacentHTML("beforeend",`<div class="was ${s&&S.d!==today&&s<=S.d?"nolawtext":""}">${isS?"":`<h3 class="prov-head"><button class="pnum">${esc(v.n)}</button> <span class="ht">${h}</span>${$(":scope>.prov-head>.marks",e)?.outerHTML||""}</h3>${$(":scope>.rulelinks",e)?.outerHTML||""}`}${note}${s&&s<=last&&s>=v.from?`<p class="wasnote"><button class="sig court">Struck down by a court, ${yr(s)}</button></p>`:""}${body(e,v,old)}</div>`)}
// One section shown in another version, asked for from the panel.
function pinned(){if(!pin)return;const{e,i,cmp}=pin,v=vers(e),x=v[i],now=v[v.length-1],to=cmp==="next"?v[i+1]:cmp==="now"?now:null;
  const b=(k,t)=>`<button data-cmp="${k}" class="${cmp===k?"on":""}">${t}</button>`,ch=[];if(v[i+1])ch.push(b("next",`What changed on ${fmt(x.to)}`));if(i<v.length-2&&!now.to)ch.push(b("now","Compare with today"));
  const n=`<div class="wasnote">${to?`From the wording of ${span(x)} to ${to===now&&!to.to?"today’s":"the one that followed"}. <del>Struck out</del> words went; <ins>underlined</ins> words came in.`:`As it stood from ${span(x)}.`}<div class="wasdo">${cmp?b("","Its words then"):""}${ch.filter(c=>!c.includes('class="on"')).join("")}<button data-unpin>${now.to?"Close":"Back to today’s text"}</button></div></div>`;
  e.classList.remove("hide","gonebit");$$(":scope>.gonetext",e).forEach(g=>g.remove());draw(e,to||x,to?x:null,n)}
function setPin(p){const e=p?.e||pin?.e,was=pin?.e;pin=p;if(p&&S.one&&S.one!==e){S.one=e;single()}if(was&&was!==e){show()}else if(!p)show();else pinned();if(p){const y=e.getBoundingClientRect().top;if(y<headH()||y>innerHeight*.6)e.scrollIntoView({block:"start"})}}

/* ---- the law on a date: hide what was not there, and speak only where the words would mislead ---- */
function sig(e,html){const h=$(":scope>.prov-head",e);if(h)h.insertAdjacentHTML("beforeend",html);else{const p=$(":scope>.content>p,:scope>.intro>p",e);p?p.insertAdjacentHTML("afterend",`<p class="sigline">${html}</p>`):e.insertAdjacentHTML("afterbegin",`<p class="sigline">${html}</p>`)}}
function show(){const d=S.d;$$(".was",text).forEach(x=>undraw(x.parentElement));$$(".sig,.sigline,.gonetext,.lost",text).forEach(x=>x.remove());
  const past=old(),h=held();text.classList.toggle("before",!!H&&d<H.start||ended());chapters(past);
  // The held wordings decide which version of a section shows; a section unchanged since then is today’s text.
  const dd=past?today:h;
  els.forEach(e=>{e.classList.remove("hide","went","gap","unborn","dim","nolaw","gonebit");// Enacted, never brought into force, then omitted: its words until the day it went, and "Omitted" after that.
    const own0=e.dataset.never&&document.getElementById(e.id.replace(/__ver_\d+/g,"")),w0=own0&&own0.dataset.never&&own0.matches(".removed")&&amends(own0).filter(a=>/^Omitted/.test(a.t)).map(a=>a.d).sort()[0];
    if(w0&&own0===e){if(w0<=h){e.classList.add("gonebit");e.insertAdjacentHTML("beforeend",`<p class="gonetext"><button class="pnum">${esc($(".pnum",e)?.textContent||"")}</button> Omitted, ${yr(w0)}, without ever coming into force${$(":scope>.marks,:scope>.prov-head>.marks",e)?.outerHTML||""}</p>`)}else e.classList.add("hide");return}
    if(e.dataset.never==="1"&&!(w0&&h<w0)||e.matches(".removed")&&/__ver_/.test(e.id)){e.classList.add("hide");return}if(e.dataset.never&&!e.matches(".removed")){e.classList.add("dim");if(!e.parentElement.closest("[data-never]"))sig(e,`<span class="sig">Enacted, but not in force</span>`);return}
    const from=up(e,"from"),until=e.dataset.until,own=e.dataset.from,am=amends(e),removed=e.classList.contains("removed")||!!until&&e.matches(".schedule")&&!/__ver_/.test(e.id);
    const born=own&&am.some(a=>a.d===own&&/^(Inserted|Substituted|Omitted)/.test(a.t));
    // removed: `until` says when it went; without one, `from` is the day it went
    const went=removed?(until||own):null;
    if(removed?went&&went<=dd:until&&until<=dd){if(removed){e.classList.add("gonebit");const n=$(".pnum",e)?.textContent||"";e.insertAdjacentHTML("beforeend",`<p class="gonetext"><button class="pnum">${esc(n)}</button> Omitted, ${yr(went)}${$(":scope>.marks,:scope>.prov-head>.marks,:scope>.chap>.marks",e)?.outerHTML||""}</p>`)}else{e.classList.add("hide");if(!isUnit(e)&&$(":scope>*>p>.omitnote",e))e.classList.add("went")}return}
    if(removed&&!until){e.classList.add("hide");if($(".icx",e))e.classList.add("gap");return}
    if(own&&own>dd&&born&&(versions||am.some(a=>a.d===own&&/^Inserted/.test(a.t)))){e.classList.add("hide");return}
    if(from&&from>dd){e.classList.add("dim");const pa=e.parentElement.closest(".el"),pf=pa&&up(pa,"from");
      if(own&&!(pf===from))sig(e,own<=today&&born?`<span class="sig">Worded this way only from ${fmt(own)}</span>`:`<span class="sig">Not in force until ${fmt(own)}</span>`)}
    else if(!past&&!versions&&d<today&&!(e.dataset.struck&&e.dataset.struck.split("|")[0]<=d)){const a=am.filter(a=>a.d>d).sort((x,y)=>x.d<y.d?-1:1)[0];if(a)sig(e,`<button class="sig">${/^Omitted/.test(a.t)?"Omitted":"Amended"} since, in ${yr(a.d)}</button>`)}
    if(removed&&!past)e.insertAdjacentHTML("beforeend",P.words[e.id]?`<div class="lost">${P.words[e.id].map(w=>`<p>${esc(w)}</p>`).join("")}</div>`:`<p class="lost dim">Its words on this date are not held here.</p>`);
    const s=e.dataset.struck?.split("|"),y=e.dataset.stayed?.split("|");
    if(s&&s[0]<=d){e.classList.add("nolaw");sig(e,`<button class="sig court">Struck down by a court, ${yr(s[0])}</button>`)}
    if(y&&y[0]<=d&&(!y[1]||d<y[1]))sig(e,`<button class="sig court">Stayed by a court since ${yr(y[0])}</button>`);
    const r=$(":scope>.dossier .fx-readdown[data-from]",e);if(r&&r.dataset.from<=d)sig(e,`<button class="sig court">Read down by a court, ${yr(r.dataset.from)}</button>`)});
  if(past)units.forEach(e=>{if(e.dataset.never)return;const v=at(e,h);
    if(v===undefined){const f=e.dataset.until||e.dataset.from,b=H.since[e.id];if(b>h)unborn(e,`Not in force until ${fmt(b)}`);else if(!b&&e.matches(".gonebit")&&f>h)unborn(e,"Enacted, but not in force on this date");return}
    const all=vers(e),i=all.indexOf(v);if(!v){e.classList.remove("gonebit");$$(":scope>.gonetext",e).forEach(g=>g.remove());const z=all[all.length-1];if(z.to&&z.to<=h)gone(e,z,d);else unborn(e,`Not in force until ${fmt(all[0].from)}`);return}
    if(S.cmp&&v.from===d)draw(e,v,all[i-1]||{n:v.n,h:"",t:[]});else if(v.to)draw(e,v)});
  text.classList.toggle("onlycmp",!!S.cmp);
  state();const bits=[H&&d<H.start?`Not in force on ${fmt(d)}. This is the text it began with, on ${fmt(H.start)}.`:ended()?`No longer in force: it ended on ${fmt(END)}. This is how it last read.`:d===today?`As in force on ${fmt(d)}, when this page was last updated.`:d>today?`As it will stand on ${fmt(d)}.`:`As it stood on ${fmt(d)}.`];const nm=S.st&&stName(S.st);if(nm)bits.push(`With ${nm}’s amendments.`);
  $("#asof").innerHTML=esc(bits.join(" "))+(H&&H.by[d]&&d>H.start&&d<=today&&changedOn(d).length?` <button id="cmp">${S.cmp?"Show the whole law":"Show only what changed that day"}</button>`:"")+(d!==today||S.st?` <button id="reset">Back to today’s ${S.st?"central ":""}text</button>`:"");
  const warn=$("#about-tpl")?.content.querySelector(".b-warn b");if(warn&&/\.$/.test(warn.textContent.trim()))$("#asof").insertAdjacentHTML("beforeend",`<br><button id="warn">${esc(warn.textContent)}</button>`);
  dock();
  const u=new URL(location);d===today?u.searchParams.delete("on"):u.searchParams.set("on",d);S.st?u.searchParams.set("state",S.st):u.searchParams.delete("state");history.replaceState(null,"",u);pinned();index();single();if(stack.length<2)home()}
const states=new Map();$$(".statecard",text).forEach(c=>states.set(c.dataset.state,$(".sc-state",c)?.textContent||c.dataset.state));const stName=c=>states.get(c);
// Not law on the date: a section Parliament had enacted keeps one line saying so; one put in later is not there at all.
function unborn(e,why){$$(":scope>.gonetext",e).forEach(g=>g.remove());e.classList.remove("hide","gonebit","dim");if(!(P.enacted||[]).includes(e.id)){e.classList.add("hide");return}
  e.classList.add("gonebit","unborn");e.insertAdjacentHTML("beforeend",`<p class="gonetext"><button class="pnum">${esc($(".pnum",e)?.textContent||"")}</button> ${esc($(":scope>.prov-head .ht",e)?.textContent.trim()||"")}. ${esc(why)}</p>`)}
function gone(e,l,d){e.classList.remove("hide");if(S.cmp&&l.to===d)return draw(e,{n:l.n,h:"",t:[],from:l.from,to:l.to},l);e.classList.add("gonebit");e.insertAdjacentHTML("beforeend",`<p class="gonetext"><button class="pnum">${esc(l.n||cite(e))}</button> Omitted, ${yr(l.to)}${$(":scope>.marks,:scope>.prov-head>.marks,:scope>.chap>.marks",e)?.outerHTML||""}</p>`)}
function chapters(past){$$("[data-hh]",text).forEach(h=>{h.innerHTML=h.dataset.hh;delete h.dataset.hh});$$(".chapter.hide,.part.hide",text).forEach(c=>c.classList.remove("hide"));if(!past)return;
  for(const[id,v]of Object.entries(H.chaps)){const c=document.getElementById(id),x=v.find(x=>x.from<=held()&&(!x.to||held()<x.to)),h=c&&$(":scope>.chap .h",c);if(!c)continue;if(!x)c.classList.add("hide");else if(h&&x.to){h.dataset.hh=h.innerHTML;h.textContent=low(x.v?x.v[1]:x[1])}}}
const changedOn=d=>H?units.filter(e=>(vers(e)||[]).some((v,i)=>i&&v.from===d||v.to===d)||H.since[e.id]===d):[];
function state(){$$("[data-central]",text).forEach(p=>{p.innerHTML=p.dataset.central;delete p.dataset.central});$$(".sttext",text).forEach(x=>x.remove());if(!S.st)return;
  $$(".el[data-states]",text).forEach(e=>{if(!e.dataset.states.split(" ").includes(S.st))return;let told=false;
    $$(`:scope>.dossier .statecard[data-state="${S.st}"]`,e).forEach(c=>{const{type,old,new:nw}=c.dataset,ps=$$(":scope>.content>p,:scope>.intro>p",e).filter(p=>!p.matches(".sigline"));
      const keep=p=>{if(!p.dataset.central)p.dataset.central=p.innerHTML};let done=false;
      if(old&&nw)for(const p of ps){if(p.innerHTML.includes(esc(old))){keep(p);p.innerHTML=p.innerHTML.replace(esc(old),()=>`<del>${esc(old)}</del> <ins class="st">${esc(nw)}</ins>`);done=true;break}}
      else if(nw){if(type==="substitution")ps.forEach(p=>{keep(p);p.innerHTML=`<del>${p.innerHTML}</del>`});const at=$(":scope>.content,:scope>.intro",e);const x=`<p class="sttext"><span class="lbl">${esc(stName(S.st))}${type==="substitution"?"":" adds"}:</span> ${esc(nw)}</p>`;at?at.insertAdjacentHTML("afterend",x):e.insertAdjacentHTML("beforeend",x);done=true}
      if(!done)told=true});
    if(told)sig(e,`<button class="sig">Changed in ${esc(stName(S.st))}; see its wording</button>`)})}

/* ---- layers: every annotation the site's page carries, off until asked for, any number together ---- */
const LAYERS=[["history","Amendments","What was inserted, changed or omitted, and when"],["courts","Court rulings","Provisions struck down, read down or stayed"],["terms","Definitions","Words the law defines; select one to read its meaning"],["refs","Cross-references","References to other provisions; select one to read it"],["rules","Rules","Rules made under a provision, or the power a rule is made under"],["citations","Citations","How many other provisions cite this one"],["states","State changes","Provisions a State has changed; to read its wording, choose it under State"],["notes","Notes",$(".icb,.fn.ed",text)?"India Code’s footnotes, and its [brackets] and * * * where text was changed":"Margin notes and footnotes as printed in the gazette"]]
  .filter(([l])=>$(`.bar .ly[data-layer="${l}"]`)||l==="notes"&&$(".side,.fn",text));
const on=new Set((()=>{try{return(sessionStorage.getItem("plain-layers")||"").split(",")}catch{return[]}})());
$$(".mk-states",text).forEach(m=>{const c=m.textContent.split(",").map(x=>x.trim());m.textContent=c.length===1?`Changed in ${stName("IN-"+c[0])||c[0]}`:`Changed in ${c.length} States`});
function layers(){LAYERS.forEach(([l])=>document.body.classList.toggle("show-"+l,on.has(l)));
  const m=$("#marks");m.hidden=!LAYERS.length;if(!m.children.length)m.innerHTML=`<span>Mark</span><button class="clear" data-ly="*">Clear</button>`+LAYERS.map(([l,t,w])=>`<button class="ly l-${l}" data-ly="${l}" title="${esc(w)}"><i></i>${t}</button>`).join("");
  $$(".ly",m).forEach(b=>b.setAttribute("aria-pressed",on.has(b.dataset.ly)));$(".clear",m).hidden=!lit().length;$("span",m).hidden=!!lit().length}
const keep=()=>{try{sessionStorage.setItem("plain-layers",[...on].filter(Boolean).join(","))}catch{}},lit=()=>LAYERS.filter(l=>on.has(l[0]));

/* ---- one section at a time: the same page with the rest put away ---- */
const steps=()=>vis.filter(x=>x.u===S.one||on.has("history")||!x.u.matches(".gonebit:not(.unborn)"));
function single(){$$(".off",text).forEach(x=>x.classList.remove("off"));document.body.classList.toggle("one",!!S.one);const u=new URL(location);S.one?u.searchParams.set("view","section"):u.searchParams.delete("view");history.replaceState(null,"",u);const bar=$("#step");bar.innerHTML="";if(!S.one)return;
  if(!vis.some(x=>x.u===S.one)){const k=units.indexOf(S.one);S.one=(vis.find(x=>units.indexOf(x.u)>k)||vis[vis.length-1]||{u:S.one}).u}
  for(let n=S.one;n!==text;n=n.parentElement)[...n.parentElement.children].forEach(c=>{if(c!==n&&!c.matches(".chap"))c.classList.add("off")});
  const L=steps(),i=L.findIndex(x=>x.u===S.one),b=(x,k,t)=>x?`<button data-step="${x.u.id}" data-k="${k}"><small>${t}</small>${esc(`${x.n} ${name(x)}`.trim())}</button>`:"<span></span>";bar.innerHTML=b(L[i-1],"prev","Previous")+b(L[i+1],"next","Next")}
function step(id){go(id);if(wide.matches){stack=[];open(about(document.getElementById(id)))}}

/* ---- the sheet ---- */
const sheet=$("#sheet"),sb=$("#sbody"),wide=matchMedia("(min-width:1180px)");let opener=null;
// On a wide window the panel is always there, resting on its list of tools. On a narrow one it slides over the text.
const unmark=()=>$$(".here").forEach(x=>x.classList.remove("here"));
function open(render,push=true){if(!stack.length){opener=document.activeElement;if(wide.matches)stack=[{render:home,y:0}]}else if(push)stack[stack.length-1].y=sheet.scrollTop;if(push)stack.push({render,y:0});
  sb.innerHTML="";unmark();render();document.body.classList.add("open");$("#back").hidden=stack.length<2;$("#shut").hidden=wide.matches;sheet.scrollTop=push?0:stack[stack.length-1].y;if(!wide.matches)sheet.focus({preventScroll:true})}
function close(){stack=[];document.body.classList.remove("open");unmark();$("#back").hidden=$("#shut").hidden=true;home();if(!wide.matches)opener?.focus?.({preventScroll:true})}
function clean(e){const c=e.cloneNode(true);$$(".dossier,.marks,.side,.fn,.sig,.sigline,.icb,.icx,.gonetext,.rulelinks,.omitnote",c).forEach(x=>x.remove());$$("[id]",c).forEach(x=>x.removeAttribute("id"));c.removeAttribute("id");return c}
const LAB={courts:"Court rulings",history:"Amendments",rules:"Rules and notifications",states:"State amendments",citations:"Cited in"};
function verlist(u){if(!H)return $(".fn,.fx-amended",u)&&!versions&&!P.versions?`<p class="q">Its earlier wordings are not held for this law.</p>`:"";const v=vers(u);
  if(!v)return H.since[u.id]?`<p class="q">${H.since[u.id]>H.start?`Came in on ${fmt(H.since[u.id])}; the`:"The"} same wording ever since${H.since[u.id]>H.start?"":` ${fmt(H.since[u.id])}`}.</p>`:"";
  const row=(i,t,w)=>{const on=pin?.e===u?pin.i===i:S.d>=v[i].from&&(!v[i].to||S.d<v[i].to);return`<button class="row ver" data-ver="${i}" ${on?'aria-current="true"':""}>${t}${on?"<span>Showing</span>":""}${w?`<br><small class="q">${esc(w)}</small>`:""}</button>`};
  const end=v[v.length-1];return`<h3>Version history${u.matches(".schedule")?"":`, ${esc(cite(u).toLowerCase())}`}</h3>`+(end.to?`<p class="q">Omitted on ${fmt(end.to)}${byWhom(end.to)?` by ${esc(byWhom(end.to))}`:""}.</p>`:"")+v.map((x,i)=>row(i,x.to?span(x):`Today’s text, since ${fmt(x.from)}`,i===0&&!(x.from>H.start&&amends(u).some(a=>a.d===x.from&&/^Inserted/.test(a.t)))?"As first in force":cut(byWhom(x.from)))).reverse().join("")}
function about(e,at){return()=>{$(".pnum",e)?.classList.add("here");
  const u=unitOf(e)||e,head=$(":scope>.prov-head .ht",u)?.textContent||"";let h=`<h2>${esc(cite(e))}</h2><p class="q">${esc(head)}</p>`;
  h+=verlist(u);
  const inner=[e,...$$(".el",e)].filter(x=>!x.classList.contains("hide")),st=[...new Set($$(".sig",e).map(x=>x.textContent))];if(e.classList.contains("dim")&&!st.length)st.push(`Not in force until ${fmt(up(e,"from"))}`);if(st.length)h+=`<p>${st.slice(0,4).map(esc).join(". ")}.</p>`;
  let n=0;for(const l of ["courts","history","rules","states","citations"]){const got=inner.flatMap(x=>{const a=secs(x,l).map(s=>[x,s]);if(l==="rules"&&P.acts[x.id]){const s=document.createElement("section");s.innerHTML=`<h4>Rules</h4><ul class="plain">${P.acts[x.id].map(k=>`<li><a href="${k.replace(":",".html#")}">${esc(L.previews?.[k]?.cite||k)}, ${esc(L.previews?.[k]?.head||"")}</a></li>`).join("")}</ul><p class="src">Link inferred; the Rules do not state it.</p>`;a.push([x,s])}return a});if(!got.length)continue;n++;
    const c=got.reduce((a,[,s])=>a+Math.max(1,$$(".fx,.statecard,ul.plain>li",s).length),0);
    h+=`<details data-l="${l}" ${l==="courts"||l===at?"open":""}><summary>${l==="rules"&&got.every(([,s])=>/Made under/.test($("h4",s)?.textContent))?"The power it is made under":LAB[l]}<span>${c}</span></summary><div>`+got.map(([x,s])=>{const k=s.cloneNode(true),t=$("h4",k)?.textContent;$("h4",k)?.remove();return(x!==e?`<h3>${esc(cite(x))}</h3>`:"")+(/Earlier/.test(t)?`<p class="q">${esc(t)}</p>`:"")+k.innerHTML}).join("")+`</div></details>`}
  const defs=[...new Map($$(".term[data-def]",e).map(t=>[t.dataset.def,t.textContent])).entries()];if(defs.length)h+=`<details><summary>Defined words used here<span>${defs.length}</span></summary><div>${defs.map(([k,w])=>`<button class="lnk" data-key="${esc(k)}">${esc(w)}</button>`).join(", ")}</div></details>`;
  h+=`<button class="row" data-copy="cite">Copy citation</button><button class="row" data-copy="text">Copy the words</button><button class="row" data-copy="link">Copy link</button><button class="row" data-xml>Show as data (XML)</button>`;sb.innerHTML=h;if(at)$(`[data-l="${at}"]`,sb)?.scrollIntoView({block:"start"});sb._e=e;sb._u=u}}
const noteOn=(k,t)=>()=>{sb.innerHTML=`<h2>${esc(k)}</h2><p>${esc(t)}</p>`};
let xdoc=null;
function xml(e){return async()=>{sb.innerHTML=`<h2>${esc(cite(e))} as data</h2><p class="q">Bharat Niti Lipi, a profile of Akoma Ntoso XML.</p><pre id="xml1">Loading…</pre>`;const out=$("#xml1",sb);
  try{xdoc=xdoc||new DOMParser().parseFromString(await(await fetch(`data/${P.slug}.xml`)).text(),"application/xml");const n=xdoc.querySelector(`[eId="${CSS.escape(e.id)}"]`),to=$$("analysis *",xdoc).filter(m=>[...m.children].some(d=>d.localName==="destination"&&d.getAttribute("href")==="#"+e.id)),t=x=>new XMLSerializer().serializeToString(x).replace(/ xmlns(:\w+)?="[^"]*"/g,"");
    out.textContent=n?t(n)+(to.length?"\n\n<!-- what has happened to it -->\n"+to.map(t).join("\n"):""):"Not found in the file."}catch{out.textContent="The file could not be loaded."}}}
function refer(key,why){return()=>{const[slug,id]=key.split(":"),p=(L.previews||{})[key]||{},e=slug===P.slug&&document.getElementById(id);let h=`<h2>${esc(e?cite(e):p.cite||"")}</h2><p class="q">${esc(why||(e?$(":scope>.prov-head .ht",unitOf(e)||e)?.textContent:p.head)||"")}</p>`;
  sb.innerHTML=h;if(e){const c=clean(e);$(":scope>.prov-head",c)?.remove();c.classList.remove("hide","dim");const w=document.createElement("div");w.append(c);sb.append(w);sb.insertAdjacentHTML("beforeend",`<button class="row" data-go="${id}">Go to it in the text</button>`)}
  else{sb.insertAdjacentHTML("beforeend",`<p>${esc((p.text||"This provision is not held on this site.").replace(new RegExp("^\\S+\\s*"+(p.head||"~~").replace(/[.*+?^${}()|[\]\\]/g,"\\$&")),""))}</p>`);if(P.built.includes(slug))sb.insertAdjacentHTML("beforeend",`<a class="row" href="${slug}.html#${id}">Open it in full</a>`)}}}
const sched=u=>{const h=$(":scope>.chap",u),n=($(".pnum",h||u)?.textContent||"").replace(/\s+/g," ").replace(/[\[(]\s*see.*/i,"").trim(),t=h&&$(".h",h)?.textContent.trim()||"";return low(n||u.dataset.cite||"Schedule").replace(/\b[ivxl]+$/i,m=>m.toUpperCase())+(t&&t.length<90?`. ${low(t)}`:"")};
const heads=units.map(u=>({u,n:(u.matches(".schedule")?"":$(":scope>.prov-head .pnum",u)?.textContent||"").trim(),h:u.matches(".schedule")?sched(u):$(":scope>.prov-head .ht",u)?.textContent.trim()||cite(u)})),dates=$$(".presets [data-date]").map(b=>({d:b.dataset.date,w:b.dataset.what}));
const related=$$(".toc .sector a").filter(a=>!a.classList.contains("on")&&P.built.includes(a.getAttribute("href").replace(".html","")));
const TOOLS=()=>[["date",H?"Version history":"Date",S.d===today?"Today":fmt(S.d),S.d!==today],...(states.size?[["state","State",S.st?stName(S.st):"Central text",!!S.st]]:[]),["view","View",S.one?"One section":units.length?"Whole law":"",!!S.one],...(related.length?[["related",P.slug.includes("-act-")?"Rules under it":"Related law",String(related.length),false]]:[]),["laws","Other laws","",false],["source","About this text","",false]];
function home(){sb.innerHTML=TOOLS().map(([v,l,n,on])=>`<button class="row" data-v="${v}">${l}<span class="${on?"on":""}">${esc(n)}</span></button>`).join("")+`<p class="tip">Select a number in the text to see that provision’s earlier versions, rules and rulings here.</p>`}
function dock(){$("#dock").innerHTML=`<button data-toc>Index</button>`+TOOLS().filter(t=>!/source|related|view|laws/.test(t[0])).map(([v,l,n,on])=>`<button data-v="${v}" class="${on?"on":""}">${v==="date"&&!on&&H?"Versions":v==="state"&&!on?"State":esc(n)}</button>`).join("")+`<button data-more>More</button>`}
/* ---- the index: chapters, with the sections of the one being read ---- */
const groups=[];for(const x of heads){const pc=x.u.parentElement.closest(".chapter,.part"),k=pc||(x.u.matches(".schedule")?"s":"");let g=groups[groups.length-1];if(!g||g.k!==k){g={k,t:pc?$(":scope>.chap .h",pc)?.textContent||$(":scope>.chap",pc)?.textContent||"":k?"Schedules":"",pc,n:pc?($(":scope>.chap .num",pc)?.textContent||"").replace(/^chapter\s*/i,""):"",x:[]};groups.push(g)}g.x.push(x);x.g=g}
const all=heads.length<=60;let vis=[],cur=null;
const name=x=>{const v=old()?at(x.u,held()):null;return v&&v.h||x.h};
const line=(x,snip="")=>`<li><button data-go="${x.u.id}" class="${x.u.classList.contains("dim")||x.u.classList.contains("gonebit")?"soft":""}"><span class="n">${esc(x.n.replace(/\.$/,""))}</span><span>${x.u.matches(".gonebit:not(.unborn)")?"Omitted":esc(name(x))}${snip}</span></button></li>`;
function index(){const on=S.cmp?new Set(changedOn(S.d)):null;heads.forEach(x=>x.u.classList.toggle("same",!!on&&!on.has(x.u)));$$(".chapter,.part",text).forEach(c=>c.classList.toggle("same",!!on&&!units.some(u=>on.has(u)&&c.contains(u))));vis=heads.filter(x=>!x.u.classList.contains("hide")&&(!on||on.has(x.u)));if($("#q").value.trim())return find();$("#ch").hidden=true;cur=null;
  $("#toc2").innerHTML=groups.map((g,i)=>{const xs=g.x.filter(x=>vis.includes(x));return xs.length?(g.t?`<details data-g="${i}" ${all||on?"open":""}><summary><span class="n">${esc(g.n)}</span><span>${esc(g.pc&&$(":scope>.chap .h",g.pc)?.textContent||g.t)}</span></summary>`:"")+`<ul>${xs.map(x=>line(x)).join("")}</ul>`+(g.t?"</details>":""):""}).join("");track()}
function find(){const q=$("#q").value.trim().toLowerCase();if(!q)return index();const num=q.match(/^(?:s\.?|section|rule|r\.?)?\s*(\d+[a-z]*)$/);let out="",n=0;
  for(const x of vis){let snip="";if(num){if(x.n.toLowerCase().replace(".","")!==num[1])continue}else if(!name(x).toLowerCase().includes(q)){const t=$$(x.u.matches(".past")?":scope>.was p":"p",x.u).filter(p=>!p.closest(".dossier,.hide,.gonebit,.marks")).map(p=>p.textContent).join(" "),i=t.toLowerCase().indexOf(q);if(i<0)continue;snip=`<span class="q">${i>30?"…":""}${esc(t.slice(Math.max(0,i-30),i))}<b>${esc(t.slice(i,i+q.length))}</b>${esc(t.slice(i+q.length,i+45))}…</span>`}n++;out+=line(x,snip)}
  $("#ch").hidden=false;$("#ch").textContent=n?`Found in ${n} ${n>1?"places":"place"}`:"Nothing found";$("#toc2").innerHTML=`<ul>${out}</ul>`;cur=null}
function track(){if(!vis.length)return;let a=0,b=vis.length-1;while(a<b){const m=(a+b+1)>>1;vis[m].u.getBoundingClientRect().top<=headH()+42?a=m:b=m-1}const x=S.one&&heads.find(h=>h.u===S.one)||vis[a];if(x===cur)return;cur=x;const nav=$("#index");$$(".cur",nav).forEach(e=>{e.classList.remove("cur");e.removeAttribute("aria-current")});
  if(!all&&!S.cmp&&!$("#q").value)$$("details",nav).forEach(d=>{d.open=groups[d.dataset.g]===x.g});const e=$(`[data-go="${CSS.escape(x.u.id)}"]`,nav);if(e){e.classList.add("cur");e.setAttribute("aria-current","true");const r=e.getBoundingClientRect(),n=nav.getBoundingClientRect();if(r.top<n.top+90||r.bottom>n.bottom-40)nav.scrollTop+=r.top-n.top-n.height/3}}
let tk;addEventListener("scroll",()=>{tk=tk||requestAnimationFrame(()=>{tk=0;track()})},{passive:true});
wide.addEventListener("change",close);
const V={
 date(){const c={in:0,later:0,out:0};units.forEach(u=>{if(u.matches(".hide"))return;const g=$(":scope>.gonetext",u);g?/not in force/i.test(g.textContent)?c.later++:c.out++:u.matches(".nolaw")?c.out++:u.matches(".dim")||!u.matches(".past")&&$(".el.dim",u)?c.later++:c.in++});const sum=H&&S.d<H.start||ended()?`Not in force on ${fmt(S.d)}.`:`On ${fmt(S.d)}: ${c.in} in force${c.later?`, ${c.later} not yet or only in part`:""}${c.out?`, ${c.out} omitted or struck down`:""}.`;
 const m=new Map(dates.filter(x=>x.d!==today).map(x=>[x.d,x.w]));els.filter(e=>e.dataset.from>today).forEach(e=>m.set(e.dataset.from,m.get(e.dataset.from)||"more provisions come into force"));if(H)Object.keys(H.by).forEach(d=>{if(d<=today&&d>=H.start&&changedOn(d).length)m.set(d,d===H.start?"As first in force":byWhom(d))});
  const n=d=>H&&d>H.start&&d<today?changedOn(d).length:0,kind="";
  sb.innerHTML=`<h2>${H?"Version history":"The law on another date"}</h2><p class="q">The page will show the whole law as it stood, or will stand, on the day you choose.${!H&&dates.some(x=>x.d>(dates[0]?.d||""))&&!versions?" Earlier wordings are not held for this law, so it will say where the words have since changed.":""}</p><p>${units.length?sum:""}</p>${S.d<today&&H&&lit().length?`<p class="q">Sections in an earlier wording carry marks only beside their heading.</p>`:""}<input type="date" id="dt" value="${S.d}" aria-label="Date"><button class="row" data-d="${today}" ${S.d===today?'aria-current="true"':""}>Today</button>`+[...m].sort((a,b)=>a[0]<b[0]?1:-1).map(([d,w])=>`<button class="row" data-d="${d}" ${S.d===d?'aria-current="true"':""}>${fmt(d)}${n(d)?`<span>${n(d)} changed</span>`:""}<br><small class="q">${esc(cut(w))}</small></button>`).join("")},
 state(){sb.innerHTML=`<h2>A State’s version</h2><p class="q">States can amend this Act as it applies to them.</p><button class="row" data-st="">Central text, no State</button>`+[...states].sort((a,b)=>a[1]<b[1]?-1:1).map(([c,n])=>`<button class="row" data-st="${c}">${esc(n)}<span>${$$(`.el[data-states~="${c}"]`,text).length}</span></button>`).join("")},
 view(){const z=store("bnl-size")||"m";sb.innerHTML=`<h2>View</h2>${units.length?`<button class="row" data-one="" ${S.one?"":'aria-current="true"'}>The whole law</button><button class="row" data-one="1" ${S.one?'aria-current="true"':""}>One section at a time<br><small class="q">As you move, what is known about each section shows here. The arrow keys work too.</small></button>`:""}<div class="row sizes">Text size<span>${[["s","Small"],["m","Medium"],["l","Large"],["xl","Largest"]].map(([k,t],i)=>`<button data-size="${k}" style="font-size:${14+i*3}px" aria-label="${t}" aria-pressed="${z===k}">A</button>`).join("")}</span></div><button class="row" id="theme">Switch light and dark</button>`},
 related(){sb.innerHTML=`<h2>Rules and related law</h2>`+related.map(a=>`<a class="row" href="${a.getAttribute("href")}">${esc(a.textContent)}</a>`).join("")},
 laws(){sb.innerHTML=`<h2>Other laws</h2>`+P.nav.map(([h,t])=>`<a class="row" href="${esc(h)}">${esc(t)}</a>`).join("")},
 source(){const t=$("#about-tpl")?.content,does=t?$$("h4",t).filter(h=>/^(What it does|How it was read)/.test(h.textContent)).map(h=>{let o=`<h3>${h.innerHTML}</h3>`;for(let n=h.nextElementSibling;n&&n.tagName!=="H4"&&!/Click any provision|Download this text/.test(n.textContent);n=n.nextElementSibling)o+=n.outerHTML;return o}).join(""):"",p=t&&$(".prov",t);const hd=$(".doc-head")?.cloneNode(true);sb.innerHTML=`<h2>About this text</h2>${p?`<p>${p.innerHTML.replace("; they are hidden unless Notes is on","; they are not shown here")}</p>`:""}${t?$$(".b-warn,.b-deleg",t).filter(b=>!/^Superseded from\s*$/.test($("b",b)?.textContent||"")).map(b=>`<p>${b.innerHTML}</p>`).join(""):""}${does}<p class="q">A prototype of Bharat Niti Lipi, an India profile of Akoma Ntoso. Not legal advice; the gazette is the authoritative text.</p>${hd?`<details><summary>As printed in the gazette</summary><div>${hd.innerHTML}</div></details>`:""}<a class="row" href="data/${P.slug}.xml" download>Download the law as data (XML)</a>`}};
// A link may point at an old version, or a part since omitted: go to what stands in its place.
const standing=id=>{const seen=e=>e&&e.getClientRects().length>0||e&&S.one&&!e.closest(".hide");let e=document.getElementById(id)||document.getElementById(id.replace(/__ver_\d+/g,""));for(let i=id;!e&&i.includes("__");)e=document.getElementById(i=i.slice(0,i.lastIndexOf("__")));if(!e||seen(e))return e;for(let b=document.getElementById(id.replace(/__ver_\d+/g,""))||e;b;b=b.parentElement.closest(".el"))if(seen(b))return b;const u=unitOf(e),n=u&&$(".pnum",u)?.textContent;return units.find(x=>seen(x)&&$(".pnum",x)?.textContent===n)||e};
addEventListener("hashchange",()=>go(decodeURIComponent(location.hash.slice(1))));
function go(id){const e=standing(id);if(!e)return;setHead();if(!wide.matches&&document.body.classList.contains("open"))close();document.body.classList.remove("toc");if(S.one){S.one=unitOf(e)||units.find(u=>e.contains(u))||S.one;single()}S.one===e?scrollTo(0,0):e.scrollIntoView({block:"start"});track();$$(".here").forEach(x=>x.classList.remove("here"));const n=$(".pnum",e);if(n){n.classList.add("here");setTimeout(()=>n.classList.remove("here"),2500)}const u=new URL(location);u.hash=id;history.replaceState(null,"",u)}
// A link to a whole instrument opens it; a link to a provision shows it in the panel.
function follow(key,a){const[slug,id]=key.split(":");if(id)return open(refer(key));if(P.built.includes(slug)){location.href=slug+".html";return}open(noteOn(a.textContent,"This instrument is not on this site yet."))}
const size=()=>{document.body.style.setProperty("--z",{s:.9,l:1.15,xl:1.3}[store("bnl-size")]||1);prefs()};
// The bar's two buttons say what they will do or what is set, as on the other pages.
const isDark=()=>getComputedStyle(document.documentElement).colorScheme==="dark";
function prefs(){const t=$("[data-bar=theme]"),z=$("#size-label");if(t)t.textContent=isDark()?"Light":"Dark";if(z)z.textContent=(store("bnl-size")||"m").toUpperCase()}
async function copy(b){const e=sb._e,k=b.dataset.copy,w=[e,...$$(".el",e)].some(x=>x.classList.contains("dim"))?`not wholly in force on ${fmt(S.d)}`:(pin&&pin.e.contains(e)?`as it stood from ${span(vers(pin.e)[pin.i])}`:`as in force on ${fmt(S.d)}`),c=`${cite(e)}, ${P.title} (${w})${S.st?`, as amended in ${stName(S.st)}`:""}`;
  const cl=(e.matches(".past")?$(":scope>.was",e):e.closest(".past")?$(":scope>.was",e.closest(".past")):e).cloneNode(true);$$(".wasnote",cl).forEach(x=>x.remove());$$(".dossier,.marks,.side,.fn,.sig,.sigline,.hide,.icb,.icx,.rulelinks,.omitnote,del,.gonebit>:not(.gonetext)",cl).forEach(x=>x.remove());const t={cite:c,text:`${[...$$(".prov-head,p",cl)].map(x=>x.textContent.replace(/\s+/g," ").trim()).filter(Boolean).join("\n")}\n\n${c}`,link:(()=>{const u=new URL(location);u.hash=e.id;return u.href})()}[k],o=b.textContent;
  try{await navigator.clipboard.writeText(t);b.textContent="Copied"}catch{const a=document.createElement("textarea");a.value=t;document.body.append(a);a.select();b.textContent=document.execCommand("copy")?"Copied":"Could not copy";a.remove()}setTimeout(()=>b.textContent=o,1300)}
document.addEventListener("click",ev=>{const t=ev.target,q=s=>t.closest(s);let b;
  if(q("[data-toc]"))return document.body.classList.toggle("toc");if(q("[data-more]"))return open(home);if(b=q("#dock [data-v]"))return open(V[b.dataset.v]);
  if(q("#index")){if(b=q("[data-go]"))(S.one?step:go)(b.dataset.go);return}
  if(q("#shut"))return close();if(q("#back")){stack.pop();return open(stack[stack.length-1].render,false)}
  if(q("#warn"))return open(V.source);if(q("#reset")){S.d=today;S.st="";S.cmp=false;pin=null;show();return}if(q("#cmp")){S.cmp=!S.cmp;pin=null;show();scrollTo(0,0);return}
  if(b=q("[data-cmp]")){setPin({...pin,cmp:b.dataset.cmp});return}if(q("[data-unpin]")){setPin(null);if(stack.length)open(stack[stack.length-1].render,false);return}
  if(b=q("[data-step]"))return step(b.dataset.step);
  if(b=q("[data-ly]")){const l=b.dataset.ly;l==="*"?on.clear():on.has(l)?on.delete(l):on.add(l);keep();layers();if(S.one)single();return}
  if(b=q("[data-one]")){const u=S.one||cur?.u||units[0];S.one=b.dataset.one?u:null;single();cur=null;S.one?scrollTo(0,0):u.scrollIntoView({block:"start"});track();return open(V.view,false)}
  if(b=q("[data-size]")){store("bnl-size",b.dataset.size);size();return open(V.view,false)}
  if(q("[data-xml]"))return open(xml(sb._e));
  if(q("#theme,[data-bar=theme]")){const r=document.documentElement;r.dataset.theme=isDark()?"light":"dark";store("bnl-theme",r.dataset.theme);return prefs()}
  if(q("[data-bar=size]")){const o=["s","m","l","xl"];store("bnl-size",o[(o.indexOf(store("bnl-size")||"m")+1)%4]);size();if($(".sizes",sb))open(V.view,false);return}
  if(q("#sheet")){if(b=q("[data-ver]")){const u=sb._u,i=+b.dataset.ver,v=vers(u)[i];if(S.d!==today){S.d=today;S.cmp=false}const f=v.to?{e:u,i,cmp:""}:null;pin=null;show();setPin(f);if(!wide.matches){close();u.scrollIntoView({block:"start"})}else open(stack[stack.length-1].render,false);return}
    if(b=q("[data-v]"))return open(V[b.dataset.v]);if(b=q("[data-key]"))return open(refer(b.dataset.key));if(b=q("[data-go]"))return go(b.dataset.go);if(b=q("[data-copy]"))return copy(b);
    if((b=q("[data-d]"))&&b.matches(".row")){S.d=b.dataset.d;S.cmp=false;pin=null;show();if(wide.matches)return open(V.date,false);return close()}if((b=q("[data-st]"))&&b.matches(".row")){S.st=b.dataset.st;show();return close()}
    if(b=q(".term[data-def]"))return open(refer(b.dataset.def,"Definition"));
    if((b=q("a[data-ref],a[href*='.html#']"))&&!b.matches(".row")){ev.preventDefault();const m=b.dataset.ref||b.getAttribute("href").replace(/\.html(\?[^#]*)?#/,":");return follow(m,b)}return}
  if(String(getSelection()))return;
  if(b=q(".text .mk"))return open(about(b.closest(".el"),b.dataset.layer));
  if(b=q(".text .rulelinks a")){ev.preventDefault();return follow(b.getAttribute("href").replace(/\.html(\?[^#]*)?#?/,":"),b)}
  if(b=q(".text .pnum, .text .sig"))return b.closest(".el")&&b.matches("button")?open(about(b.closest(".el"))):0;
  if(b=q(".text a.ref")){ev.preventDefault();return open(refer(b.dataset.ref))}if(b=q(".text .term[data-def]"))return open(refer(b.dataset.def,"Definition"));
  if((b=q(".text .fn,.show-history .text ins.corr"))&&b.dataset.note)return open(noteOn(b.dataset.kind,b.dataset.note));
  document.body.classList.remove("toc");if(!wide.matches&&stack.length&&!q("a"))close()});
document.addEventListener("input",e=>{if(e.target.id==="q")find()});document.addEventListener("change",e=>{if(e.target.id==="dt"&&e.target.value){S.d=e.target.value;S.cmp=false;pin=null;show()}});
document.addEventListener("keydown",e=>{if(S.one&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!e.target.matches("input,select,textarea")&&/^Arrow(Left|Right)$/.test(e.key))$(`[data-k=${e.key==="ArrowLeft"?"prev":"next"}]`)?.click();if(e.key==="Escape"){if($("#q").value){$("#q").value="";index()}else{document.body.classList.remove("toc");close()}}if(e.key==="Enter"&&e.target.id==="q")$("#toc2 button")?.click();if(e.key==="/"&&!e.target.matches("input,select,textarea")){e.preventDefault();document.body.classList.add("toc");$("#q").focus()}});
const pr=new URLSearchParams(location.search);S.d=pr.get("on")||today;S.st=states.has(pr.get("state"))?pr.get("state"):"";layers();size();S.one=pr.get("view")==="section"&&(unitOf(document.getElementById(location.hash.slice(1)))||units[0])||null;show();close();
if(location.hash)document.fonts.ready.then(()=>go(decodeURIComponent(location.hash.slice(1))));
window._t={S,END,ended,on,LAYERS,follow,show,close,setPin,vers,units,get H(){return H},changedOn};
if(P.versions)fetch(`data/${P.slug}.versions.json?v=${P.v}`).then(r=>r.json()).then(h=>{for(const v of Object.values(h.units))for(const x of v){Object.assign(x,x.v);delete x.v}H=h;units.forEach(u=>{const v=h.units[u.id];if(v&&u.matches(".schedule.removed")&&!v[v.length-1].to&&v.length>1)v.pop()});H.start=[...Object.values(H.units).map(v=>v[0].from),...Object.values(H.since)].filter(Boolean).sort()[0]||H.start;show();stack.length>(wide.matches?1:0)?open(stack[stack.length-1].render,false):close()}).catch(()=>{});
})();
