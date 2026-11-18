/* Boreal Cannabis Co. - all artwork is drawn here as SVG (original, no external images) */
(function(){
function hash(s){var h=0;for(var i=0;i<s.length;i++){h=(h*31+s.charCodeAt(i))>>>0}return h}
function rnd(seed){var s=seed>>>0;return function(){s=(s*1664525+1013904223)>>>0;return s/4294967296}}
function pal(name){
  var h=hash(name)%360;
  return{h:h,bg:'hsl('+h+',38%,88%)',bg2:'hsl('+h+',40%,78%)',c1:'hsl('+h+',52%,36%)',c2:'hsl('+h+',62%,54%)',c3:'hsl('+h+',50%,22%)',lite:'hsl('+h+',70%,82%)'};
}
function mark(fg,acc,s){
  s=s||1;
  return '<g transform="scale('+s+')"><circle cx="40" cy="40" r="37" fill="none" stroke="'+fg+'" stroke-width="3"/>'+
  '<path d="M40 14 L52 34 H45 L56 50 H47 L58 64 H22 L33 50 H24 L35 34 H28 Z" fill="'+fg+'"/>'+
  '<rect x="38" y="64" width="4" height="8" fill="'+fg+'"/><circle cx="40" cy="14" r="3.4" fill="'+acc+'"/></g>';
}
function logo(fg,acc,cls){
  return '<svg class="'+(cls||'')+'" viewBox="0 0 330 80" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Boreal Cannabis Co.">'+mark(fg,acc)+
  '<text x="92" y="50" font-family="Iowan Old Style,Palatino,Georgia,serif" font-weight="700" font-size="42" letter-spacing="3" fill="'+fg+'">BOREAL</text>'+
  '<text x="94" y="70" font-family="Trebuchet MS,Segoe UI,Arial,sans-serif" font-weight="700" font-size="12" letter-spacing="7.5" fill="'+acc+'">CANNABIS CO.</text></svg>';
}
function trees(color,count,seed,minH,maxH,w,h){
  var r=rnd(seed),d='M0 '+h+' ';
  var step=w/count;
  for(var i=0;i<count;i++){
    var x=i*step+r()*step*.6,th=minH+r()*(maxH-minH),tw=th*.34;
    var base=h;
    d+='L'+(x-tw)+' '+base+' L'+(x-tw*.55)+' '+(base-th*.35)+' L'+(x-tw*.8)+' '+(base-th*.35)+' L'+(x-tw*.3)+' '+(base-th*.7)+' L'+(x-tw*.5)+' '+(base-th*.7)+' L'+x+' '+(base-th)+' L'+(x+tw*.5)+' '+(base-th*.7)+' L'+(x+tw*.3)+' '+(base-th*.7)+' L'+(x+tw*.8)+' '+(base-th*.35)+' L'+(x+tw*.55)+' '+(base-th*.35)+' L'+(x+tw)+' '+base+' ';
  }
  d+='L'+w+' '+h+' Z';
  return '<path d="'+d+'" fill="'+color+'"/>';
}
function treeSvg(color,count,seed,minH,maxH,cls){
  var w=1440,h=maxH+10;
  return '<svg class="'+(cls||'')+'" viewBox="0 0 '+w+' '+h+'" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">'+trees(color,count,seed,minH,maxH,w,h)+'</svg>';
}
function stars(n,seed){
  var r=rnd(seed),o='';
  for(var i=0;i<n;i++){o+='<i class="star" style="left:'+(r()*100).toFixed(1)+'%;top:'+(r()*60).toFixed(1)+'%;animation-delay:'+(r()*3).toFixed(1)+'s"></i>'}
  return o;
}
/* pieces */
function cone(x,y,rot,p,len,frost){
  len=len||110;
  var s='<g transform="translate('+x+','+y+') rotate('+rot+')">'+
   '<path d="M-13 0 L13 0 L5 '+len+' L-5 '+len+' Z" fill="#f4ecd8"/>'+
   '<path d="M2 0 L13 0 L5 '+len+' L1 '+len+' Z" fill="#000" opacity=".08"/>'+
   '<path d="M-13 0 Q0 -9 13 0 Q6 6 0 5 Q-6 6 -13 0Z" fill="'+p.c3+'"/>'+
   '<rect x="-9.5" y="'+(len*.42)+'" width="19" height="'+(len*.14)+'" fill="'+p.c2+'" transform="skewX(0)" opacity=".95"/>'+
   '<path d="M-5 '+len+' L5 '+len+' L3 '+(len+7)+' L-3 '+(len+7)+' Z" fill="#cfc29d"/>';
  if(frost){for(var i=0;i<14;i++){var r=rnd(i*77+3);s+='<circle cx="'+(-9+r()*18).toFixed(1)+'" cy="'+(r()*len*.4+4).toFixed(1)+'" r="'+(0.8+r()*1.4).toFixed(1)+'" fill="#fff"/>'}}
  return s+'</g>';
}
function sparkle(x,y,sz,c){return '<path d="M'+x+' '+(y-sz)+' L'+(x+sz*.25)+' '+(y-sz*.25)+' L'+(x+sz)+' '+y+' L'+(x+sz*.25)+' '+(y+sz*.25)+' L'+x+' '+(y+sz)+' L'+(x-sz*.25)+' '+(y+sz*.25)+' L'+(x-sz)+' '+y+' L'+(x-sz*.25)+' '+(y-sz*.25)+'Z" fill="'+c+'"/>'}
function label(name,p,x,y,w,fs,line){
  var words=name.split(' '),a=words.slice(0,Math.ceil(words.length/2)).join(' '),b=words.slice(Math.ceil(words.length/2)).join(' ');
  var t='<text x="'+x+'" y="'+y+'" text-anchor="middle" font-family="Iowan Old Style,Palatino,Georgia,serif" font-weight="700" font-size="'+fs+'" fill="#f4ecd8">'+a+'</text>';
  if(b)t+='<text x="'+x+'" y="'+(y+fs+1)+'" text-anchor="middle" font-family="Iowan Old Style,Palatino,Georgia,serif" font-weight="700" font-size="'+fs+'" fill="#f4ecd8">'+b+'</text>';
  return t;
}
function nug(x,y,r,c1,c2,seed){
  var rn=rnd(seed),d='M',n=9,pts=[];
  for(var i=0;i<n;i++){var a=i/n*Math.PI*2,rr=r*(.78+rn()*.4);pts.push([x+Math.cos(a)*rr,y+Math.sin(a)*rr*.82])}
  d+=pts.map(function(p){return p[0].toFixed(1)+' '+p[1].toFixed(1)}).join(' L')+'Z';
  var o='<path d="'+d+'" fill="'+c1+'" stroke="'+c2+'" stroke-width="1.5" stroke-linejoin="round"/>';
  for(var k=0;k<5;k++){o+='<circle cx="'+(x+(rn()-.5)*r*1.1).toFixed(1)+'" cy="'+(y+(rn()-.5)*r*.9).toFixed(1)+'" r="'+(r*.1+rn()*r*.08).toFixed(1)+'" fill="#e8892f"/>'}
  return o+'<path d="M'+(x-r*.3)+' '+(y-r*.1)+' q'+r*.3+' -'+r*.4+' '+r*.6+' 0" fill="none" stroke="'+c2+'" stroke-width="1.2" opacity=".6"/>';
}
function leaf(x,y,s,c){
  return '<g transform="translate('+x+','+y+') scale('+s+')" fill="'+c+'"><path d="M0 -14 L3 -5 L10 -9 L7 -1 L14 0 L6 4 L10 10 L2 6 L0 14 L-2 6 L-10 10 L-6 4 L-14 0 L-7 -1 L-10 -9 L-3 -5Z"/></g>';
}
function art(prod,kind){
  var p=pal(prod.name+prod.line),k=kind||prod.art,s='<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="'+prod.name+'">';
  var line=B.lines.filter(function(l){return l.id===prod.line})[0];
  k=kind||(line&&line.art);
  var wm=function(x,y,sc){return '<g transform="translate('+x+','+y+')">'+mark('#f4ecd8',p.lite,sc)+'</g>'};
  if(k==='single'){
    s+='<ellipse cx="100" cy="186" rx="44" ry="6" fill="#000" opacity=".12"/>'+cone(116,40,14,p,130)+'<rect x="40" y="108" width="62" height="70" rx="8" fill="'+p.c1+'" transform="rotate(-8 71 143)"/>'+
       '<g transform="rotate(-8 71 143)">'+wm(60,118,.28)+label(prod.name.replace(' Single',''),p,71,160,60,9)+'</g>';
  }else if(k==='packcone'){
    s+='<ellipse cx="100" cy="188" rx="58" ry="6" fill="#000" opacity=".12"/>'+cone(70,28,-9,p,86)+cone(95,22,2,p,92)+cone(120,26,10,p,88)+cone(142,34,18,p,80)+
       '<rect x="42" y="96" width="116" height="86" rx="8" fill="'+p.c1+'"/><rect x="42" y="96" width="116" height="16" rx="8" fill="'+p.c3+'"/>'+wm(52,121,.32)+
       label(prod.name,p,112,134,90,13)+'<text x="100" y="172" text-anchor="middle" font-family="Trebuchet MS,Arial" font-size="7.5" letter-spacing="2" fill="#f4ecd8" opacity=".85">10 x 0.35 G</text>';
  }else if(k==='trio'){
    s+='<ellipse cx="100" cy="188" rx="56" ry="6" fill="#000" opacity=".12"/>'+cone(62,32,-14,p,110)+cone(100,24,0,p,118)+cone(138,32,14,p,110)+
       '<path d="M52 112 H148 V176 Q148 184 140 184 H60 Q52 184 52 176Z" fill="'+p.c1+'"/><rect x="52" y="112" width="96" height="14" fill="'+p.c3+'"/>'+wm(60,130,.26)+label(prod.name,p,112,148,70,12)+
       '<text x="100" y="176" text-anchor="middle" font-family="Trebuchet MS,Arial" font-size="7" letter-spacing="2" fill="#f4ecd8" opacity=".85">3 x 1 G</text>';
  }else if(k==='frost'){
    s+='<ellipse cx="100" cy="188" rx="58" ry="6" fill="#000" opacity=".12"/>'+cone(72,26,-10,p,100,true)+cone(100,20,0,p,108,true)+cone(128,26,10,p,100,true)+
       '<rect x="44" y="104" width="112" height="78" rx="10" fill="'+p.c3+'"/><rect x="44" y="104" width="112" height="78" rx="10" fill="#fff" opacity=".1"/>'+wm(54,114,.28)+label(prod.name,p,112,142,80,12)+
       sparkle(40,40,9,'#fff')+sparkle(164,60,7,'#fff')+sparkle(150,22,5,p.lite)+sparkle(28,96,5,p.lite)+
       '<text x="100" y="172" text-anchor="middle" font-family="Trebuchet MS,Arial" font-size="7" letter-spacing="2" fill="#f4ecd8" opacity=".85">INFUSED 5 X 0.5 G</text>';
  }else if(k==='cart'){
    s+='<ellipse cx="100" cy="188" rx="30" ry="5" fill="#000" opacity=".14"/>'+
       '<rect x="86" y="14" width="28" height="22" rx="4" fill="#bfb7a2"/><rect x="92" y="6" width="16" height="12" rx="3" fill="#8f8a79"/>'+
       '<rect x="76" y="34" width="48" height="136" rx="10" fill="#fff" opacity=".7" stroke="'+p.c3+'" stroke-width="3"/>'+
       '<rect x="82" y="84" width="36" height="78" rx="6" fill="'+p.c2+'"/><rect x="82" y="84" width="36" height="10" rx="5" fill="#fff" opacity=".35"/>'+
       '<rect x="82" y="44" width="36" height="34" rx="4" fill="'+p.c3+'"/>'+wm(88,47,.28)+
       '<rect x="72" y="166" width="56" height="14" rx="4" fill="#8f8a79"/><rect x="92" y="180" width="16" height="8" fill="#bfb7a2"/>'+
       '<text x="100" y="156" text-anchor="middle" font-family="Trebuchet MS,Arial" font-size="7" letter-spacing="1.4" fill="#fff" opacity=".9" transform="rotate(0)">1 G</text>';
  }else if(k==='aio'||k==='surge'){
    s+='<ellipse cx="100" cy="190" rx="32" ry="5" fill="#000" opacity=".14"/>';
    if(k==='surge'){s+='<circle cx="100" cy="100" r="86" fill="'+p.c2+'" opacity=".18"/><circle cx="100" cy="100" r="64" fill="'+p.lite+'" opacity=".25"/>'}
    s+='<rect x="88" y="6" width="24" height="26" rx="8" fill="#2a2a2a"/>'+
       '<rect x="72" y="28" width="56" height="156" rx="16" fill="'+p.c1+'"/><rect x="78" y="40" width="44" height="58" rx="10" fill="'+p.c3+'"/>'+
       '<rect x="82" y="58" width="36" height="36" rx="6" fill="'+p.c2+'"/><rect x="82" y="58" width="36" height="8" rx="4" fill="#fff" opacity=".35"/>'+
       wm(86,106,.34)+label(prod.name.replace(' Surge',''),p,100,148,50,9.5)+
       '<circle cx="100" cy="174" r="5" fill="'+(k==='surge'?'#ffb23c':p.lite)+'"/>'+
       (k==='surge'?'<path d="M100 46 q8 8 0 18 q-8 -10 0 -18Z" fill="#ffb23c"/>'+sparkle(48,52,8,'#ffb23c')+sparkle(156,90,6,'#ffb23c'):'<path d="M80 30 V182" stroke="#fff" stroke-width="2" opacity=".18"/>');
  }else if(k==='jar'){
    s+='<ellipse cx="100" cy="188" rx="52" ry="6" fill="#000" opacity=".14"/>'+
       '<rect x="46" y="34" width="108" height="26" rx="6" fill="#2a2a2a"/><rect x="46" y="34" width="108" height="8" rx="4" fill="#fff" opacity=".15"/>'+
       '<path d="M54 60 H146 L152 172 Q152 184 140 184 H60 Q48 184 48 172Z" fill="#dfe8d8" opacity=".55" stroke="#fff" stroke-width="2"/>'+
       nug(86,150,22,p.c2,p.c3,hash(prod.name))+nug(120,152,20,p.c1,p.c3,hash(prod.name+'b'))+nug(104,124,22,p.c2,p.c3,hash(prod.name+'c'))+nug(78,112,16,p.c1,p.c3,hash(prod.name+'d'))+nug(124,108,15,p.c2,p.c3,hash(prod.name+'e'))+
       '<rect x="64" y="76" width="72" height="44" rx="6" fill="'+p.c3+'" opacity=".96"/>'+wm(68,80,.22)+label(prod.name,p,112,98,50,9)+
       '<text x="100" y="116" text-anchor="middle" font-family="Trebuchet MS,Arial" font-size="6" letter-spacing="1.6" fill="#f4ecd8" opacity=".85">3.5 G</text>';
  }else{ /* pouch */
    s+='<ellipse cx="100" cy="190" rx="50" ry="6" fill="#000" opacity=".14"/>'+
       '<path d="M52 24 H148 L156 176 Q156 186 146 186 H54 Q44 186 44 176Z" fill="'+p.c1+'"/>'+
       '<path d="M52 24 H148 L149 38 H51Z" fill="'+p.c3+'"/><path d="M60 30 H140" stroke="#f4ecd8" stroke-width="1.6" stroke-dasharray="4 3" opacity=".7"/>'+
       wm(60,50,.3)+label(prod.name,p,112,76,80,13)+
       '<rect x="64" y="108" width="72" height="50" rx="10" fill="#f4ecd8" opacity=".9"/>'+nug(88,138,13,p.c2,p.c3,hash(prod.name))+nug(112,136,12,p.c1,p.c3,hash(prod.name+'z'))+
       '<text x="100" y="174" text-anchor="middle" font-family="Trebuchet MS,Arial" font-size="7" letter-spacing="2" fill="#f4ecd8" opacity=".9">MILLED 14 G</text>';
  }
  return s+'</svg>';
}
function postArt(i){
  var cols=[['#e9b872','#2f5d3a','#143a2a'],['#9fc3a8','#2f5d3a','#0c2419'],['#f0b08a','#5d8a4e','#143a2a']][i%3];
  return '<svg viewBox="0 0 400 190" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg"><rect width="400" height="190" fill="'+cols[0]+'"/>'+
   '<circle cx="'+(90+i*100)+'" cy="60" r="30" fill="#fff6d8" opacity=".9"/>'+
   '<path d="M0 150 L70 90 L120 130 L190 70 L270 140 L330 100 L400 150 V190 H0Z" fill="'+cols[1]+'" opacity=".7"/>'+
   '<svg x="0" y="110" width="400" height="80" viewBox="0 0 1440 120" preserveAspectRatio="none">'+trees(cols[2],26,i*13+5,60,110,1440,120)+'</svg></svg>';
}
function icon(kind){
  var c='#f4ecd8',a='#d98e2b';
  var m={
   leaf:'<svg viewBox="0 0 54 54"><path d="M27 6 C12 14 10 34 27 48 C44 34 42 14 27 6Z" fill="none" stroke="'+c+'" stroke-width="3"/><path d="M27 14 V46" stroke="'+a+'" stroke-width="3"/></svg>',
   drop:'<svg viewBox="0 0 54 54"><path d="M27 6 C40 22 44 28 44 34 A17 17 0 0 1 10 34 C10 28 14 22 27 6Z" fill="none" stroke="'+c+'" stroke-width="3"/><path d="M20 36 A8 8 0 0 0 28 43" stroke="'+a+'" stroke-width="3" fill="none"/></svg>',
   hand:'<svg viewBox="0 0 54 54"><circle cx="27" cy="27" r="20" fill="none" stroke="'+c+'" stroke-width="3"/><path d="M16 28 L24 36 L39 19" stroke="'+a+'" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };
  return m[kind];
}
window.Art={art:art,logo:logo,mark:mark,treeSvg:treeSvg,stars:stars,postArt:postArt,pal:pal,icon:icon,leaf:leaf};
})();
