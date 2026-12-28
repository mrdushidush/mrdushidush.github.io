(function(){'use strict';
var $=function(q,r){return (r||document).querySelector(q)},$$=function(q,r){return [].slice.call((r||document).querySelectorAll(q))};
var calm=matchMedia('(prefers-reduced-motion:reduce)').matches,D=window.SITE||{},mouse={x:-9999,y:-9999,on:0},touch=matchMedia('(hover:none)').matches;
addEventListener('pointermove',function(e){if(e.pointerType==='mouse'){mouse.x=e.clientX;mouse.y=e.clientY;mouse.on=1}},{passive:true});
document.documentElement.addEventListener('pointerleave',function(){mouse.on=0});

/* ---- metal that takes light: colour, normals and light passes rendered beforehand, mixed here */
var VS='attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
var FS='precision highp float;varying vec2 v;uniform sampler2D C,N,P;uniform vec2 size,crop;uniform vec3 a,b,sky,mc,m;'+
'void main(){vec2 u=vec2(.5+(v.x-.5)*crop.x,v.y);vec4 t=texture2D(C,u);vec3 c=pow(t.rgb,vec3(2.2));vec3 q=texture2D(N,u).rgb;vec3 n=vec3(q.xy*2.-1.,0.);n.xy*=step(.012,abs(n.xy));n.z=sqrt(max(.05,1.-dot(n.xy,n.xy)));'+
'vec3 l=pow(texture2D(P,u).rgb,vec3(2.2))*vec3(2.6,2.6,1.6);vec3 L=vec3(m.xy-u*size,m.z);float d=length(L);L/=d;vec3 h=normalize(L+vec3(0.,0.,1.));float e=exp2(2.+q.b*7.);'+
'float s=max(dot(n,L),0.)+q.b*(e+8.)/50.*pow(max(dot(n,h),0.),e);s*=min(1.,l.b*1.3)*pow(min(1.6,130./d),2.);'+
'vec3 o=c*(l.r*a+l.g*b+l.b*sky+s*mc);o=o/(1.+max(o-.55,0.)*.55);gl_FragColor=vec4(pow(o,vec3(1./2.2)),1.)*t.a;}';
function Metal(cv,name,w,h,crop){this.cv=cv;this.w=w;this.h=h;this.crop=crop||function(){return 1};this.A=[.3,.3,.3];this.B=[.3,.3,.3];this.S=[.5,.5,.5];this.ready=false;this.key='';this.name='';if(name)this.load(name,w,h)}
Metal.prototype.load=function(name,w,h){if(this.name===name)return;this.name=name;this.w=w;this.h=h;var g=this.g,me=this;this.ready=false;
 if(!g){g=this.g=this.cv.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,preserveDrawingBuffer:false});if(!g)return;
  var pr=this.p=g.createProgram();[[g.VERTEX_SHADER,VS],[g.FRAGMENT_SHADER,FS]].forEach(function(x){var s=g.createShader(x[0]);g.shaderSource(s,x[1]);g.compileShader(s);g.attachShader(pr,s)});g.linkProgram(pr);if(!g.getProgramParameter(pr,g.LINK_STATUS)){this.g=null;return}
  g.useProgram(pr);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);var at=g.getAttribLocation(pr,'p');g.enableVertexAttribArray(at);g.vertexAttribPointer(at,2,g.FLOAT,false,0,0);
  this.u={};['C','N','P','size','crop','a','b','sky','mc','m'].forEach(function(k){me.u[k]=g.getUniformLocation(pr,k)})}
 var left=3;['c','n','l'].forEach(function(k,i){var im=new Image();im.onload=function(){if(me.name!==name)return;g.activeTexture(g.TEXTURE0+i);var t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);g.pixelStorei(g.UNPACK_COLORSPACE_CONVERSION_WEBGL,g.NONE);
   try{g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,im)}catch(e){return}
   g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR);if(--left===0){me.ready=true;me.key=''}};im.onerror=function(){if(tries++<4)setTimeout(function(){im.src=tex(name+'-'+k)+(window.TEX?'':'?'+tries)},500*tries)};var tries=0;im.src=tex(name+'-'+k)})};
Metal.prototype.draw=function(){if(!this.ready)return;var g=this.g,r=this.cv.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight||!r.width)return;
 var dp=Math.min(devicePixelRatio||1,1.6),W=Math.round(r.width*dp),H=Math.round(r.height*dp);if(this.cv.width!==W||this.cv.height!==H){this.cv.width=W;this.cv.height=H;this.key=''}
 var cr=this.crop(r.width),k=r.height/this.h,mx=(mouse.x-r.left-r.width/2)/k+this.w/2,my=(mouse.y-r.top)/k,on=mouse.on&&!touch&&my>-420&&my<this.h+420?1:0;
 var key=[W,H,on?Math.round(mx)+','+Math.round(my):'-'].concat(this.A,this.B,this.S).map(function(q){return typeof q==='number'?q.toFixed(3):q}).join();if(key===this.key)return;this.key=key;
 g.viewport(0,0,W,H);g.uniform1i(this.u.C,0);g.uniform1i(this.u.N,1);g.uniform1i(this.u.P,2);g.uniform2f(this.u.size,this.w,this.h);g.uniform2f(this.u.crop,cr,1);g.uniform3fv(this.u.a,this.A);g.uniform3fv(this.u.b,this.B);g.uniform3fv(this.u.sky,this.S);
 g.uniform3f(this.u.mc,1.5*on,1.18*on,.78*on);g.uniform3f(this.u.m,mx,my,74);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);g.drawArrays(g.TRIANGLES,0,3);this.cv.style.visibility='visible'};
function tex(n){return window.TEX&&TEX[n]||'img/'+n+'.webp'}
function near(cur,to,f){for(var i=0;i<3;i++)cur[i]+=(to[i]-cur[i])*f}

/* ---- sound, off until asked for: everything is synthesised */
var snd={on:false,c:null};
snd.start=function(){var C=window.AudioContext||window.webkitAudioContext;if(!C)return;if(!this.c){var c=this.c=new C(),n=c.createBuffer(1,c.sampleRate*4,c.sampleRate),d=n.getChannelData(0),i,l=0;for(i=0;i<d.length;i++){l=.985*l+.15*(Math.random()*2-1);d[i]=l}this.noise=n;
  this.out=c.createGain();this.out.gain.value=0;this.out.connect(c.destination);
  var w=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain(),lf=c.createOscillator(),lg=c.createGain();w.buffer=n;w.loop=true;f.type='bandpass';f.frequency.value=380;f.Q.value=.8;g.gain.value=.16;lf.frequency.value=.07;lg.gain.value=170;lf.connect(lg);lg.connect(f.frequency);w.connect(f);f.connect(g);g.connect(this.out);w.start();lf.start();
  this.hum=c.createGain();this.hum.gain.value=0;var hf=c.createBiquadFilter();hf.type='lowpass';hf.frequency.value=700;[100,200.6,300.3].forEach(function(fr,k){var o=c.createOscillator(),q=c.createGain();o.type='sawtooth';o.frequency.value=fr;q.gain.value=[.05,.03,.02][k];o.connect(q);q.connect(hf);o.start()});hf.connect(this.hum);this.hum.connect(this.out);
  this.fire=c.createGain();this.fire.gain.value=0;this.fire.connect(this.out);var me=this;setInterval(function(){if(me.on&&me.fire.gain.value>.05&&Math.random()<.5)me.hit(.004+Math.random()*.012,1800+Math.random()*2600,.10+Math.random()*.22,me.fire)},70)}
 this.c.resume();this.on=true;this.out.gain.setTargetAtTime(.8,this.c.currentTime,.4)};
snd.stop=function(){this.on=false;if(this.c)this.out.gain.setTargetAtTime(0,this.c.currentTime,.12)};
snd.hit=function(len,freq,vol,to){if(!this.on)return;var c=this.c,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain(),t=c.currentTime;s.buffer=this.noise;f.type='bandpass';f.frequency.value=freq;f.Q.value=1.2;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+len+.02);s.connect(f);f.connect(g);g.connect(to||this.out);s.start(t,Math.random()*3,len+.05)};
snd.clunk=function(){if(!this.on)return;var c=this.c,o=c.createOscillator(),g=c.createGain(),t=c.currentTime;o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(58,t+.09);g.gain.setValueAtTime(.5,t);g.gain.exponentialRampToValueAtTime(.001,t+.14);o.connect(g);g.connect(this.out);o.start(t);o.stop(t+.16);this.hit(.03,2300,1.1)};
snd.mood=function(h,f){if(!this.c)return;this.hum.gain.setTargetAtTime(h,this.c.currentTime,.15);this.fire.gain.setTargetAtTime(f,this.c.currentTime,.3)};
var sb=$('#sound');if(sb)sb.onclick=function(){if(snd.on){snd.stop()}else{snd.start();snd.clunk()}sb.textContent='Sound: '+(snd.on?'on':'off');sb.setAttribute('aria-pressed',snd.on)};

/* ---- art pack hint and sliders, on every page */
$$('.wipe').forEach(function(w){var r=$('input',w);r.addEventListener('input',function(){w.style.setProperty('--x',r.value+'%')})});
var ph=Math.round(screen.height*(devicePixelRatio||1));$$('.packs').forEach(function(t){var row=[].find.call(t.tBodies[0].rows,function(r){return ph>=+r.dataset.min&&ph<=+r.dataset.max}),p=t.parentElement.nextElementSibling;if(row&&innerWidth>820){row.className='on';p.textContent='Your screen looks about '+ph+' pixels tall, so the '+row.cells[1].textContent+' pack should fit.';p.hidden=false}});
var frames=[];

/* ---- the stage */
var st=$('#stage');if(st&&D.scenes){(function(){
 var view=$('.view'),con=$('.console'),log=$('.log'),art=$('#art'),light=$('#light'),lit=$('#lit'),fade=$('.fade'),edge=$('.edge'),map=$('.map'),n=0,A=0,L=1,intro=null,flick=null,neon=0,busy=false;
 var lay={};$$('.lay').forEach(function(l){lay[l.dataset.k]=l});
 var deck=new Metal($('canvas',con)),sign=new Metal($('.sign canvas'),'sign',820,236),small;
 function fit(){var w=document.documentElement.clientWidth;small=w<=1000;var s=small?Math.min(w/390,1.3):w<1440?w/1440:Math.max(1,w/2560);st.style.setProperty('--s',s);st.style.setProperty('--ch',(small?330:210)*s+'px');
  deck.crop=small?function(){return 1}:function(r){return Math.min(1,r/s/2560)};deck.load(small?'console_m':'console',small?390:2560,small?330:210);deck.key='';var v=view.getBoundingClientRect();view.classList.toggle('wide',v.width/v.height>2.2)}
 fit();addEventListener('resize',fit);
 var q=[],typing=null;function say(t){q.push(t);if(!typing)next()}
 function next(){var t=q.shift();if(t==null){typing=null;return}var p=document.createElement('p');log.appendChild(p);while(log.children.length>5)log.removeChild(log.firstChild);t='\u2022 '+t;if(calm){p.textContent=t;return next()}var i=0;typing=setInterval(function(){i+=2;p.textContent=t.slice(0,i);if(i>=t.length){clearInterval(typing);typing=1;setTimeout(next,160)}},q.length?8:18)}
 function eff(){return A&&L?1:0}
 function paint(){st.dataset.art=A;st.dataset.light=eff();art.setAttribute('aria-pressed',!!A);light.setAttribute('aria-pressed',!!eff());$('#artv').textContent=A?'HD':'original';$('#lightv').textContent=eff()?'new':'original';play()}
 function vis(k){return k==='a0l0'?!A:k==='a1l0'?A&&!eff():eff()}
 var shown=true;function play(){Object.keys(lay).forEach(function(k){var v=$('video',lay[k]);if(!v.src)return;if(shown&&(vis(k)||k==='a1l0'&&A)&&!document.hidden){var p=v.play();if(p)p.catch(function(){})}else setTimeout(function(){if(!vis(k)||!shown)v.pause()},800)})}
 function flicker(){clearInterval(flick);if(!eff()){neon=0;lit.style.opacity=0;return}if(calm){neon=1;lit.style.opacity=1;return}var seq=[0,.8,.1,0,.9,.25,1,.5,1],i=0;flick=setInterval(function(){neon=seq[i++];lit.style.opacity=neon;if(neon>.7)snd.hit(.02,3200,.5);if(i>=seq.length)clearInterval(flick)},80)}
 function set(a,l,quiet){var was=eff(),wa=A;A=a;L=l;if(A&&!wa&&!calm){edge.classList.remove('go');void edge.offsetWidth;edge.classList.add('go')}paint();if(eff()!==was)flicker();snd.mood(eff()?1:0,eff()&&D.scenes[n].fire?1:0);
  if(!quiet){var s=D.scenes[n];if(A!==wa)say(A?s.hd:'Art: original. '+s.sd);else if(eff()!==was)say(eff()?s.lit:'Light: original.')}}
 function press(b){b.classList.add('push');snd.clunk();setTimeout(function(){b.classList.remove('push')},130)}
 function stop(){if(intro){intro.forEach(clearTimeout);intro=null}}
 function doArt(){press(art);set(A?0:1,A?L:L)}function doLight(){press(light);if(!A){say('The new light needs the HD art. Press ART first.');return}set(A,L?0:1)}
 art.onclick=function(){stop();doArt()};light.onclick=function(){stop();doLight()};
 addEventListener('keydown',function(e){if(e.ctrlKey&&(e.key==='F8'||e.key==='F7')){e.preventDefault();stop();e.key==='F8'?doArt():doLight()}else if(e.key==='Escape')open_(false)});
 function scene(i){n=i;var s=D.scenes[i];$('.spill').style.backgroundImage='url(img/'+s.id+'-tiny.webp)';view.style.setProperty('--focus',s.focus);view.dataset.side=s.side;
  Object.keys(lay).forEach(function(k){var l=lay[k],v=$('video',l),im=$('img',l);im.src='img/'+s.id+'-'+k+'.webp';im.alt=k==='a1l1'?s.label+', in Dustlight':'';v.classList.remove('on');v.oncanplay=function(){v.classList.add('on')};var tries=0,src='media/'+s.id+'-'+k+'.mp4';v.onerror=function(){if(tries++<4)setTimeout(function(){if(D.scenes[n]===s){v.src=src;v.load();play()}},700*tries)};v.src=src;v.load()});
  $$('.town').forEach(function(t){t.setAttribute('aria-current',+t.dataset.i===i)});log.setAttribute('aria-label','Messages: '+s.label)}
 function show(first){stop();set(0,1,true);var s=D.scenes[n];say(s.see);if(calm){set(1,1);return}intro=[setTimeout(function(){press(art);L=0;set(1,0)},first?1900:1500),setTimeout(function(){press(light);set(1,1);intro=null},first?4100:3500)]}
 /* the world map */
 function open_(o){map.classList.toggle('on',o);map.inert=!o;$('#mapb').setAttribute('aria-expanded',o);if(o){stop();$('.map header button').focus({preventScroll:true});map.scrollTop=0}}
 map.inert=true;$('#mapb').onclick=function(){snd.clunk();open_(!map.classList.contains('on'))};$('.map header button').onclick=function(){open_(false);$('#mapb').focus({preventScroll:true})};
 $$('.town').forEach(function(t){t.onclick=function(){if(busy)return;var i=+t.dataset.i,from=$('.town[aria-current=true]'),g=$('svg',t.parentNode),a=from&&from.parentNode===t.parentNode?from.dataset:null,b=t.dataset,x0=a?+a.x:0,y0=a?+a.y:+b.y*.35;g.textContent='';snd.clunk();
   function go(){fade.classList.add('on');open_(false);setTimeout(function(){scene(i);show();setTimeout(function(){fade.classList.remove('on');g.textContent='';busy=false},260)},360)}
   if(calm||i===n){busy=true;return go()}busy=true;var dx=+b.x-x0,dy=+b.y-y0,len=Math.hypot(dx,dy),m=Math.max(4,Math.round(len/15)),k=0,tm=setInterval(function(){k++;var c=document.createElementNS('http://www.w3.org/2000/svg','circle'),w=Math.sin(k/m*Math.PI)*len*.07*Math.sin(k*.35+i);c.setAttribute('cx',x0+dx*k/m-dy/len*w);c.setAttribute('cy',y0+dy*k/m+dx/len*w);c.setAttribute('r',4.2);c.setAttribute('fill','#ff2a1a');g.appendChild(c);snd.hit(.008,900,.3);if(k>=m){clearInterval(tm);setTimeout(go,220)}},Math.min(45,1300/m))}});
 $$('.down').forEach(function(b){b.onclick=function(){$('#film').scrollIntoView()}});
 new IntersectionObserver(function(e){shown=e[0].isIntersecting;play()}).observe(st);document.addEventListener('visibilitychange',play);
 scene(0);show(true);
 frames.push(function(now){if(!shown)return;var s=D.scenes[n],on=eff(),a=[.42,.42,.39],b=[.42,.42,.39],sk=[.62,.62,.58];
  if(on){var v=$('video',lay.a1l1),t=s.light,i=Math.floor((v.currentTime||0)*15)%t.length,r=t[i];a=[r[0]+r[3]*.5,r[1]+r[4]*.5,r[2]+r[5]*.5];b=[r[6]+r[3]*.5,r[7]+r[4]*.5,r[8]+r[5]*.5];sk=[.27,.28,.32];if(calm)i=0}
  near(deck.A,a,.35);near(deck.B,b,.35);near(deck.S,sk,.2);deck.draw();var h=neon*(calm?1:.96+.04*Math.sin(now/37)*Math.sin(now/911));sign.A=[1.7*h,.72*h,.17*h];sign.B=[1.9*h,.24*h,.085*h];near(sign.S,on?[.30,.29,.31]:[.62,.62,.6],.2);sign.draw()});
})()}

/* ---- the television and the handheld */
$$('.set').forEach(function(set){var isTv=set.classList.contains('tv'),crt=$('.crt',set),v=$('video',set),kn=$('.knob',set),m=new Metal($('canvas',set),isTv?'tv':'handheld',isTv?1240:380,isTv?800:724),want=!calm,seen=false,timer=null,film=$('.film'),aura=isTv?$('.aura'):null,ax=aura&&aura.getContext('2d');
 function on(){if(!v.src)v.src=v.dataset.src;var p=v.play();if(p)p.then(function(){crt.classList.add('on');if(isTv)film.classList.add('live')}).catch(function(){want=false;mark()});snd.hit(.12,500,.6)}
 function mark(){[].concat(kn,$$('[data-play='+(isTv?'tv':'hand')+']')).forEach(function(b){b.setAttribute('aria-pressed',want);if(b!==kn)b.textContent=want?'Pause':'Play'});kn.setAttribute('aria-label',(want?'Pause':'Play')+(isTv?' the film':' the short'));var l=$('.kplay',set);if(l)l.textContent=want?'Pause':'Play'}
 function sync(){clearTimeout(timer);if(want&&seen&&!document.hidden){timer=setTimeout(on,crt.classList.contains('on')?0:isTv?1500:2400)}else v.pause();mark()}
 function flip(){want=!want;snd.clunk();clearTimeout(timer);if(want&&!crt.classList.contains('on')){mark();on()}else sync()}
 kn.onclick=flip;crt.onclick=flip;$$('[data-play='+(isTv?'tv':'hand')+']').forEach(function(b){b.onclick=flip});if(isTv)$$('.full').forEach(function(b){b.onclick=function(){snd.clunk();want=true;mark();on();var f=v.requestFullscreen||v.webkitRequestFullscreen||v.webkitEnterFullscreen;if(f)f.call(v)}});
 document.addEventListener('fullscreenchange',function(){v.controls=document.fullscreenElement===v});
 new IntersectionObserver(function(e){seen=e[0].isIntersecting;sync()},{threshold:.35}).observe(set);document.addEventListener('visibilitychange',sync);mark();
 var c=[0,0,0],last=0;frames.push(function(now){var t=D.film,to=[0,0,0];if(crt.classList.contains('on')&&t){if(isTv){var r=t[Math.min(t.length-1,Math.floor(v.currentTime*4))]||[0,0,0];to=[.15+r[0]*3.4,.15+r[1]*3.4,.15+r[2]*3.4]}else to=[1.1,.8,.55]}else to=isTv?[.30,.27,.2]:[.2,.2,.18];near(c,to,.14);m.B=c;m.A=[1.25,1,.72];m.S=[.36,.38,.42];m.draw();
  if(ax&&crt.classList.contains('on')&&now-last>90&&!v.paused){last=now;var f=film.getBoundingClientRect(),s=crt.getBoundingClientRect();if(s.bottom<0||s.top>innerHeight)return;var W=96,H=Math.round(96*f.height/f.width);if(aura.height!==H){aura.width=W;aura.height=H}var k=W/f.width,x=(s.left-f.left)*k,y=(s.top-f.top)*k,w=s.width*k,h=s.height*k;ax.globalCompositeOperation='source-over';ax.fillStyle='rgba(0,0,0,.35)';ax.fillRect(0,0,W,H);ax.globalCompositeOperation='lighter';for(var i=0;i<9;i++){var g=1.05+i*.16;ax.globalAlpha=.10;ax.drawImage(v,x+w/2-w*g/2,y+h/2-h*g*.6+i*.4,w*g,h*g*1.2)}ax.globalAlpha=1}})});

/* ---- character sheet */
$$('.stats button').forEach(function(b){function pick(){$$('.stats button').forEach(function(o){o.setAttribute('aria-pressed',o===b)});$$('.fact').forEach(function(f){f.classList.toggle('on',f.id===b.getAttribute('aria-controls'))})}b.onclick=function(){snd.clunk();pick()};b.onmouseenter=pick});

/* ---- the Elder */
var talk=$('.talk');if(talk){(function(){var hd=1,mode='idle',vs=$$('video',talk),rep=$('.reply',talk),tm=null,seen=false;
 function show(){vs.forEach(function(v){var on=v.dataset.m===mode&&+v.dataset.hd===hd;if(on&&seen){if(!v.src)v.src=v.dataset.src;var p=v.play();if(p)p.then(function(){vs.forEach(function(o){o.classList.toggle('on',o===v);if(o!==v)o.pause()})}).catch(function(){})}else if(!seen)v.pause()});$('.face img',talk).src='img/elder-'+(hd?'hd':'orig')+'.webp'}
 function speak(t){clearInterval(tm);if(calm){rep.textContent=t;return}mode='talk';show();var i=0;rep.textContent='';tm=setInterval(function(){i+=2;rep.textContent=t.slice(0,i);if(i>=t.length){clearInterval(tm);mode='idle';show()}},22)}
 $('.face button',talk).onclick=function(){hd=1-hd;snd.clunk();$('b',this).textContent=hd?'HD':'original';show()};
 $$('.asks button',talk).forEach(function(b){b.onclick=function(){b.parentNode.classList.add('was');speak(b.nextElementSibling.textContent)}});
 new IntersectionObserver(function(e){seen=e[0].isIntersecting;show()},{threshold:.2}).observe(talk)})()}

var odd=0;(function loop(now){odd^=1;if(odd&&!document.hidden)frames.forEach(function(f){f(now||0)});requestAnimationFrame(loop)})(0);
})();
