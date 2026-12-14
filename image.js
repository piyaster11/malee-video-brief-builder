(function(){
'use strict';
var P=window.MALEE_PRODUCTS, CAT_NAMES={coco:['Coconut Water','น้ำมะพร้าว'],fj:['Fruit Juice','น้ำผลไม้'],cf:['Canned Fruit','ผลไม้กระป๋อง']};
var ALL=[].concat(P.coco.map(function(p){p.cat='coco';return p}),P.fj.map(function(p){p.cat='fj';return p}),P.cf.map(function(p){p.cat='cf';return p}));
var BYID={};ALL.forEach(function(p){BYID[p.id]=p});
var MOTIFS=[['solid colour background','Solid colour','พื้นสีเดียว'],['gradient background','Gradient','ไล่สี'],['confetti','Confetti','คอนเฟตตี'],['stars and sparkles','Stars / sparkles','ดาว / ประกาย'],['sunburst rays','Sunburst rays','แสงพุ่ง'],['halftone dots','Halftone dots','ลายจุดฮาล์ฟโทน'],['snowflakes','Snowflakes','เกล็ดหิมะ'],['gift boxes','Gift boxes','กล่องของขวัญ'],['fireworks','Fireworks','พลุ'],['water splash','Water splash','น้ำกระเซ็น'],['flowers','Flowers','ดอกไม้'],['lanterns','Lanterns','โคมไฟ'],['gold coins','Gold coins','เหรียญทอง'],['palm leaves','Palm leaves','ใบมะพร้าว'],['fruit slices','Fruit slices','ผลไม้หั่น'],['coconut halves','Coconut halves','มะพร้าวผ่าซีก'],['fresh coconuts','Fresh coconuts','มะพร้าวสด'],['ice cubes','Ice cubes','น้ำแข็ง'],['crescent moon and stars','Crescent + stars','จันทร์เสี้ยว + ดาว'],['doodles','Doodles','ลายเส้นดูเดิล'],['tropical beach','Tropical beach','ชายหาด'],['kitchen / picnic table','Kitchen / picnic','ครัว / ปิกนิก']];
var CHANNELS=[['7-Eleven','7-Eleven','7-Eleven'],["Lotus's","Lotus's","โลตัส"],['Big C','Big C','บิ๊กซี'],['Tops','Tops','ท็อปส์'],['Makro','Makro','แม็คโคร'],['CJ','CJ','CJ'],['Shopee','Shopee','Shopee'],['Lazada','Lazada','Lazada'],['TikTok Shop','TikTok Shop','TikTok Shop'],['Facebook','Facebook','Facebook'],['Instagram','Instagram','Instagram'],['LINE OA','LINE OA','LINE OA'],['modern trade','Modern trade','โมเดิร์นเทรด'],['online','Online','ออนไลน์']];
var HASH=[['#Malee','#Malee','#Malee'],['#MaleeCoco','#MaleeCoco','#MaleeCoco'],['#มาลี','#มาลี','#มาลี'],['#MaleeJuice','#MaleeJuice','#MaleeJuice']];
var DEF_KEYS=['name','category','placement','customSize','nImg','style','occasion','occasionCustom','palette','c1','c2','c3','motifsCustom','composition','compositionCustom','lighting','mood','lang','headline','headlineTh','subline','sublineTh','badge','badgeTh','cta','ctaTh','logo','hashCustom','price','promo','promoDetail','promoStart','promoEnd','channelCustom','refNotes','notes'];
function blank(){var s={uiLang:'en',products:[],motifs:[],channels:[],hashtags:[],images:[]};DEF_KEYS.forEach(function(k){s[k]=''});s.c1='#ff7a00';s.c2='#0b4f3a';s.c3='#fffdf7';return s}
var S=blank();
var $=function(q,r){return (r||document).querySelector(q)},$$=function(q,r){return Array.prototype.slice.call((r||document).querySelectorAll(q))};
function esc(t){return String(t==null?'':t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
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
  buildChips();buildPickers();renderImages();refreshPresets();update();
}
function buildChips(){
  var th=S.uiLang==='th';var sets={motifs:MOTIFS,channels:CHANNELS,hashtags:HASH};
  $$('[data-chips]').forEach(function(box){var k=box.getAttribute('data-chips');box.innerHTML='';
    sets[k].forEach(function(o){var b=document.createElement('button');b.type='button';b.className='chip'+(S[k].indexOf(o[0])>-1?' on':'');b.textContent=th?o[2]:o[1];
      b.onclick=function(){var i=S[k].indexOf(o[0]);if(i>-1)S[k].splice(i,1);else S[k].push(o[0]);b.classList.toggle('on');update()};box.appendChild(b)});});
}
function pname(p){return S.uiLang==='th'?p.th:p.en}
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
function ensureImages(){
  var n=parseInt(S.nImg,10)||0;
  while(S.images.length<n)S.images.push({products:[],h:'',hTh:'',s:'',sTh:'',b:'',bTh:'',price:'',note:''});
  S.images.length=n;
}
function showLang(){return S.lang||'bi'}
function renderImages(){
  ensureImages();var th=S.uiLang==='th',host=$('#scenes');host.innerHTML='';var n=S.images.length;
  $('#sceneHint').textContent=n?(th?'แต่ละภาพใส่สินค้าและข้อความของตัวเองได้ ช่องที่ว่างจะใช้ข้อความรวม หรือให้ผู้ออกแบบเลือกเอง':'Each image can have its own products and text. Blank fields fall back to the shared text, or are left to the designer.'):(th?'ยังไม่ได้เลือกจำนวนภาพ ผู้เรนเดอร์จะเลือกจำนวนภาพเอง เลือกจำนวนในหัวข้อ "รูปแบบภาพ" หากต้องการกำหนดรายภาพ':'No image count chosen, so the renderer decides how many images. Pick a number under Format to set products or text per image.');
  S.images.forEach(function(im,i){
    var c=document.createElement('div');c.className='scene';var L=showLang();
    var h='<h3><span>'+(th?'ภาพ ':'Image ')+(i+1)+(n>1?(th?' (แบบที่ ':' (variation ')+(i+1)+')':'')+'</span></h3><div class="row2">';
    if(L!=='th')h+='<label>'+(th?'พาดหัว (EN)':'Headline (EN)')+'<input type="text" data-f="h" value="'+esc(im.h)+'"></label><label>'+(th?'บรรทัดรอง (EN)':'Subline (EN)')+'<input type="text" data-f="s" value="'+esc(im.s)+'"></label>';
    if(L!=='en')h+='<label>'+(th?'พาดหัว (ไทย)':'Headline (TH)')+'<input type="text" data-f="hTh" value="'+esc(im.hTh)+'"></label><label>'+(th?'บรรทัดรอง (ไทย)':'Subline (TH)')+'<input type="text" data-f="sTh" value="'+esc(im.sTh)+'"></label>';
    if(L!=='th')h+='<label>'+(th?'ป้าย / สติกเกอร์ (EN)':'Badge / sticker (EN)')+'<input type="text" data-f="b" value="'+esc(im.b)+'"></label>';
    if(L!=='en')h+='<label>'+(th?'ป้าย / สติกเกอร์ (ไทย)':'Badge / sticker (TH)')+'<input type="text" data-f="bTh" value="'+esc(im.bTh)+'"></label>';
    h+='</div><label>'+(th?'ราคา / โปรโมชันของภาพนี้ (ไม่บังคับ)':'Price / promo line for this image (optional)')+'<input type="text" data-f="price" value="'+esc(im.price)+'"></label>';
    h+='<label>'+(th?'สินค้าในภาพนี้':'Products in this image')+'</label><div class="spick"></div>';
    h+='<label>'+(th?'โน้ตภาพ / การจัดวาง (ไม่บังคับ)':'Visual / composition note (optional)')+'<input type="text" data-f="note" value="'+esc(im.note)+'"></label>';
    c.innerHTML=h;host.appendChild(c);
    $$('[data-f]',c).forEach(function(inp){inp.oninput=function(){im[inp.getAttribute('data-f')]=inp.value;update()}});
    makePicker($('.spick',c),function(){return im.products},function(v){im.products=v});
  });
  update();
}
var YC='your choice';
function prodLine(id){var p=BYID[id];if(!p)return null;return '- '+p.id+' — '+p.line+' '+p.en+', '+p.size+(p.fmt?' '+p.fmt:'')+' (TH: '+p.th+') → '+p.file}
function pick(custom,v,c){return v==='__custom'?(c||YC):v}
var SIZES={'FB/IG feed 1:1':'FB/IG feed 1:1 (1080x1080)', 'IG/FB portrait 4:5':'IG/FB portrait 4:5 (1080x1350)', 'Story / Reel cover 9:16':'Story / Reel cover 9:16 (1080x1920, keep key content clear of the top and bottom UI)', 'FB cover / banner 16:9':'FB cover / banner 16:9 (1920x1080)', 'LINE OA rich message':'LINE OA rich message (1040x1040, or 1040x350 for a short rich message)', 'Shopee/Lazada product banner':'Shopee / Lazada product banner (confirm the marketplace banner size)', 'POS / poster (print)':'POS / poster (print: pick a standard size such as A3/A2, 300 dpi, CMYK unless told otherwise)'};
function buildPrompt(){
  var o=[],L=S.lang||'';
  var occ=pick(1,S.occasion,S.occasionCustom.trim());
  var pal=S.palette==='__custom'?('custom ('+S.c1+', '+S.c2+', '+S.c3+')'):S.palette;
  var comp=pick(1,S.composition,S.compositionCustom.trim());
  o.push('Hi 3.Marketing-Image Gen, please create the Malee still image'+(S.images.length>1?'s':'')+' below. This is a still-image brief (no video).');
  o.push('Anything not specified below is your choice: decide it yourself so the finished image looks great and on-brand.');
  o.push('');o.push('=== BRIEF ===');
  if(S.name)o.push('Project: '+S.name);
  o.push('Category: '+(S.category?CAT_NAMES[S.category][0]:YC));
  var gp=S.products.map(prodLine).filter(Boolean);
  if(gp.length){o.push('Products featured (use in any image that does not list its own):');gp.forEach(function(l){o.push(l)})}
  else o.push('Products: '+YC+(S.category?' (from the '+CAT_NAMES[S.category][0]+' range)':' (official Malee range)'));
  o.push('');o.push('=== FORMAT ===');
  var pl=S.placement==='__custom'?('custom size'+(S.customSize.trim()?' ('+S.customSize.trim()+')':'')):SIZES[S.placement];
  o.push('Placement / size: '+(S.placement?(pl||S.placement):YC+' (pick what suits the content)'));
  o.push('Number of images / variations: '+(S.images.length||YC));
  o.push('');o.push('=== LOOK AND FEEL ===');
  o.push('Visual style: '+(S.style||YC));
  o.push('Season / occasion: '+(occ||YC));
  o.push('Colour palette: '+(pal||YC+' (match the packs and style)'));
  var mo=S.motifs.slice();if(S.motifsCustom.trim())mo.push(S.motifsCustom.trim());
  o.push('Background / scene: '+(mo.length?mo.join(', '):YC));
  o.push('Composition: '+(comp||YC));
  o.push('Lighting: '+(S.lighting||YC));
  o.push('Mood: '+(S.mood||YC));
  o.push('Logo placement: '+(S.logo?(S.logo==='none'?'no logo':S.logo+' (official Malee logo only)'):YC));
  o.push('');o.push('=== IMAGES ===');
  function txt(label,own,glob){var v=own||glob;return '  '+label+': '+(v?'"'+v+'"':YC)}
  var priceAny=!!(S.price||S.promo||S.promoDetail);
  if(!S.images.length){
    o.push('Number of images: '+YC+'.');
    if(L!=='th'){o.push('  Headline (EN): '+(S.headline?'"'+S.headline+'"':YC));if(S.subline)o.push('  Subline (EN): "'+S.subline+'"');if(S.badge)o.push('  Badge / sticker (EN): "'+S.badge+'"')}
    if(L!=='en'){o.push('  Headline (TH): '+(S.headlineTh?'"'+S.headlineTh+'"':YC));if(S.sublineTh)o.push('  Subline (TH): "'+S.sublineTh+'"');if(S.badgeTh)o.push('  Badge / sticker (TH): "'+S.badgeTh+'"')}
  }else{
    S.images.forEach(function(im,i){
      o.push('Image '+(i+1)+(S.images.length>1?' of '+S.images.length+' (variation)':''));
      var pl2=im.products.map(prodLine).filter(Boolean);
      if(pl2.length){o.push('  Products:');pl2.forEach(function(l){o.push('  '+l)})}else o.push('  Products: '+(gp.length?'as in the featured list above':YC));
      if(L!=='th'){o.push(txt('Headline (EN)',im.h,S.headline));var se=im.s||S.subline;if(se)o.push('  Subline (EN): "'+se+'"');var be=im.b||S.badge;if(be)o.push('  Badge / sticker (EN): "'+be+'"')}
      if(L!=='en'){o.push(txt('Headline (TH)',im.hTh,S.headlineTh));var st=im.sTh||S.sublineTh;if(st)o.push('  Subline (TH): "'+st+'"');var bt=im.bTh||S.badgeTh;if(bt)o.push('  Badge / sticker (TH): "'+bt+'"')}
      if(im.price)o.push('  Price / promo on image: "'+im.price+'"');
      if(im.note)o.push('  Visual / composition: '+im.note);
    });
  }
  o.push('');o.push('=== TEXT ===');
  o.push('On-image language: '+(L==='en'?'English':L==='th'?'Thai':L==='bi'?'bilingual, English + Thai':YC));
  var tx=[];
  if(L!=='th'&&S.cta)tx.push('Call to action (EN): "'+S.cta+'"');
  if(L!=='en'&&S.ctaTh)tx.push('Call to action (TH): "'+S.ctaTh+'"');
  if(tx.length){tx.forEach(function(l){o.push(l)})}else o.push('Call to action: '+YC);
  var hasText=tx.length>0||!!(S.headline||S.headlineTh||S.subline||S.sublineTh||S.badge||S.badgeTh)||S.images.some(function(im){return im.h||im.hTh||im.s||im.sTh||im.b||im.bTh});
  if(hasText)o.push('Use the text exactly as typed in this brief. Do not rewrite or translate it.');
  var hs=S.hashtags.slice();S.hashCustom.split(/\s+/).forEach(function(h){if(h)hs.push(h)});
  if(hs.length)o.push('Hashtags (show small on the image if it fits): '+hs.join(' '));
  var pr=[];
  if(S.price)pr.push('Price: '+S.price);
  if(S.promo)pr.push('Promo: '+S.promo+(S.promoDetail?' — '+S.promoDetail:''));else if(S.promoDetail)pr.push('Promo: '+S.promoDetail);
  if(S.promoStart||S.promoEnd)pr.push('Promo period: '+(S.promoStart||'?')+' to '+(S.promoEnd||'?'));
  var ch=S.channels.slice();if(S.channelCustom.trim())ch.push(S.channelCustom.trim());
  if(ch.length)pr.push('Channel / retailer: '+ch.join(', ')+' (plain text only, no logos)');
  var imgPrice=S.images.some(function(im){return !!im.price});
  o.push('');o.push('=== PRICING AND PROMOTION ===');
  if(pr.length||imgPrice){pr.forEach(function(l){o.push(l)});if(imgPrice&&!pr.length)o.push('Only the per-image price / promo lines listed under IMAGES.');o.push('Show only these. Do not add any other price, discount or promotion.')}
  else o.push('None. Show no price, discount or promotion anywhere in the image'+(S.images.length>1?'s':'')+'.');
  if(S.refNotes.trim()||S.notes.trim()){o.push('');o.push('=== EXTRA NOTES FROM THE TEAM ===');
    if(S.refNotes.trim())o.push('Reference image notes (reference images, if any, are attached in the chat): '+S.refNotes.trim());
    if(S.notes.trim())o.push(S.notes.trim())}
  o.push('');
  o.push('=== QUALITY GUARDRAILS (always apply) ===');
  o.push('1. Packs: use official Malee pack images only, 100% unaltered. Composite the real pack art from the file paths listed above (or the official packs in /workspace/malee-refs/official/ and /workspace/malee-product-showcase/assets/packs/) rather than redrawing it. No recolouring, cropping, stretching or AI regeneration of the pack. Uniform scaling, rotation and drop shadows are fine.');
  o.push('2. Method: prefer the 0-credit local method (local compositing or rendering with official pack art) when it fits; otherwise use your best method. Say which method you will use and its credit cost before spending any Higgsfield credits.');
  o.push('3. Layout: keep at least 110 px of text margin on the left and right, and keep text clear of the top and bottom edges and of any platform UI or crop. Nothing clipped. Check the image before delivering.');
  o.push('4. Claims: no health claims beyond what malee.co.th or the pack itself says.');
  o.push('5. Logos: no third-party logos (retailers, platforms, partners). Retailer names only as plain text. Use the official Malee logo only.');
  o.push('6. Prices and promos: use only those entered in this brief. If none were entered, show no price anywhere.');
  o.push('7. Fonts: Mali Bold for Thai, Lilita One for English (fonts in /workspace/hyperframes-xmas/assets/fonts/).');
  o.push('8. Thai text: check that all Thai text is spelled correctly and complete, with no cut-off vowels or tone marks.');
  o.push('');
  o.push('Deliver: the finished image file(s) (PNG, at the requested size), the method used and its credit cost, and any choices you made where I said "your choice".');
  return o.join('\n');
}
function update(){var t=buildPrompt();$('#out').value=t;$('#count').textContent=t.length+(S.uiLang==='th'?' ตัวอักษร':' characters')}
function bind(){
  $$('[data-k]').forEach(function(el){var k=el.getAttribute('data-k');
    var f=function(){S[k]=el.type==='checkbox'?el.checked:el.value;
      if(k==='nImg'||k==='lang'||k==='category'){if(k==='category')buildPickers();renderImages()}
      if(k==='occasion')$('#occCustomWrap').hidden=S.occasion!=='__custom';
      if(k==='palette')$('#palCustomWrap').hidden=S.palette!=='__custom';
      if(k==='composition')$('#compCustomWrap').hidden=S.composition!=='__custom';
      if(k==='placement')$('#szCustomWrap').hidden=S.placement!=='__custom';
      if(k==='lang')showLangFields();
      update()};
    el.addEventListener('input',f);el.addEventListener('change',f);});
  $('#uiEn').onclick=function(){S.uiLang='en';applyUiLang();saveUi()};$('#uiTh').onclick=function(){S.uiLang='th';applyUiLang();saveUi()};
  function cp(){var t=$('#out').value;
    function done(){var T=$('#toast');T.textContent=S.uiLang==='th'?'คัดลอกแล้ว ✓':'Copied ✓';T.classList.add('show');clearTimeout(done.t);done.t=setTimeout(function(){T.classList.remove('show')},1800)}
    function fb(){var a=$('#out');a.focus();a.select();try{document.execCommand('copy')}catch(e){}done()}
    if(navigator.clipboard&&window.isSecureContext)navigator.clipboard.writeText(t).then(done,fb);else fb()}
  $('#copy').onclick=cp;$('#copy2').onclick=cp;
  $('#reset').onclick=function(){var ui=S.uiLang;S=blank();S.uiLang=ui;$('#pName').value='';sync()};
  $('#pSave').onclick=function(){var n=$('#pName').value.trim();if(!n){$('#pName').focus();return}var ps=loadPs();ps[n]=JSON.parse(JSON.stringify(S));delete ps[n].uiLang;storePs(ps);refreshPresets(n);toast(S.uiLang==='th'?'บันทึกแล้ว ✓':'Preset saved ✓')};
  $('#pLoad').onclick=function(){var n=$('#pList').value,ps=loadPs();if(!n||!ps[n])return;var ui=S.uiLang;S=Object.assign(blank(),JSON.parse(JSON.stringify(ps[n])));S.uiLang=ui;$('#pName').value=n;sync()};
  $('#pDel').onclick=function(){var n=$('#pList').value,ps=loadPs();if(!n)return;delete ps[n];storePs(ps);refreshPresets();toast(S.uiLang==='th'?'ลบแล้ว':'Preset deleted')};
}
function toast(m){var T=$('#toast');T.textContent=m;T.classList.add('show');setTimeout(function(){T.classList.remove('show')},1600)}
var KEY='malee-ibb-presets';
function loadPs(){try{return JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){return {}}}
function storePs(p){localStorage.setItem(KEY,JSON.stringify(p))}
function refreshPresets(sel){var ps=loadPs(),l=$('#pList'),th=S.uiLang==='th';l.innerHTML='';var ks=Object.keys(ps);
  if(!ks.length){var o=document.createElement('option');o.value='';o.textContent=th?'ยังไม่มีพรีเซ็ต':'No presets yet';l.appendChild(o)}
  ks.forEach(function(k){var o=document.createElement('option');o.value=k;o.textContent=k;if(k===sel)o.selected=true;l.appendChild(o)})}
function showLangFields(){var L=showLang();$$('[data-lang]').forEach(function(e){var l=e.getAttribute('data-lang');e.hidden=(L==='en'&&l==='th')||(L==='th'&&l==='en')})}
function sync(){
  $$('[data-k]').forEach(function(el){var k=el.getAttribute('data-k');if(el.type==='checkbox')el.checked=!!S[k];else el.value=S[k]==null?'':S[k]});
  $('#occCustomWrap').hidden=S.occasion!=='__custom';$('#palCustomWrap').hidden=S.palette!=='__custom';
  $('#compCustomWrap').hidden=S.composition!=='__custom';$('#szCustomWrap').hidden=S.placement!=='__custom';
  showLangFields();buildChips();buildPickers();S.images=S.images||[];renderImages();update();
}
function saveUi(){try{localStorage.setItem('malee-vbb-ui',S.uiLang)}catch(e){}}
i18n();bind();
try{var u=localStorage.getItem('malee-vbb-ui');if(u==='th')S.uiLang='th'}catch(e){}
sync();applyUiLang();refreshPresets();
window.__ibb={get state(){return S},prompt:buildPrompt};
})();
