(function(){
'use strict';
var P=window.MALEE_PRODUCTS, CAT_NAMES={coco:['Coconut Water','น้ำมะพร้าว'],fj:['Fruit Juice','น้ำผลไม้'],cf:['Canned Fruit','ผลไม้กระป๋อง']};
var ALL=[].concat(P.coco.map(function(p){p.cat='coco';return p}),P.fj.map(function(p){p.cat='fj';return p}),P.cf.map(function(p){p.cat='cf';return p}));
var BYID={};ALL.forEach(function(p){BYID[p.id]=p});
var MOTIFS=[['confetti','Confetti','คอนเฟตตี'],['stars and sparkles','Stars / sparkles','ดาว / ประกาย'],['sunburst rays','Sunburst rays','แสงพุ่ง'],['halftone dots','Halftone dots','ลายจุดฮาล์ฟโทน'],['snowflakes','Snowflakes','เกล็ดหิมะ'],['gift boxes','Gift boxes','กล่องของขวัญ'],['fireworks','Fireworks','พลุ'],['water splash','Water splash','น้ำกระเซ็น'],['flowers','Flowers','ดอกไม้'],['lanterns','Lanterns','โคมไฟ'],['gold coins','Gold coins','เหรียญทอง'],['palm leaves','Palm leaves','ใบมะพร้าว'],['fruit slices','Fruit slices','ผลไม้หั่น'],['coconut halves','Coconut halves','มะพร้าวผ่าซีก'],['crescent moon and stars','Crescent + stars','จันทร์เสี้ยว + ดาว'],['doodles','Doodles','ลายเส้นดูเดิล']];
var CHANNELS=[['7-Eleven','7-Eleven','7-Eleven'],["Lotus's","Lotus's","โลตัส"],['Big C','Big C','บิ๊กซี'],['Tops','Tops','ท็อปส์'],['Makro','Makro','แม็คโคร'],['CJ','CJ','CJ'],['Shopee','Shopee','Shopee'],['Lazada','Lazada','Lazada'],['TikTok Shop','TikTok Shop','TikTok Shop'],['modern trade','Modern trade','โมเดิร์นเทรด'],['online','Online','ออนไลน์']];
var HASH=[['#Malee','#Malee','#Malee'],['#MaleeCoco','#MaleeCoco','#MaleeCoco'],['#มาลี','#มาลี','#มาลี'],['#MaleeJuice','#MaleeJuice','#MaleeJuice']];
var DEF_KEYS=['name','category','ratio','length','nScenes','style','occasion','occasionCustom','palette','c1','c2','c3','motifsCustom','lang','cta','ctaTh','endCard','endCardTh','price','promo','promoDetail','promoStart','promoEnd','channelCustom','music','tempo','bpm','genre','sfx','vo','transition','logo','hashCustom','notes'];
function blank(){var s={autoSplit:true,uiLang:'en',products:[],motifs:[],channels:[],hashtags:[],scenes:[]};DEF_KEYS.forEach(function(k){s[k]=''});s.c1='#ff7a00';s.c2='#0b4f3a';s.c3='#fffdf7';return s}
var S=blank();
var $=function(q,r){return (r||document).querySelector(q)},$$=function(q,r){return Array.prototype.slice.call((r||document).querySelectorAll(q))};
function esc(t){return String(t==null?'':t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
/* ---- i18n ---- */
function i18n(){
  ['.top','nav.tabs','main','.mbar','footer'].forEach(function(q){var el=$(q);var h=el.innerHTML;
    h=h.replace(/<option([^>]*)>\[\[([^|\]]*)\|([^\]]*)\]\]<\/option>/g,function(m,a,e,t){return '<option'+a+' data-en="'+esc(e)+'" data-th="'+esc(t)+'">'+esc(e)+'</option>'});
    h=h.replace(/\[\[([^|\]]*)\|([^\]]*)\]\]/g,function(m,e,t){return '<span class="i" data-en="'+esc(e)+'" data-th="'+esc(t)+'">'+esc(e)+'</span>'});
    el.innerHTML=h;});
}
function applyUiLang(){
  var th=S.uiLang==='th';document.documentElement.lang=th?'th':'en';
  $$('.i,option[data-en]').forEach(function(e){e.textContent=th?e.getAttribute('data-th'):e.getAttribute('data-en')});
  $$('[data-ph]').forEach(function(e){var p=e.getAttribute('data-ph').split('|');e.placeholder=th?p[1]:p[0]});
  $('#uiEn').classList.toggle('on',!th);$('#uiTh').classList.toggle('on',th);
  buildChips();buildPickers();renderScenes();refreshPresets();update();
}
/* ---- chips ---- */
function buildChips(){
  var th=S.uiLang==='th';
  var sets={motifs:MOTIFS,channels:CHANNELS,hashtags:HASH};
  $$('[data-chips]').forEach(function(box){var k=box.getAttribute('data-chips');box.innerHTML='';
    sets[k].forEach(function(o){var b=document.createElement('button');b.type='button';b.className='chip'+(S[k].indexOf(o[0])>-1?' on':'');b.textContent=th?o[2]:o[1];
      b.onclick=function(){var i=S[k].indexOf(o[0]);if(i>-1)S[k].splice(i,1);else S[k].push(o[0]);b.classList.toggle('on');update()};box.appendChild(b)});});
}
/* ---- product picker ---- */
function pname(p){var th=S.uiLang==='th';return (th?p.th:p.en)}
function psize(p){return p.size+(p.fmt?' '+(S.uiLang==='th'?p.fmtTh:p.fmt):'')}
function makePicker(host,getSel,setSel){
  var th=S.uiLang==='th';host.innerHTML='';
  var sel=document.createElement('div');sel.className='sel';host.appendChild(sel);
  var d=document.createElement('details');d.className='pk';
  var sm=document.createElement('summary');sm.textContent=th?'+ เลือกสินค้า':'+ Choose products';d.appendChild(sm);
  var body=document.createElement('div');body.className='pkbody';
  var q=document.createElement('input');q.type='text';q.placeholder=th?'ค้นหา…':'Search…';body.appendChild(q);
  var g=document.createElement('div');g.className='pgrid';body.appendChild(g);d.appendChild(body);host.appendChild(d);
  function draw(){
    var cur=getSel();sel.innerHTML='';
    cur.forEach(function(id){var p=BYID[id];if(!p)return;var s=document.createElement('span');s.innerHTML='<img src="'+p.thumb+'" alt=""> '+esc(pname(p))+' · '+esc(p.size);var x=document.createElement('button');x.type='button';x.textContent='×';x.setAttribute('aria-label','Remove');x.onclick=function(){setSel(getSel().filter(function(i){return i!==id}));draw();update()};s.appendChild(x);sel.appendChild(s)});
    var term=q.value.trim().toLowerCase();g.innerHTML='';
    ALL.filter(function(p){return (!S.category||p.cat===S.category)&&(!term||(p.en+' '+p.th+' '+p.line+' '+p.id).toLowerCase().indexOf(term)>-1)}).forEach(function(p){
      var b=document.createElement('button');b.type='button';b.className='pi'+(cur.indexOf(p.id)>-1?' on':'');
      b.innerHTML='<img loading="lazy" src="'+p.thumb+'" alt=""><b>'+esc(pname(p))+'</b><small>'+esc((th&&p.lineTh)?p.lineTh:p.line)+' · '+esc(psize(p))+'</small>';
      b.onclick=function(){var c=getSel().slice(),i=c.indexOf(p.id);if(i>-1)c.splice(i,1);else c.push(p.id);setSel(c);draw();update()};g.appendChild(b)});
  }
  q.oninput=draw;draw();host._redraw=draw;
}
function buildPickers(){makePicker($('#pickGlobal'),function(){return S.products},function(v){S.products=v})}
/* ---- scenes ---- */
function split(){
  var n=parseInt(S.nScenes,10),L=parseFloat(S.length);if(!n||!L||!S.autoSplit)return;
  var units=Math.round(L*2),base=Math.floor(units/n),rem=units-base*n;
  for(var i=0;i<n;i++)S.scenes[i].dur=String((base+(i<rem?1:0))/2);
}
function ensureScenes(){
  var n=parseInt(S.nScenes,10)||0;
  while(S.scenes.length<n)S.scenes.push({products:[],h:'',hTh:'',s:'',sTh:'',price:'',dur:'',note:''});
  S.scenes.length=n;split();
}
function showLang(){return S.lang||'bi'}
function renderScenes(){
  ensureScenes();var th=S.uiLang==='th',host=$('#scenes');host.innerHTML='';var n=S.scenes.length;
  $('#sceneHint').textContent=n?(th?'กรอกเฉพาะที่ต้องการ ช่องที่ว่างให้ผู้เรนเดอร์เลือกเอง':'Fill only what you want. Blank fields are left to the renderer.'):(th?'ยังไม่ได้เลือกจำนวนซีน ผู้เรนเดอร์จะเลือกจำนวนซีนและเวลาเอง เลือกจำนวนซีนในหัวข้อ "รูปแบบวิดีโอ" หากต้องการกำหนดเอง':'No scene count chosen, so the renderer decides scene count and timing. Pick a number under Format to plan scenes yourself.');
  S.scenes.forEach(function(sc,i){
    var c=document.createElement('div');c.className='scene';var L=showLang();
    var h='<h3><span>'+(th?'ซีน ':'Scene ')+(i+1)+'</span><span class="dur">'+(th?'เวลา (วินาที)':'Duration (s)')+' <input type="number" min="0" step="0.5" data-f="dur" value="'+esc(sc.dur)+'" placeholder="'+(th?'เลือกเอง':'your choice')+'"></span></h3>';
    h+='<div class="row2">';
    if(L!=='th')h+='<label>'+(th?'พาดหัว (EN)':'Headline (EN)')+'<input type="text" data-f="h" value="'+esc(sc.h)+'"></label><label>'+(th?'บรรทัดรอง (EN)':'Subline (EN)')+'<input type="text" data-f="s" value="'+esc(sc.s)+'"></label>';
    if(L!=='en')h+='<label>'+(th?'พาดหัว (ไทย)':'Headline (TH)')+'<input type="text" data-f="hTh" value="'+esc(sc.hTh)+'"></label><label>'+(th?'บรรทัดรอง (ไทย)':'Subline (TH)')+'<input type="text" data-f="sTh" value="'+esc(sc.sTh)+'"></label>';
    h+='</div><label>'+(th?'ราคา / โปรโมชันของซีนนี้ (ไม่บังคับ)':'Price / promo line for this scene (optional)')+'<input type="text" data-f="price" value="'+esc(sc.price)+'"></label>';
    h+='<label>'+(th?'สินค้าในซีนนี้':'Products in this scene')+'</label><div class="spick"></div>';
    h+='<label>'+(th?'โน้ตภาพ / แอ็กชัน (ไม่บังคับ)':'Visual / action note (optional)')+'<input type="text" data-f="note" value="'+esc(sc.note)+'"></label>';
    c.innerHTML=h;host.appendChild(c);
    $$('[data-f]',c).forEach(function(inp){inp.oninput=function(){var f=inp.getAttribute('data-f');sc[f]=inp.value;if(f==='dur'){S.autoSplit=false;$('[data-k=autoSplit]').checked=false;}update()}});
    makePicker($('.spick',c),function(){return sc.products},function(v){sc.products=v});
  });
  update();
}
function updateTotal(){
  var t=$('#total');if(!S.scenes.length){t.textContent='';t.className='total';return}
  var sum=0,all=true;S.scenes.forEach(function(s){var d=parseFloat(s.dur);if(isNaN(d))all=false;else sum+=d});
  var L=parseFloat(S.length),th=S.uiLang==='th';
  if(!all&&!sum){t.textContent=th?'เวลาของแต่ละซีน: ผู้เรนเดอร์เลือกเอง':'Scene timing: your choice';t.className='total';return}
  var bad=L&&all&&Math.abs(sum-L)>0.01;
  t.textContent=(th?'รวม ':'Total ')+sum.toFixed(1)+' s'+(L?' / '+L+' s':'')+(bad?(th?' — ไม่เท่ากับความยาวที่เลือก':' — does not match the chosen length'):'');
  t.className='total'+(bad?' bad':'');
}
/* ---- prompt ---- */
var YC='your choice';
function prodLine(id){var p=BYID[id];if(!p)return null;return '- '+p.id+' — '+p.line+' '+p.en+', '+p.size+(p.fmt?' '+p.fmt:'')+' (TH: '+p.th+') → '+p.file}
function fmtT(x){return (Math.round(x*10)/10).toFixed(1)}
function dims(r){return {'9:16':'1080x1920','1:1':'1080x1080','16:9':'1920x1080'}[r]}
function buildPrompt(){
  var o=[],L=S.lang||'';var occ=S.occasion==='__custom'?S.occasionCustom:S.occasion;
  var pal=S.palette==='__custom'?('custom ('+S.c1+', '+S.c2+', '+S.c3+')'):S.palette;
  o.push('Hi 3.Marketing-Image Gen, please render this Malee video locally with HyperFrames (0 Higgsfield credits). Brief below.');
  o.push('Anything not specified below is your choice: decide it yourself so the finished video looks great and on-brand.');
  o.push('');
  o.push('=== BRIEF ===');
  if(S.name)o.push('Project: '+S.name);
  o.push('Category: '+(S.category?CAT_NAMES[S.category][0]:YC));
  var gp=S.products.map(prodLine).filter(Boolean);
  if(gp.length){o.push('Products featured (use in any scene that does not list its own):');gp.forEach(function(l){o.push(l)})}
  else o.push('Products: '+YC+(S.category?' (from the '+CAT_NAMES[S.category][0]+' range)':' (official Malee range)'));
  o.push('');
  o.push('=== FORMAT ===');
  o.push('Aspect ratio: '+(S.ratio?S.ratio+' ('+dims(S.ratio)+')':YC+' (pick what suits the content)'));
  o.push('Length: '+(S.length?S.length+' s':YC));
  o.push('Frame rate: 30 fps');
  o.push('Scenes: '+(S.scenes.length?S.scenes.length:YC+' (scene count and timing)'));
  o.push('');
  o.push('=== LOOK AND FEEL ===');
  o.push('Visual style: '+(S.style||YC));
  o.push('Season / occasion: '+(occ||YC));
  o.push('Colour palette: '+(pal||YC+' (match the packs and style)'));
  var mo=S.motifs.slice();if(S.motifsCustom.trim())mo.push(S.motifsCustom.trim());
  o.push('Background motifs: '+(mo.length?mo.join(', '):YC));
  o.push('Transition style: '+(S.transition||YC));
  o.push('Logo placement: '+(S.logo?(S.logo==='none'?'no logo':S.logo+' (official Malee logo only)'):YC));
  o.push('');
  o.push('=== SCENES ===');
  if(!S.scenes.length){o.push('Scene count / timing: '+YC+(S.length?' (total must be '+S.length+' s)':'')+'.');
    var any=[];if(S.price||S.promo){}
  }else{
    var t=0,sum=0,allD=true;
    S.scenes.forEach(function(sc,i){var d=parseFloat(sc.dur),tm;
      if(!isNaN(d)){tm=fmtT(t)+'–'+fmtT(t+d)+' s ('+fmtT(d)+' s)';t+=d;sum+=d}else{tm='timing: '+YC;allD=false}
      o.push('Scene '+(i+1)+' · '+tm);
      var pl=sc.products.map(prodLine).filter(Boolean);
      if(pl.length){o.push('  Products:');pl.forEach(function(l){o.push('  '+l)})}else o.push('  Products: '+(gp.length?'as in the featured list above':YC));
      if(L!=='th'){o.push('  Headline (EN): '+(sc.h?'"'+sc.h+'"':YC));if(sc.s)o.push('  Subline (EN): "'+sc.s+'"')}
      if(L!=='en'){o.push('  Headline (TH): '+(sc.hTh?'"'+sc.hTh+'"':YC));if(sc.sTh)o.push('  Subline (TH): "'+sc.sTh+'"')}
      if(sc.price)o.push('  Price / promo on screen: "'+sc.price+'"');
      if(sc.note)o.push('  Visual / action: '+sc.note);
    });
    if(allD&&S.length&&Math.abs(sum-parseFloat(S.length))>0.01)o.push('NOTE: scene timings add up to '+fmtT(sum)+' s but the chosen length is '+S.length+' s. Treat the chosen length as the target and scale scene timings proportionally.');
    if(!allD)o.push('(Timings left blank are your choice; keep the total'+(S.length?' at '+S.length+' s':' sensible for the format')+'.)');
  }
  o.push('');
  o.push('=== TEXT ===');
  o.push('On-screen language: '+(L==='en'?'English':L==='th'?'Thai':L==='bi'?'bilingual, English + Thai':YC));
  var tx=[];
  if(L!=='th'&&S.cta)tx.push('Call to action (EN): "'+S.cta+'"');
  if(L!=='en'&&S.ctaTh)tx.push('Call to action (TH): "'+S.ctaTh+'"');
  if(L!=='th'&&S.endCard)tx.push('End-card text (EN): "'+S.endCard+'"');
  if(L!=='en'&&S.endCardTh)tx.push('End-card text (TH): "'+S.endCardTh+'"');
  if(tx.length){tx.forEach(function(l){o.push(l)});o.push('Use the text exactly as typed here. Do not rewrite or translate it.')}else o.push('CTA and end card: '+YC);
  var hs=S.hashtags.slice();S.hashCustom.split(/\s+/).forEach(function(h){if(h)hs.push(h)});
  if(hs.length)o.push('Hashtags (show on the end card if it fits): '+hs.join(' '));
  var pr=[];
  if(S.price)pr.push('Price: '+S.price);
  if(S.promo)pr.push('Promo: '+S.promo+(S.promoDetail?' — '+S.promoDetail:''));else if(S.promoDetail)pr.push('Promo: '+S.promoDetail);
  if(S.promoStart||S.promoEnd)pr.push('Promo period: '+(S.promoStart||'?')+' to '+(S.promoEnd||'?'));
  var ch=S.channels.slice();if(S.channelCustom.trim())ch.push(S.channelCustom.trim());
  if(ch.length)pr.push('Channel / retailer: '+ch.join(', ')+' (plain text only, no logos)');
  o.push('');o.push('=== PRICING AND PROMOTION ===');
  if(pr.length){pr.forEach(function(l){o.push(l)});o.push('Show only these. Do not add any other price, discount or promotion.')}
  else o.push('None. Show no price, discount or promotion anywhere in the video.');
  o.push('');
  o.push('=== SOUND ===');
  o.push('Music: '+(S.music==='none'?'no music':S.music?S.music+(S.genre?', '+S.genre:''):YC+(S.genre?' (reference: '+S.genre+')':' to fit the style')));
  o.push('Tempo: '+((S.tempo||S.bpm)?(S.tempo||'')+(S.bpm?(S.tempo?', ':'')+S.bpm+' BPM':''):YC));
  o.push('Transition sound effects: '+(S.sfx==='on'?'on':S.sfx==='off'?'off':YC));
  o.push(S.vo.trim()?'Voiceover script (use as written):\n"'+S.vo.trim()+'"':'Voiceover: '+YC+' (none unless it clearly helps)');
  if(S.music!=='none')o.push('Create the music locally (as in the reference builds). Do not use paid or copyrighted tracks.');
  if(S.notes.trim()){o.push('');o.push('=== EXTRA NOTES FROM THE TEAM ===');o.push(S.notes.trim())}
  o.push('');
  var vz={'9:16':'9:16: keep text between y=250 and y=1520 of 1920, clear of the Reels / TikTok / Stories UI','1:1':'1:1: keep text at least 110 px from the top and bottom too','16:9':'16:9: keep text at least 90 px from the top and bottom'};
  o.push('=== QUALITY GUARDRAILS (always apply) ===');
  o.push('1. Method: render with HyperFrames (HTML to MP4) following the shared skill hyperframes-motion-video-0-credits. Cost must be 0 Higgsfield credits. Do not call Higgsfield or any other paid generator.');
  o.push('2. Packs: use only the official Malee pack images from the file paths listed above (or the official packs in /workspace/malee-refs/official/ and /workspace/malee-product-showcase/assets/packs/), 100% unaltered. No redrawing, recolouring, cropping, stretching or AI regeneration. Uniform scaling, rotation and drop shadows are fine.');
  o.push('3. Layout: keep at least 110 px of text margin on the left and right, and stay inside the vertical safe zone ('+(S.ratio?vz[S.ratio]:vz['9:16']+'; '+vz['1:1']+'; '+vz['16:9'])+'). Nothing clipped. Check the frames before delivering.');
  o.push('4. Claims: no health claims beyond what malee.co.th or the pack itself says.');
  o.push('5. Logos: no third-party logos (retailers, platforms, partners). Retailer names only as plain text. Use the official Malee logo only.');
  o.push('6. Prices and promos: use only those entered in this brief.');
  o.push('7. Fonts: Mali Bold for Thai, Lilita One for English (fonts in /workspace/hyperframes-xmas/assets/fonts/).');
  o.push('');
  o.push('Style references you can reuse: /workspace/hyperframes-fruit-juice/ (15 s Fruit Juice pop-art) and /workspace/hyperframes-xmas/ (15 s Christmas Coco).');
  o.push('Deliver: an MP4 (H.264, 30 fps, with audio) plus 3 to 4 preview frames, and tell me the final length and any choices you made where I said "your choice".');
  return o.join('\n');
}
function update(){updateTotal();var t=buildPrompt();$('#out').value=t;$('#count').textContent=t.length+(S.uiLang==='th'?' ตัวอักษร':' characters')}
/* ---- form binding ---- */
function bind(){
  $$('[data-k]').forEach(function(el){var k=el.getAttribute('data-k');
    var f=function(){S[k]=el.type==='checkbox'?el.checked:el.value;
      if(k==='nScenes'||k==='length'||k==='autoSplit'||k==='lang'||k==='category'){if(k==='category'){buildPickers();}renderScenes();if(k==='category'){$$('.spick').forEach(function(h){h._redraw&&h._redraw()})}}
      if(k==='occasion')$('#occCustomWrap').hidden=S.occasion!=='__custom';
      if(k==='palette')$('#palCustomWrap').hidden=S.palette!=='__custom';
      if(k==='lang')showLangFields();
      update()};
    el.addEventListener('input',f);el.addEventListener('change',f);});
  $('#uiEn').onclick=function(){S.uiLang='en';applyUiLang();saveUi()};$('#uiTh').onclick=function(){S.uiLang='th';applyUiLang();saveUi()};
  function cp(){var t=$('#out').value;
    function done(){var T=$('#toast');T.textContent=S.uiLang==='th'?'คัดลอกแล้ว ✓':'Copied ✓';T.classList.add('show');clearTimeout(done.t);done.t=setTimeout(function(){T.classList.remove('show')},1800)}
    function fb(){var a=$('#out');a.focus();a.select();try{document.execCommand('copy')}catch(e){}done()}
    if(navigator.clipboard&&window.isSecureContext)navigator.clipboard.writeText(t).then(done,fb);else fb()}
  $('#copy').onclick=cp;$('#copy2').onclick=cp;
  $('#reset').onclick=function(){var ui=S.uiLang;S=blank();S.uiLang=ui;sync()};
  $('#pSave').onclick=function(){var n=$('#pName').value.trim();if(!n){$('#pName').focus();return}var ps=loadPs();ps[n]=JSON.parse(JSON.stringify(S));delete ps[n].uiLang;storePs(ps);refreshPresets(n);toast(S.uiLang==='th'?'บันทึกแล้ว ✓':'Preset saved ✓')};
  $('#pLoad').onclick=function(){var n=$('#pList').value,ps=loadPs();if(!n||!ps[n])return;var ui=S.uiLang;S=Object.assign(blank(),JSON.parse(JSON.stringify(ps[n])));S.uiLang=ui;$('#pName').value=n;sync()};
  $('#pDel').onclick=function(){var n=$('#pList').value,ps=loadPs();if(!n)return;delete ps[n];storePs(ps);refreshPresets();toast(S.uiLang==='th'?'ลบแล้ว':'Preset deleted')};
}
function toast(m){var T=$('#toast');T.textContent=m;T.classList.add('show');setTimeout(function(){T.classList.remove('show')},1600)}
function loadPs(){try{return JSON.parse(localStorage.getItem('malee-vbb-presets')||'{}')||{}}catch(e){return {}}}
function storePs(p){localStorage.setItem('malee-vbb-presets',JSON.stringify(p))}
function refreshPresets(sel){var ps=loadPs(),l=$('#pList'),th=S.uiLang==='th';l.innerHTML='';var ks=Object.keys(ps);
  if(!ks.length){var o=document.createElement('option');o.value='';o.textContent=th?'ยังไม่มีพรีเซ็ต':'No presets yet';l.appendChild(o)}
  ks.forEach(function(k){var o=document.createElement('option');o.value=k;o.textContent=k;if(k===sel)o.selected=true;l.appendChild(o)})}
function showLangFields(){var L=showLang();$$('[data-lang]').forEach(function(e){var l=e.getAttribute('data-lang');e.hidden=(L==='en'&&l==='th')||(L==='th'&&l==='en')})}
function sync(){
  $$('[data-k]').forEach(function(el){var k=el.getAttribute('data-k');if(el.type==='checkbox')el.checked=!!S[k];else el.value=S[k]==null?'':S[k]});
  $('#occCustomWrap').hidden=S.occasion!=='__custom';$('#palCustomWrap').hidden=S.palette!=='__custom';
  showLangFields();buildChips();buildPickers();S.scenes=S.scenes||[];renderScenes();update();
}
function saveUi(){try{localStorage.setItem('malee-vbb-ui',S.uiLang)}catch(e){}}
i18n();bind();
try{var u=localStorage.getItem('malee-vbb-ui');if(u==='th')S.uiLang='th'}catch(e){}
sync();applyUiLang();refreshPresets();
window.__vbb={get state(){return S},prompt:buildPrompt};
})();
