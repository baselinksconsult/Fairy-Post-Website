/* ======= SETTINGS: edit these, then publish ======= */
const CFG = {
  API_URL: 'https://script.google.com/macros/s/AKfycby0SJr2CBxo4NKVYIrqpqcLpIhEJkbvubb4KXpV23vWRbBJr7C5jgNw2O3lN_ItCxvLUw/exec',                 // paste your Google Apps Script web app URL here. Empty = preview mode on this device only.
  NAME: 'Chimalobim',
  FAMILY: 'the Ike family',
  DATE_LABEL: 'Mon 28 Dec',
  DATE_ISO: '20261228',
  AREA: 'Lekki, Lagos'
};
/* ================================================== */
const FAIRIES=['Bluebell','Primrose','Willow','Hazel','Clover','Juniper','Poppy','Sage','Iris','Fern','Daisy','Pip','Rowan','Skye','Lumi','Twinkle','Marigold','Wren','Snowdrop','Thistle','Meadow','Briar','Sorrel','Linden'];
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const phoneN=p=>{p=String(p||'').replace(/\D/g,'');if(p.length===11&&p[0]==='0')p='234'+p.slice(1);return p};
const link=code=>location.origin+location.pathname+'#pass/'+code;
/* ---------- preview mode: same rules as the live sheet, stored on this device ---------- */
const MOCK_EVENT={address:'[Venue address, set in the sheet]',time:'12 noon to 6pm',parking:'Street parking, ushers at the gate',map:''};
const db={get(){try{return JSON.parse(localStorage.fp_db||'{"g":[],"w":[]}')}catch(e){return{g:[],w:[]}}},set(d){try{localStorage.fp_db=JSON.stringify(d)}catch(e){}}};
function fairyFor(n,i){let h=0;for(const c of String(n).toLowerCase())h=(h*31+c.charCodeAt(0))%997;return FAIRIES[(h+i)%FAIRIES.length]}
function stats(all){const c=all.filter(g=>g.coming);return{families:c.length,kids:c.reduce((a,g)=>a+g.children.length,0),adults:c.reduce((a,g)=>a+g.adults,0),declined:all.length-c.length,kidsIn:c.reduce((a,g)=>a+g.childrenIn.length,0),adultsIn:c.reduce((a,g)=>a+g.adultsIn,0)}}
const mock={
 rsvp(d){const D=db.get(),ph=phoneN(d.phone);if(!d.name||ph.length<8)return{ok:false,error:'Please add your name and WhatsApp number.'};
  const kids=(d.children||[]).filter(Boolean).map((n,i)=>({name:n.trim(),fairy:fairyFor(n,i)}));let g=D.g.find(x=>x.phone===ph);
  if(g)Object.assign(g,{name:d.name,coming:d.coming!==false,adults:+d.adults||0,children:kids,notes:d.notes||''});
  else{const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';let c;do{c='';for(let i=0;i<6;i++)c+=A[Math.floor(Math.random()*A.length)]}while(D.g.some(x=>x.code===c));
   g={no:D.g.reduce((m,x)=>Math.max(m,x.no),0)+1,code:c,name:d.name,phone:ph,coming:d.coming!==false,adults:+d.adults||0,children:kids,notes:d.notes||'',adultsIn:0,childrenIn:[],arrivedAt:''};D.g.push(g)}
  db.set(D);return{ok:true,code:g.code,guest:g}},
 pass(d){const g=db.get().g.find(x=>x.code===String(d.code||'').toUpperCase());return g?{ok:true,guest:g,event:g.coming?MOCK_EVENT:null}:{ok:false,error:'We couldn’t find that pass.'}},
 find(d){const g=db.get().g.find(x=>x.phone===phoneN(d.phone));return g?{ok:true,code:g.code}:{ok:false,error:'No RSVP found for that number.'}},
 wish(d){if(!d.msg)return{ok:false,error:'Write a few words for your wish.'};const D=db.get();D.w.push({time:new Date().toISOString(),name:d.name||'A friend',msg:d.msg});db.set(D);return{ok:true}},
 gate(d){if(d.pin!=='0000')return{ok:false,error:'Wrong PIN'};const all=db.get().g,q=String(d.q||'').trim().toLowerCase();
  const list=q?all.filter(g=>g.code.toLowerCase()===q||g.name.toLowerCase().includes(q)||(phoneN(q).length>=7&&g.phone.endsWith(phoneN(q).replace(/^234/,'')))||String(g.no)===q):[];return{ok:true,list:list.slice(0,8),stats:stats(all)}},
 checkin(d){if(d.pin!=='0000')return{ok:false,error:'Wrong PIN'};const D=db.get(),g=D.g.find(x=>x.code===d.code);if(!g)return{ok:false,error:'Pass not found'};
  g.adultsIn=+d.adults||0;g.childrenIn=d.kids||[];g.arrivedAt=g.arrivedAt||new Date().toISOString();db.set(D);return{ok:true,stats:stats(D.g)}},
 family(d){if(d.key!=='PREVIEW')return{ok:false,error:'That passkey doesn’t match.'};const D=db.get();return{ok:true,guests:D.g,wishes:[...D.w].reverse(),stats:stats(D.g),event:MOCK_EVENT}}
};
async function api(action,data={}){
  if(!CFG.API_URL){await new Promise(r=>setTimeout(r,250));return mock[action](data)}
  try{const r=await fetch(CFG.API_URL,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({action,...data})});return await r.json()}
  catch(e){return{ok:false,error:'Connection problem. Please try again.'}}
}
/* ---------- little helpers ---------- */
function go(h){location.hash=h}
function render(html,cls='',instant=false){const a=$('#app');a.className='app '+cls;a.innerHTML=html;const sc=a.querySelector('.screen');if(instant&&sc){sc.style.transition='none';sc.classList.add('in')}else requestAnimationFrame(()=>sc?.classList.add('in'));a.querySelectorAll('input,textarea').forEach(i=>i.addEventListener('input',()=>{const e=$('#er');if(e)e.textContent=''}));if(!instant)window.scrollTo(0,0)}
function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('on'),2600)}
function sparkle(n=26){const b=$('#fx');for(let i=0;i<n;i++){const s=document.createElement('i');s.style.left=(10+Math.random()*80)+'vw';s.style.animationDelay=(Math.random()*.5)+'s';s.style.setProperty('--s',(.6+Math.random()*.9));s.className=Math.random()<.5?'st':'dot';b.appendChild(s);setTimeout(()=>s.remove(),2600)}}
function busy(btn,on){if(!btn)return;btn.disabled=on;btn.dataset.t=btn.dataset.t||btn.innerHTML;btn.innerHTML=on?'<span class="spin"></span>':btn.dataset.t}
const qrSvg=(text,cell=5)=>{const q=qrcode(0,'M');q.addData(text);q.make();return q.createSvgTag({cellSize:cell,margin:2,scalable:true})};
const CREST=document.getElementById('crest').innerHTML, MARK=document.getElementById('mark').innerHTML;
/* ---------- guest screens ---------- */
function letter(){render(`<div class="screen center">
 <div class="eyebrow">The Fairy Post</div>
 <h1 class="h1">A fairy left you<br>a letter</h1>
 <button class="seal" id="seal" aria-label="Open the letter"><span class="env"></span><span class="wax">${MARK}</span></button>
 <p class="hint">Tap the seal to open</p>
 <a class="small" href="#find">Already replied? Find my pass</a></div>`);
 $('#seal').onclick=()=>{$('#seal').classList.add('open');sparkle(18);setTimeout(()=>go('invite'),650)}}
function invite(){render(`<div class="screen">
 <div class="card invite"><div class="crest">${CREST}</div>
 <div class="eyebrow">You’re invited to</div><div class="script">${CFG.NAME}’s</div><h1 class="h1">Enchanted Fairyland</h1>
 <p class="lede">Come as you are; wings are waiting at the gate.</p>
 <div class="facts"><div><b>Date</b><span>${CFG.DATE_LABEL}</span></div><div><b>Turning</b><span>Five</span></div><div><b>Where</b><span>${CFG.AREA}</span></div></div>
 <p class="tiny">The address is sent once you RSVP.</p>
 <button class="btn" onclick="go('rsvp')">Accept the fairy’s invitation</button>
 <button class="ghost" onclick="go('decline')">Sadly, we can’t come</button></div>
 <a class="small" href="#find">Already replied? Find my pass</a></div>`)}
function rsvp(){let kids=[],adults=1;render(`<div class="screen"><a class="back" href="#invite">‹ The letter</a>
 <div class="card"><div class="eyebrow">RSVP</div><h1 class="h2">Who’s flying in?</h1>
 <label>Your name<input id="nm" autocomplete="name" placeholder="e.g. Funke Adeyemi"></label>
 <label>WhatsApp number<input id="ph" inputmode="tel" autocomplete="tel" placeholder="0803 000 0000"></label>
 <div class="row"><div><b>Grown-ups</b><small>Including you</small></div><div class="step"><button data-d="-1" aria-label="Fewer grown-ups">−</button><span id="ad">1</span><button data-d="1" aria-label="More grown-ups">+</button></div></div>
 <div class="rowc"><b>Little fairies</b><small>Add each child’s first name</small>
 <div class="add"><input id="kd" placeholder="Child’s first name"><button id="ka" class="mini">Add</button></div><div class="chips" id="kc"></div></div>
 <label>Allergies or food notes <small>(optional)</small><input id="nt" placeholder="e.g. no nuts for Tolu"></label>
 <p class="err" id="er"></p><button class="btn" id="go">Send my RSVP</button></div></div>`);
 const draw=()=>{$('#kc').innerHTML=kids.map((k,i)=>`<span class="chip">${esc(k)}<button data-i="${i}" aria-label="Remove ${esc(k)}">×</button></span>`).join('')||'<span class="tiny">No little fairies added yet</span>';
  $('#kc').querySelectorAll('button').forEach(b=>b.onclick=()=>{kids.splice(+b.dataset.i,1);draw()})};draw();
 const addKid=()=>{const v=$('#kd').value.trim();if(v){kids.push(v);$('#kd').value='';draw();sparkle(6)}$('#kd').focus()};
 $('#ka').onclick=addKid;$('#kd').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();addKid()}};
 document.querySelectorAll('.step button').forEach(b=>b.onclick=()=>{adults=Math.max(1,Math.min(10,adults+ +b.dataset.d));$('#ad').textContent=adults});
 $('#go').onclick=async()=>{const pending=$('#kd').value.trim();if(pending){kids.push(pending);$('#kd').value='';draw()}
  const name=$('#nm').value.trim(),ph=$('#ph').value.trim();
  if(!name){$('#er').textContent='Please add your name.';$('#nm').focus();return}
  if(phoneN(ph).length<10){$('#er').textContent='Please add a WhatsApp number we can reach.';$('#ph').focus();return}
  $('#er').textContent='';busy($('#go'),true);const r=await api('rsvp',{name,phone:ph,adults,children:kids,notes:$('#nt').value.trim(),coming:true});busy($('#go'),false);
  if(!r.ok){$('#er').textContent=r.error;return}try{localStorage.fp_mine=r.code}catch(e){}sparkle(40);go('pass/'+r.code)}}
async function pass(code){render(`<div class="screen center"><div class="loading"><span class="spin dark"></span></div></div>`);
 const r=await api('pass',{code});if(!r.ok){render(`<div class="screen center"><div class="card"><h1 class="h2">Pass not found</h1><p class="lede">${esc(r.error)}</p><button class="btn" onclick="go('find')">Find my pass</button></div></div>`);return}
 const g=r.guest,e=r.event;
 if(!g.coming){render(`<div class="screen center"><div class="card"><div class="crest sm">${CREST}</div><h1 class="h2">We’ll miss you, ${esc(g.name.split(' ')[0])}</h1><p class="lede">Leave ${CFG.NAME} a wish instead? She’ll read every one on her birthday.</p><button class="btn" onclick="go('wish')">Make a wish</button></div></div>`);return}
 const map=e.map||('https://maps.google.com/?q='+encodeURIComponent(e.address));
 render(`<div class="screen">
 <div class="eyebrow c">You’re on the list</div><h1 class="h2 c">Meet your fairies</h1>
 <div class="pass"><div class="ptop"><div><div class="eyebrow light">Fairy Pass</div><div class="script light">${CFG.NAME}</div></div><div class="pfam"><small>Family No.</small><b>${g.no}</b></div></div>
 <div class="qr">${qrSvg(link(g.code))}<div class="code">${g.code}</div></div>
 <div class="who"><b>${esc(g.name)}</b><span>${g.adults} grown-up${g.adults>1?'s':''}</span></div>
 <div class="kids">${g.children.map(k=>`<div class="kid"><span class="wing">${MARK}</span><div><b>${esc(k.name)}</b><small>Fairy ${k.fairy}</small></div></div>`).join('')||'<p class="tiny light">No little fairies on this pass</p>'}</div>
 <div class="pdate">28 · 12 · 2026</div></div>
 <p class="tiny c">Show this pass at the gate. Every child collects a pair of wings.</p>
 <div class="card details"><div class="drow"><b>Where</b><span>${esc(e.address)}</span><a href="${map}" target="_blank" rel="noopener" class="mini">Open map</a></div>
 <div class="drow"><b>Time</b><span>${esc(e.time)}</span></div><div class="drow"><b>Parking</b><span>${esc(e.parking)}</span></div>
 <div class="drow"><b>At the gate</b><span>Show this pass for wings</span></div></div>
 <div class="actions"><a class="btn wa" href="https://wa.me/?text=${encodeURIComponent('My Fairy Pass for '+CFG.NAME+'’s Enchanted Fairyland: '+link(g.code))}" target="_blank" rel="noopener">Send my pass to WhatsApp</a>
 <button class="ghost" id="cal">Add to calendar</button><button class="ghost" onclick="go('wish')">Make a wish for ${CFG.NAME}</button>
 <button class="ghost" onclick="go('rsvp-edit/${g.code}')">Change my RSVP</button></div></div>`);
 $('#cal').onclick=()=>{const ics=['BEGIN:VCALENDAR','VERSION:2.0','BEGIN:VEVENT','UID:'+g.code+'@fairypost','DTSTART;VALUE=DATE:'+CFG.DATE_ISO,'SUMMARY:'+CFG.NAME+'’s Enchanted Fairyland','LOCATION:'+e.address,'DESCRIPTION:Fairy Pass: '+link(g.code),'END:VEVENT','END:VCALENDAR'].join('\r\n');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([ics],{type:'text/calendar'}));a.download='Fairyland.ics';a.click()}}
async function rsvpEdit(code){const r=await api('pass',{code});if(!r.ok){go('find');return}const g=r.guest;rsvp();
 $('#nm').value=g.name;$('#ph').value=g.phone;$('#nt').value=g.notes||'';
 let n=g.adults;$('#ad').textContent=n;document.querySelectorAll('.step button').forEach(b=>b.click&&0);
 // preload kids by simulating adds
 g.children.forEach(k=>{$('#kd').value=k.name;$('#ka').click()});
 for(let i=1;i<n;i++)document.querySelector('.step button[data-d="1"]').click()}
function decline(){render(`<div class="screen"><a class="back" href="#invite">‹ The letter</a><div class="card"><div class="eyebrow">Sadly, we can’t come</div><h1 class="h2">We’ll miss you</h1>
 <label>Your name<input id="nm" autocomplete="name"></label><label>WhatsApp number<input id="ph" inputmode="tel"></label><p class="err" id="er"></p>
 <button class="btn" id="go">Send my reply</button></div></div>`);
 $('#go').onclick=async()=>{const name=$('#nm').value.trim(),ph=$('#ph').value.trim();if(!name||phoneN(ph).length<10){$('#er').textContent='Please add your name and WhatsApp number.';return}
  busy($('#go'),true);const r=await api('rsvp',{name,phone:ph,adults:0,children:[],coming:false});busy($('#go'),false);if(!r.ok){$('#er').textContent=r.error;return}
  try{localStorage.fp_name=name}catch(e){}go('wish')}}
function find(){render(`<div class="screen"><a class="back" href="#">‹ Back</a><div class="card"><div class="eyebrow">Find my pass</div><h1 class="h2">Already replied?</h1>
 <label>The WhatsApp number you used<input id="ph" inputmode="tel" placeholder="0803 000 0000"></label><p class="err" id="er"></p><button class="btn" id="go">Show my pass</button></div></div>`);
 $('#go').onclick=async()=>{busy($('#go'),true);const r=await api('find',{phone:$('#ph').value});busy($('#go'),false);if(!r.ok){$('#er').textContent=r.error;return}go('pass/'+r.code)}}
function wish(){let nm='';try{nm=localStorage.fp_name||''}catch(e){}
 const ideas=[`May your wings always carry you somewhere beautiful, ${CFG.NAME}. Happy fifth!`,'I wish you a cake as big as a castle.','Five years of sunshine. Here’s to many more magical ones.'];
 render(`<div class="screen"><a class="back" href="#">‹ Fairyland</a><div class="card"><div class="eyebrow">The Wishing Well</div><h1 class="h2">Make a wish for ${CFG.NAME}</h1>
 <p class="lede">On her birthday the wishes rise out of the Wishing Well, and the family keeps every one.</p>
 <label>Your name<input id="nm" value="${esc(nm)}"></label><label>Your wish<textarea id="ms" rows="4" placeholder="Write a few words…"></textarea></label>
 <div class="chips ideas">${ideas.map(i=>`<button class="chip idea">${esc(i)}</button>`).join('')}</div><p class="err" id="er"></p>
 <button class="btn" id="go">Drop it in the well</button></div></div>`);
 document.querySelectorAll('.idea').forEach(b=>b.onclick=()=>{$('#ms').value=b.textContent});
 $('#go').onclick=async()=>{const msg=$('#ms').value.trim();if(!msg){$('#er').textContent='Write a few words for your wish.';return}busy($('#go'),true);const r=await api('wish',{name:$('#nm').value.trim(),msg});busy($('#go'),false);
  if(!r.ok){$('#er').textContent=r.error;return}sparkle(50);
  render(`<div class="screen center"><div class="well">✦</div><h1 class="h2">Your wish is in the well</h1><p class="lede">${CFG.NAME} will read it on her birthday.</p><button class="btn" onclick="go('')">Back to fairyland</button></div>`)}}
/* ---------- gate (ushers) ---------- */
let PIN='',scanner=null;
async function gateScreen(){try{PIN=sessionStorage.fp_pin||''}catch(e){}
 if(!PIN){render(`<div class="screen center"><div class="card"><div class="eyebrow">Gate</div><h1 class="h2">Usher sign-in</h1><label>Gate PIN<input id="pin" inputmode="numeric" type="password"></label><p class="err" id="er"></p><button class="btn" id="go">Open the gate</button></div></div>`,'gate');
  $('#go').onclick=async()=>{const p=$('#pin').value.trim();const r=await api('gate',{pin:p,q:''});if(!r.ok){$('#er').textContent=r.error;return}PIN=p;try{sessionStorage.fp_pin=p}catch(e){}gateScreen()};return}
 render(`<div class="screen gatep"><div class="gtop"><div><div class="eyebrow">Gate</div><h1 class="h2">Check-in</h1></div><button class="mini" id="out">Sign out</button></div>
 <div class="stats" id="st"></div>
 <button class="btn" id="scan">Scan a Fairy Pass</button><div id="reader"></div>
 <div class="add search"><input id="q" placeholder="Or type a code, name, phone or family no."><button class="mini" id="sq">Search</button></div>
 <div id="res"></div></div>`,'gate');
 $('#out').onclick=()=>{try{sessionStorage.removeItem('fp_pin')}catch(e){}PIN='';stopScan();gateScreen()};
 const s=await api('gate',{pin:PIN,q:''});if(s.ok)drawStats(s.stats);
 $('#scan').onclick=startScan;$('#sq').onclick=()=>search($('#q').value);$('#q').onkeydown=e=>{if(e.key==='Enter')search($('#q').value)}}
function drawStats(s){const el=$('#st');if(el)el.innerHTML=`<div><b>${s.kidsIn}<i>/${s.kids}</i></b><small>Little fairies in</small></div><div><b>${s.adultsIn}<i>/${s.adults}</i></b><small>Grown-ups in</small></div><div><b>${s.families}</b><small>Families</small></div>`}
async function startScan(){if(typeof Html5Qrcode==='undefined'){toast('Scanner unavailable, use search');return}
 if(scanner){stopScan();return}$('#scan').textContent='Stop scanning';scanner=new Html5Qrcode('reader');
 try{await scanner.start({facingMode:'environment'},{fps:10,qrbox:230},txt=>{const m=String(txt).match(/pass\/([A-Z0-9]{6})/)||String(txt).match(/^([A-Z0-9]{6})$/);if(m){stopScan();search(m[1])}},()=>{})}
 catch(e){toast('Allow camera access, or use search');stopScan()}}
function stopScan(){if(scanner){scanner.stop().catch(()=>{}).finally(()=>{try{scanner.clear()}catch(e){}scanner=null})}const b=$('#scan');if(b)b.textContent='Scan a Fairy Pass'}
async function search(q){q=String(q||'').trim();if(!q)return;$('#res').innerHTML='<div class="loading"><span class="spin dark"></span></div>';
 const r=await api('gate',{pin:PIN,q});if(!r.ok){$('#res').innerHTML=`<p class="err">${esc(r.error)}</p>`;return}drawStats(r.stats);
 if(!r.list.length){$('#res').innerHTML='<p class="err">No pass found. Check the code or try their phone number.</p>';return}
 if(r.list.length===1)return famCard(r.list[0]);
 $('#res').innerHTML=r.list.map((g,i)=>`<button class="pick" data-i="${i}"><b>${esc(g.name)}</b><span>No. ${g.no} · ${g.children.length} fairies</span></button>`).join('');
 document.querySelectorAll('.pick').forEach(b=>b.onclick=()=>famCard(r.list[+b.dataset.i]))}
function famCard(g){let kidsIn=new Set(g.childrenIn.length?g.childrenIn:g.children.map(k=>k.name)),ad=g.adultsIn||g.adults;
 const was=!!g.arrivedAt;
 $('#res').innerHTML=`<div class="card fcard ${g.coming?'':'no'}">${was?'<div class="badge">Already checked in · update below</div>':''}${g.coming?'':'<div class="badge red">Replied: can’t come</div>'}
 <div class="famno"><small>Family No.</small><b>${g.no}</b><span>Write this on every wristband</span></div>
 <h2 class="h2">${esc(g.name)}</h2>${g.notes?`<div class="note">⚠ ${esc(g.notes)}</div>`:''}
 <div class="kidsel">${g.children.map(k=>`<button class="kt ${kidsIn.has(k.name)?'on':''}" data-n="${esc(k.name)}"><b>${esc(k.name)}</b><small>Fairy ${k.fairy}</small></button>`).join('')||'<p class="tiny">No children on this pass</p>'}</div>
 <div class="row"><div><b>Grown-ups arriving</b><small>${g.adults} on the RSVP</small></div><div class="step"><button data-d="-1">−</button><span id="gad">${ad}</span><button data-d="1">+</button></div></div>
 <button class="btn ok" id="ci">${was?'Update check-in':'Check them in'}</button></div>`;
 document.querySelectorAll('.kt').forEach(b=>b.onclick=()=>{const n=b.dataset.n;kidsIn.has(n)?kidsIn.delete(n):kidsIn.add(n);b.classList.toggle('on')});
 document.querySelectorAll('.fcard .step button').forEach(b=>b.onclick=()=>{ad=Math.max(0,Math.min(20,ad+ +b.dataset.d));$('#gad').textContent=ad});
 $('#ci').onclick=async()=>{busy($('#ci'),true);const r=await api('checkin',{pin:PIN,code:g.code,adults:ad,kids:[...kidsIn]});busy($('#ci'),false);
  if(!r.ok){toast(r.error);return}drawStats(r.stats);sparkle(20);$('#res').innerHTML=`<div class="card done"><div class="tick">✓</div><h2 class="h2">Welcome, ${esc(g.name.split(' ')[0])}!</h2><p class="lede">${kidsIn.size} little ${kidsIn.size===1?'fairy':'fairies'} and ${ad} grown-up${ad===1?'':'s'} in. Wristbands: No. ${g.no}</p></div>`;$('#q').value='';
  setTimeout(()=>{if($('.done'))$('#res').innerHTML=''},4000)}}
/* ---------- family room ---------- */
let KEY='',FAM=null,tab='guests',timer=null;
async function familyScreen(){try{KEY=sessionStorage.fp_key||''}catch(e){}
 if(!KEY){render(`<div class="screen center"><div class="card"><div class="crest sm">${CREST}</div><div class="eyebrow">Family Room</div><h1 class="h2">For ${CFG.FAMILY}</h1><p class="lede">RSVPs, food notes, wishes and arrivals in one place.</p><label>Family passkey<input id="k" type="password"></label><p class="err" id="er"></p><button class="btn" id="go">Open the Family Room</button></div></div>`,'fam');
  $('#go').onclick=async()=>{const k=$('#k').value.trim();const r=await api('family',{key:k});if(!r.ok){$('#er').textContent=r.error;return}KEY=k;try{sessionStorage.fp_key=k}catch(e){}FAM=r;drawFamily()};return}
 const r=await api('family',{key:KEY});if(!r.ok){try{sessionStorage.removeItem('fp_key')}catch(e){}KEY='';return familyScreen()}FAM=r;drawFamily();
 clearInterval(timer);timer=setInterval(async()=>{if(!location.hash.startsWith('#family')){clearInterval(timer);return}const x=await api('family',{key:KEY});if(x.ok){FAM=x;drawFamily(true)}},20000)}
function wa(g,kind){const e=FAM.event,f=g.name.split(' ')[0],n=CFG.NAME;const T={
 pass:`Thank you, ${f}! Your Fairy Pass is here: ${link(g.code)}. The fairyland is at ${e.address}, from ${e.time}. Show your pass at the gate and wings will be waiting.`,
 remind:`Three sleeps until ${n}’s Enchanted Fairyland! Keep your Fairy Pass ready: ${link(g.code)}. See you at ${e.address} from ${e.time}.`,
 today:`Today’s the day! The fairyland opens at ${e.time}. ${e.parking}. Bring your Fairy Pass for wings: ${link(g.code)}`,
 thanks:`Thank you for flying into ${n}’s fairyland. Your wishes and photos are safe with the family.`};return 'https://wa.me/'+g.phone+'?text='+encodeURIComponent(T[kind])}
function drawFamily(soft){const s=FAM.stats,G=FAM.guests;
 const tabs=[['guests','Guests'],['food','Food notes'],['wishes','Wishes'],['arrivals','Arrivals']];
 let body='';
 if(tab==='guests')body=G.length?G.map(g=>`<div class="gl ${g.coming?'':'no'}"><div class="gm"><b>${esc(g.name)}</b><small>No. ${g.no} · ${g.coming?`${g.children.length} fairies · ${g.adults} grown-ups`:'Can’t come'}${g.arrivedAt?' · <em>Arrived</em>':''}</small>${g.children.length?`<small>${g.children.map(k=>esc(k.name)).join(', ')}</small>`:''}</div>
  ${g.coming?`<div class="wab"><a href="${wa(g,'pass')}" target="_blank" rel="noopener">Pass</a><a href="${wa(g,'remind')}" target="_blank" rel="noopener">Reminder</a><a href="${wa(g,'today')}" target="_blank" rel="noopener">Today</a><a href="${wa(g,'thanks')}" target="_blank" rel="noopener">Thanks</a></div>`:''}</div>`).join(''):'<p class="tiny c">No RSVPs yet.</p>';
 if(tab==='food'){const f=G.filter(g=>g.coming&&g.notes);body=f.length?f.map(g=>`<div class="gl"><div class="gm"><b>${esc(g.name)}</b><small>${esc(g.notes)}</small></div></div>`).join(''):'<p class="tiny c">No food notes yet.</p>'}
 if(tab==='wishes')body=FAM.wishes.length?FAM.wishes.map(w=>`<div class="wishc"><p>“${esc(w.msg)}”</p><small>${esc(w.name)}</small></div>`).join(''):'<p class="tiny c">No wishes yet.</p>';
 if(tab==='arrivals'){const a=G.filter(g=>g.arrivedAt);body=a.length?a.map(g=>`<div class="gl"><div class="gm"><b>${esc(g.name)}</b><small>No. ${g.no} · ${g.childrenIn.length} fairies · ${g.adultsIn} grown-ups in</small></div></div>`).join(''):'<p class="tiny c">No arrivals yet.</p>'}
 render(`<div class="screen famroom"><div class="gtop"><div><div class="eyebrow">Family Room</div><h1 class="h2">${CFG.NAME}’s fairyland</h1></div><button class="mini" id="csv">Download list</button></div>
 <div class="stats four"><div><b>${s.families}</b><small>Families coming</small></div><div><b>${s.kids}</b><small>Little fairies</small></div><div><b>${s.adults}</b><small>Grown-ups</small></div><div><b>${s.kidsIn+s.adultsIn}</b><small>Arrived</small></div></div>
 <div class="tabs">${tabs.map(([k,l])=>`<button class="${tab===k?'on':''}" data-t="${k}">${l}${k==='wishes'?` <i>${FAM.wishes.length}</i>`:''}</button>`).join('')}</div>
 <div class="list">${body}</div><p class="tiny c">Tap a WhatsApp button to send that message from your phone. Updates every 20 seconds.</p></div>`,'fam',!!soft);
 document.querySelectorAll('.tabs button').forEach(b=>b.onclick=()=>{tab=b.dataset.t;drawFamily(true)});
 $('#csv').onclick=()=>{const rows=[['Family No','Name','Phone','Coming','Grown-ups','Children','Food notes','Arrived','Children in','Grown-ups in'],...G.map(g=>[g.no,g.name,g.phone,g.coming?'Yes':'No',g.adults,g.children.map(k=>k.name).join('; '),g.notes,g.arrivedAt?'Yes':'',g.childrenIn.join('; '),g.adultsIn])];
  const csv=rows.map(r=>r.map(x=>'"'+String(x??'').replace(/"/g,'""')+'"').join(',')).join('\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='Fairyland_guests.csv';a.click()}}
/* ---------- router ---------- */
function route(){stopScan&&scanner&&stopScan();const h=decodeURIComponent(location.hash.slice(1));
 if(!CFG.API_URL)$('#demo').style.display='block';
 if(h.startsWith('pass/'))return pass(h.slice(5));
 if(h.startsWith('rsvp-edit/'))return rsvpEdit(h.slice(10));
 ({'':letter,invite,rsvp,decline,find,wish,gate:gateScreen,family:familyScreen}[h]||letter)()}
window.addEventListener('hashchange',route);route();
