(function(){
'use strict';
// Send endpoint (FormSubmit AJAX). Switched to the hashed alias once activated.
var ENDPOINT='https://formsubmit.co/ajax/af2c4c4b9618f4ef2854c45a8cecaac0';
var LS_TICKETS='malee_rr_tickets_v1', LS_DRAFT='malee_rr_draft_v1';
var CH="researcher's choice";
var $=function(id){return document.getElementById(id)};
var q=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var STD=['landscape','size','growth','channel','distributors','competitors','pricing'];

function bkkDate(){
  var p=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Bangkok',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
  return p.replace(/-/g,'');
}
function bkkStamp(){
  return new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Bangkok',dateStyle:'medium',timeStyle:'short',hour12:false}).format(new Date())+' (Bangkok, UTC+7)';
}
function ticketNo(){
  var A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',b=new Uint8Array(4),s='';
  crypto.getRandomValues(b);
  for(var i=0;i<4;i++)s+=A[b[i]%A.length];
  return 'RR-'+bkkDate()+'-'+s;
}
function val(id){return ($(id).value||'').trim()}
function checked(name){return q('input[name="'+name+'"]:checked').map(function(i){return i.value})}
function countryList(){
  var a=checked('country');
  val('countryOther').split(',').forEach(function(x){x=x.trim();if(x&&a.indexOf(x)<0)a.push(x)});
  return a;
}
function catList(){
  var a=checked('cat');
  var o=val('catOther');
  if(o){ a=a.filter(function(x){return x!=='Other'}); a.push('Other: '+o); }
  return a;
}
function scopeItems(){
  return q('input[name="scope"]:checked').map(function(i){
    var l=i.parentNode; return {t:l.querySelector('b').textContent,d:l.querySelector('small').textContent};
  });
}
function or(v){return v&&String(v).length?v:CH}
function collect(){
  return {
    name:val('name'),email:val('email'),team:val('team'),due:val('due'),
    urgency:(q('input[name="urgency"]:checked')[0]||{}).value||'normal',
    countries:countryList(),region:val('region'),tier:val('tier'),
    cats:catList(),scope:scopeItems(),
    products:val('products'),question:val('question'),
    depth:val('depth'),lang:val('lang'),audience:val('audience'),ref:val('ref'),notes:val('notes')
  };
}
function brief(t,d,when){
  var L=[];
  L.push('TO: Super Researcher');
  L.push('FROM: Malee Research Request intake (ticket '+t+')');
  L.push('SUBMITTED: '+when);
  L.push('');
  L.push('WHAT TO DO NOW (vetting step only)');
  L.push('Do NOT start the research yet. Read this request and reply to Piya with a short summary: what was asked, the scope you propose, your assumptions, any open questions, the expected output and a time estimate. Research starts only after Piya approves your summary.');
  L.push('');
  L.push('WORKFLOW AFTER APPROVAL');
  L.push('1. Do the research, with every figure sourced and dated.');
  L.push('2. Send the draft through the Crosscheck bot before anything goes to Piya.');
  L.push('3. Deliver one final PDF in the Malee minimal white template (Inter font, white space, soft cards, blue/green/yellow accents).');
  L.push('');
  L.push('REQUESTER');
  L.push('Name: '+d.name);
  L.push('Email: '+d.email);
  L.push('Team / department: '+or(d.team));
  L.push('Urgency: '+d.urgency);
  L.push('Desired due date: '+or(d.due));
  L.push('');
  L.push('MARKET');
  L.push('Countries: '+or(d.countries.join(', ')));
  L.push('Region: '+or(d.region));
  L.push('City tier: '+or(d.tier));
  L.push('');
  L.push('CATEGORIES');
  L.push(or(d.cats.join(', ')));
  L.push('');
  L.push('RESEARCH SCOPE');
  if(d.scope.length){ d.scope.forEach(function(s){L.push('- '+s.t+': '+s.d)}); }
  else L.push("Scope: "+CH+" (propose a suitable scope in your summary)");
  L.push('');
  L.push('MALEE CONTEXT');
  L.push('Malee products / brands: '+or(d.products));
  L.push('Business question / decision: '+or(d.question));
  L.push('');
  L.push('OUTPUT');
  L.push('Depth: '+or(d.depth));
  L.push('Language: '+or(d.lang));
  L.push('Audience: '+or(d.audience));
  L.push('Reference example: '+or(d.ref));
  L.push('Notes: '+or(d.notes));
  L.push('');
  L.push('Anything marked "'+CH+'" is yours to decide so the paper is as useful as possible. Use public, citable sources only and flag any gaps rather than guessing.');
  return L.join('\n');
}
function subjectOf(t,d){
  return '[Malee Research Request] '+t+' \u2013 '+or(d.countries.join(', '))+' \u2013 '+or(d.cats.join(', '));
}

// ---- tickets list
function getTickets(){try{return JSON.parse(localStorage.getItem(LS_TICKETS)||'[]')}catch(e){return[]}}
function addTicket(x){var a=getTickets();a.unshift(x);try{localStorage.setItem(LS_TICKETS,JSON.stringify(a.slice(0,50)))}catch(e){}}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function renderTickets(){
  var a=getTickets();
  var h=a.map(function(x){return '<div class="tk"><div><b>'+esc(x.t)+'</b><small>'+esc(x.when)+' \u00b7 '+esc(x.c||'')+(x.k?' \u00b7 '+esc(x.k):'')+'</small></div><span class="pill">Sent for vetting</span></div>'}).join('');
  [['mine','mineList'],['mine2','mineList2']].forEach(function(p){
    $(p[0]).hidden=!a.length; $(p[1]).innerHTML=h;
  });
}

// ---- draft (keeps form data across reloads)
function saveDraft(){
  var o={};
  q('#rrForm input[type=text],#rrForm input[type=email],#rrForm input[type=date],#rrForm select,#rrForm textarea').forEach(function(e){if(e.id&&e.id!=='honey')o[e.id]=e.value});
  o._c=checked('country');o._k=checked('cat');o._s=checked('scope');o._u=(q('input[name="urgency"]:checked')[0]||{}).value;
  try{localStorage.setItem(LS_DRAFT,JSON.stringify(o))}catch(e){}
}
function loadDraft(){
  var o;try{o=JSON.parse(localStorage.getItem(LS_DRAFT)||'null')}catch(e){}
  if(!o)return;
  Object.keys(o).forEach(function(k){if(k[0]!=='_'&&$(k))$(k).value=o[k]});
  var set=function(n,arr){q('input[name="'+n+'"]').forEach(function(i){i.checked=(arr||[]).indexOf(i.value)>=0})};
  set('country',o._c);set('cat',o._k);set('scope',o._s);
  if(o._u)q('input[name="urgency"]').forEach(function(i){i.checked=i.value===o._u});
}
function clearForm(){
  $('rrForm').reset(); try{localStorage.removeItem(LS_DRAFT)}catch(e){}
}

// ---- UI
function alertBox(html){$('alerts').innerHTML=html}
function showDone(t){
  $('ticketNo').textContent=t;
  $('formView').hidden=true;$('doneView').hidden=false;
  window.scrollTo({top:0,behavior:'smooth'});
}
var pending=null; // ticket kept stable across retries
function submit(ev){
  if(ev)ev.preventDefault();
  alertBox('');
  q('.bad').forEach(function(e){e.classList.remove('bad')});
  var d=collect(),errs=[];
  if(!d.name){errs.push('your name');$('name').classList.add('bad')}
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(d.email)){errs.push('a valid email');$('email').classList.add('bad')}
  if(!d.countries.length&&!d.cats.length)errs.push('at least one country or category');
  if(errs.length){
    alertBox('<div class="alert err" role="alert">Please add '+errs.join(', ')+'.</div>');
    var f=q('.bad')[0];(f||$('alerts')).scrollIntoView({behavior:'smooth',block:'center'});
    return;
  }
  if(val('honey')){ showDone('RR-'+bkkDate()+'-'+'0000'); return; } // bot: pretend success, send nothing
  var btn=$('submitBtn');btn.disabled=true;btn.textContent='Sending…';
  var t=(pending&&pending.sig===JSON.stringify(d))?pending.t:ticketNo();
  pending={t:t,sig:JSON.stringify(d)};
  var when=bkkStamp(), b=brief(t,d,when);
  var payload={
    _subject:subjectOf(t,d),_template:'box',_captcha:'false',_honey:'',
    Ticket:t,Submitted:when,
    Requester:d.name,Requester_email:d.email,Team:or(d.team),Urgency:d.urgency,Due_date:or(d.due),
    Countries:or(d.countries.join(', ')),Categories:or(d.cats.join(', ')),
    Research_brief:b
  };
  payload.email=d.email; payload.name=d.name; // reply-to / sender
  var ctl=new AbortController(),to=setTimeout(function(){ctl.abort()},25000);
  fetch(ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(payload),signal:ctl.signal})
  .then(function(r){return r.json().catch(function(){return{}}).then(function(j){return{ok:r.ok,j:j}})})
  .then(function(x){
    clearTimeout(to);
    var okv=x.ok&&(x.j.success===true||x.j.success==='true');
    if(!okv)throw new Error((x.j&&x.j.message)||'The mail service did not accept the request');
    addTicket({t:t,when:when,c:or(d.countries.join(', ')),k:or(d.cats.join(', '))});
    renderTickets();pending=null;clearForm();
    btn.disabled=false;btn.textContent='Submit request';
    showDone(t);
  })
  .catch(function(e){
    clearTimeout(to);
    btn.disabled=false;btn.textContent='Submit request';
    alertBox('<div class="alert err" role="alert"><b>We could not send your request.</b> Nothing was lost: your answers are still in the form. Check your connection and try again.<br><button type="button" class="btn sm" id="retryBtn">Try again</button></div>');
    $('retryBtn').onclick=function(){submit()};
    $('alerts').scrollIntoView({behavior:'smooth',block:'center'});
    if(window.console)console.warn('send failed',e&&e.message);
  });
}

document.addEventListener('DOMContentLoaded',init);
if(document.readyState!=='loading')init();
var inited=false;
function init(){
  if(inited)return;inited=true;
  loadDraft();renderTickets();
  $('rrForm').addEventListener('submit',submit);
  $('rrForm').addEventListener('input',saveDraft);$('rrForm').addEventListener('change',saveDraft);
  $('scopeStd').onclick=function(){q('input[name="scope"]').forEach(function(i){i.checked=STD.indexOf(i.value)>=0});saveDraft()};
  $('scopeAll').onclick=function(){q('input[name="scope"]').forEach(function(i){i.checked=true});saveDraft()};
  $('scopeNone').onclick=function(){q('input[name="scope"]').forEach(function(i){i.checked=false});saveDraft()};
  $('copyBtn').onclick=function(){
    var t=$('ticketNo').textContent,b=$('copyBtn');
    var done=function(){b.textContent='Copied \u2713';setTimeout(function(){b.textContent='Copy ticket number'},1800)};
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(done,function(){fb(t);done()});else{fb(t);done()}
  };
  function fb(t){var a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();try{document.execCommand('copy')}catch(e){}document.body.removeChild(a)}
  $('newBtn').onclick=function(){$('doneView').hidden=true;$('formView').hidden=false;window.scrollTo({top:0})};
}
})();
