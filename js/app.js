(function(){
var P=B.products,L=B.lines,C=B.cats;
var $=function(s,r){return (r||document).querySelector(s)};
var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function money(n){return '$'+n.toFixed(2)}
function param(k){var m=location.search.match(new RegExp('[?&]'+k+'=([^&]*)'));return m?decodeURIComponent(m[1]):''}
function byId(id){return P.filter(function(p){return p.id===id})[0]}
function lineOf(id){return L.filter(function(l){return l.id===id})[0]}
function catOf(id){return C.filter(function(c){return c.id===id})[0]}
function clamp(v){return Math.max(0,Math.min(1,v))}
var mem={};
function sget(k){try{return localStorage.getItem(k)}catch(e){return mem[k]||null}}
function sset(k,v){try{localStorage.setItem(k,v)}catch(e){mem[k]=v}}

/* ---------- PHOTOS (optional): images/<product-id>.jpg|png|webp ---------- */
var EXTS=['jpg','png','webp','jpeg'];
function ph(p){return '<div class="ph" data-id="'+p.id+'" data-alt="'+esc(p.name)+'">'+Art.art(p)+'</div>'}
function loadPhotos(root){
  $$('.ph[data-id]:not(.tried)',root||document).forEach(function(el){
    el.classList.add('tried');
    (function tryExt(i){
      if(i>=EXTS.length)return;
      var im=new Image();
      im.onload=function(){el.innerHTML='';im.alt=el.dataset.alt;el.appendChild(im);el.classList.add('has')};
      im.onerror=function(){tryExt(i+1)};
      im.src='images/'+el.dataset.id+'.'+EXTS[i];
    })(0);
  });
}

/* ---------- CART ---------- */
var cart=[];
try{cart=JSON.parse(sget('boreal_cart')||'[]')}catch(e){cart=[]}
function saveCart(){sset('boreal_cart',JSON.stringify(cart));renderCartUI()}
function cartCount(){return cart.reduce(function(a,i){return a+i.q},0)}
function subtotal(){return cart.reduce(function(a,i){var p=byId(i.id);return a+(p?p.price*i.q:0)},0)}
function shipping(sub){return sub===0?0:(sub>=75?0:9.99)}
function addToCart(id,q){
  q=q||1;var f=cart.filter(function(i){return i.id===id})[0];
  if(f){f.q=Math.min(20,f.q+q)}else{cart.push({id:id,q:q})}
  saveCart();toast('Added to cart');
  var b=$('.cart-btn');if(b){b.classList.remove('bump');void b.offsetWidth;b.classList.add('bump')}
}
function setQty(id,q){cart=cart.map(function(i){return i.id===id?{id:id,q:q}:i}).filter(function(i){return i.q>0});saveCart()}
function removeItem(id){cart=cart.filter(function(i){return i.id!==id});saveCart()}
function toast(msg){
  var t=$('.toast');if(!t){t=document.createElement('div');t.className='toast';document.body.appendChild(t)}
  t.textContent=msg;t.classList.add('on');clearTimeout(t._t);t._t=setTimeout(function(){t.classList.remove('on')},1800);
}
function lineHtml(i){
  var p=byId(i.id);if(!p)return '';
  var pl=Art.pal(p.name+p.line);
  return '<div class="line"><div class="th" style="background:'+pl.bg+'">'+ph(p)+'</div><div><h4>'+esc(p.name)+'</h4><small>'+esc(lineOf(p.line).name)+' / '+esc(p.pack)+'</small><div class="mini-qty"><button data-dec="'+p.id+'" aria-label="Less">-</button><b>'+i.q+'</b><button data-inc="'+p.id+'" aria-label="More">+</button></div></div><div style="text-align:right"><b>'+money(p.price*i.q)+'</b><br><button class="rm" data-rm="'+p.id+'">Remove</button></div></div>';
}
function totalsHtml(){
  var sub=subtotal(),sh=shipping(sub),tax=(sub+sh)*0.13;
  return '<div class="sum"><span>Subtotal</span><span>'+money(sub)+'</span></div><div class="sum"><span>Shipping</span><span>'+(sh===0?(sub>0?'Free':'$0.00'):money(sh))+'</span></div><div class="sum"><span>Estimated tax (13%)</span><span>'+money(tax)+'</span></div><div class="sum total"><span>Total</span><span>'+money(sub+sh+tax)+'</span></div>';
}
function renderCartUI(){
  $$('.cart-btn span').forEach(function(s){s.textContent=cartCount()});
  var body=$('.drawer .body'),foot=$('.drawer .foot');
  if(body){
    body.innerHTML=cart.length?cart.map(lineHtml).join(''):'<p style="padding:2rem 0;text-align:center">Your cart is empty. Time to take a walk through the shop.</p>';
    foot.innerHTML=cart.length?totalsHtml()+'<a class="btn" style="width:100%;text-align:center;margin-top:.8rem" href="checkout.html">Checkout</a><a href="cart.html" style="display:block;text-align:center;margin-top:.7rem;font-size:.85rem">View full cart</a>':'';
    loadPhotos(body);
  }
  if($('#cart-page'))renderCartPage();
  var ck=$('#co-summary');
  if(ck)ck.innerHTML=cart.map(function(i){var p=byId(i.id);return p?'<div class="sum"><span>'+esc(p.name)+' x '+i.q+'</span><span>'+money(p.price*i.q)+'</span></div>':''}).join('')+'<hr style="margin:.8rem 0;border:0;border-top:2px solid rgba(6,35,26,.2)">'+totalsHtml();
}
function bindCartClicks(root){
  root.addEventListener('click',function(e){
    var t=e.target.closest('[data-inc],[data-dec],[data-rm],[data-add]');if(!t)return;
    e.preventDefault();e.stopPropagation();
    if(t.dataset.add){addToCart(t.dataset.add,1);return}
    var id=t.dataset.inc||t.dataset.dec||t.dataset.rm,f=cart.filter(function(i){return i.id===id})[0];
    if(t.dataset.rm)removeItem(id);else if(f)setQty(id,f.q+(t.dataset.inc?1:-1));
  });
}

/* ---------- AGE GATE ---------- */
function ageGate(){
  var ok=parseInt(sget('boreal_age')||'0',10);
  if(ok&&ok>Date.now())return;
  var g=document.createElement('div');g.id='age-gate';
  g.innerHTML=Art.stars(46,9)+'<div class="ag-trees">'+Art.treeSvg('#031510',40,4,90,210)+'</div><div class="ag-box">'+Art.logo('#f6f1e1','#d4ff3a','ag-logo')+
   '<h2>Welcome to the north woods</h2><p>Are you of legal age in your province or territory?</p><div class="ag-buttons"><button class="btn ghost" id="ag-no">No</button><button class="btn neon" id="ag-yes">Yes, enter</button></div>'+
   '<label><input type="checkbox" id="ag-rem"> Remember me for 30 days</label><div class="ag-foot">By entering you agree to our <a href="privacy.html" style="text-decoration:underline">Privacy Policy</a>.</div></div>';
  document.body.appendChild(g);document.body.classList.add('locked');
  $('#ag-yes').onclick=function(){
    sset('boreal_age',String(Date.now()+($('#ag-rem').checked?30*864e5:36e5)));
    g.classList.add('hidden');document.body.classList.remove('locked');
  };
  $('#ag-no').onclick=function(){location.href='https://www.canada.ca/en/health-canada/services/drugs-medication/cannabis.html'};
}

/* ---------- LAYOUT ---------- */
function shell(){
  var pg=document.body.dataset.page;
  var nav=[['shop.html','Shop','shop'],['about.html','Story','about'],['blog.html','Journal','blog'],['stores.html','Find us','stores'],['contact.html','Contact','contact']];
  var links=nav.map(function(n){return '<li><a href="'+n[0]+'" class="'+(pg===n[2]||(pg==='product'&&n[2]==='shop')?'on':'')+'">'+n[1]+'</a></li>'}).join('');
  var header='<div class="announce">Free shipping over $75 &nbsp;/&nbsp; Legal age only</div><header class="site" id="hdr"><div class="wrap nav"><a href="index.html" aria-label="Boreal home">'+Art.logo('#f6f1e1','#d4ff3a','logo')+'</a><ul id="menu" class="dnav">'+links+'</ul><div class="nav-r"><button class="cart-btn" id="open-cart">Cart<span>0</span></button><button class="burger" aria-label="Menu" aria-expanded="false" id="burger">&#9776;</button></div></div></header><nav class="mmenu" id="mmenu" aria-label="Menu"><ul>'+links+'</ul></nav>';
  var drawer='<div class="drawer-bg" id="dbg"></div><aside class="drawer" id="drawer" aria-label="Cart"><header><b>Your cart</b><button id="close-cart" aria-label="Close">&times;</button></header><div class="body"></div><div class="foot"></div></aside>';
  var foot='<footer class="site"><div class="wrap"><div class="fgrid"><div>'+Art.logo('#f6f1e1','#d4ff3a','logo')+'<p style="opacity:.8;max-width:320px">Cannabis grown, cured and packed with northern patience.</p><div class="warn">KEEP OUT OF REACH OF CHILDREN</div></div>'+
   '<div><h4>Shop</h4><ul>'+C.map(function(c){return '<li><a href="shop.html?cat='+c.id+'">'+esc(c.name)+'</a></li>'}).join('')+'</ul></div>'+
   '<div><h4>Company</h4><ul><li><a href="about.html">Our Story</a></li><li><a href="blog.html">Journal</a></li><li><a href="stores.html">Where to Buy</a></li><li><a href="contact.html">Contact</a></li></ul></div>'+
   '<div><h4>Legal</h4><ul><li><a href="privacy.html">Privacy Policy</a></li><li><a href="terms.html">Terms &amp; Conditions</a></li><li><a href="cart.html">Cart</a></li></ul></div></div>'+
   '<div class="giant" aria-hidden="true">Boreal</div><div class="legal">&copy; 2026 Boreal Cannabis Co. For adults of legal age only. Please consume responsibly.</div></div></footer>';
  var app=$('#app');
  var tmp=document.createElement('div');tmp.innerHTML=header;
  while(tmp.firstChild)document.body.insertBefore(tmp.firstChild,app);
  app.insertAdjacentHTML('afterend',foot+drawer);
  function menu(on){$('#mmenu').classList.toggle('on',on);document.body.classList.toggle('menu-open',on);$('#burger').innerHTML=on?'&times;':'&#9776;';$('#burger').setAttribute('aria-expanded',on?'true':'false')}
  $('#burger').onclick=function(){menu(!$('#mmenu').classList.contains('on'))};
  function open(){menu(false);$('#drawer').classList.add('on');$('#dbg').classList.add('on')}
  function close(){$('#drawer').classList.remove('on');$('#dbg').classList.remove('on')}
  $('#open-cart').onclick=open;$('#close-cart').onclick=close;$('#dbg').onclick=close;
  bindCartClicks($('#drawer'));
  document.addEventListener('keydown',function(e){if(e.key==='Escape'){close();menu(false)}});
  window.addEventListener('resize',function(){if(window.innerWidth>1000)menu(false)});
}

/* ---------- COMPONENTS ---------- */
function card(p,i){
  var pl=Art.pal(p.name+p.line),l=lineOf(p.line),c=catOf(p.cat);
  var tags='<span class="tag">'+esc(c.name)+'</span><span class="tag alt">'+esc(p.type)+'</span>';
  return '<div class="card flipcard rv" style="--d:'+(((i||0)%4)*.09).toFixed(2)+'s" tabindex="0" role="button" aria-pressed="false" aria-label="'+esc(p.name)+'. Press to flip for details">'+
   '<div class="inner">'+
   '<div class="face front"><div class="pic" style="background:'+pl.bg2+'"><span class="tag">'+esc(c.name)+'</span>'+ph(p)+'</div><div class="ftxt"><h3>'+esc(p.name)+'</h3><div class="meta">'+esc(p.type)+' / THC '+esc(p.thc)+'</div><span class="price">'+money(p.price)+'</span></div></div>'+
   '<div class="face back"><button class="x" type="button" aria-label="Flip back">&times;</button><div class="tags">'+tags+'</div><h3>'+esc(p.name)+'</h3>'+
   '<ul class="bspecs"><li><span>Species</span><b>'+esc(p.type)+'</b></li><li><span>THC</span><b>'+esc(p.thc)+'</b></li><li><span>Size</span><b>'+esc(p.pack)+'</b></li><li><span>Terpenes</span><b>'+esc(p.terps.join(', '))+'</b></li><li class="pf"><span>Profile</span><b>'+esc(p.note)+'</b></li></ul>'+
   '<div class="bbtn"><a class="btn small light" href="product.html?id='+p.id+'">Details</a><button class="btn small neon" type="button" data-add="'+p.id+'">Add to cart</button></div></div>'+
   '</div></div>';
}
function head(title,sub,crumbs){
  return '<section class="phead"><div class="blob" style="width:380px;height:380px;background:#15a862;left:-80px;top:20px"></div><div class="blob" style="width:300px;height:300px;background:#d4ff3a;right:6%;top:40px;animation-delay:-5s;opacity:.28"></div><div class="trees" data-px="-.12">'+Art.treeSvg('#2bff95',38,6,70,190)+'</div><div class="wrap"><div class="crumbs">'+(crumbs||'<a href="index.html">Home</a>')+'</div><div class="eyebrow">Boreal Cannabis Co.</div><h1 class="rv">'+title+'</h1><p class="rv" style="--d:.15s">'+sub+'</p></div></section>';
}
function wrText(t,hl){
  return t.split(' ').map(function(w){return '<span'+(hl.indexOf(w)>-1?' class="hl"':'')+'>'+esc(w)+'</span>'}).join(' ');
}
function jrows(list){
  return list.map(function(po){return '<a class="jrow rv" href="post.html?id='+po.id+'"><div class="th">'+Art.postArt(po.art)+'</div><div><div class="eyebrow">'+po.tag+'</div><h3>'+esc(po.title)+'</h3></div><small>'+po.date+'</small></a>'}).join('');
}
function shape(){return ''}

/* ---------- PAGES ---------- */
var pages={};
pages.home=function(){
  var s1=P.filter(function(p){return p.line==='cordwood'})[0],s2=P.filter(function(p){return p.line==='hoarfrost'})[0],s3=P.filter(function(p){return p.line==='emberone'})[0];
  var feat=[P[0],P[8],P[16],P[22],P[30],P[44],P[40],P[27]];
  var sample={'pre-rolls':s1,'infused-pre-rolls':s2,'vapes':s3,'dried-flower':P.filter(function(p){return p.line==='canopy'})[0]};
  var fl='';for(var i=0;i<16;i++){fl+='<i class="fly" style="left:'+(5+Math.random()*90).toFixed(1)+'%;top:'+(52+Math.random()*34).toFixed(1)+'%;animation-delay:-'+(Math.random()*8).toFixed(1)+'s;animation-duration:'+(7+Math.random()*7).toFixed(1)+'s"></i>'}
  var rib=function(arr){return arr.map(function(t,i){return '<span'+(i%2?' class="o"':'')+'>'+t+' &nbsp;&#10022;&nbsp; </span>'}).join('')};
  var rib1='<div>'+(rib(['Slow cured','Small batch','Northern grown','Hand finished','Packed fresh'])+'').repeat(4)+'</div>';
  var rib2='<div>'+(rib(['Pre-rolls','Vapes','Flower','Infused','Take it outside'])+'').repeat(4)+'</div>';
  return '<section class="hero" id="story"><div class="hero-bg"><div class="hill" id="h2">'+Art.treeSvg('#0a3d2c',40,8,120,260)+'</div><div class="hill" id="h3">'+Art.treeSvg('#031510',34,21,90,190)+'</div></div>'+
   '<div class="hero-grid"><div class="hero-copy"><div class="eyebrow">Boreal Cannabis Co.</div><h1><span>Grown</span><span class="out">wild.</span></h1><p>Pre-rolls, vapes and flower for every kind of trail, slow cured and packed fresh.</p><div class="cta"><a class="btn neon" href="shop.html">Shop the range</a><a class="btn ghost" href="stores.html">Find a store</a></div></div>'+
   '<div class="hero-art"><div class="fl" data-k=".6">'+ph(s1)+'</div><div class="fl" data-k="1">'+ph(s2)+'</div><div class="fl" data-k=".8">'+ph(s3)+'</div></div></div></section>'+
   '<div class="ribbon">'+rib1+'</div>'+
   '<section class="sec cream" style="padding-top:10rem">'+shape({css:'right:4%;top:6rem;',px:-.15,c:'#15a862',w:150})+'<div class="wrap"><div class="rv" style="margin-bottom:3rem"><div class="eyebrow">Four ways in</div><h2 class="big">Choose<br>your trail</h2></div>'+
   C.map(function(c){var sp=sample[c.id];return '<a class="trail rv" href="shop.html?cat='+c.id+'"><div><h3>'+esc(c.name)+'</h3><small>'+esc(c.blurb)+'</small></div><div class="arrow">&rarr;</div></a>'}).join('')+'</div></section>'+
   '<section class="sec dark cut" style="margin-top:0">'+shape({css:'left:3%;top:9rem;',px:.25,w:110})+'<div class="wrap"><div class="row-head rv" style="display:flex;justify-content:space-between;align-items:end;flex-wrap:wrap;gap:1.4rem;margin-bottom:3.5rem"><div><div class="eyebrow">Fresh from the lodge</div><h2 class="big">Trail<br>favourites</h2></div><a class="btn neon" href="shop.html">See everything</a></div><div class="grid">'+feat.map(card).join('')+'</div></div></section>'+
   '<section class="sec lime" style="padding:9rem 0"><div class="wrap"><div class="eyebrow" style="color:var(--ink)">Our story</div><p class="wr" id="wr" style="margin:1.4rem 0 2.4rem;max-width:1100px">'+wrText('We grow slow. We cure slower. Everything we make is meant for the long way home.',['slow.','slower.','long','way','home.'])+'</p><a class="btn" href="about.html">Read our story</a></div></section>'+
   '<div class="ribbon rev">'+rib2+'</div>'+
   '<section class="sec cream" style="padding-top:9rem"><div class="wrap"><div class="rv" style="display:flex;justify-content:space-between;align-items:end;flex-wrap:wrap;gap:1.4rem;margin-bottom:3rem"><div><div class="eyebrow">The journal</div><h2 class="big">Notes from<br>the trail</h2></div><a class="btn" href="blog.html">All posts</a></div>'+jrows(B.posts)+'</div></section>'+
   '<section class="sec dark"><div class="wrap"><div class="stats">'+
   '<div class="stat rv"><b data-count="'+P.length+'">0</b><span>Products</span></div><div class="stat rv" style="--d:.1s"><b data-count="'+L.length+'">0</b><span>Product lines</span></div><div class="stat rv" style="--d:.2s"><b data-count="'+C.length+'">0</b><span>Categories</span></div><div class="stat rv" style="--d:.3s"><b data-count="'+B.provinces.length+'">0</b><span>Provinces served</span></div></div></div></section>'+
   '<section class="sec green"><div class="wrap two"><div class="rv left"><h2 class="mid">Find a store<br>near you</h2><p class="lead" style="margin:1rem 0 1.6rem">Browse licensed retailers by province.</p><a class="btn" href="stores.html">Where to buy</a></div><div class="rv right"><h2 class="mid">Join the<br>Boreal letter</h2><p class="lead" style="margin:1rem 0 1.4rem">New drops and field notes. No spam.</p><form id="news" class="news"><input type="email" required placeholder="you@example.com" aria-label="Email"><button type="submit">Join</button></form></div></div></section>';
};
pages.shop=function(){
  var cat=param('cat'),line=param('line'),sort=param('sort')||'default';
  var title='Shop',sub='Pre-rolls, infused pre-rolls, vapes and flower.',crumbs='<a href="index.html">Home</a> / Shop';
  if(line&&lineOf(line)){var l=lineOf(line);title=esc(l.name);sub=l.blurb;crumbs='<a href="index.html">Home</a> / <a href="shop.html">Shop</a> / <a href="shop.html?cat='+l.cat+'">'+catOf(l.cat).name+'</a>';cat=l.cat}
  else if(cat&&catOf(cat)){title=esc(catOf(cat).name);sub=catOf(cat).blurb;crumbs='<a href="index.html">Home</a> / <a href="shop.html">Shop</a>'}
  var list=P.filter(function(p){return line?p.line===line:(cat?p.cat===cat:true)});
  if(sort==='low')list=list.slice().sort(function(a,b){return a.price-b.price});
  if(sort==='high')list=list.slice().sort(function(a,b){return b.price-a.price});
  if(sort==='az')list=list.slice().sort(function(a,b){return a.name.localeCompare(b.name)});
  var chips='<a class="chip '+(!cat&&!line?'on':'')+'" href="shop.html">All</a>'+C.map(function(c){return '<a class="chip '+(cat===c.id&&!line?'on':'')+'" href="shop.html?cat='+c.id+'">'+c.name+'</a>'}).join('');
  var lchips=cat?'<div class="filters" style="margin-top:0">'+L.filter(function(l){return l.cat===cat}).map(function(l){return '<a class="chip '+(line===l.id?'on':'')+'" href="shop.html?line='+l.id+'">'+l.name+'</a>'}).join('')+'</div>':'';
  return head(title,esc(sub),crumbs)+'<section class="sec" style="padding-top:5rem"><div class="wrap"><div class="filters" style="margin-top:0">'+chips+'</div>'+lchips+
   '<div style="display:flex;justify-content:space-between;align-items:center;margin:1.4rem 0 2.4rem"><b style="font-family:var(--display);font-size:1.6rem;text-transform:uppercase;font-weight:400">'+list.length+' products</b><label class="l">Sort <select class="i" id="sort"><option value="default">Featured</option><option value="az">Name A to Z</option><option value="low">Price low to high</option><option value="high">Price high to low</option></select></label></div>'+
   (list.length?'<div class="grid">'+list.map(card).join('')+'</div>':'<div class="empty">Nothing here yet.</div>')+'</div></section>';
};
pages.shopAfter=function(){
  var s=$('#sort');if(!s)return;s.value=param('sort')||'default';
  s.onchange=function(){var u=location.search.replace(/[?&]sort=[^&]*/g,'').replace(/^&/,'?');var sep=u.indexOf('?')<0?'?':'&';location.search=u+sep+'sort='+s.value};
};
pages.product=function(){
  var p=byId(param('id'));
  if(!p)return '<section class="sec" style="padding-top:12rem"><div class="wrap"><h1 class="big">Not found</h1><p style="margin:1rem 0 2rem">That product does not exist.</p><a class="btn" href="shop.html">Back to shop</a></div></section>';
  var l=lineOf(p.line),c=catOf(p.cat),pl=Art.pal(p.name+p.line);
  var rel=P.filter(function(x){return x.line===p.line&&x.id!==p.id}).slice(0,4);
  if(rel.length<4)rel=rel.concat(P.filter(function(x){return x.cat===p.cat&&x.line!==p.line}).slice(0,4-rel.length));
  document.title=p.name+' | Boreal Cannabis Co.';
  return '<div class="wrap"><div class="pdp"><div class="bigpic rv zoom" style="background:'+pl.bg2+'">'+ph(p)+'</div>'+
   '<div class="rv right"><div class="crumbs"><a href="shop.html?cat='+c.id+'">'+c.name+'</a> / <a href="shop.html?line='+l.id+'">'+l.name+'</a></div><div class="eyebrow">'+esc(p.type)+'</div><h1>'+esc(p.name)+'</h1><p style="max-width:520px">'+esc(p.note)+' '+esc(l.blurb)+'</p><div class="price">'+money(p.price)+'</div>'+
   '<div class="buyrow"><div class="qty"><button id="qm" aria-label="Less">-</button><input id="qv" value="1" readonly><button id="qp" aria-label="More">+</button></div><button class="btn" id="buy">Add to cart</button></div>'+
   '<ul class="specs"><li><span>Type</span><b>'+esc(p.type)+'</b></li><li><span>THC</span><b>'+esc(p.thc)+'</b></li><li><span>Format</span><b>'+esc(c.name)+'</b></li><li><span>Size</span><b>'+esc(p.pack)+'</b></li></ul>'+
   '<div><b style="font-family:var(--display);font-weight:400;text-transform:uppercase;font-size:1.2rem">Dominant terpenes</b><div class="terps">'+p.terps.map(function(t){return '<span class="terp">'+esc(t)+'</span>'}).join('')+'</div></div>'+
   '<div class="notice">Potency and terpene values are approximate and may vary from batch to batch. Keep out of reach of children and pets.</div></div></div>'+
   '<div class="rv" style="margin:3rem 0 2.4rem"><div class="eyebrow">You might also like</div><h2 class="mid">More from the trail</h2></div><div class="grid" style="margin-bottom:7rem">'+rel.map(card).join('')+'</div></div>';
};
pages.productAfter=function(){
  var p=byId(param('id'));if(!p)return;var q=1,v=$('#qv');
  $('#qm').onclick=function(){q=Math.max(1,q-1);v.value=q};$('#qp').onclick=function(){q=Math.min(20,q+1);v.value=q};
  $('#buy').onclick=function(){addToCart(p.id,q)};
};
pages.about=function(){
  var tm=[['Head of Cultivation','Oversees every grow room, from seed selection through harvest, with a focus on plant health and consistency.'],['Curing Lead','Manages the drying and curing process, inspecting each batch to protect its aroma, flavour and quality.'],['Quality Assurance Lead','Reviews every batch against our quality standards before it is packaged and released for sale.']];
  return head('Our story','Small batches, slow curing and a lot of fresh air.','<a href="index.html">Home</a> / Our story')+
   '<section class="sec"><div class="wrap two"><div class="rv left"><div class="eyebrow">Where it began</div><h2 class="big" style="margin:.5rem 0 1.2rem">A few rows,<br>a long season</h2><p style="margin-bottom:1rem">Boreal Cannabis Co. was founded by a small team with a shared respect for the north and a clear standard for quality: cannabis that is carefully grown, properly cured and honestly labelled.</p><p style="margin-bottom:1rem">We cultivate in small, closely managed rooms where every plant receives individual attention. Our flower is dried and cured slowly to preserve its aroma, flavour and terpene profile, and each product is packed by hand in small batches.</p><p>Our commitment is simple: consistent products, transparent information and responsible practices at every stage, from cultivation to your door.</p></div><div class="rv right" style="border-radius:44% 56% 50% 50% / 52% 48% 52% 48%;overflow:hidden;aspect-ratio:1/1;background:#0a3d2c;animation:morph 12s ease-in-out infinite alternate">'+Art.postArt(0).replace('<svg viewBox','<svg style="width:100%;height:100%" viewBox')+'</div></div></section>'+
   '<section class="sec dark cut"><div class="wrap"><div class="rv" style="margin-bottom:3rem"><div class="eyebrow">How we work</div><h2 class="big">The Boreal way</h2></div><div class="cols3">'+
   [['leaf','Grow','Small rooms, careful hands and a watch on every plant from seed to harvest.'],['drop','Cure','Weeks of slow drying and curing so flavour and aroma have time to develop.'],['hand','Pack','Hand finished, sealed fresh and labelled clearly so you know what you are getting.']].map(function(v,i){return '<div class="rv" style="--d:'+(i*.12)+'s">'+Art.icon(v[0]).replace('<svg','<svg style="width:60px;margin-bottom:1rem"')+'<h3 class="mid" style="color:var(--lime)">'+v[1]+'</h3><p style="margin-top:.6rem">'+v[2]+'</p></div>'}).join('')+'</div></div></section>'+
   '<section class="sec"><div class="wrap"><div class="rv" style="margin-bottom:3rem"><div class="eyebrow">The crew</div><h2 class="big">Meet the team</h2></div><div class="team">'+
   tm.map(function(t,i){return '<div class="person rv" style="--d:'+(i*.12)+'s"><div class="avatar" style="background:'+Art.pal('t'+i).c1+'"><svg viewBox="0 0 80 80" width="60">'+Art.mark('#f6f1e1','#d4ff3a',1)+'</svg></div><h3>'+t[0]+'</h3><p>'+t[1]+'</p></div>'}).join('')+'</div></div></section>';
};
pages.contact=function(){
  return head('Contact','Questions, feedback or a hello from the trail. We read everything.','<a href="index.html">Home</a> / Contact')+
   '<section class="sec"><div class="wrap two" style="align-items:start"><div class="rv left"><h2 class="big" style="margin-bottom:1rem">Say<br>hello</h2><p style="margin-bottom:1.4rem">We read everything and reply within two business days.</p><p><b>Email</b><br>'+((window.__S&&window.__S.email)||'hello@example.com')+'</p><p style="margin-top:.8rem"><b>Hours</b><br>Monday to Friday, 9 to 5</p></div>'+
   '<form id="contact" class="rv right" novalidate><div class="two-f"><div class="f"><label class="l" for="cn">Name</label><input class="i" id="cn" required><div class="err"></div></div><div class="f"><label class="l" for="ce">Email</label><input class="i" id="ce" type="email" required><div class="err"></div></div></div><div class="f"><label class="l" for="cs">Subject</label><select class="i" id="cs"><option>General question</option><option>Product feedback</option><option>Wholesale</option><option>Media</option></select></div><div class="f"><label class="l" for="cm">Message</label><textarea class="i" id="cm" rows="5" required></textarea><div class="err"></div></div><button class="btn" type="submit">Send message</button></form></div></section>';
};
pages.blog=function(){
  return head('Journal','Notes on growing, curing and getting outside.','<a href="index.html">Home</a> / Journal')+'<section class="sec cream"><div class="wrap">'+jrows(B.posts)+'</div></section>';
};
pages.post=function(){
  var po=B.posts.filter(function(x){return x.id===param('id')})[0]||B.posts[0];
  document.title=po.title+' | Boreal Cannabis Co.';
  return head(esc(po.title),po.date+' / '+po.tag,'<a href="index.html">Home</a> / <a href="blog.html">Journal</a>')+
   '<section class="sec" style="padding-top:5rem"><div class="wrap"><div class="rv zoom" style="height:300px;border-radius:30px;overflow:hidden;margin-bottom:2rem">'+Art.postArt(po.art).replace('<svg viewBox','<svg style="width:100%;height:100%" viewBox')+'</div><div class="prose" style="padding-top:0">'+po.body.map(function(t,i){return '<p class="rv" style="--d:'+(i*.05)+'s;font-size:1.1rem">'+esc(t)+'</p>'}).join('')+'<a class="btn" href="blog.html">Back to journal</a></div></div></section>';
};
pages.stores=function(){
  return head('Where to buy','Find a licensed retailer by province. Listings below are sample placeholders.','<a href="index.html">Home</a> / Where to buy')+
   '<section class="sec" style="padding-top:5rem"><div class="wrap"><div class="filters" id="pf" style="margin-top:0"><button class="chip on" data-p="">All provinces</button>'+B.provinces.map(function(p){return '<button class="chip" data-p="'+esc(p)+'">'+esc(p)+'</button>'}).join('')+'</div><div class="stores" id="sl"></div></div></section>';
};
pages.storesAfter=function(){
  function draw(p){$('#sl').innerHTML=B.stores.filter(function(s){return !p||s.prov===p}).map(function(s,i){return '<div class="store rv in"><h3>'+esc(s.name)+'</h3><div>'+esc(s.city)+', '+esc(s.prov)+'</div><small>Sample listing. Replace with a real retailer.</small></div>'}).join('')||'<div class="empty">No sample stores in this province yet.</div>'}
  draw('');
  $('#pf').onclick=function(e){var b=e.target.closest('[data-p]');if(!b)return;$$('#pf .chip').forEach(function(c){c.classList.remove('on')});b.classList.add('on');draw(b.dataset.p)};
};
function renderCartPage(){
  var cp=$('#cart-page');
  cp.innerHTML=cart.length?'<div>'+cart.map(lineHtml).join('')+'</div><div class="side"><h3 class="mid" style="margin-bottom:1rem">Summary</h3>'+totalsHtml()+'<a class="btn" style="width:100%;text-align:center;margin-top:1.2rem" href="checkout.html">Checkout</a><p style="font-size:.8rem;margin-top:.8rem;opacity:.75">Free shipping on orders over $75.</p></div>':'<div style="grid-column:1/-1;text-align:center;padding:4rem 0"><h2 class="big">Cart is empty</h2><p style="margin:.8rem 0 1.6rem">Let us fix that.</p><a class="btn" href="shop.html">Shop the range</a></div>';
  loadPhotos(cp);
}
pages.cart=function(){return head('Your cart','Review your items before checkout.','<a href="index.html">Home</a> / Cart')+'<div class="wrap"><div class="cart-page" id="cart-page" style="padding-top:5rem"></div></div>'};
pages.cartAfter=function(){renderCartPage();bindCartClicks($('#cart-page'))};
pages.checkout=function(){
  return head('Checkout','Tell us where to deliver. We confirm every order by email.','<a href="index.html">Home</a> / <a href="cart.html">Cart</a> / Checkout')+
   '<div class="wrap" id="co-wrap"><div class="cart-page" style="padding-top:5rem"><form id="co" novalidate><h3 class="mid" style="margin-bottom:1.4rem">Delivery details</h3>'+
   '<div class="two-f"><div class="f"><label class="l" for="fn">First name</label><input class="i" id="fn" required><div class="err"></div></div><div class="f"><label class="l" for="ln">Last name</label><input class="i" id="ln" required><div class="err"></div></div></div>'+
   '<div class="f"><label class="l" for="em">Email</label><input class="i" id="em" type="email" required><div class="err"></div></div>'+
   '<div class="f"><label class="l" for="ad">Street address</label><input class="i" id="ad" required><div class="err"></div></div>'+
   '<div class="two-f"><div class="f"><label class="l" for="ct">City</label><input class="i" id="ct" required><div class="err"></div></div><div class="f"><label class="l" for="pv">Province</label><select class="i" id="pv">'+B.provinces.map(function(p){return '<option>'+esc(p)+'</option>'}).join('')+'</select></div></div>'+
   '<div class="f"><label class="l" for="pc">Postal code</label><input class="i" id="pc" placeholder="A1A 1A1" required><div class="err"></div></div>'+
   '<div class="f"><label style="display:flex;gap:.6rem;align-items:flex-start;font-size:.9rem"><input type="checkbox" id="age" style="margin-top:.3rem"> I confirm I am of legal age in my province or territory and will show valid ID on delivery.</label><div class="err" id="age-err"></div></div>'+
   '<div class="notice">No payment is taken online. After you place your order we email you to arrange payment and delivery.</div><button class="btn" style="margin-top:1.4rem" type="submit">Place order</button></form>'+
   '<div class="side"><h3 class="mid" style="margin-bottom:1rem">Your order</h3><div id="co-summary"></div></div></div></div>';
};
pages.checkoutAfter=function(){
  renderCartUI();
  var f=$('#co');
  f.onsubmit=function(e){
    e.preventDefault();var ok=true;
    $$('input[required]',f).forEach(function(i){
      var er=i.parentNode.querySelector('.err'),bad=!i.value.trim()||(i.type==='email'&&!/^\S+@\S+\.\S+$/.test(i.value));
      er.textContent=bad?'Please fill this in correctly.':'';if(bad)ok=false;
    });
    if(!$('#age').checked){$('#age-err').textContent='Please confirm your age to continue.';ok=false}else $('#age-err').textContent='';
    if(!cart.length){toast('Your cart is empty');ok=false}
    if(!ok)return;
    var data={first:$('#fn').value.trim(),last:$('#ln').value.trim(),email:$('#em').value.trim(),address:$('#ad').value.trim(),city:$('#ct').value.trim(),province:$('#pv').value,postal:$('#pc').value.trim(),items:cart.map(function(i){return{id:i.id,q:i.q}})};
    var btn=f.querySelector('button[type=submit]');btn.disabled=true;btn.textContent='Sending...';
    var rest=(window.__S&&window.__S.rest)||'/wp-json/';
    fetch(rest+'boreal/v1/order',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}).then(function(r){return r.json().then(function(j){return{ok:r.ok,j:j}})}).then(function(res){
      if(!res.ok||!res.j||!res.j.ok)throw new Error('fail');
      var name=esc(data.first),mail=esc(data.email);
      cart=[];saveCart();
      $('#co-wrap').innerHTML='<div class="ok-box">'+Art.logo('#0a3d2c','#15a862','').replace('<svg','<svg style="width:240px;margin:0 auto"')+'<h1>Thank you, '+name+'</h1><p>Your order <b>'+esc(res.j.no)+'</b> for <b>'+money(res.j.total)+'</b> has been received.</p><p style="margin-top:.6rem">We emailed a confirmation to '+mail+'. We will contact you to arrange payment and delivery.</p><a class="btn" style="margin-top:1.8rem" href="shop.html">Keep browsing</a></div>';
    }).catch(function(){btn.disabled=false;btn.textContent='Place order';toast('Sorry, the order could not be sent. Please try again.')});
    window.scrollTo(0,0);
  };
};
function legal(kind){
  var em=(window.__S&&window.__S.email)||'';
  var tp={privacy:['Privacy Policy',[
   ["Introduction","Boreal Cannabis Co. (\"Boreal\", \"we\", \"us\") respects your privacy. This policy explains what personal information we collect through this website, how we use and protect it, and the choices available to you. By using this site you acknowledge the practices described here."],
   ["Information we collect","We collect the information you provide directly, such as your name, email address, delivery address, telephone number and the contents of your order or message when you place an order, contact us or subscribe to our newsletter. We also collect limited technical information, such as browser type and pages viewed, to keep the site secure and functioning properly."],
   ["How we use your information","We use your information to process and fulfil orders, verify eligibility, communicate with you about your purchases, respond to enquiries, maintain the security and performance of the site and, where you have subscribed, send our newsletter. We do not sell your personal information."],
   ["Disclosure to third parties","We share personal information only where necessary to operate our business, for example with delivery providers and technology service providers who process data on our behalf, or where disclosure is required by law or by a regulatory authority. These parties are permitted to use your information only for the services they provide to us."],
   ["Cookies and browser storage","This site uses your browser's local storage to remember your cart and, if you choose, your age verification for up to 30 days. This information stays on your device and can be cleared at any time through your browser settings."],
   ["Retention and security","We retain personal information only as long as needed for the purposes described in this policy or as required by law. We apply reasonable administrative, technical and physical safeguards to protect your information, although no method of transmission over the internet can be guaranteed to be completely secure."],
   ["Your rights","You may request access to the personal information we hold about you, ask us to correct or delete it, or withdraw your consent to marketing communications at any time. Newsletter emails include a simple way to unsubscribe. To make a request, contact us using the details below and we will respond within a reasonable time."],
   ["Age verification","Cannabis products are restricted to adults of legal age in their province or territory. We ask visitors to confirm their age before entering the site, and age may be verified again at the time of delivery."],
   ["Changes to this policy","We may update this policy from time to time to reflect changes in our practices or legal requirements. The date at the bottom of this page indicates when it was last revised."],
   ["Contact us","Questions about this policy or about your personal information can be sent to "+em+"."],
   ["Last updated","December 1, 2026"]],'Privacy','How Boreal Cannabis Co. collects, uses and protects your personal information.'],
   terms:['Terms and Conditions',[
   ["Acceptance of terms","By accessing this website or placing an order, you agree to these Terms and Conditions and to our Privacy Policy. If you do not agree, please do not use the site."],
   ["Eligibility","You must be of legal age to purchase and possess cannabis in your province or territory to use this site and place an order. We may require proof of age at any time, including at delivery, and reserve the right to refuse or cancel any order where eligibility cannot be confirmed."],
   ["Product information","We make reasonable efforts to describe our products accurately. Potency, terpene and other product values are approximate and may vary from batch to batch. Product images are illustrative. Always read the label and follow the instructions for use."],
   ["Orders and pricing","Orders placed through this site are requests to purchase and are not final until we confirm them by email. Prices are shown in Canadian dollars and may change without notice. Following your request, we will contact you to confirm availability, arrange payment and schedule delivery. We reserve the right to limit quantities or decline any order."],
   ["Delivery","Delivery is available only where permitted by applicable law. Orders must be received by an adult of legal age who may be asked to present valid identification. Delivery times are estimates and are not guaranteed."],
   ["Quality concerns","If an item arrives damaged or not as described, please contact us promptly with your order number. We will review each concern and work with you toward a fair resolution, subject to applicable law."],
   ["Responsible use","Cannabis is for adult use only. Keep all products securely stored and out of reach of children and pets. Do not drive or operate machinery after consuming cannabis. Consult a health care professional if you have questions about use."],
   ["Intellectual property","All content on this site, including the Boreal name, logo, text, graphics and design, belongs to Boreal Cannabis Co. and may not be copied, reproduced or used without our written permission."],
   ["Limitation of liability","To the fullest extent permitted by law, Boreal Cannabis Co. is not liable for indirect or consequential losses arising from the use of this site or our products. Nothing in these terms limits any rights you have under applicable consumer protection law."],
   ["Governing law","These terms are governed by the laws of the province in which Boreal Cannabis Co. operates and the federal laws of Canada that apply there."],
   ["Changes to these terms","We may revise these terms from time to time. The updated version takes effect when posted on this page, and continued use of the site means you accept the changes."],
   ["Contact us","Questions about these terms can be sent to "+em+"."],
   ["Last updated","December 1, 2026"]],'Terms','The terms that apply when you use the Boreal Cannabis Co. website and place an order.']}[kind];
  return head(tp[2],tp[3],'<a href="index.html">Home</a> / '+tp[0])+
   '<div class="wrap"><div class="prose" style="padding-top:4rem">'+tp[1].map(function(s){return '<h2 class="rv">'+s[0]+'</h2><p class="rv">'+s[1]+'</p>'}).join('')+'</div></div>';
}
pages.privacy=function(){return legal('privacy')};
pages.terms=function(){return legal('terms')};

/* ---------- EFFECTS ---------- */
var fx={};
fx.story=function(){
  var story=$('#story');if(!story)return function(){};
  var fls=$$('.fl',story);
  return function(){
    var vh=window.innerHeight,r=story.getBoundingClientRect();
    var p=clamp(-r.top/(vh*.8));
    fls.forEach(function(f){var k=parseFloat(f.dataset.k)||1;f.style.transform='translateY('+(-p*k*44).toFixed(0)+'px)'});
  };
};
fx.parallax=function(){
  var els=$$('[data-px]'),vh=window.innerHeight;
  els.forEach(function(e){var r=e.getBoundingClientRect(),k=parseFloat(e.dataset.px);e.style.transform='translateY('+(((r.top+r.height/2)-vh/2)*k*-1).toFixed(1)+'px)'});
};
fx.words=function(){
  var wr=$('#wr');if(!wr)return;
  var sp=$$('span',wr),r=wr.getBoundingClientRect(),vh=window.innerHeight;
  var prog=clamp((vh*.85-r.top)/(r.height+vh*.35)),n=Math.floor(prog*sp.length*1.08);
  sp.forEach(function(s,i){s.classList.toggle('on',i<n)});
};
function initReveal(){
  if(!('IntersectionObserver' in window)){$$('.rv').forEach(function(e){e.classList.add('in')});return}
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12,rootMargin:'0px 0px -6% 0px'});
  $$('.rv').forEach(function(e){io.observe(e)});
  var co=new IntersectionObserver(function(es){es.forEach(function(e){
    if(!e.isIntersecting)return;co.unobserve(e.target);
    var to=parseInt(e.target.dataset.count,10),t0=performance.now();
    (function step(t){var k=clamp((t-t0)/1600),v=Math.round(to*(1-Math.pow(1-k,3)));e.target.textContent=v;if(k<1)requestAnimationFrame(step)})(t0);
  })},{threshold:.5});
  $$('[data-count]').forEach(function(e){co.observe(e)});
}
function initHover(){}
function initFlip(root){
  function set(c,on){c.classList.toggle('flipped',on);c.setAttribute('aria-pressed',on?'true':'false')}
  root.addEventListener('click',function(e){
    var c=e.target.closest('.flipcard');if(!c)return;
    if(e.target.closest('a,[data-add]'))return;
    set(c,!c.classList.contains('flipped'));
  });
  root.addEventListener('keydown',function(e){
    var c=e.target.closest&&e.target.closest('.flipcard');
    if(c&&e.target===c&&(e.key==='Enter'||e.key===' ')){e.preventDefault();set(c,!c.classList.contains('flipped'))}
  });
  document.addEventListener('keydown',function(e){if(e.key==='Escape')$$('.flipcard.flipped').forEach(function(c){set(c,false)})});
}
function initWipe(){
  var w=document.createElement('div');w.className='wipe';w.innerHTML='<svg viewBox="0 0 80 80">'+Art.mark('#d4ff3a','#f6f1e1',1)+'</svg>';
  document.body.insertBefore(w,document.body.firstChild);
  requestAnimationFrame(function(){requestAnimationFrame(function(){document.body.classList.add('ready')})});
  document.addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('a[href]');
    if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||a.target==='_blank')return;
    var h=a.getAttribute('href');
    if(!h||h.charAt(0)==='#'||/^(https?:|mailto:|tel:)/.test(h))return;
    e.preventDefault();document.body.classList.add('leaving');
    setTimeout(function(){location.href=h},520);
  });
  window.addEventListener('pageshow',function(e){if(e.persisted){document.body.classList.remove('leaving')}});
}
function initScroll(){
  var story=fx.story(),ticking=false,last=0,hdr=$('#hdr'),solid=document.body.dataset.page==='product';
  function run(){
    ticking=false;
    story();fx.parallax();fx.words();
    var y=window.scrollY;
    hdr.classList.toggle('scrolled',solid||y>40);
    hdr.classList.toggle('hide',y>400&&y>last+4&&!$('#mmenu').classList.contains('on'));
    if(y<last-4)hdr.classList.remove('hide');
    last=y;
  }
  function req(){if(!ticking){ticking=true;requestAnimationFrame(run)}}
  window.addEventListener('scroll',req,{passive:true});window.addEventListener('resize',req);run();
}

/* ---------- BOOT ---------- */
function boot(){
  var pg=document.body.dataset.page||'home';
  var app=$('#app');
  app.innerHTML=(pages[pg]||pages.home)();
  shell();
  bindCartClicks(app);
  initFlip(app);
  renderCartUI();
  if(pages[pg+'After'])pages[pg+'After']();
  var n=$('#news');if(n)n.onsubmit=function(e){e.preventDefault();n.reset();toast('Thanks for joining')};
  var c=$('#contact');
  if(c)c.onsubmit=function(e){
    e.preventDefault();var ok=true;
    $$('[required]',c).forEach(function(i){var er=i.parentNode.querySelector('.err'),bad=!i.value.trim()||(i.type==='email'&&!/^\S+@\S+\.\S+$/.test(i.value));er.textContent=bad?'Please fill this in correctly.':'';if(bad)ok=false});
    if(ok){var rest=(window.__S&&window.__S.rest)||'/wp-json/';
      fetch(rest+'boreal/v1/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:$('#cn').value.trim(),email:$('#ce').value.trim(),subject:$('#cs').value,message:$('#cm').value.trim()})}).then(function(r){return r.json().then(function(j){return{ok:r.ok,j:j}})}).then(function(res){if(!res.ok||!res.j||!res.j.ok)throw new Error('fail');c.reset();toast('Message sent. Thank you!')}).catch(function(){toast('Sorry, the message could not be sent. Please try again.')})}
  };
  loadPhotos(document);
  initReveal();initHover();initWipe();initScroll();
  ageGate();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
