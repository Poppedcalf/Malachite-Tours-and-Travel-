/* ============================================================================
   Malachite Travel & Tours: shared behaviour for every page.
   Each feature only runs if its markup exists on the current page, so one file serves the whole site.
   Data (journeys, FAQ, galleries, contact settings) lives in js/data.js.
   ============================================================================ */
(function(){
'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const money=n=>'$'+Math.round(n).toLocaleString('en-US');
const wa=t=>`https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(t)}`;
const mailTo=k=>CONFIG.mail[k||'info']+'@'+CONFIG.mail.domain;   // info (default), bookings or filming
const mail=(s,b,k)=>{const cc=CONFIG.mail.cc||[];return `mailto:${mailTo(k)}?${cc.length?'cc='+cc.join(',')+'&':''}subject=${encodeURIComponent(s)}&body=${encodeURIComponent(b)}`};
const plural=(n,a,b)=>`${n} ${n===1?a:b}`;
const params=new URLSearchParams(location.search);

/* ---------- photos: pick the right file size for each photo ---------- */
const phSrc=(slug,w)=>{const p=PH[slug];if(!p||p.legacy)return `images/${slug}.jpg`;return `images/${slug}-${p.w.find(x=>x>=w)||p.w[p.w.length-1]}.jpg`};
const phSet=slug=>{const p=PH[slug];return !p||p.legacy?'':p.w.map(w=>`images/${slug}-${w}.jpg ${w}w`).join(', ')};
const img=(slug,alt,sizes='(min-width:900px) 50vw, 100vw',x='')=>{const p=PH[slug]||{},set=phSet(slug);
 return `<img src="${phSrc(slug,1200)}" ${set?`srcset="${set}" sizes="${sizes}"`:''} alt="${alt}" ${p.r?`width="${p.r[0]}" height="${p.r[1]}"`:''} loading="lazy" decoding="async" ${x} onerror="imgFail(this)">`};

/* ---------- quote reference for lead attribution ---------- */
const AL='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';let ref='',sent=false;
const newRef=()=>{ref=CONFIG.refPrefix+Array.from({length:5},()=>AL[Math.floor(Math.random()*AL.length)]).join('');sent=false};
newRef();

/* ---------- header + menu ---------- */
const hdr=$('#hdr'),mb=$('#menuBtn'),mn=$('#menu');
hdr.classList.toggle('sm',scrollY>40);addEventListener('scroll',()=>hdr.classList.toggle('sm',scrollY>40),{passive:true});
addEventListener('load',()=>setTimeout(()=>{const lb=$('.logo .lb');if(lb&&!lb.complete)(new Image()).src=lb.currentSrc||lb.src},1200));   // dark logo ready before the first scroll
const menu=o=>{mn.classList.toggle('open',o);mb.setAttribute('aria-expanded',o);mb.setAttribute('aria-label',o?'Close menu':'Open menu');mb.innerHTML=`<svg class="ic"><use href="#i-${o?'x':'menu'}"/></svg>`};
mb.onclick=()=>menu(!mn.classList.contains('open'));
mn.addEventListener('click',e=>{if(e.target.closest('a'))menu(false)});
addEventListener('resize',()=>{if(innerWidth>=1180&&mn.classList.contains('open'))menu(false)});
addEventListener('keydown',e=>{if(e.key==='Escape'&&mn.classList.contains('open')){menu(false);mb.focus()}});
/* main-menu drop-downs (desktop): open on hover and keyboard focus (CSS); Esc closes one, and choosing an item closes it */
$$('.nd').forEach(d=>{
 d.addEventListener('keydown',e=>{if(e.key==='Escape'){d.classList.add('ndx');d.querySelector('a').focus()}});
 d.querySelectorAll('.ndd a').forEach(a=>a.addEventListener('click',()=>{d.classList.add('ndx');a.blur()}));
 d.addEventListener('mouseleave',()=>d.classList.remove('ndx'));
 d.addEventListener('focusout',e=>{if(e.relatedTarget&&!d.contains(e.relatedTarget))d.classList.remove('ndx')});   /* moving to another link resets it; a plain blur after a click keeps it closed */
 d.addEventListener('focusin',e=>{if(!d.contains(e.relatedTarget))d.classList.remove('ndx')})});

/* ---------- contact links (every page): WhatsApp and email buttons carry the quote reference ---------- */
const askMsg=t=>`Hello Malachite Travel & Tours, I found you on your website [Ref: ${ref}] and would like to ask about ${t.topic}.\n\nPreferred dates or month:\nGroup size:\nInterests or special requests:\n\nPlease let me know what is possible. I understand that no rate is confirmed until you send me a proposal.`;
function contactLinks(){
 const q0=`Hello Malachite Travel & Tours, I found you on your website [Ref: ${ref}] and would like help planning a trip.`;
 $$('[data-wa="general"]').forEach(a=>a.href=wa(q0));
 const gq=`Hello Malachite Travel & Tours, I found you on your website [Ref: ${ref}] and would like to ask about a group trip.\n\nDates:\nGroup size:\nDestination or package:\n\nPlease advise on what is possible.`;
 $$('[data-wa="group"]').forEach(a=>a.href=wa(gq));
 $$('[data-em="group"]').forEach(a=>a.href=mail('Group proposal request ['+ref+']',gq,'bookings'));
 const sq=`Hello Malachite Travel & Tours, I found you on your website [Ref: ${ref}] and would like to ask how I can support The Smiling Children of Mala.\n\nI would like to help with (money, materials or not sure yet):\nMy name:\n\nPlease tell me how support is arranged and used.`;
 $$('[data-wa="support"]').forEach(a=>a.href=wa(sq));
 $$('[data-em="support"]').forEach(a=>a.href=mail('Supporting The Smiling Children of Mala ['+ref+']',sq));
 const mq=`Hello Malachite Travel & Tours, I found you on your website [Ref: ${ref}] and would like to plan a meeting, incentive trip, conference or event.\n\nType of event:\nDates:\nNumber of people:\nPreferred destination:\n\nPlease advise on what is possible.`;
 $$('[data-wa="mice"]').forEach(a=>a.href=wa(mq));
 $$('[data-em="mice"]').forEach(a=>a.href=mail('MICE enquiry ['+ref+']',mq,'bookings'));
 const wq=`Hello Malachite Travel & Tours, I found you on your website [Ref: ${ref}] and would like to ask about a website.\n\nMy business:\nPages I think I need:\nI have a domain name (yes, no or not sure):\n\nPlease tell me the next step and the price.`;
 $$('[data-wa="web"]').forEach(a=>a.href=wa(wq));
 $$('[data-em="web"]').forEach(a=>a.href=mail('Web design enquiry ['+ref+']',wq));
 if(document.body.classList.contains('wd-page')){const f=$('#wafab');if(f)f.href=wa(wq)}   /* Web Design page: the floating WhatsApp button asks about a website */
 const fq=`Hello Malachite Travel & Tours, I found you on your website [Ref: ${ref}] and would like to discuss support for a film or video production.\n\nType of production:\nLocations in mind:\nDates:\nCrew size:\n\nPlease advise on what is possible.`;
 $$('[data-wa="film"]').forEach(a=>a.href=wa(fq));
 $$('[data-em="film"]').forEach(a=>a.href=mail('Filming enquiry ['+ref+']',fq,'filming'));
 const dq=d=>`Hello Malachite Travel & Tours, I found you on your website [Ref: ${ref}] and would like help planning a trip to ${d}.\n\nPreferred dates or month:\nGroup size:\nInterests or special requests:\n\nPlease let me know what is possible.`;
 $$('[data-wadest]').forEach(a=>a.href=wa(dq(a.dataset.wadest)));
 $$('[data-emdest]').forEach(a=>a.href=mail('Trip inquiry ['+ref+']: '+a.dataset.emdest,dq(a.dataset.emdest),'bookings'));
 $$('[data-showmail]').forEach(a=>{const t=a.querySelector('span');if(t)t.textContent=mailTo(a.dataset.showmail)});   // visible address on the Filming page, written by the script
 $$('[data-ask]').forEach(a=>{const t=TAILOR.find(x=>x.id===a.dataset.ask);if(t)a.href=a.dataset.ch==='wa'?wa(askMsg(t)):mail(`Inquiry [${ref}]: ${t.t}`,askMsg(t),'bookings')});
}
contactLinks();

/* ---------- When to go helpers, shared by the month calendar (Destinations), "Where to go in <month>" (homepage), the best
   time shown on packages and in the Trip Finder, and the package offered for each place. All from SEASONS and CLIMATE in
   js/data.js. ---------- */
const MON=['January','February','March','April','May','June','July','August','September','October','November','December'];
const andList=xs=>xs.length<2?xs.join(''):xs.slice(0,-1).join(', ')+' and '+xs[xs.length-1];
const WCN={zimbabwe:'Zimbabwe','south-africa':'South Africa',botswana:'Botswana',tanzania:'Tanzania',kenya:'Kenya',uganda:'Uganda','other-namibia':'Namibia','other-zambia':'Zambia','other-rwanda':'Rwanda'};
const wtgNote=(r,m)=>{for(const [a,b,t] of r.n)if(a<=b?(m>=a&&m<=b):(m>=a||m<=b))return t;return ''};
const wtgWhere=r=>r.id==='beaches'?'Tanzania and Kenya':WCN[r.sec];
const wtgBest=r=>{const on=r.r.map(x=>x===3);if(on.filter(Boolean).length>=10)return 'all year';const runs=[];
 for(let i=0;i<12;i++)if(on[i]&&!on[(i+11)%12]){let j=i;while(on[(j+1)%12]&&(j+1)%12!==i)j=(j+1)%12;runs.push([i,j])}
 return andList(runs.map(([a,b])=>a===b?MON[a]:`${MON[a]} to ${MON[b]}`))};
const wtgPicks=(m,n)=>{const rank=r=>r.r[m]*10+(r.star.includes(m)?5:0),per={},out=[];
 for(const r of SEASONS.filter(r=>r.r[m]>=2&&r.pick!==0).sort((a,b)=>rank(b)-rank(a)||SEASONS.indexOf(a)-SEASONS.indexOf(b))){
  if((per[r.group]||0)>=2)continue;out.push(r);per[r.group]=(per[r.group]||0)+1;if(out.length===n)break}
 return out};
const wtgFor=id=>typeof SEASONS!=='undefined'&&SEASONS.find(r=>r.pk.includes(id));
const wtgPk1=r=>{const id=[...r.pk,...(r.also||[])][0];return id&&PK.find(x=>x.id===id)};   // the package offered for a place (its own, else one that visits it)
/* Recommended packages (option C, 4 December 2026): the best time on every package, and "Best in <month>" on those at their best now */
const MNOW=new Date().getMonth();
const pkWhen=(p,cls)=>{const r=typeof SEASONS!=='undefined'&&wtgFor(p.id);return r?`<p class="${cls}"><svg class="ic" aria-hidden="true"><use href="#i-cal"/></svg>Best time: ${wtgBest(r)}</p>`:''};
const pkNow=(p,cls)=>{const r=typeof SEASONS!=='undefined'&&wtgFor(p.id);return r&&r.r[MNOW]===3?`<span class="${cls}">Best in ${MON[MNOW]}</span>`:''};
/* ---------- packages page: filterable card grid. Published prices (PRICE in data.js) are shown per adult; everything else is "Request a Quote" ---------- */
const priceOf=id=>{const pr=typeof PRICE!=='undefined'&&PRICE[id];return pr&&pr.status==='published'&&CONFIG.showPublishedPrices?pr:null};
const catName=c=>c==='Kariba Houseboats'?'Lake Kariba houseboats':c==='Educational Tours'?'Educational tours':c;
const hasJourneys=!!$('#tabs');let cur='All';
if(hasJourneys){
 const CAT_ORDER=['Zimbabwe','Kariba Houseboats','South Africa','Botswana','Tanzania','Kenya','Uganda','Educational Tours'],ci=c=>{const i=CAT_ORDER.indexOf(c);return i<0?99:i};
 const cats=['All',...[...new Set(PK.map(p=>p.cat))].sort((a,b)=>ci(a)-ci(b))];   /* tabs stay in geographic order whatever the package order */
 const tabs=()=>{$('#tabs').innerHTML=cats.map(c=>`<button class="tab" data-c="${c}" aria-pressed="${c===cur}">${c==='All'?'All packages':catName(c)}</button>`).join('')};
 const xs=[{id:'all',t:'Any experience'},...EXPERIENCES];let curX='all';
 /* the experience filter row was removed from the page (Round 12); an experience chosen on the homepage (?exp=) still narrows the list, with a 'Show all packages' button to clear it */
 const xtabs=()=>{if($('#xtabs'))$('#xtabs').innerHTML=xs.map(x=>`<button class="tab" data-x="${x.id}" aria-pressed="${x.id===curX}">${x.t}</button>`).join('')};
 const card=p=>{const pr=priceOf(p.id),cn=catName(p.cat),ch=p.cat==='Kariba Houseboats';
  return `<article class="pc" id="pk-${p.id}"><div class="pc-img${p.img?'':' nophoto'}">${p.img?img(p.img,p.alt,'(min-width:1040px) 33vw, (min-width:700px) 50vw, 100vw'):`<span>${cn}</span>`}<span class="badge">${p.dur}</span>${pkNow(p,'pc-now')}</div>`+
  `<div class="pc-b"><p class="cat">${cn}</p><h3>${p.title}</h3><ol class="route" aria-label="Route">${p.route.map(r=>`<li>${r}</li>`).join('')}</ol>${pkWhen(p,'pc-when')}<div class="pcx" id="pcx-${p.id}"><p class="pc-d">${p.desc}</p><button type="button" class="lnk dk pcm" aria-expanded="false" aria-controls="pcx-${p.id}" hidden>Read more</button><ul class="chips" aria-label="Activities">${(p.act||p.hl).map(h=>`<li>${h}</li>`).join('')}</ul></div>`+
  `<div class="pc-price">${pr?`From <b>${money(pr.amt)}</b> ${pr.basis}`:`<b>Price on request</b><small>Send your dates and group size and we will quote.</small>`}</div>`+
  `<div class="acts"><button class="btn ghost" data-open="${p.id}" aria-label="View itinerary: ${p.title}">Itinerary</button><button class="btn gold" data-plan="${p.id}" aria-label="Request a quote: ${p.title}">Request a Quote</button></div></div></article>`};
 const inX=p=>curX==='all'||(xs.find(x=>x.id===curX).ids||[]).includes(p.id);
 const rows=()=>{const L=PK.filter(p=>(cur==='All'||p.cat===cur)&&inX(p)),A=L,H=[];   /* all packages in one list, in the order of PK (houseboats sit with Zimbabwe) */
  $('#pks').innerHTML=A.map(card).join('');$('#pkhT').hidden=!A.length;$('#pks').hidden=!A.length;
  $('#pkh').innerHTML=H.map(card).join('');pcFit();
  const wd=$('#wdpk');if(wd)wd.hidden=!(cur==='All'&&curX==='all');   /* the Web Design card shows with All packages only */
  const pcs=$$('#pks .pc');pcs.forEach((c,i)=>{c.classList.add('rv');c.style.setProperty('--d',(i%3)*.08+'s')});watchRv(pcs);$('#charters').hidden=!H.length;$('#pkNone').hidden=!!L.length;
  const c=$('#pkcount');if(c){const xt=curX==='all'?'':' for '+xs.find(x=>x.id===curX).t.toLowerCase();c.textContent=!L.length?'':cur==='All'?(H.length?'Showing packages and Lake Kariba houseboat charters':'Showing packages')+xt+'.':(cur==='Kariba Houseboats'?'Showing Lake Kariba houseboat charters':'Showing packages in '+catName(cur))+xt+'.';if(curX!=='all'){const a=document.createElement('button');a.type='button';a.className='lnk dk pkall';a.textContent='Show all packages';c.append(' ',a)}}};
 const show=()=>{tabs();xtabs();rows()};
 let pcT;addEventListener('resize',()=>{clearTimeout(pcT);pcT=setTimeout(pcFit,150)});if(document.fonts)document.fonts.ready.then(pcFit);
 $('#tabs').onclick=e=>{const b=e.target.closest('[data-c]');if(b){cur=b.dataset.c;curX='all';show();$('#tabs [aria-pressed=true]').focus()}};
 $('#pkcount').addEventListener('click',e=>{if(e.target.closest('.pkall')){curX='all';cur='All';show();$('#tabs [aria-pressed=true]').focus()}});
 if($('#xtabs'))$('#xtabs').onclick=e=>{const b=e.target.closest('[data-x]');if(b){curX=b.dataset.x;show();$('#xtabs [aria-pressed=true]').focus()}};
 if(xs.some(x=>x.id===params.get('exp')))curX=params.get('exp');
 if(params.get('filter')&&cats.includes(params.get('filter')))cur=params.get('filter');
 show();
 window.__setFilter=c=>{cur=c;show()};
 const hid=location.hash.match(/^#pk-([a-z]+)$/);   // deep link to one package, e.g. packages.html#pk-lz
 if(hid){const el=document.getElementById('pk-'+hid[1]);if(el){el.classList.add('hl');const mb=el.querySelector('.pcm');if(mb&&!mb.hidden)pcOpen(el,true);setTimeout(()=>el.scrollIntoView({block:'center'}),60)}}
}
/* filter links (any page): apply on the Packages page, otherwise go there */
document.addEventListener('click',e=>{const f=e.target.closest('[data-filter]');if(!f)return;
 if(hasJourneys){e.preventDefault();window.__setFilter(f.dataset.filter);$('#journeys').scrollIntoView()}
 else{e.preventDefault();location.href='packages.html?filter='+encodeURIComponent(f.dataset.filter)+'#journeys'}});

/* ---------- itinerary pop-up ---------- */
const md=$('#md');let openId='lz';
if(md){
 document.addEventListener('click',e=>{const b=e.target.closest('[data-open]');if(!b)return;const p=PK.find(x=>x.id===b.dataset.open);openId=p.id;
  $('#mT').textContent=p.title;$('#mS').textContent=p.dur+' | '+p.route.join(', ');$('#mI').textContent=p.intro;
  $('#mH').innerHTML=(p.act||p.hl).map(h=>`<li>${h}</li>`).join('');   /* full activity list where Malachite supplied one */const steps=p.days?p.days.map((d,i)=>[`Day ${i+1}`,d]):(p.stops||[]);$('#mD').innerHTML=steps.map(x=>`<li><b>${x[0]}</b><br>${x[1]}</li>`).join('');md.showModal();$('.mb').scrollTop=0});
 $('#mX').onclick=()=>md.close();md.addEventListener('click',e=>{if(e.target===md)md.close()});
 $('#mP').onclick=()=>{md.close();plan(openId)};
}

/* ---------- galleries + lightbox (one dialog, any number of galleries) ---------- */
const lb=$('#lb');let lbKey='home',li=0;
$$('[data-gallery]').forEach(el=>{const k=el.dataset.gallery,list=GAL[k]||[];
 el.innerHTML=list.map((g,i)=>{const p=PH[g[0]]||{};
  return `<button type="button" data-lb="${i}" aria-label="Enlarge photo: ${g[2]}"><img src="${phSrc(g[0],640)}" ${phSet(g[0])?`srcset="${phSet(g[0])}" sizes="(min-width:900px) 33vw, 50vw"`:''} alt="${g[1]}" ${p.r?`width="${p.r[0]}" height="${p.r[1]}"`:''} loading="lazy" decoding="async" onerror="imgFail(this)"><span>${g[2]}</span></button>`}).join('')});
if(lb){
 const showLb=i=>{const L=GAL[lbKey];li=(i+L.length)%L.length;const g=L[li],I=$('#lbI');I.style.visibility='';I.srcset=phSet(g[0]);I.sizes='(min-width:1000px) 980px, 100vw';I.src=phSrc(g[0],1200);I.alt=g[1];
  $('#lbC').textContent=L.length>1?`${g[2]} (${li+1} of ${L.length})`:g[2];$('#lbP').hidden=$('#lbN').hidden=L.length<2};
 document.addEventListener('click',e=>{const z=e.target.closest('[data-zoom]');   /* a single photo (Credentials: the certificate) */
  if(z){const im=z.parentElement.querySelector('img');GAL._zoom=[[z.dataset.zoom,im?im.alt:'',z.dataset.cap||'']];lbKey='_zoom';showLb(0);lb.showModal();return}
  const b=e.target.closest('[data-lb]');if(!b)return;const box=b.closest('[data-gallery]');if(!box)return;lbKey=box.dataset.gallery;showLb(+b.dataset.lb);lb.showModal()});
 $('#lbP').onclick=()=>showLb(li-1);$('#lbN').onclick=()=>showLb(li+1);
 lb.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')showLb(li-1);if(e.key==='ArrowRight')showLb(li+1)});
 $('#lbX').onclick=()=>lb.close();lb.addEventListener('click',e=>{if(e.target===lb)lb.close()});
}

/* ---------- tailor-made list + FAQ ---------- */
if($('#tailorList')){
 $('#tailorList').innerHTML=TAILOR.map(t=>`<li><b>${t.t}</b><p>${t.d}</p><div class="acts2"><a class="lnk dk" data-ask="${t.id}" data-ch="wa" target="_blank" rel="noopener">Ask on WhatsApp</a><a class="lnk dk" data-ask="${t.id}" data-ch="em">Email us</a></div></li>`).join('');
 contactLinks();
}
if($('#faqList')){
 $('#faqList').innerHTML=FAQ.map(f=>`<details><summary>${f[0]}</summary><p>${f[1]}</p></details>`).join('');
 if(!document.querySelector('script[data-faq]')){const ld=document.createElement('script');ld.type='application/ld+json';ld.textContent=JSON.stringify({'@context':'https://schema.org','@type':'FAQPage',mainEntity:FAQ.map(f=>({'@type':'Question',name:f[0],acceptedAnswer:{'@type':'Answer',text:f[1]}}))});document.head.appendChild(ld)}
}

/* ---------- plan a journey: go to the planner (this page or plan.html) ---------- */
const hasPlanner=!!$('#q');
function plan(id){
 if(!hasPlanner){location.href='plan.html?j='+encodeURIComponent(id)+'#planner';return}
 $('#jr').value=id;renderOpts();touch();$('#planner').scrollIntoView();
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-plan]');if(b){e.preventDefault();plan(b.dataset.plan)}
 const d=e.target.closest('[data-don]');if(d){e.preventDefault();
  if(!hasPlanner){location.href='plan.html?don='+encodeURIComponent(d.dataset.don)+'#planner';return}
  $(`input[name=don][value=${d.dataset.don}]`).checked=true;touch();$('#planner').scrollIntoView()}
 if(e.target.closest('a[href^="https://wa.me"],a[href^="mailto:"]'))sent=true;   // next change after a send gets a fresh reference
});

/* ---------- Cancellation & Refund Policy (5 December 2026): Plan Your Trip and the MICE planner send nothing until the visitor ticks
   "I have read and agree to the Cancellation & Refund Policy". Until then the send buttons are dimmed and point at the tick box (so a
   long press or a middle click cannot open the prepared message either); a click explains what to do and moves to the box. Once it is
   ticked, the message ends with the agreement line, so Malachite has the agreement in writing. ---------- */
const agreeLine=()=>`I have read and agree to your Cancellation & Refund Policy (last updated ${CONFIG.policy.date}): ${new URL(CONFIG.policy.page,location.href).href}`;
function agreeGate(box,err,wrap,sel,refresh){   // returns gate(): call it after the buttons' links are (re)built
 const lab=box.closest('.agr');
 wrap.addEventListener('click',e=>{const b=e.target.closest(sel);if(!b||box.checked)return;
  e.preventDefault();e.stopPropagation();   // capture phase: the button's own handler and the "sent" marker never run
  err.textContent='Please tick the box to confirm you have read and agree to the Cancellation & Refund Policy.';
  lab.classList.remove('need');void lab.offsetWidth;lab.classList.add('need');
  const r=lab.getBoundingClientRect();if(r.top<90||r.bottom>innerHeight-10)lab.scrollIntoView({block:'center'});
  box.focus({preventScroll:true})},true);
 box.addEventListener('change',()=>{if(box.checked){err.textContent='';lab.classList.remove('need')}refresh()});
 return()=>{const ok=box.checked;wrap.querySelectorAll(sel).forEach(b=>{
  if(ok)b.removeAttribute('aria-disabled');else{b.setAttribute('aria-disabled','true');if(b.tagName==='A')b.href='#'+box.id}})};
}

/* ---------- quote builder (plan.html). Prices stay hidden unless CONFIG.showPrices is true ---------- */
let renderOpts=()=>{},touch=()=>{};
if(hasPlanner){
 const noPrice=!CONFIG.showPrices;
 document.body.classList.toggle('noprice',noPrice);
 const jr=$('#jr'),FIELD={ad:'adults',ch:'children',nights:'nights'};
 jr.innerHTML='<option value="">Choose a journey</option>'+[...new Set(PK.map(p=>p.cat))].map(g=>`<optgroup label="${catName(g)}">${PK.filter(p=>p.cat===g).map(p=>`<option value="${p.id}">${p.title} (${p.dur})</option>`).join('')}</optgroup>`).join('');
 $('#bg').innerHTML='<option value="">Prefer not to say</option>'+CONFIG.budgets.map(b=>`<option>${b}</option>`).join('');
 $('#dons').innerHTML=Object.entries(CONFIG.donations).map(([k,d])=>`<label class="opt"><input type="checkbox" name="don" value="${k}"><span><b>${d.label}</b><span>${noPrice?'Optional. Any amount is agreed with the team.':`Optional contribution of about ${money(d.amount)} (illustrative), to be discussed with the team.`}</span></span></label>`).join('');
 const checked=n=>$$(`input[name=${n}]:checked`).map(i=>i.value);
 renderOpts=function(){   // rebuilds stays and extras for the chosen journey; incompatible choices are dropped
  const c=CONFIG.packages[jr.value];$('#nightsBox').hidden=!(c&&c.perNight);
  if(!c){$('#stays').innerHTML='<p class="hint">Choose a journey to see the options that suit it.</p>';$('#extras').innerHTML='<p class="hint">Optional extras appear once you choose a journey.</p>';return}
  const prev=checked('stay')[0],keep=checked('ex'),st=c.stays.includes(prev)?prev:c.def;
  $('#stays').innerHTML=c.stays.map(k=>`<label class="opt"><input type="radio" name="stay" value="${k}" ${k===st?'checked':''}><span><b>${CONFIG.stays[k].label}</b><span>A preference only. Final accommodation is confirmed by Malachite.</span></span></label>`).join('');
  $('#extras').innerHTML=c.extras.map(k=>`<label class="opt"><input type="checkbox" name="ex" value="${k}" ${keep.includes(k)?'checked':''}><span><b>${CONFIG.extras[k].label}</b><span>${noPrice?'Optional extra, included in your proposal if chosen.':`Optional, about ${money(CONFIG.extras[k].rate)} per adult (illustrative).`}</span></span></label>`).join('');
 };
 function read(){
  const L=CONFIG.limits,errs=[],num=(id,name)=>{const el=$('#'+id),v=el.value.trim(),x=Number(v),r=L[FIELD[id]],ok=v!==''&&Number.isInteger(x)&&x>=r[0]&&x<=r[1];el.setAttribute('aria-invalid',!ok);if(!ok)errs.push(`${name} must be a whole number from ${r[0]} to ${r[1]}.`);return ok?x:null};
  const p=PK.find(x=>x.id===jr.value),c=p&&CONFIG.packages[p.id];
  const ad=num('ad','Adults'),ch=num('ch','Children'),ni=c&&c.perNight?num('nights','Nights'):1;
  const v=id=>$('#'+id).value.trim();
  return{p,c,ad,ch,ni,stay:checked('stay')[0],ex:checked('ex'),dn:checked('don'),err:errs,info:{dates:v('dt'),flex:$('#fx').checked,budget:v('bg'),name:v('nm'),contact:v('ct'),notes:v('nt')}};
 }
 function quote(s){      // price calculator: only used when CONFIG.showPrices is true
  const C=CONFIG,nights=s.c.perNight?s.ni:1,unit=Math.round(s.c.rate*C.stays[s.stay].factor)*nights,kid=Math.round(unit*C.childFactor),per=s.c.perNight?` (${plural(nights,'night','nights')})`:'';
  const lines=[{k:'Adults',txt:`${s.ad} × ${money(unit)}${per}`,amt:unit*s.ad}];
  if(s.ch)lines.push({k:'Children',txt:`${s.ch} × ${money(kid)}${per}`,amt:kid*s.ch});
  s.ex.forEach(k=>lines.push({k:C.extras[k].label,txt:`${plural(s.ad,'adult','adults')} × ${money(C.extras[k].rate)}`,amt:C.extras[k].rate*s.ad}));
  s.dn.forEach(k=>lines.push({k:C.donations[k].label+' (optional)',txt:'one-off contribution',amt:C.donations[k].amount}));
  return{lines,perAdult:unit+s.ex.reduce((t,k)=>t+C.extras[k].rate,0),total:lines.reduce((t,l)=>t+l.amt,0)};
 }
 function msgOf(s,q){
  const i=s.info,trav=plural(s.ad,'adult','adults')+(s.ch?`, ${plural(s.ch,'child','children')}`:''),dur=s.c.perNight?plural(s.ni,'night','nights'):s.p.dur;
  const ex=s.ex.map(k=>CONFIG.extras[k].label),dn=s.dn.map(k=>CONFIG.donations[k].label);
  const pr=priceOf(s.p.id);
  const head=['Hello Malachite Travel & Tours,','',`I generated an inquiry on your website [Ref: ${ref}] for the ${s.p.title} for ${trav}. Please confirm availability.`,'',
   'Trip details',`Journey: ${s.p.title} (${dur})`,...(pr?[`Starting rate shown on your website: from ${money(pr.amt)} ${pr.basis} (not a confirmed quote)`]:[]),`Accommodation preference: ${CONFIG.stays[s.stay].label}`,`Travellers: ${trav}`,`Extras: ${ex.join(', ')||'None'}`,`Voluntary contribution: ${dn.length?dn.join(', ')+' (optional, to discuss; nothing has been paid)':'None'}`,'',
   'My plans',`Preferred dates or month: ${i.dates||'Not specified'}${i.flex?' (flexible)':''}`,`Approximate budget: ${i.budget||'Not specified'}`,`Special requests: ${i.notes||'None'}`,`Name: ${i.name||'Not given'}`,`Contact: ${i.contact||'Reply to this message'}`,''];
  const tail=q?['Provisional estimate (demonstration only)',...q.lines.map(l=>`- ${l.k}: ${l.txt} = ${money(l.amt)}`),`Per adult: about ${money(q.perAdult)}`,`Group total: about ${money(q.total)}`,'','I understand this estimate is provisional. Final pricing, availability and inclusions are to be confirmed by Malachite. Thank you.']
   :[pr?'I understand the starting rate on the website is not a confirmed quote. Please send me a proposal with pricing and availability for my dates. Thank you.':'I understand that no price has been quoted on the website. Please send me a proposal with pricing and availability. Thank you.'];
  return head.concat(tail,$('#agr').checked?['',agreeLine()]:[]).join('\n');
 }
 let lastMsg='';
 const gateP=agreeGate($('#agr'),$('#agrE'),$('#sumFull'),'#em,#wa,#cp',()=>update());
 function steps(s){const f=n=>$(`#steps [data-s="${n}"]`);const i=s.info;f(1).classList.toggle('done',!!s.p);f(2).classList.toggle('done',!!s.p&&!!s.stay);f(3).classList.toggle('done',!s.err.length);f(4).classList.toggle('done',s.ex.length>0||s.dn.length>0);f(5).classList.toggle('done',!!(i.dates||i.name||i.contact||i.notes||i.budget));if(s.dn.length)$('#donBox').open=true}
 function update(){
  const s=read();steps(s);$('#err').textContent=s.err.join(' ');
  contactLinks();
  const ok=!!s.p&&!s.err.length&&!!s.stay;$('#sumFull').hidden=!ok;$('#sumEmpty').hidden=ok;
  $('#emptyMsg').textContent=s.p?'Check your traveller details to see your summary.':(noPrice?'Choose a journey to see your trip summary.':'Choose a journey to see an illustrative estimate for your group.');
  if(!ok)return;
  const T=plural(s.ad,'adult','adults')+(s.ch?`, ${plural(s.ch,'child','children')}`:'');
  const rowsDl=[['Journey',s.p.title],['Duration',s.c.perNight?plural(s.ni,'night','nights'):s.p.dur],['Accommodation',CONFIG.stays[s.stay].label],['Travellers',T]];
  const pr=priceOf(s.p.id);if(pr)rowsDl.splice(2,0,['Published starting rate','From '+money(pr.amt)+' '+pr.basis]);
  if(noPrice){
   if(s.ex.length)rowsDl.push(['Extras',s.ex.map(k=>CONFIG.extras[k].label).join(', ')]);
   if(s.dn.length)rowsDl.push(['Contribution',s.dn.map(k=>CONFIG.donations[k].label).join(', ')+' (optional)']);
  }
  $('#sumDl').innerHTML=rowsDl.map(x=>`<div><dt>${x[0]}</dt><dd>${x[1]}</dd></div>`).join('');
  $('#refTxt').textContent=ref;
  let m,q=null;
  if(noPrice){m=msgOf(s,null)}
  else{q=quote(s);$('#bk').innerHTML=q.lines.map(l=>`<div><span>${l.k}<small>${l.txt}</small></span><b>${money(l.amt)}</b></div>`).join('');$('#pp').textContent=money(q.perAdult);$('#tot').textContent=money(q.total);$('#disc').textContent=CONFIG.disclaimer;m=msgOf(s,q)}
  $('#wa').href=wa(m);$('#em').href=mail('Itinerary request ['+ref+']: '+s.p.title,m);lastMsg=m;gateP();
 }
 touch=()=>{if(sent)newRef();update()};
 $('#cp').onclick=async()=>{const st=$('#cpS');try{if(navigator.clipboard&&window.isSecureContext)await navigator.clipboard.writeText(lastMsg);else{const t=document.createElement('textarea');t.value=lastMsg;t.setAttribute('readonly','');t.style.cssText='position:fixed;left:-999px';document.body.appendChild(t);t.select();const ok=document.execCommand('copy');t.remove();if(!ok)throw 0}st.textContent='Summary copied. Paste it into WhatsApp, an email or a message to Malachite.';sent=true;const cb=$('#cp');cb.classList.add('ok');cb.innerHTML='<svg class="ic"><use href="#i-check"/></svg><span>Copied</span>';clearTimeout(cb._t);cb._t=setTimeout(()=>{cb.classList.remove('ok');cb.innerHTML='<svg class="ic"><use href="#i-copy"/></svg><span>Copy summary</span>'},2600)}catch(_){st.textContent='Copying is not available here. Please use the WhatsApp or email buttons instead.'}};
 function clamp(el){const r=CONFIG.limits[FIELD[el.id]];let v=Math.round(Number(el.value));if(!Number.isFinite(v)||el.value.trim()==='')v=r[0];v=Math.min(r[1],Math.max(r[0],v));const ch=String(v)!==el.value.trim();el.value=v;return ch}
 const form=$('#q');
 form.addEventListener('input',touch);
 form.addEventListener('change',e=>{if(e.target===jr)renderOpts();const adj=FIELD[e.target.id]?clamp(e.target):false;touch();if(adj){const r=CONFIG.limits[FIELD[e.target.id]];$('#err').textContent=`Adjusted to the allowed range (${r[0]} to ${r[1]}).`}});
 document.addEventListener('click',e=>{
  const st=e.target.closest('[data-st]');if(st){const i=$('#'+st.dataset.st),r=CONFIG.limits[FIELD[i.id]];i.value=Math.min(r[1],Math.max(r[0],(Number(i.value)||r[0])+ +st.dataset.d));touch()}
  if(e.target.closest('[data-go]'))$('#est').scrollIntoView()});
 renderOpts();update();
 /* deep links from other pages: plan.html?j=<journey id>&don=<kids|vulture>&note=<text for the notes box> */
 const j=params.get('j');if(j&&PK.some(p=>p.id===j)){jr.value=j;renderOpts();touch()}
 const dn=params.get('don');if(dn&&$(`input[name=don][value=${dn}]`)){$(`input[name=don][value=${dn}]`).checked=true;touch()}
 const nq=params.get('note');if(nq&&!$('#nt').value.trim()){$('#nt').value=nq.slice(0,500);touch()}   // from the Trip Finder
}

/* ---------- homepage quick enquiry: builds a ready-written WhatsApp / email message, nothing is sent until the visitor sends it ---------- */
const qi=$('#qi');
if(qi){
 qi.innerHTML='<option value="">Not sure yet, help me choose</option>'+[...new Set(PK.map(p=>p.cat))].map(g=>`<optgroup label="${catName(g)}">${PK.filter(p=>p.cat===g).map(p=>`<option value="${p.id}">${p.title} (${p.dur})</option>`).join('')}</optgroup>`).join('');
 const qUpd=()=>{const p=PK.find(x=>x.id===qi.value),n=$('#qn').value.trim(),m=$('#qm').value.trim(),t=Math.max(1,Math.min(60,Math.round(Number($('#qt').value))||1));
  const body=`Hello Malachite Travel & Tours,\n\nI found you on your website [Ref: ${ref}] and would like help planning a trip.\n\nInterested in: ${p?p.title+' ('+p.dur+')':'Not sure yet, please help me choose'}\nWhen: ${m||'Not decided yet'}\nTravellers: ${t}\nName: ${n||'Not given'}\n\nPlease let me know what is possible. I understand that no rate is confirmed until you send me a proposal.`;
  $('#qwa').href=wa(body);$('#qem').href=mail('Trip inquiry ['+ref+']',body)};
 $('#qe').addEventListener('input',()=>{if(sent)newRef();qUpd()});$('#qe').addEventListener('change',()=>{if(sent)newRef();qUpd()});qUpd();
}

/* ---------- team profiles: listed automatically once TEAM in data.js has entries ---------- */
const tmL=$('#teamList');
if(tmL&&typeof TEAM!=='undefined'&&TEAM.length){tmL.hidden=false;tmL.innerHTML=TEAM.map(m=>`<li>${m.img?img(m.img,m.alt||m.name,'(min-width:900px) 25vw, 50vw'):''}<b>${m.name}</b><small>${m.role}</small>${m.bio?`<p>${m.bio}</p>`:''}</li>`).join('')}

/* ---------- WeChat (Director, 4 December 2026): visitors from China use WeChat rather than WhatsApp.
   Every "WeChat" link (data-wc) opens the WeChat window. Until Malachite's account is set in CONFIG.wechat, the window asks for the
   visitor's own WeChat ID and sends it to info@ by email; once it is set, the window also shows the QR code to scan and the ID to
   copy. For visitors who are probably in mainland China (Chinese as the browser's first language, a mainland time zone, the
   WeChat browser, or Chinese chosen in our language menu) the floating chat button becomes a WeChat button. Add ?chat=wechat
   to any address to see the site that way, or link to #wechat to open the window. ---------- */
const wcd=$('#wcd');
const wcChina=(()=>{let tz='';try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone||''}catch(e){}
 const l=(navigator.languages&&navigator.languages[0])||navigator.language||'';
 return params.get('chat')==='wechat'||/MicroMessenger/i.test(navigator.userAgent)||/googtrans=\/en\/zh-CN/.test(document.cookie)
  ||/^zh(-(cn|hans(-cn)?))?$/i.test(l)||/^(Asia\/(Shanghai|Chongqing|Chungking|Harbin|Urumqi|Kashgar)|PRC)$/.test(tz)})();
if(wcd&&wcd.showModal){
 const W=CONFIG.wechat||{},fId=$('#wcI'),fN=$('#wcN'),fM=$('#wcM'),send=$('#wcSend'),er=$('#wcE');
 const open=e=>{if(e)e.preventDefault();if(!wcd.open)wcd.showModal();setTimeout(()=>(W.id?$('#wcCopy'):fId).focus({preventScroll:true}),60)};   // the window opens at the top (QR code in view)
 document.addEventListener('click',e=>{if(e.target.closest('[data-wc]'))open(e)});
 wcd.addEventListener('click',e=>{if(e.target===wcd)wcd.close()});
 if(W.id){$('.wc-add').hidden=false;$('#wcId').textContent=W.id;
  if(W.qr){const q=$('#wcQr');q.src=W.qr;q.hidden=false}
  const how=(e,z)=>$('.wc-how').innerHTML=`${e} <span lang="zh-CN" translate="no">${z}</span>`;   // what to do with the code depends on the device
  if(!W.qr)how('Copy our WeChat ID, then search for it under Add Contacts in WeChat.','复制我们的微信号，在微信“添加朋友”中搜索。');
  else if(/MicroMessenger/i.test(navigator.userAgent))how('Press and hold the code to add us.','长按识别二维码，添加我们为好友。');
  else if(matchMedia('(pointer:coarse)').matches)how('Save the code, then in WeChat tap Scan and choose it from your photos. Or copy our WeChat ID.','保存二维码图片，然后在微信“扫一扫”中从相册选择；或复制我们的微信号。');
  $('#wcOpen').hidden=!matchMedia('(pointer:coarse)').matches;   // phones only: opens the WeChat app
  $('#wcCopy').onclick=async()=>{let ok=false;try{if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(W.id);ok=true}}catch(e){}
   if(!ok){const t=document.createElement('textarea');t.value=W.id;t.setAttribute('readonly','');t.style.cssText='position:fixed;opacity:0';wcd.appendChild(t);t.select();try{ok=document.execCommand('copy')}catch(e){}t.remove()}
   $('#wcCopy span').textContent=ok?'Copied':'Copy'}}
 const body=()=>{const v=x=>x.value.trim();return `Hello Malachite Travel & Tours,\n\nPlease add me on WeChat so we can talk about a trip.\n\nMy WeChat ID: ${v(fId)}`+
  (v(fN)?`\nMy name: ${v(fN)}`:'')+(v(fM)?`\n\n${v(fM)}`:'')+`\n\n[Ref: ${ref}]`};
 const upd=()=>{send.href=mail('WeChat contact request ['+ref+']',body());if(fId.value.trim())er.textContent=''};
 [fId,fN,fM].forEach(x=>x.addEventListener('input',upd));upd();
 send.addEventListener('click',e=>{upd();if(!fId.value.trim()){e.preventDefault();er.textContent='Please enter your WeChat ID. 请填写您的微信号。';fId.focus()}});
 wcd.addEventListener('close',()=>{$('#wcCopy span')&&($('#wcCopy span').textContent='Copy')});
 const fab=$('#wafab');
 if(wcChina&&fab){fab.removeAttribute('data-wa');fab.removeAttribute('target');fab.href='#wechat';fab.dataset.wc='';fab.classList.add('wc');
  fab.setAttribute('aria-label','Chat with Malachite Travel & Tours on WeChat');fab.querySelector('use').setAttribute('href','#i-wc');
  fab.querySelector('.wf-t').textContent='WeChat 微信';fab.parentElement.setAttribute('aria-label','WeChat chat')}
 if(location.hash==='#wechat')open();
 addEventListener('hashchange',()=>{if(location.hash==='#wechat')open()});
}

/* ---------- floating WhatsApp button: steps aside whenever a section would sit underneath it ----------
   Hidden while any contact section, the planner, the footer (or, on wide screens, the strip at the bottom of the homepage hero)
   overlaps the band of the screen where the button lives. Elsewhere it stays visible while scrolling. */
const bar=$('#wafab');
if(bar){
 const zones=[...$$('[data-nobar]'),...$$('footer')],hero=$('section.hero'),wide=matchMedia('(min-width:800px)'),zone=96;
 const hits=el=>{const r=el.getBoundingClientRect();return r.top<innerHeight&&r.bottom>innerHeight-zone};
 let tk=0;
 const upd=()=>{tk=0;bar.classList.toggle('off',zones.some(hits)||(wide.matches&&!!hero&&hits(hero)))};
 const req=()=>{if(!tk)tk=requestAnimationFrame(upd)};
 addEventListener('scroll',req,{passive:true});addEventListener('resize',req);addEventListener('load',req);upd();
}
/* ---------- scroll reveal ---------- */
$$('footer .fg>div').forEach(x=>x.classList.add('rv'));
{const g=new Map();$$('.rv').forEach(x=>{const p=x.parentElement;g.has(p)?g.get(p).push(x):g.set(p,[x])});   /* siblings with no delay of their own appear one after another */
 g.forEach(l=>{if(l.length>1&&!l.some(x=>x.style.getPropertyValue('--d')))l.forEach((x,i)=>x.style.setProperty('--d',(i%4)*.1+'s'))})}
watchRv($$('.rv'));
if('IntersectionObserver'in window){
 /* destinations: highlight the chapter in view */
 const sn=$$('.subnav a');
 if(sn.length){const m=new Map(sn.map(a=>[a.getAttribute('href').slice(1),a]));
  const so=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){sn.forEach(a=>a.classList.remove('on'));const a=m.get(e.target.id);if(a)a.classList.add('on')}}),{rootMargin:'-40% 0px -55% 0px'});
  m.forEach((a,id)=>{const el=document.getElementById(id);if(el)so.observe(el)})
  addEventListener('scroll',()=>{if(scrollY<240)sn.forEach(a=>a.classList.remove('on'))},{passive:true})}
}

/* Cancellation & Refund Policy page: "Print or save as PDF" (the print style keeps just the policy), and the contents list highlights
   the section being read: the last one whose top has passed a third of the way down the screen (so a jump to a short section lights it) */
document.addEventListener('click',e=>{if(e.target.closest('[data-print]'))window.print()});
{const tl=$$('.pol-toc a');if(tl.length){const secs=tl.map(a=>document.getElementById(a.getAttribute('href').slice(1)));let tk=0;
 const spy=()=>{tk=0;const y=innerHeight/3;let i=-1;secs.forEach((s,k)=>{if(s&&s.getBoundingClientRect().top<=y)i=k});
  if(i>-1&&secs[secs.length-1].getBoundingClientRect().bottom<0)i=-1;   // past the policy: nothing highlighted
  tl.forEach((a,k)=>a.classList.toggle('on',k===i))};
 addEventListener('scroll',()=>{if(!tk)tk=requestAnimationFrame(spy)},{passive:true});addEventListener('resize',spy);spy()}}

/* ---------- motion: reading progress bar, hero parallax and fade, slow drift on destination photo bands ---------- */
{const calm=matchMedia('(prefers-reduced-motion: reduce)').matches,sp=document.createElement('div');
 sp.className='sprog';sp.setAttribute('aria-hidden','true');document.body.appendChild(sp);
 const media=calm?[]:[...$$('.hmedia'),...$$('.phero>img')],copy=calm?[]:[...$$('.hero .hcopy'),...$$('.phero .wrap')],bands=calm?[]:$$('.chap .band>img');
 if(bands.length)document.documentElement.classList.add('pxb');
 let tk=0;
 const upd=()=>{tk=0;const y=scrollY,H=innerHeight,max=document.documentElement.scrollHeight-H;
  const br=bands.map(b=>b.parentElement.getBoundingClientRect());   /* read first, then write */
  sp.style.transform='scaleX('+(max>0?Math.min(1,y/max):0)+')';
  if(y<H*1.3){media.forEach(m=>m.style.translate='0 '+(y*.3).toFixed(1)+'px');copy.forEach(c=>{c.style.opacity=Math.max(0,1-y/(H*.75)).toFixed(3);c.style.translate='0 '+(y*-.12).toFixed(1)+'px'})}
  bands.forEach((b,i)=>{const r=br[i];if(r.bottom<0||r.top>H)return;const k=(r.top+r.height/2-H/2)/(H/2+r.height/2);b.style.translate='0 '+(k*-r.height*.1).toFixed(1)+'px'})};
 const req=()=>{if(!tk)tk=requestAnimationFrame(upd)};
 addEventListener('scroll',req,{passive:true});addEventListener('resize',req);upd()}

/* ---------- travel journal: lists articles from journal/index.json (empty until articles are added) ---------- */
const jg=$('#jgrid');
if(jg){
 fetch('journal/index.json',{cache:'no-cache'}).then(r=>r.ok?r.json():[]).catch(()=>[]).then(list=>{
  list=(Array.isArray(list)?list:[]).filter(a=>a&&a.title&&a.url);
  const empty=$('#jempty'),cats=$('#jcats');
  if(!list.length){if(empty)empty.hidden=false;return}
  if(empty)empty.hidden=true;
  jg.innerHTML=list.map(a=>`<a class="jcard rv in" href="${a.url}"><div class="im">${a.image?img(a.image,a.alt||'', '(min-width:800px) 33vw, 100vw'):''}</div><span class="cat">${a.category||''}</span><h3>${a.title}</h3><p>${a.summary||''}</p></a>`).join('');
 });
}

/* ---------- reviews: cards are written into the page by _tools/build.py from TESTIMONIALS in data.js.
   YouTube video reviews load only when the visitor presses play (faster pages, no YouTube cookies before then). ---------- */
document.addEventListener('click',e=>{const b=e.target.closest('button[data-yt]');if(!b)return;const f=document.createElement('iframe');
 f.src='https://www.youtube-nocookie.com/embed/'+encodeURIComponent(b.dataset.yt)+'?autoplay=1&rel=0';f.title=b.getAttribute('aria-label')||'Video review';
 f.allow='autoplay; encrypted-media; picture-in-picture';f.allowFullscreen=true;f.className='ytf';b.replaceWith(f)});

/* ---------- hero video (homepage): loads only when the device and connection suit it ---------- */
const v=$('#hv'),vb=$('#hvt'),hero=$('#top');
if(v){
 const c=navigator.connection||{},slow=/(^|-)[23]g$/.test(c.effectiveType||'');
 if(matchMedia('(prefers-reduced-motion:reduce)').matches||c.saveData||slow){v.remove();if(vb)vb.remove()}
 else{
  v.addEventListener('playing',()=>v.classList.add('on'),{once:true});
  let user=false;const play=()=>{if(!v.src)return;const p=v.play();if(p&&p.catch)p.catch(()=>{})};
  /* the still photo and text come first; the video starts once the page has loaded and then fades in over the photo */
  const start=()=>{v.src=(matchMedia('(max-width:700px)').matches&&v.dataset.srcMobile)||v.dataset.src;if(!user)play()};
  if(document.readyState==='complete')start();else addEventListener('load',()=>setTimeout(start,250),{once:true});
  if(vb){vb.hidden=false;vb.addEventListener('click',()=>{user=!user;if(user)v.pause();else play();vb.setAttribute('aria-label',user?'Play background video':'Pause background video');vb.innerHTML=`<svg class="ic"><use href="#i-${user?'play':'pause'}"/></svg>`})}
  if('IntersectionObserver'in window&&hero)new IntersectionObserver(es=>{if(user)return;es[0].isIntersecting?play():v.pause()}).observe(hero);
 }
}
/* ---------- simple dialogs: a button with data-dlg="<dialog id>" opens it; [data-close] or a click outside closes it ---------- */
document.addEventListener('click',e=>{const o=e.target.closest('[data-dlg]');if(o){const d=document.getElementById(o.dataset.dlg);if(d&&d.showModal){d.showModal();d._from=o}return}
 const c=e.target.closest('dialog [data-close]');if(c){c.closest('dialog').close();return}
 if(e.target.matches&&e.target.matches('dialog.ocd'))e.target.close()});
$$('dialog.ocd').forEach(d=>d.addEventListener('close',()=>{if(d._from)d._from.focus()}));
/* ---------- review form (Testimonials page): builds a WhatsApp or email message; nothing is stored by the website ---------- */
const rvf=$('#rvForm');
if(rvf){
 rvf.addEventListener('click',e=>{const b=e.target.closest('[data-rvsend]');if(!b)return;
  const r=(rvf.querySelector('input[name=rr]:checked')||{}).value,t=$('#rvT').value.trim(),n=$('#rvN').value.trim(),c=$('#rvC').value.trim(),tr=$('#rvP').value.trim(),ok=$('#rvOk').checked;
  const miss=[!r&&'a star rating',!t&&'your review',!n&&'your name'].filter(Boolean);
  $('#rvT').setAttribute('aria-invalid',!t);$('#rvN').setAttribute('aria-invalid',!n);
  if(miss.length){$('#rvErr').textContent='Please add '+miss.join(', ').replace(/, ([^,]*)$/,' and $1')+'.';return}
  $('#rvErr').textContent='';
  const msg=`Hello Malachite Travel & Tours, I would like to share a review of my trip [Ref: ${ref}].\n\nRating: ${r} out of 5\n${tr?'Trip: '+tr+'\n':''}\nMy review:\n${t}\n\nName: ${n}${c?'\nCountry: '+c:''}\n\n${ok?'I agree that Malachite may publish this review on its website, with my name and country, exactly as written.':'Please do not publish this review.'}`;
  if(b.dataset.rvsend==='wa')window.open(wa(msg),'_blank','noopener');else location.href=mail('My review of Malachite Travel & Tours ['+ref+']',msg);
  const nx=$('#rvNext');if(nx){nx.hidden=false;setTimeout(()=>nx.focus(),300)}   /* shown to everyone, whatever the rating */
 });
 /* "Post on Google" (main option): copy the review so the guest can paste it into Google's review box */
 rvf.addEventListener('click',e=>{if(!e.target.closest('[data-rvgoogle]'))return;const t=$('#rvT').value.trim();
  if(t&&navigator.clipboard)navigator.clipboard.writeText(t).catch(()=>{});const g=$('#rvGnote');if(g){g.innerHTML=t?'<b>Thank you!</b> Paste your review into the Google window that opened.':'<b>Thank you!</b> Write your review in the Google window that opened.';g.hidden=false}});
 /* "Also post it on Google / Tripadvisor": copy the guest's own words so they can paste them on the platform */
 rvf.addEventListener('click',e=>{if(!e.target.closest('[data-rvcopy]'))return;const t=$('#rvT').value.trim();
  if(t&&navigator.clipboard)navigator.clipboard.writeText(t).catch(()=>{})});
}
/* reveal on scroll: adds .in once an element is about to come into view (all at once if the browser has no IntersectionObserver) */
function watchRv(els){if(!('IntersectionObserver'in window)){els.forEach(x=>x.classList.add('in'));return}
 const o=watchRv.o||(watchRv.o=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;
  /* in a sideways-scrolling row (homepage packages on phones) the whole row reveals together, so cards swiped in later are not blank */
  const p=e.target.parentElement,row=p&&p.scrollWidth>p.clientWidth+4?[...p.children].filter(s=>s.classList.contains('rv')):[e.target];
  row.forEach(s=>{s.classList.add('in');watchRv.o.unobserve(s)})}),{rootMargin:'0px 0px -8% 0px'}));
 els.forEach(x=>o.observe(x))}

/* ---------- destinations map: choose a country (on the map or in the list) to zoom in and see its highlights and packages ---------- */
const dmap=$('#dmap');
if(dmap&&typeof DEST!=='undefined'){
 const svg=dmap.querySelector('.dm-svg'),panel=$('#dmPanel'),list=panel.querySelector('.dm-list'),selBox=panel.querySelector('.dm-sel'),back=dmap.querySelector('.dm-back');
 const full=svg.dataset.vb.split(',').map(Number);let vb=full.slice(),sel=null,anim=0;
 const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const count=c=>PK.filter(p=>p.cat===c).length,pk=n=>n===1?'1 package':n+' packages';
 panel.querySelectorAll('[data-dmc]').forEach(s=>s.textContent=pk(count(s.dataset.dmc)));
 const places=[...svg.querySelectorAll('.dm-pl')],names=[...svg.querySelectorAll('.dm-n')];
 /* markers and labels keep the same size on screen whatever the zoom and the screen width */
 function sizes(){const W=svg.getBoundingClientRect().width,s=W/vb[2];if(!s)return;const nf=Math.max(8.5,Math.min(12,W*.0185)),pf=W<480?12:13;   /* names a little smaller on phones */
  places.forEach(g=>{const c=g.firstElementChild,t=g.lastElementChild,o=10/s,lp=g.dataset.lp;c.setAttribute('r',(4.6/s).toFixed(2));c.setAttribute('stroke-width',(1.6/s).toFixed(2));
   t.setAttribute('font-size',(pf/s).toFixed(2));t.setAttribute('stroke-width',(2.6/s).toFixed(2));
   t.setAttribute('text-anchor',lp==='l'?'end':lp==='r'?'start':'middle');t.setAttribute('x',lp==='l'?-o:lp==='r'?o:0);t.setAttribute('y',lp==='t'?-o:lp==='b'?o+9/s:4.5/s)});
  names.forEach(t=>{t.setAttribute('font-size',((t.classList.contains('dm-nr')?.88:1)*nf/s).toFixed(2));t.setAttribute('stroke-width',(2.6/s).toFixed(2))})}
 const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
 function zoomTo(to){cancelAnimationFrame(anim);const from=vb.slice(),t0=performance.now(),D=calm?0:750;
  const step=now=>{const k=D?Math.min(1,(now-t0)/D):1,e=ease(k);vb=from.map((v,i)=>v+(to[i]-v)*e);svg.setAttribute('viewBox',vb.map(v=>v.toFixed(2)).join(' '));sizes();if(k<1)anim=requestAnimationFrame(step)};
  anim=requestAnimationFrame(step)}
 function boxFor(id){const p=svg.querySelector(`.dm-c[data-c="${id}"]`);let [x,y,w,h]=p.dataset.bb.split(',').map(Number);
  const pad=.42;x-=w*pad;y-=h*pad;w*=1+2*pad;h*=1+2*pad;const ar=full[2]/full[3],mw=full[2]/4.2;   /* keep the map's shape; never zoom in more than about 4x */
  if(w/h<ar){const nw=h*ar;x-=(nw-w)/2;w=nw}else{const nh=w/ar;y-=(nh-h)/2;h=nh}
  if(w<mw){const k=mw/w;x-=(w*k-w)/2;y-=(h*k-h)/2;w*=k;h*=k}
  x=Math.max(full[0],Math.min(x,full[0]+full[2]-w));y=Math.max(full[1],Math.min(y,full[1]+full[3]-h));return [x,y,w,h]}
 function render(id){const d=DEST.find(x=>x.id===id),i=DEST.indexOf(d),nx=DEST[(i+1)%DEST.length],n=count(d.cat),name=d.cat;
  selBox.innerHTML=`<figure class="dm-ph">${img(d.img,d.alt,'(min-width:960px) 34vw, 100vw')}</figure>`+
   `<p class="dm-eye">${name}<span>${pk(n)}</span></p><h3>${d.slogan}</h3><p class="dm-lead">${d.lead}</p>`+
   `<ul class="dm-hl">${d.hl.map(h=>`<li>${h}</li>`).join('')}</ul>`+
   `<div class="acts"><a class="btn gold" href="#${d.id}">Explore ${name}</a><a class="btn ghost" href="packages.html?filter=${encodeURIComponent(d.cat)}#journeys">See ${pk(n)}</a></div>`+
   `<div class="dm-nav"><button type="button" data-dmall>&larr; All countries</button><button type="button" data-dm="${nx.id}">Next: ${nx.cat} &rarr;</button></div>`}
 function select(id,fromMap){if(id===sel)return;sel=id;dmap.dataset.sel=id||'';
  panel.querySelectorAll('.dm-list [data-dm]').forEach(a=>a.setAttribute('aria-current',a.dataset.dm===id?'true':'false'));
  if(id){render(id);list.hidden=true;selBox.hidden=false;back.hidden=false;zoomTo(boxFor(id))}
  else{selBox.hidden=true;list.hidden=false;back.hidden=true;zoomTo(full)}
  places.forEach((g,k)=>g.style.setProperty('--i',k))}
 dmap.addEventListener('click',e=>{
  const all=e.target.closest('[data-dmall]');if(all){select(null);const f=list.querySelector('a');if(f&&!e.target.closest('.dm-box'))f.focus();return}
  const b=e.target.closest('[data-dm]');if(b){e.preventDefault();select(b.dataset.dm);const h=selBox.querySelector('h3');if(h&&!e.target.closest('svg')){h.setAttribute('tabindex','-1');h.focus({preventScroll:true})}return}
  const c=e.target.closest('.dm-c');if(c){select(c.dataset.c,true);return}
  const oc=e.target.closest('.dm-r');if(oc){location.hash='other-'+oc.dataset.c;return}   /* Namibia, Zambia, Rwanda: on to their cards below */
  if(e.target.closest('.dm-sea,.dm-land,.dm-req,.dm-lakes'))select(null)});
 svg.addEventListener('mouseover',e=>{const c=e.target.closest('.dm-c,.dm-r');dmap.dataset.hov=c?c.dataset.c:''});
 svg.addEventListener('mouseleave',()=>{dmap.dataset.hov=''});
 panel.addEventListener('mouseover',e=>{const a=e.target.closest('[data-dm],[data-dmr]');dmap.dataset.hov=a?(a.dataset.dm||a.dataset.dmr):''});
 panel.addEventListener('mouseleave',()=>{dmap.dataset.hov=''});
 dmap.addEventListener('keydown',e=>{if(e.key==='Escape'&&sel)select(null)});
 addEventListener('resize',sizes);sizes();
 if(location.hash==='#map')dmap.scrollIntoView();
}

/* ---------- package cards: long descriptions and activity lists open with "Read more" ---------- */
function pcFit(){document.querySelectorAll('.pc').forEach(c=>{const b=c.querySelector('.pcm');if(!b||c.classList.contains('open'))return;const d=c.querySelector('.pc-d');b.hidden=!(d.scrollHeight>d.clientHeight+2||c.querySelectorAll('.chips li').length>5)})}
function pcOpen(c,o){const b=c.querySelector('.pcm');c.classList.toggle('open',o);b.setAttribute('aria-expanded',o);b.textContent=o?'Show less':'Read more'}
document.addEventListener('click',e=>{const b=e.target.closest('.pcm');if(!b)return;const c=b.closest('.pc'),o=!c.classList.contains('open');pcOpen(c,o);if(!o&&c.getBoundingClientRect().top<0)c.scrollIntoView({block:'start'})});

/* ---------- photo tiles: the description is hidden behind "Read more" so it does not cover the picture ---------- */
document.addEventListener('click',e=>{const b=e.target.closest('.mtb');if(!b)return;e.preventDefault();const t=b.closest('.mt,.mtp');if(!t)return;
 const o=t.classList.toggle('open');b.setAttribute('aria-expanded',o);b.textContent=o?(b.dataset.less||'Show less'):(b.dataset.more||'Read more')});
/* ---------- When to go: the month calendar on Destinations and "Where to go in <month>" on the homepage (the shared helpers are
   above the Packages page code). ---------- */
const wtg=$('#wtg');
if(wtg&&typeof SEASONS!=='undefined'){
 $$('[data-wtgjs]').forEach(x=>x.hidden=false);
 const ms=$('#wtgMs'),spot=$('#wtgSpot'),play=$('#wtgPlay'),now=new Date().getMonth(),calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
 ms.innerHTML=MON.map((x,i)=>`<button type="button" data-m="${i}" aria-pressed="false" aria-label="${x}${i===now?', this month':''}"><span data-gl="m${i}">${x.slice(0,3)}</span>${i===now?'<i aria-hidden="true">Now</i>':''}</button>`).join('');
 let cur=-1,timer=0;
 const set=m=>{if(m===cur)return;const first=cur<0;cur=m;wtg.dataset.m=m;
  ms.querySelectorAll('[data-m]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.m===m));
  const pb=ms.querySelector(`[data-m="${m}"]`);if(ms.scrollWidth>ms.clientWidth+2){const mr=ms.getBoundingClientRect(),br=pb.getBoundingClientRect();   /* centre the chosen month: measured on screen, so it works left to right and right to left */
   ms.scrollTo({left:ms.scrollLeft+(br.left+br.width/2)-(mr.left+mr.width/2),behavior:first||calm?'auto':'smooth'})}
  wtg.querySelectorAll('.wtg-t [data-m]').forEach(c=>c.classList.toggle('on',+c.dataset.m===m));
  const picks=wtgPicks(m,4);
  wtg.querySelectorAll('.wtg-t tr[data-row]').forEach(tr=>tr.classList.toggle('wtg-hl',picks.some(p=>p.id===tr.dataset.row)));
  spot.innerHTML=`<div class="wtg-sp"><p class="wtg-mo"><span data-gl="ml${m}">${MON[m]}</span>${m===now?'<em class="now">This month</em>':''}</p><h3>Where to go in ${MON[m]}</h3>`+
   `<div class="wtg-cl"><p><b>Southern Africa</b>${CLIMATE.south[m]}</p><p><b>East Africa</b>${CLIMATE.east[m]}</p></div>`+
   `<ul class="wtg-pk">${picks.map((r,i)=>`<li style="--i:${i}"><a href="#${r.sec}"><span class="wtg-ph">${img(r.img,r.alt,'96px')}</span><span><span class="wtg-pn"><b>${r.name}</b><em class="r${r.r[m]}">${r.r[m]===3?'Best':'Good'}</em></span><small>${wtgNote(r,m)}</small></span></a>${(p=>p?`<a class="wtg-pkl" href="packages.html#pk-${p.id}">Package: ${p.title}<svg class="ic" aria-hidden="true"><use href="#i-next"/></svg></a>`:'')(wtgPk1(r))}</li>`).join('')}</ul></div>`;
 };
 const stop=()=>{if(!timer)return;clearInterval(timer);timer=0;play.setAttribute('aria-pressed','false');play.querySelector('span').textContent='Play the year';play.querySelector('use').setAttribute('href','#i-play')};
 const pick=m=>{stop();set(m)};
 ms.addEventListener('click',e=>{const b=e.target.closest('[data-m]');if(b)pick(+b.dataset.m)});
 ms.addEventListener('keydown',e=>{if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft')return;e.preventDefault();const m=(cur+(e.key==='ArrowRight'?1:11))%12;pick(m);ms.querySelector(`[data-m="${m}"]`).focus()});
 wtg.querySelector('.wtg-t').addEventListener('click',e=>{const c=e.target.closest('th[data-m],td[data-m]');if(c)pick(+c.dataset.m)});
 play.hidden=calm;
 play.addEventListener('click',()=>{if(timer){stop();return}
  play.setAttribute('aria-pressed','true');play.querySelector('span').textContent='Pause';play.querySelector('use').setAttribute('href','#i-pause');
  let k=0;set((cur+1)%12);timer=setInterval(()=>{set((cur+1)%12);if(++k>=11)stop()},1400)});
 const q=Number(params.get('m'));set(q>=1&&q<=12?q-1:now);
 if('IntersectionObserver'in window&&!calm){const io=new IntersectionObserver(es=>{if(es.some(x=>x.isIntersecting)){wtg.classList.add('go');io.disconnect()}},{threshold:.15});io.observe(wtg)}
 else wtg.classList.add('go');
 if(location.hash==='#when-to-go'&&params.has('m'))setTimeout(()=>$('#when-to-go').scrollIntoView(),60);
}
const wh=$('#wtgHome');
if(wh&&typeof SEASONS!=='undefined'){
 const m=new Date().getMonth(),link=`destinations.html?m=${m+1}#when-to-go`;
 $('#wtgEye').textContent='When to go';$('#wtgH').textContent=`Where to Go in ${MON[m]}`;
 $('#wtgL').textContent=`Three places at their best this month. Every month is good somewhere: see the whole year in our calendar.`;
 wh.innerHTML=wtgPicks(m,3).map((r,i)=>{const p=wtgPk1(r);   /* each pick opens the package that goes there (option B, 4 December 2026) */
  return `<a class="xt rv" href="${p?`packages.html#pk-${p.id}`:link}" style="--d:${i*.1}s">${img(r.img,r.alt,'(min-width:700px) 33vw, 80vw')}<span class="xtb"><em>${wtgWhere(r)}</em><b>${r.name}</b><small>${wtgNote(r,m)}</small>`+
  `<span class="xt-pk">${p?`Our package: ${p.title}`:'See it in our calendar'}<svg class="ic" aria-hidden="true"><use href="#i-next"/></svg></span></span></a>`}).join('');
 $('#wtgAll').href=link;watchRv($$('#wtgHome .rv'));
}
if(typeof SEASONS!=='undefined')$$('.xp').forEach(x=>{const a=x.querySelector('a[href*="#pk-"]'),p=a&&PK.find(q=>q.id===a.getAttribute('href').split('#pk-')[1]);if(!p)return;   /* homepage Tour Packages: best time (option C) */
 x.querySelector('h3').insertAdjacentHTML('afterend',pkWhen(p,'xp-when'));x.querySelector('.xpbadge').insertAdjacentHTML('afterend',pkNow(p,'xp-now'))});
/* ---------- Phone swipe rows (.phs, homepage): under 700 px wide, Destinations, Tour Packages, guest reviews and When to Go
   scroll sideways (css/style.css, "Phone layout"). The dots under a row (.sdots, in the page) follow the card in view. ---------- */
if('IntersectionObserver'in window)$$('.phs').forEach(row=>{const d=row.nextElementSibling,cards=[...row.children];
 if(!d||!d.classList.contains('sdots')||!cards.length)return;
 if(d.children.length!==cards.length)d.innerHTML='<i></i>'.repeat(cards.length);
 const dots=[...d.children],on=i=>dots.forEach((x,j)=>x.classList.toggle('on',j===i));on(0);
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)on(cards.indexOf(e.target))}),{root:row,threshold:.6});
 cards.forEach(c=>io.observe(c))});
/* ---------- Homepage map (#hmap, beside the Destinations heading): pointing at a country or its name, on the map or in the
   list beside it on tablets and phones, lights it up; choosing one brings its card below into view (on phones the row slides to it) and outlines the card
   for a moment. Namibia, Zambia and Rwanda open the Other Countries window (data-dlg="oc" on the map). ---------- */
{const hm=$('#hmap');if(hm){const box=hm.parentElement,paths=[...hm.querySelectorAll('.dm-c,.hm-l')],links=[...box.querySelectorAll('[data-hm]')];let cur='',tm;
 const hi=id=>{paths.forEach(p=>p.classList.toggle('on',p.dataset.c===id));links.forEach(a=>a.classList.toggle('on',a.dataset.hm===id))};
 box.addEventListener('mouseover',e=>{const x=e.target.closest('.dm-c,.hm-l,[data-hm]');hi(x?(x.dataset.c||x.dataset.hm):cur)});
 box.addEventListener('mouseleave',()=>hi(cur));
 box.addEventListener('click',e=>{const x=e.target.closest('.dm-c,.hm-l,[data-hm]');if(!x)return;const id=x.dataset.c||x.dataset.hm,card=document.getElementById('hd-'+id);if(!card)return;
  e.preventDefault();cur=id;hi(id);links.forEach(a=>{if(a.dataset.hm===id)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')});
  card.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'center',inline:'start'});
  clearTimeout(tm);$$('.dc.hit').forEach(c=>c.classList.toggle('hit',false));card.classList.add('hit');tm=setTimeout(()=>card.classList.toggle('hit',false),1800)})}}
/* ---------- Trip Finder ("Help me choose"): four quick questions, then the three Malachite journeys that fit best.
   Opens from any [data-finder] button or link, and from a link ending in #trip-finder (answers can follow it, so a visitor
   can share their matches). Nothing is sent anywhere: answers stay in this browser tab until the visitor chooses WhatsApp,
   email or the trip planner. To change the questions, scores or wording, edit the tables just below. ---------- */
const TF={
 who:[['couple','As a couple','Honeymoons, anniversaries and time for two'],['family','With family','Children, parents and grandparents'],
  ['friends','With friends','A group sharing the adventure'],['solo','On my own','Guided, with every detail arranged'],
  ['school','A school or college group','Educational tours for students'],['business','A business group or event','Meetings, incentives and conferences']],
 love:[['wild','Big game and safari','lions-golden-grass'],['falls','Victoria Falls and adrenaline','falls-helicopter'],['water','Life on the water','zambezi-canoe'],
  ['cult','Culture and history','great-zimbabwe-aerial'],['beach','Beaches and islands','zanzibar-dhows-beach'],['prim','Gorillas and chimpanzees','gorilla-young-leaves'],
  ['scen','Mountains and scenic drives','chilojo-cliffs'],['mem','Going back to places I know','donkey-cart-ride']],
 where:[['zim','Zimbabwe','Victoria Falls, Lake Kariba, Mana Pools, Great Zimbabwe','zimbabwe'],['south','South Africa and Botswana','Cape Town, Kruger, the Okavango Delta, Chobe','southern'],
  ['east','East Africa','Tanzania, Kenya and Uganda','east'],['any','Surprise me','Anywhere Malachite travels','all']],
 time:[['short','Up to 5 nights','A short escape',4],['week','About a week','6 to 9 nights',7],['long','10 nights or more','The grand journey',12],['any','Not sure yet','We will suggest the right length',0]]
};
const TFQ=[['Who is travelling?','Answer four quick questions and we will show you the Malachite journeys that suit you best.'],
 ['What would make this trip unforgettable?','Choose up to three.'],['Where are you dreaming of?','Choose a region, or let us surprise you.'],['How long would you like to travel?','A rough idea is enough.']];
/* how strongly each journey delivers each interest (0 to 3) */
const TFW={tt:{wild:2,falls:3,water:1,scen:1},hb:{wild:2,water:3,scen:1,beach:1},lz:{wild:3,water:3,falls:1},fc:{wild:2,falls:2,water:1,cult:2,scen:2,mem:1},
 hist:{cult:3,mem:1},mc:{cult:3},pt:{wild:2,scen:3,falls:1,cult:1},sj:{mem:3,cult:1},st:{cult:2},ct:{scen:2,cult:2,beach:1},mp:{scen:3,falls:2},
 li:{wild:3,cult:2},dbn:{beach:3},gp:{cult:3},bw:{wild:3,water:2},tz:{wild:3,beach:3,cult:1},ke:{wild:3,beach:3,cult:2},ug:{prim:3,wild:2,scen:2,cult:1}};
/* who each journey suits especially well (plus) or rarely suits (minus) */
const TFP={couple:{hb:3,tz:3,ke:2,ct:2,bw:2,lz:1,tt:1,fc:1,mp:1,st:-9},family:{dbn:3,hb:2,ct:2,li:2,tt:1,gp:1,tz:1,bw:1,mp:1,ug:-2,pt:-1,lz:-1,st:-9},
 friends:{tt:3,hb:2,mp:2,lz:2,ct:1,ke:1,tz:1,fc:1,st:-9},solo:{ug:1,ke:1,tz:1,tt:1,mc:1,hist:1,ct:1,fc:1,st:-9},school:{st:9,hist:3,gp:3,ct:1,li:1,mc:1,sj:-6}};
/* why a journey fits each interest, in Malachite's own words from the packages */
const TFR={
 tt:{wild:'Hundreds of elephants along the Chobe River at golden hour',falls:'A helicopter flight over Victoria Falls, white-water rafting and Devil’s Pool',water:'A sunset cruise on the Zambezi',scen:'Three countries in one journey: Zimbabwe, Botswana and Zambia'},
 hb:{wild:'Elephants, buffalo, hippos and lions on the shoreline, and now rhinos and wild dogs',water:'Your own floating hotel on Lake Kariba, with sunset drinks on deck',scen:'Views of the Matusadona Mountain Range',beach:'Island camping and starry nights on the water'},
 lz:{wild:'Walk with elephants in Mana Pools and watch lions in Matusadona',water:'Canoe with hippos, then float on Lake Kariba on a houseboat',falls:'Canoe and walking safaris, close to the wild'},
 fc:{wild:'Mana Pools, Hwange and a full day in Chobe',falls:'Victoria Falls, the Sky Walk and a zipline',water:'Sunset on Lake Kariba from a luxury houseboat',cult:'800 years of history at Great Zimbabwe and the Khami Ruins',scen:'The misty mountains, tea estates and waterfalls of the Eastern Highlands',mem:'Every corner of Zimbabwe in one journey'},
 hist:{cult:'Great Zimbabwe, the Khami Ruins and the Matobo Hills',mem:'City tours of Bulawayo and Harare, old and new'},
 mc:{cult:'The BaTonga of Binga, the Gure dancers and the vaDoma people of Kanyemba'},
 pt:{wild:'Elephant country beneath the red sandstone cliffs of Gonarezhou',scen:'Mountain hiking in Chimanimani and the remote Chizarira escarpment',falls:'Hiking through three wild national parks',cult:'Ancient rock art'},
 sj:{mem:'Old homes, schools, farms and home towns, arranged around your memories',cult:'Family history and reunions, with a guide and transport arranged'},
 st:{cult:'History, geography, science and conservation, learned on location'},
 ct:{scen:'Table Mountain, Chapman’s Peak and Cape Point',cult:'Robben Island and the colourful streets of Bo-Kaap',beach:'Camps Bay sunsets and Stellenbosch wine tasting'},
 mp:{scen:'The Panorama Route, God’s Window and the Blyde River Canyon',falls:'Zip-lining and river rafting'},
 li:{wild:'Big Five game drives in Kruger National Park',cult:'Mapungubwe, the ancient Kingdom of Gold, and Venda and Pedi culture'},
 dbn:{beach:'Beach days on Durban’s Golden Mile and uShaka Marine World'},
 gp:{cult:'The Cradle of Humankind, the Apartheid Museum and Lesedi Cultural Village'},
 bw:{wild:'Elephant herds and the famous Chobe sunset cruise',water:'Glide through the Okavango Delta in a mokoro canoe'},
 tz:{wild:'The Great Migration in the Serengeti and the Big Five in Ngorongoro Crater',beach:'Zanzibar’s white sand, spice farms and Stone Town sunsets',cult:'Stone Town and the spice farms of Zanzibar'},
 ke:{wild:'The Great Migration in the Maasai Mara',beach:'Powder-white Diani Beach and snorkelling',cult:'A Maasai village visit and Old Town Mombasa'},
 ug:{prim:'Trek gorillas in Bwindi and track chimpanzees in Kibale',wild:'A hippo cruise in Queen Elizabeth National Park',scen:'The Rwenzori Mountains and Murchison Falls',cult:'Culture, dance and warm smiles'}};
const TFT={couple:{hb:'Made for two: sunset drinks on deck and starry nights',tz:'Ends on the beaches of Zanzibar, a classic honeymoon finish',ke:'Safari, then the beach: a favourite for couples',ct:'Camps Bay sunsets and wine tasting in Stellenbosch',bw:'Quiet mokoro rides through the Delta'},
 family:{dbn:'uShaka Marine World and the beaches are a hit with children',hb:'Room for the whole family on board, with fishing and game viewing from the deck',ct:'The cable car up Table Mountain is a family favourite',tt:'Something new every day, including an elephant and cheetah sanctuary',ug:'Note: gorilla trekking is open to ages 15 and over'},
 friends:{tt:'Rafting, a helicopter flight and Devil’s Pool: made for a group of friends',hb:'Charter a whole houseboat for your group',mp:'Zip-lining and river rafting along the Panorama Route',lz:'Canoe and walking safaris to share around the fire'},
 school:{st:'Planned around your group’s ages, subjects and budget',hist:'A living history lesson at Great Zimbabwe',gp:'The Cradle of Humankind brings science lessons to life'}};
const TFI={couple:'<path d="M12 20s-7.5-4.6-7.5-10A4.2 4.2 0 0 1 12 7.6 4.2 4.2 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/>',
 family:'<circle cx="8" cy="5.5" r="2.5"/><path d="M4 21v-6.5a4 4 0 0 1 8 0V21"/><circle cx="17" cy="10" r="2"/><path d="M14 21v-4.2a3 3 0 0 1 6 0V21"/>',
 friends:'<circle cx="12" cy="6.5" r="2.6"/><circle cx="5.2" cy="9" r="2.1"/><circle cx="18.8" cy="9" r="2.1"/><path d="M7.6 20.5v-3.7a4.4 4.4 0 0 1 8.8 0v3.7M1.8 20.5v-2.6a3.4 3.4 0 0 1 4.6-3.2M22.2 20.5v-2.6a3.4 3.4 0 0 0-4.6-3.2"/>',
 solo:'<circle cx="11" cy="5.5" r="2.6"/><path d="M7 21v-6.8a4 4 0 0 1 8 0V21M18.5 9.5V21"/>',
 school:'<path d="M2 9.5l10-5 10 5-10 5z"/><path d="M6 11.5v4.8c0 1.7 2.7 3.2 6 3.2s6-1.5 6-3.2v-4.8M22 9.5v6"/>',
 business:'<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5.2A2.2 2.2 0 0 1 11.2 3h1.6A2.2 2.2 0 0 1 15 5.2V7M3 13h18"/>'};
const TFREG={zim:['Zimbabwe'],south:['South Africa','Botswana'],east:['Tanzania','Kenya','Uganda']};
const tfNights=p=>{const m=/(\d+)\s*night/.exec(p.dur||'');return m?+m[1]:0};
const tfBand=n=>!n?'':n<=5?'short':n<=9?'week':'long';
const tfLab=(list,k)=>(list.find(x=>x[0]===k)||[,''])[1];
const tfCalm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
let tfA={who:'',love:[],where:'',time:''},tfS=0,tfD=null,tfFrom=null,tfT=0;
const tfOk=a=>a&&TF.who.some(x=>x[0]===a.who)&&a.who!=='business'&&Array.isArray(a.love)&&a.love.length>0&&a.love.length<4&&a.love.every(k=>TF.love.some(x=>x[0]===k))&&TF.where.some(x=>x[0]===a.where)&&TF.time.some(x=>x[0]===a.time);
const tfSave=()=>{try{sessionStorage.setItem('malTF',JSON.stringify({a:tfA,s:tfS}))}catch(_){}};
try{const o=JSON.parse(sessionStorage.getItem('malTF')||'null');if(o&&o.a&&Array.isArray(o.a.love)){tfA=o.a;tfS=Math.min(4,Math.max(0,o.s|0));if(tfS===4&&!tfOk(tfA))tfS=0}}catch(_){}

function tfScore(p,a){
 const w=TFW[p.id]||{};let s=0,hit=0;
 a.love.forEach(k=>{const v=w[k]||0;s+=v*2;if(v>=2)hit++});
 s+=hit*1.5;
 if(a.where!=='any')s+=TFREG[a.where].includes(p.cat)?5:(a.where==='south'&&p.id==='tt')?2:-8;
 const b=tfBand(tfNights(p));
 if(a.time!=='any')s+=!b?1:b===a.time?2:(b==='week'||a.time==='week')?-1:-3;
 return s+((TFP[a.who]||{})[p.id]||0);
}
function tfWhy(p,a){
 const out=[],R=TFR[p.id]||{},W=TFW[p.id]||{};
 a.love.filter(k=>R[k]&&W[k]).sort((x,y)=>W[y]-W[x]).slice(0,2).forEach(k=>out.push(R[k]));
 const t=(TFT[a.who]||{})[p.id];if(t&&!out.includes(t))out.push(t);
 if(a.time!=='any'){const b=tfBand(tfNights(p));if(!b)out.push('The length is planned around you');else if(b===a.time)out.push('Fits your time: '+p.dur)}
 if(!out.length||out.every(x=>/^Note:|^Fits|^The length/.test(x)))out.unshift(p.hl[0]+', '+p.hl[1].charAt(0).toLowerCase()+p.hl[1].slice(1)+' and more');
 return out;
}
function tfPair(best,all,a){
 const n=tfNights(best);if(a.time!=='long'||!n||n>=10)return null;
 const grp=Object.values(TFREG).find(v=>v.includes(best.cat))||[best.cat];
 const c=all.find(x=>x.p!==best&&tfNights(x.p)&&grp.includes(x.p.cat));
 return c?{p:c.p,total:n+tfNights(c.p)}:null;
}
const tfTexts=()=>({who:tfLab(TF.who,tfA.who),love:andList(tfA.love.map(k=>tfLab(TF.love,k).toLowerCase())),where:tfLab(TF.where,tfA.where),time:tfLab(TF.time,tfA.time)});
const tfNote=()=>{const t=tfTexts();return `From the Trip Finder: travelling ${t.who.toLowerCase()}; would love ${t.love}; ${tfA.where==='any'?'open to any destination':t.where}; ${t.time.toLowerCase()}.`};
const tfLink=()=>location.origin+location.pathname+'#trip-finder/'+[tfA.who,tfA.love.join('+'),tfA.where,tfA.time].join('/');

function tfBuild(){
 tfD=document.createElement('dialog');tfD.id='tf';tfD.className='tf';tfD.setAttribute('aria-labelledby','tfQ');
 tfD.innerHTML=`<div class="tf-top"><p class="tf-brand"><svg class="ic" aria-hidden="true"><use href="#i-compass"/></svg><b>Trip Finder</b><span id="tfStep"></span></p>`+
  `<button type="button" class="tf-x" data-tfx aria-label="Close the trip finder"><svg class="ic"><use href="#i-x"/></svg></button><div class="tf-bar" aria-hidden="true"><i id="tfBar"></i></div></div>`+
  `<div class="tf-body" id="tfBody"></div>`+
  `<div class="tf-foot" id="tfFoot"><button type="button" class="tf-back" data-tfback><svg class="ic" aria-hidden="true" style="transform:rotate(180deg)"><use href="#i-next"/></svg><span data-gl="back">Back</span></button>`+
  `<p class="tf-hint" id="tfHint" aria-live="polite"></p><button type="button" class="btn gold tf-next" data-tfnext>Continue<svg class="ic" aria-hidden="true"><use href="#i-next"/></svg></button></div>`;
 document.body.appendChild(tfD);
 tfD.addEventListener('click',tfClick);
 tfD.addEventListener('close',()=>{clearTimeout(tfT);document.documentElement.classList.remove('tf-lock');
  if(/^#trip-finder/.test(location.hash))history.replaceState(null,'',location.pathname+location.search);
  if(tfFrom&&document.contains(tfFrom))tfFrom.focus()});
}
function tfOpen(at){
 if(!tfD)tfBuild();
 tfS=at;tfRender();
 if(!tfD.open){tfD.showModal();document.documentElement.classList.add('tf-lock')}
 const h=$('#tfQ');if(h)h.focus({preventScroll:true});
}
const tfOn=k=>tfS===0?tfA.who===k:tfS===1?tfA.love.includes(k):tfS===2?tfA.where===k:tfA.time===k;
const tfHas=s=>s===0?!!tfA.who&&tfA.who!=='business':s===1?tfA.love.length>0:s===2?!!tfA.where:!!tfA.time;
function tfFoot(){
 const f=$('#tfFoot'),n=f.querySelector('[data-tfnext]'),h=$('#tfHint');
 f.hidden=tfS>3;if(tfS>3)return;
 f.querySelector('[data-tfback]').style.visibility=tfS?'visible':'hidden';
 n.disabled=!tfHas(tfS);n.firstChild.textContent=tfS===3?'See my matches':'Continue';
 h.textContent=tfS===1?(tfA.love.length?`${tfA.love.length} of 3 chosen`:'Choose up to three'):'';
}
function tfMark(){
 $$('#tfBody .tf-o').forEach(b=>b.setAttribute('aria-pressed',tfOn(b.dataset.v)));
 const g=$('#tfBody .tf-love');if(g)g.classList.toggle('full',tfA.love.length>=3);
 tfFoot();tfSave();
}
function tfRender(){
 const body=$('#tfBody');
 $('#tfBar').style.width=[8,32,57,82,100][tfS]+'%';
 $('#tfStep').textContent=tfS<4?`Step ${tfS+1} of 4`:'Your matches';
 if(tfS>3){tfResults();tfFoot();return}
 const o=(cls,k,inner,i)=>`<button type="button" class="tf-o ${cls}" data-v="${k}" aria-pressed="${tfOn(k)}" style="--i:${i}">${inner}<span class="tf-tick" aria-hidden="true"><svg class="ic"><use href="#i-check"/></svg></span></button>`;
 const opts=tfS===0?TF.who.map(([k,t,d],i)=>o('tf-wh',k,`<span class="tf-ico" aria-hidden="true"><svg viewBox="0 0 24 24">${TFI[k]}</svg></span><b>${t}</b><small>${d}</small>`,i))
  :tfS===1?TF.love.map(([k,t,im],i)=>o('tf-ph',k,img(im,'','(min-width:900px) 240px, 50vw')+`<b>${t}</b>`,i))
  :tfS===2?TF.where.map(([k,t,d,m],i)=>o('tf-map',k,`<img src="images/map-region-${m}.svg" alt="" width="800" height="859" loading="lazy" decoding="async"><b>${t}</b><small>${d}</small>`,i))
  :TF.time.map(([k,t,d,n],i)=>o('tf-tm',k,`<span class="tf-nts" aria-hidden="true">${n?'<i></i>'.repeat(n):'<em>?</em>'}</span><b>${t}</b><small>${d}</small>`,i));
 body.innerHTML=`<div class="tf-step"><p class="tf-eye">Question ${tfS+1}</p><h2 id="tfQ" tabindex="-1">${TFQ[tfS][0]}</h2><p class="tf-sub">${TFQ[tfS][1]}</p>`+
  `<div class="tf-opts tf-${['who','love','where','time'][tfS]}${tfS===1&&tfA.love.length>=3?' full':''}" role="group" aria-labelledby="tfQ">${opts.join('')}</div></div>`;
 body.scrollTop=0;tfFoot();tfSave();
}
function tfBiz(){
 $('#tfBody').innerHTML=`<div class="tf-step tf-biz"><p class="tf-eye">Business groups and events</p><h2 id="tfQ" tabindex="-1">Planning a meeting, incentive trip or conference?</h2>`+
  `<p class="tf-sub">Our MICE event planner is made for that. Choose your event type, group size, dates and the services you need, and it writes an event brief for you to send to our team or save as a PDF.</p>`+
  `<div class="tf-acts"><a class="btn gold" href="mice.html#event-planner" data-tfmice>Open the event planner</a><button type="button" class="btn ghost" data-tfgroup>Plan a group holiday instead</button></div></div>`;
 $('[data-tfnext]').disabled=true;$('#tfHint').textContent='';$('#tfQ').focus({preventScroll:true});
}
function tfGo(n){
 clearTimeout(tfT);
 if(n===4&&!tfCalm()){tfS=4;$('#tfBar').style.width='100%';$('#tfFoot').hidden=true;
  $('#tfBody').innerHTML=`<div class="tf-step tf-wait" role="status"><div class="tf-dots" aria-hidden="true"><i></i><i></i><i></i></div><p>Matching your answers to ${PK.length} Malachite journeys</p></div>`;
  tfT=setTimeout(()=>{tfRender();const h=$('#tfQ');if(h)h.focus({preventScroll:true})},1100);return}
 tfS=n;tfRender();const h=$('#tfQ');if(h)h.focus({preventScroll:true});
}
function tfResults(){
 if(sent)newRef();
 const a=tfA,all=PK.map((p,i)=>({p,s:tfScore(p,a)-i*.01})).sort((x,y)=>y.s-x.s),top=all.slice(0,3),best=top[0].p,pair=tfPair(best,all,a),t=tfTexts();
 const msg=`Hello Malachite Travel & Tours,\n\nI used the Trip Finder on your website [Ref: ${ref}].\n\nTravelling: ${t.who}\nI would love: ${t.love}\nWhere: ${t.where}\nHow long: ${t.time}\n\nMy best match was ${best.title} (${best.dur}). I would also consider ${top[1].p.title} and ${top[2].p.title}.\n\nCould you help me plan it? I understand that no rate is confirmed until you send me a proposal.`;
 const note=tfNote(),isN=x=>/^Note:/.test(x);
 const why=(p,max)=>{const l=tfWhy(p,a),n=l.filter(isN);   // safety notes always show
  return l.filter(x=>!isN(x)).slice(0,max-n.length).concat(n).map(x=>`<li${isN(x)?' class="tf-note"':''}><svg class="ic" aria-hidden="true"><use href="#i-${isN(x)?'info':'check'}"/></svg><span>${isN(x)?x.slice(6):x}</span></li>`).join('')};
 const planA=(p,cls,txt)=>`<a class="${cls}" href="plan.html?j=${p.id}&amp;note=${encodeURIComponent(note)}#planner" data-tfplan="${p.id}">${txt}</a>`;
 const more=p=>`<a class="tf-more" href="packages.html#pk-${p.id}"${md?` data-open="${p.id}"`:''}>See the full itinerary</a>`;
 const chips=[t.who,...a.love.map(k=>tfLab(TF.love,k)),t.where,t.time].map(x=>`<span>${x}</span>`).join('');
 const when=p=>{const r=wtgFor(p.id);return r?`<p class="tf-when"><svg class="ic" aria-hidden="true"><use href="#i-cal"/></svg>Best time: ${wtgBest(r)}</p>`:''};
 const alt=x=>{const p=x.p;return `<article class="tf-alt"><div class="tf-ai">${img(p.img,p.alt,'150px')}</div><div class="tf-ab"><p class="tf-lab">${x.s>=top[0].s*.75?'Great fit':'Also worth a look'}</p>`+
  `<h4>${p.title}</h4><p class="tf-m2">${catName(p.cat)} &middot; ${p.dur}</p>${when(p)}<ul class="tf-why">${why(p,2)}</ul><div class="tf-acts">${planA(p,'lnk dk','Plan this trip')}${more(p)}</div></div></article>`};
 $('#tfBody').innerHTML=`<div class="tf-step tf-res"><p class="tf-eye">Your matches</p><h2 id="tfQ" tabindex="-1">Journeys picked for you</h2>`+
  `<div class="tf-ans">${chips}<button type="button" class="tf-edit" data-tfgo="0">Change answers</button></div>`+
  `<article class="tf-best"><div class="tf-bi">${img(best.img,best.alt,'(min-width:900px) 540px, 100vw')}<span class="tf-badge">Best match</span></div><div class="tf-bb">`+
  `<p class="tf-meta">${catName(best.cat)} <span aria-hidden="true">&middot;</span> ${best.dur}</p><h3>${best.title}</h3><p class="tf-route">${best.route.join(' &middot; ')}</p>${when(best)}`+
  `<p class="tf-wl">Why it suits you</p><ul class="tf-why">${why(best,4)}</ul>`+
  (pair?`<p class="tf-pair"><b>Have more time?</b> Pair it with ${pair.p.title} (${pair.p.dur}) for ${pair.total>=10?`a journey of about ${pair.total} nights`:'a longer journey'}. Our team joins them into one trip.</p>`:'')+
  `<div class="tf-acts">${planA(best,'btn gold','Plan this trip')}<a class="btn wa" href="${wa(msg)}" target="_blank" rel="noopener"><svg class="ic" aria-hidden="true"><use href="#i-wa"/></svg>Ask on WhatsApp</a></div><p class="tf-sm">${more(best)}</p></div></article>`+
  `<h3 class="tf-also">Also a great fit</h3><div class="tf-alts">${top.slice(1).map(alt).join('')}</div>`+
  `<div class="tf-end"><p><b>Something else in mind?</b> Every Malachite journey can be tailor-made around you. <a href="plan.html#planner">Tell us your idea</a> or <a href="${mail('Trip Finder ['+ref+']',msg,'bookings')}">send your answers by email</a>.</p>`+
  `<div class="tf-endb"><button type="button" class="tf-share" data-tfshare><svg class="ic" aria-hidden="true"><use href="#i-share"/></svg><span>Share these matches</span></button><button type="button" class="tf-again" data-tfgo="0" data-tfreset>Start again</button></div></div></div>`;
 $('#tfBody').scrollTop=0;
 try{history.replaceState(null,'',tfLink().replace(location.origin,''))}catch(_){}
}
async function tfShare(b){
 const url=tfLink(),s=b.querySelector('span'),t0='Share these matches';
 try{
  if(navigator.share&&matchMedia('(pointer:coarse)').matches){await navigator.share({title:'My Malachite trip matches',text:'The journeys Malachite Travel & Tours picked for me',url});return}
  if(navigator.clipboard&&window.isSecureContext)await navigator.clipboard.writeText(url);
  else{const x=document.createElement('textarea');x.value=url;x.setAttribute('readonly','');x.style.cssText='position:fixed;left:-999px';tfD.appendChild(x);x.select();const ok=document.execCommand('copy');x.remove();if(!ok)throw 0}
  s.textContent='Link copied';b.classList.add('ok')
 }catch(e){if(e&&e.name==='AbortError')return;s.textContent='Copy this page’s address to share'}
 clearTimeout(b._t);b._t=setTimeout(()=>{s.textContent=t0;b.classList.remove('ok')},2600);
}
function tfClick(e){
 const o=e.target.closest('.tf-o');
 if(o){const k=o.dataset.v;
  if(tfS===1){const i=tfA.love.indexOf(k);
   if(i>-1)tfA.love.splice(i,1);
   else if(tfA.love.length>=3){$('#tfHint').textContent='Three is the most. Untick one to swap it.';o.classList.remove('nope');void o.offsetWidth;o.classList.add('nope');return}
   else tfA.love.push(k);
   tfMark();return}
  if(tfS===0)tfA.who=k;else if(tfS===2)tfA.where=k;else tfA.time=k;
  tfMark();clearTimeout(tfT);
  tfT=setTimeout(()=>{if(tfS===0&&k==='business')tfBiz();else tfGo(tfS+1)},tfCalm()?0:320);return}
 if(e.target.closest('[data-tfx]')){tfD.close();return}
 if(e.target.closest('[data-tfback]')){tfGo(Math.max(0,tfS-(tfA.who==='business'&&tfS===0?0:1)));return}
 if(e.target.closest('[data-tfnext]')){if(tfHas(tfS))tfGo(tfS+1);return}
 const g=e.target.closest('[data-tfgo]');if(g){if(g.hasAttribute('data-tfreset'))tfA={who:'',love:[],where:'',time:''};tfGo(+g.dataset.tfgo);return}
 if(e.target.closest('[data-tfgroup]')){tfA.who='friends';tfGo(1);return}
 const sh=e.target.closest('[data-tfshare]');if(sh){tfShare(sh);return}
 const m=e.target.closest('[data-tfmice]');if(m&&$('#event-planner')){e.preventDefault();tfD.close();$('#event-planner').scrollIntoView();return}
 const pl=e.target.closest('[data-tfplan]');if(pl&&hasPlanner){e.preventDefault();tfD.close();const n=$('#nt');if(n&&!n.value.trim())n.value=tfNote();plan(pl.dataset.tfplan);return}
 if(e.target.closest('.tf-more[data-open]'))e.preventDefault();   // the itinerary pop-up opens over the finder
}
document.addEventListener('click',e=>{const f=e.target.closest('[data-finder]');if(!f)return;e.preventDefault();tfFrom=f;tfOpen(tfS===4&&tfOk(tfA)?4:tfS)});
$$('[data-finder-wrap][hidden]').forEach(x=>x.hidden=false);
function tfFromHash(){const h=location.hash.match(/^#trip-finder(?:\/(\w+)\/([\w+]+)\/(\w+)\/(\w+))?$/);if(!h)return;
 if(h[1]){const a={who:h[1],love:h[2].split('+').slice(0,3),where:h[3],time:h[4]};if(tfOk(a)){tfA=a;tfS=4}}
 tfOpen(tfS===4&&tfOk(tfA)?4:0)}
tfFromHash();addEventListener('hashchange',tfFromHash);   // also when a #trip-finder link is followed on the same page
/* ---------- MICE event planner (mice.html): every choice updates a live event brief. Nothing is sent until the visitor
   chooses WhatsApp or email; "Save as PDF" prints just the brief. Progress is kept in this browser tab only. ---------- */
const mf=$('#mf');
if(mf){
 $('#mplG').hidden=false;
 const M={type:'',guests:40,from:'',dates:'',flex:false,days:3,where:[],svc:[],budget:'',org:'',name:'',contact:'',notes:''};
 try{const o=JSON.parse(sessionStorage.getItem('malMICE')||'null');if(o&&typeof o==='object')Object.keys(M).forEach(k=>{if(o[k]!==undefined&&typeof o[k]===typeof M[k]&&Array.isArray(o[k])===Array.isArray(M[k]))M[k]=o[k]})}catch(_){}
 const lc=x=>x.charAt(0).toLowerCase()+x.slice(1),num=(v,a,b,d)=>{v=Math.round(Number(v));return isNaN(v)?d:Math.min(b,Math.max(a,v))};
 const esc=x=>String(x).replace(/&/g,'&amp;').replace(/</g,'&lt;');
 const SUGGEST='Not sure yet: please suggest',F={mdt:'dates',mor:'org',mnm:'name',mct:'contact',mnt:'notes'};
 let prev={},mPrint=null;
 const sync=()=>{   // state -> controls (on load, after a deep link, after a tile click)
  [...mf.querySelectorAll('[data-one] [data-v]')].forEach(b=>b.setAttribute('aria-pressed',M[b.parentElement.dataset.one]===b.dataset.v));
  [...mf.querySelectorAll('[data-many] [data-v]')].forEach(b=>b.setAttribute('aria-pressed',M[b.parentElement.dataset.many].includes(b.dataset.v)));
  $('#mg').value=Math.min(500,M.guests);$('#mgn').value=M.guests;$('#mdays').value=M.days;$('#mfx').checked=M.flex;$('#mbg').value=M.budget;
  Object.entries(F).forEach(([id,k])=>{if($('#'+id).value.trim()!==M[k])$('#'+id).value=M[k]});
 };
 const brief=()=>{
  const when=[M.dates||'Dates to be decided',M.flex?'flexible':'',M.days+(M.days===1?' day':' days')].filter(Boolean).join(', ');
  return [['Event',M.type,'Choose an event type'],['Guests',M.guests+(M.guests===1?' guest':' guests')+(M.from?', travelling from '+lc(M.from):'')],
   ['When',when],['Where',andList(M.where),'Choose places, or ask us to suggest'],
   ['We arrange',M.svc.length?andList(M.svc.map(lc)).replace(/^./,c=>c.toUpperCase()):'','Choose what we should arrange'],
   ['Budget',M.budget||'Not sure yet'],['Organisation',M.org,'Not given'],['Contact',[M.name,M.contact].filter(Boolean).join(', '),'Add your name and phone, email or WeChat ID'],['Notes',M.notes,'']];
 };
 const msg=()=>`Hello Malachite Travel & Tours,\n\nPlease prepare a proposal for our event [Ref: ${ref}].\n\n`+
  brief().filter(r=>r[1]||r[0]!=='Notes').map(([k,v])=>`${k}: ${v||(k==='Where'?'Please suggest':k==='We arrange'?'To discuss':'Not given')}`).join('\n')+
  `\n\nI understand that nothing is booked until you send a proposal and we confirm it together.`+($('#magr').checked?'\n\n'+agreeLine():'');
 const meter=()=>{
  const need=[[M.type,'the event type'],[M.dates,'your dates'],[M.where.length,'where'],[M.svc.length,'what we should arrange'],[M.name,'your name'],[M.contact,'a phone number or email']];
  const miss=need.filter(n=>!n[0]).map(n=>n[1]),pct=Math.round((need.length+1-miss.length)/(need.length+1)*100);
  $('#mbBar').style.width=pct+'%';
  $('#mbMeter').textContent=miss.length?`Brief ${pct}% complete. Add ${andList(miss.slice(0,2))} so we can prepare options.`:'Brief complete. Send it and we will reply with options and a quotation.';
 };
 const upd=quiet=>{
  if(sent&&!quiet)newRef();
  $('#mbT').textContent=M.type||'Your event';$('#mbRef').textContent='Ref '+ref;
  const rows=brief().filter(r=>r[0]!=='Notes'||r[1]);
  $('#mbDl').innerHTML=rows.map(([k,v,ph])=>`<div><dt>${k}</dt><dd class="${v?'':'ph'}${!quiet&&prev[k]!==undefined&&prev[k]!==v?' fl':''}">${esc(v||ph)}</dd></div>`).join('');
  prev=Object.fromEntries(rows.map(r=>[r[0],r[1]]));
  meter();
  const m=msg();$('#mbWa').href=wa(m);$('#mbEm').href=mail(`Event proposal request [${ref}]: ${M.type||'Event'}, ${M.guests} guests`,m,'bookings');gateM();
  try{sessionStorage.setItem('malMICE',JSON.stringify(M))}catch(_){}
 };
 const gateM=agreeGate($('#magr'),$('#magrE'),$('.mb-acts'),'#mbEm,#mbWa,#mbCp',()=>upd(true));   // "Save as PDF" stays free
 mf.addEventListener('click',e=>{
  const b=e.target.closest('[data-v]');
  if(b){const one=b.parentElement.dataset.one,many=b.parentElement.dataset.many;
   if(one)M[one]=(one==='from'&&M[one]===b.dataset.v)?'':b.dataset.v;   // "Travelling from" can be cleared again
   if(many){const L=M[many],i=L.indexOf(b.dataset.v);
    if(i>-1)L.splice(i,1);
    else{L.push(b.dataset.v);if(many==='where')M.where=b.dataset.v===SUGGEST?[SUGGEST]:L.filter(x=>x!==SUGGEST)}}   // "please suggest" stands alone
   sync();upd();return}
  const d=e.target.closest('[data-days]');if(d){M.days=num(M.days+Number(d.dataset.days),1,21,3);sync();upd()}
 });
 mf.addEventListener('input',e=>{const t=e.target;
  if(t.id==='mg'){M.guests=Number(t.value);$('#mgn').value=M.guests}
  else if(t.id==='mgn'){M.guests=num(t.value,1,5000,M.guests);$('#mg').value=Math.min(500,M.guests)}
  else if(t.id==='mdays')M.days=num(t.value,1,21,M.days);
  else if(F[t.id])M[F[t.id]]=t.value.trim();
  else return;
  upd()});
 mf.addEventListener('change',e=>{const t=e.target;
  if(t.id==='mfx')M.flex=t.checked;else if(t.id==='mbg')M.budget=t.value;
  else if(t.id==='mgn')t.value=M.guests;else if(t.id==='mdays')t.value=M.days;else return;
  upd()});
 $('#mbCp').onclick=async()=>{const b=$('#mbCp'),s=b.querySelector('span'),st=$('#mbSt');
  try{const m=msg();if(navigator.clipboard&&window.isSecureContext)await navigator.clipboard.writeText(m);else{const t=document.createElement('textarea');t.value=m;t.setAttribute('readonly','');t.style.cssText='position:fixed;left:-999px';document.body.appendChild(t);t.select();const ok=document.execCommand('copy');t.remove();if(!ok)throw 0}
   sent=true;b.classList.add('ok');s.textContent='Copied';st.textContent='Brief copied. Paste it into WhatsApp, an email or a message to Malachite.'}
  catch(_){st.textContent='Copying is not available here. Please use the WhatsApp or email buttons instead.'}
  clearTimeout(b._t);b._t=setTimeout(()=>{b.classList.remove('ok');s.textContent='Copy'},2600)};
 const unprint=()=>{document.body.classList.remove('pbrief');if(mPrint){mPrint.remove();mPrint=null}};
 addEventListener('afterprint',unprint);
 $('#mbPr').onclick=()=>{   // print only the brief: a clean one-page copy with Malachite's details
  unprint();mPrint=document.createElement('div');mPrint.id='mbPrint';
  const d=new Date().toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'});
  mPrint.innerHTML=`<header><img src="images/malachite-logo-black-480.png" alt="Malachite Travel &amp; Tours"><p>Event brief<br><b>${ref}</b><br>${d}</p></header><h1>${esc(M.type||'Event')}</h1>`+
   `<dl>${brief().filter(r=>r[0]!=='Notes'||r[1]).map(([k,v,ph])=>`<div><dt>${k}</dt><dd>${esc(v||(ph?'Not given':''))}</dd></div>`).join('')}</dl>`+
   `<footer>Malachite Travel &amp; Tours &middot; WhatsApp +263 775 515 400 &middot; info@malachitetours.com<br>Nothing is booked until Malachite sends a proposal and it is confirmed together.</footer>`;
  document.body.appendChild(mPrint);document.body.classList.add('pbrief');
  const im=mPrint.querySelector('img'),go=()=>window.print();
  if(im.complete)go();else{im.onload=im.onerror=go}};
 /* quick starts: the four photo tiles above, and links such as mice.html?type=incentive#event-planner */
 document.addEventListener('click',e=>{const t=e.target.closest('[data-mtgo]');if(!t)return;e.preventDefault();M.type=t.dataset.mtgo;sync();upd();$('#event-planner').scrollIntoView()});
 const tq=(params.get('type')||'').replace(/[^a-z]/g,''),tb=tq&&$(`.mt-o[data-k="${tq}"]`);if(tb)M.type=tb.dataset.v;
 /* wide screens: the brief follows the form down the page. When it is taller than the screen (laptops; it grew with the policy tick box,
    5 December 2026) it sticks by its bottom edge instead, so the tick box and the send buttons stay on screen */
 {const mb=$('#mBrief'),fit=()=>{mb.style.top='';if(getComputedStyle(mb).position!=='sticky')return;
   const t=parseFloat(getComputedStyle(mb).top)||0,room=innerHeight-mb.offsetHeight-16;if(room<t)mb.style.top=room+'px'};
  if('ResizeObserver'in window)new ResizeObserver(fit).observe(mb);addEventListener('resize',fit);fit()}
 sync();upd(true);
}
/* ---------- Languages: the site is written in English. Other languages use Google's automatic translation, which is loaded only
   once a visitor chooses one (and on the pages they open after that, while the choice stands). Our own menu replaces Google's
   bar and pop-ups, so the design stays the same. Choosing English clears the choice and shows the original text again. ---------- */
const LANGS=[['en','English','EN'],['fr','Français','FR'],['de','Deutsch','DE'],['nl','Nederlands','NL'],['es','Español','ES'],['it','Italiano','IT'],['pt','Português','PT'],['zh-CN','中文','中文'],['ja','日本語','日本'],['hi','\u0939\u093f\u0928\u094d\u0926\u0940','HI'],['ar','\u0627\u0644\u0639\u0631\u0628\u064a\u0629','AR']];
const lngB=$('#lngB'),lngP=$('#lngP');
/* Short labels that machine translation gets wrong on their own ("Home" as a house, "Packages" as parcels, "May" as "can",
   "Back" as a person's back). Elements marked data-gl="key" show these instead and are left alone by Google; month names come
   from the browser itself (m = short, mn = one letter, ml = full). */
const GL={home:{fr:'Accueil',de:'Startseite',nl:'Home',es:'Inicio',it:'Home',pt:'In\u00edcio','zh-CN':'\u9996\u9875',ja:'\u30db\u30fc\u30e0',hi:'\u0939\u094b\u092e',ar:'\u0627\u0644\u0631\u0626\u064a\u0633\u064a\u0629'},
 packages:{fr:'Forfaits',de:'Reisepakete',nl:'Reizen',es:'Paquetes',it:'Pacchetti',pt:'Pacotes','zh-CN':'\u65c5\u6e38\u5957\u9910',ja:'\u30c4\u30a2\u30fc',hi:'\u092a\u0948\u0915\u0947\u091c',ar:'\u0627\u0644\u0628\u0627\u0642\u0627\u062a'},
 back:{fr:'Retour',de:'Zur\u00fcck',nl:'Terug',es:'Atr\u00e1s',it:'Indietro',pt:'Voltar','zh-CN':'\u8fd4\u56de',ja:'\u623b\u308b',hi:'\u0935\u093e\u092a\u0938',ar:'\u0631\u062c\u0648\u0639'}};
const glText=(k,l)=>{const mm=k.match(/^m([nl]?)(\d+)$/);
 if(mm){try{return new Intl.DateTimeFormat(l,{month:mm[1]==='n'?'narrow':mm[1]==='l'?'long':'short'}).format(new Date(2026,+mm[2],15))}catch(_){return ''}}
 return (GL[k]||{})[l]||''};
if(lngB&&lngP){
 const known=c=>LANGS.some(l=>l[0]===c);
 const fromCookie=()=>{const m=document.cookie.match(/(?:^|;\s*)googtrans=\/en\/([^;]+)/);const c=m?decodeURIComponent(m[1]):'en';return known(c)?c:'en'};
 let cur=fromCookie(),tmo=0;
 const doms=()=>{const h=location.hostname,p=h.split('.');return ['',h,'.'+h].concat(p.length>2?['.'+p.slice(-2).join('.')]:[])};
 const cookie=v=>doms().forEach(d=>{document.cookie=`googtrans=${v?'/en/'+v:''};path=/${d?';domain='+d:''}${v?';max-age=31536000':';expires=Thu, 01 Jan 1970 00:00:00 GMT'}`});
 lngP.innerHTML=`<p class="lngh">Language</p><ul>${LANGS.map(([c,n,s])=>`<li><button type="button" data-lang="${c}" lang="${c}"><span>${n}</span><small>${s}</small></button></li>`).join('')}</ul>`+
  `<p class="lngn" id="lngN">Translated automatically by Google. English is the original.</p>`;
 const glApply=root=>{if(cur==='en')return;(root||document).querySelectorAll('[data-gl]').forEach(e=>{const t=glText(e.dataset.gl,cur);if(!t)return;
   if(!e.hasAttribute('translate')){e.setAttribute('translate','no');e.classList.add('notranslate')}if(e.dataset.glo===undefined)e.dataset.glo=e.textContent;if(e.textContent!==t)e.textContent=t})};
 let glT=0;const glWatch=new MutationObserver(()=>{if(!glT)glT=requestAnimationFrame(()=>{glT=0;glApply()})});
 const glOn=()=>{glApply();glWatch.observe(document.body,{childList:true,subtree:true})};
 const glOff=()=>{glWatch.disconnect();document.querySelectorAll('[data-glo]').forEach(e=>{e.textContent=e.dataset.glo;delete e.dataset.glo})};
 const show=()=>{const L=LANGS.find(l=>l[0]===cur);lngB.querySelector('span').textContent=L[2];lngB.setAttribute('aria-label',`Language: ${L[1]}. Choose a language`);
  lngP.querySelectorAll('[data-lang]').forEach(b=>b.setAttribute('aria-current',b.dataset.lang===cur?'true':'false'))};
 const open=o=>{lngP.hidden=!o;lngB.setAttribute('aria-expanded',o);if(o){const c=lngP.querySelector('[aria-current="true"]');if(c)c.focus()}};
 const done=()=>{clearTimeout(tmo);lngB.classList.remove('busy')};
 const fail=()=>{done();cookie('');cur='en';show();glOff();document.documentElement.removeAttribute('dir');$('#lngN').textContent='The translation could not load just now. Your browser can also translate this page from its menu.';open(true)};
 const combo=(c,tries=0)=>{const s=$('.goog-te-combo');if(s){if(s.value!==c){s.value=c;s.dispatchEvent(new Event('change'))}return}if(tries<50)setTimeout(()=>combo(c,tries+1),100)};
 window.gtInit=()=>{let el=$('#gtEl');if(!el){el=document.createElement('div');el.id='gtEl';el.className='notranslate';document.body.appendChild(el)}
  try{new google.translate.TranslateElement({pageLanguage:'en',includedLanguages:LANGS.slice(1).map(l=>l[0]).join(','),autoDisplay:false},'gtEl');combo(cur)}catch(_){fail()}};
 const load=()=>{lngB.classList.add('busy');clearTimeout(tmo);tmo=setTimeout(()=>{const c=document.documentElement.classList;if(!c.contains('translated-ltr')&&!c.contains('translated-rtl'))fail()},15000);
  if(window.google&&google.translate&&google.translate.TranslateElement){combo(cur);return}
  if($('#gtJs'))return;
  const s=document.createElement('script');s.id='gtJs';s.async=true;s.src='https://translate.googleapis.com/translate_a/element.js?cb=gtInit';s.onerror=fail;document.head.appendChild(s)};
 /* Google marks the page translated-ltr or translated-rtl (Arabic reads right to left): the page itself then reads in that direction too */
 new MutationObserver(()=>{const h=document.documentElement,r=h.classList.contains('translated-rtl');if(r||h.classList.contains('translated-ltr'))done();if(r&&h.dir!=='rtl')h.dir='rtl';else if(!r&&h.dir==='rtl')h.removeAttribute('dir')}).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
 lngB.addEventListener('click',()=>open(lngP.hidden));
 lngP.addEventListener('click',e=>{const b=e.target.closest('[data-lang]');if(!b)return;const c=b.dataset.lang;open(false);lngB.focus();
  if(c===cur)return;
  if(c==='en'){cookie('');location.reload();return}
  cur=c;cookie(c);show();glOn();$('#lngN').textContent='Translated automatically by Google. English is the original.';load()});
 document.addEventListener('click',e=>{if(!lngP.hidden&&!e.target.closest('#lng'))open(false)});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!lngP.hidden){open(false);lngB.focus()}});
 lngP.addEventListener('keydown',e=>{if(e.key!=='ArrowDown'&&e.key!=='ArrowUp')return;e.preventDefault();const bs=[...lngP.querySelectorAll('[data-lang]')],i=bs.indexOf(document.activeElement);bs[(i+(e.key==='ArrowDown'?1:bs.length-1))%bs.length].focus()});
 show();if(cur!=='en'){glOn();load()}
}
})();
