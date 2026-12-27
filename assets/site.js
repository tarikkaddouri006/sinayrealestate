(function(){
var RM=matchMedia('(prefers-reduced-motion: reduce)').matches,FINE=matchMedia('(hover: hover) and (pointer: fine)').matches,DESK=matchMedia('(min-width: 861px)'),IO='IntersectionObserver' in window,seen=false,MAIL='sinayrealestate@gmail.com';
function all(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))}
function one(s,r){return (r||document).querySelector(s)}
function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
function show(e){e.classList.add('in')}
all('img[data-same]').forEach(function(i){var s=document.getElementById(i.dataset.same);if(s)i.src=s.getAttribute('src')});
var rev=all('.rv,.pa-line');
if(RM||!IO){rev.forEach(show)}else{var io=new IntersectionObserver(function(es){seen=true;es.forEach(function(e){if(e.isIntersecting){show(e.target);io.unobserve(e.target)}})},{threshold:.15});rev.forEach(function(e){io.observe(e)})}

var hero=one('#top');

var life=one('.life'),track=one('.l-track'),prog=one('.l-prog');
function lifeOn(){return life&&DESK.matches&&!RM}
function lifeSize(){if(!life)return;life.classList.toggle('go',lifeOn());if(!lifeOn()){life.style.height='';track.style.transform='';return}life.style.height=(Math.max(0,track.scrollWidth-innerWidth)+innerHeight)+'px'}
function lifeFrame(){if(!lifeOn())return;var r=life.getBoundingClientRect(),dx=Math.max(0,track.scrollWidth-innerWidth),run=life.offsetHeight-innerHeight,p=run>0?clamp(-r.top/run,0,1):0;track.style.transform='translate3d('+(-p*dx).toFixed(1)+'px,0,0)';prog.style.setProperty('--lp',p.toFixed(4))}
lifeSize();

var nav=one('#nav'),dock=one('.dock'),ct=one('#contact'),busy=false,links=all('.nav .l'),marks=all('#clients,#build,#details,#experiences,#about,#properties,#life,#areas,#way,#contact');
function frame(){var y=scrollY,hh=hero?hero.offsetHeight:0,max=document.documentElement.scrollHeight-innerHeight;
nav.classList.toggle('solid',!hero||y>hh-70);dock.classList.toggle('show',y>hh*.6&&(!ct||ct.getBoundingClientRect().top>innerHeight*.75));nav.style.setProperty('--p',max>0?Math.min(1,y/max).toFixed(4):0);
var c=null;if(hero)marks.forEach(function(s){if(s.getBoundingClientRect().top<innerHeight*.45)c=s});if(hero)links.forEach(function(a){a.classList.toggle('on',!!c&&a.dataset.s===c.id)});lifeFrame();busy=false}
addEventListener('scroll',function(){if(!busy){busy=true;requestAnimationFrame(frame)}},{passive:true});

var menu=one('.menu');
function setMenu(o){document.body.classList.toggle('menu-open',o);menu.setAttribute('aria-expanded',o);menu.textContent=o?'Close':'Menu'}
menu.addEventListener('click',function(){setMenu(!document.body.classList.contains('menu-open'))});
all('.sheet a').forEach(function(a){a.addEventListener('click',function(){setMenu(false)})});

setTimeout(function(){if(!seen)rev.forEach(show)},1200);
var lay=function(){};
if(one('.fan'))(function(){
var fan=one('.fan'),cards=all('.card',fan),N=cards.length,C=(N-1)/2,act=-1,dealt=RM||!IO,PUSH=[0,.2,.1,.04];
function cw(){return cards[0].offsetWidth}
function geo(){var W=cw(),L=fan.clientWidth-2*parseFloat(getComputedStyle(fan).paddingLeft)-W;return {W:W,S:clamp(L/(N-1),0,W*.62)}}
function spread(){var g=geo(),W=g.W,half=Math.max(1,C*g.S);
cards.forEach(function(card,i){var d=i-C,x=d*g.S,u=x/half,y=u*u*64,r=u*14,s=1,z=50-Math.round(Math.abs(d)*2);
if(!dealt){x=d*3;y=Math.abs(d)*2;r=d*.7}else if(act>=0){var k=i-act,a=Math.abs(k);if(!k){y-=34;r=0;s=1.08;z=99}else{x+=(k<0?-1:1)*W*(PUSH[a]||0);z=70-a*2}}
card.style.transform='translate(-50%,0) translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px) rotate('+r.toFixed(2)+'deg) scale('+s+')';card.style.zIndex=z})}
function strip(){var mid=fan.scrollLeft+fan.clientWidth/2,W=cw()+14,best=0,bd=1e9;
cards.forEach(function(card,i){var d=(card.offsetLeft+card.offsetWidth/2-mid)/W,a=Math.abs(d);if(a<bd){bd=a;best=i}
card.style.transform=RM?'':'translateY('+(Math.min(a,1.5)*16).toFixed(1)+'px) rotate('+(clamp(d,-1.5,1.5)*6).toFixed(2)+'deg) scale('+(1-Math.min(a,1.5)*.06).toFixed(3)+')';card.style.zIndex=10-Math.round(a)});
if(best!==act)setAct(best)}
lay=function(){if(DESK.matches)spread();else strip()};
function setAct(a){act=a;cards.forEach(function(c,i){c.classList.toggle('on',i===a);if(i!==a){c.style.removeProperty('--rx');c.style.removeProperty('--ry')}});fan.classList.toggle('has',a>=0&&DESK.matches);if(DESK.matches)spread()}
function deal(){if(dealt)return;dealt=true;lay()}
if(!dealt){var fio=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){deal();fio.disconnect()}})},{threshold:.3});fio.observe(fan)}
setTimeout(function(){if(!seen)deal()},1200);
function flip(card){var f=!card.classList.contains('flipped');card.classList.toggle('flipped',f);one('.c-flip',card).setAttribute('aria-pressed',f)}
function under(e){var el=document.elementFromPoint(e.clientX,e.clientY),c=el&&el.closest?el.closest('.card'):null;return c&&fan.contains(c)?cards.indexOf(c):-1}
fan.addEventListener('pointermove',function(e){if(!DESK.matches||e.pointerType==='touch')return;var a=under(e);
if(a<0){var r=fan.getBoundingClientRect(),g=geo(),x=e.clientX-(r.left+r.width/2);if(Math.abs(x)>C*g.S+g.W*.75&&act>=0&&!fan.contains(document.activeElement))setAct(-1);return}
if(a!==act)setAct(a);if(RM)return;
var card=cards[act],b=card.getBoundingClientRect(),px=clamp((e.clientX-b.left)/b.width,0,1),py=clamp((e.clientY-b.top)/b.height,0,1);
card.style.setProperty('--ry',((px-.5)*9).toFixed(2)+'deg');card.style.setProperty('--rx',((.5-py)*7).toFixed(2)+'deg');card.style.setProperty('--mx',(px*100).toFixed(1)+'%')});
fan.addEventListener('pointerleave',function(e){if(e.pointerType==='touch'||!DESK.matches)return;if(!fan.contains(document.activeElement))setAct(-1);else if(act>=0){cards[act].style.removeProperty('--rx');cards[act].style.removeProperty('--ry')}});
fan.addEventListener('scroll',function(){if(!DESK.matches)requestAnimationFrame(strip)},{passive:true});
fan.addEventListener('focusout',function(e){if(DESK.matches&&!fan.contains(e.relatedTarget)&&!fan.matches(':hover'))setAct(-1)});
fan.addEventListener('keydown',function(e){var card=e.target.closest('.card');if(!card)return;var i=cards.indexOf(card);
if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();one('.c-open',cards[clamp(i+(e.key==='ArrowRight'?1:-1),0,N-1)]).focus()}
else if((e.key==='f'||e.key==='F')&&!e.metaKey&&!e.ctrlKey&&!e.altKey){e.preventDefault();flip(card)}});
cards.forEach(function(card,i){var o=one('.c-open',card),f=one('.c-flip',card),ph=one('.c-ph img',card);
o.addEventListener('focus',function(){if(DESK.matches)setAct(i);else card.scrollIntoView({inline:'center',block:'nearest',behavior:RM?'auto':'smooth'})});
f.addEventListener('click',function(){flip(card)});
all('a',card).forEach(function(a){a.addEventListener('click',function(e){var h=a.getAttribute('href');if(!DESK.matches&&i!==act){e.preventDefault();card.scrollIntoView({inline:'center',block:'nearest',behavior:RM?'auto':'smooth'});return}
if(h.indexOf('#home-')!==0)return;e.preventDefault();e.stopPropagation();openHome(h.slice(1),ph,o)})})});

})();

/* clients ring */
(function(){
var box=one('#ring');if(!box||RM)return;
var cards=[].slice.call(box.children),n=cards.length,ang=0,from=0,to=0,t0=0,going=false,next=0,stopped=false,hold=false,seen=false,drag=null,moved=false,last=-1,raf=0;
var HOLD=2800,TURN=1500;
box.classList.add('ring');box.scrollLeft=0;
var btn=document.createElement('button');btn.type='button';btn.className='ring-stop lab';btn.textContent='Pause';box.after(btn);
function size(){var h=0;cards.forEach(function(c){h=Math.max(h,c.offsetHeight)});box.style.setProperty('--rh',h+'px');place()}
function place(){
  var W=box.clientWidth,cw=cards[0].offsetWidth,R=Math.min(W*.33,cw*1.2),f=0,best=-2;
  if(W<700)R=cw*.74;
  cards.forEach(function(c,i){
    var a=(i/n)*2*Math.PI-ang,x=Math.sin(a),z=Math.cos(a),d=(z+1)/2,s=.52+.48*d;
    c.style.transform='translate3d('+(x*R).toFixed(2)+'px,'+((1-d)*-14).toFixed(2)+'px,0) scale('+s.toFixed(4)+')';
    c.style.zIndex=Math.round(d*100);
    c.style.setProperty('--veil',((1-d)*.62).toFixed(3));
    c.style.setProperty('--txt',Math.max(0,(z-.72)/.28).toFixed(3));
    if(z>best){best=z;f=i}
  });
  if(f!==last){last=f;cards.forEach(function(c,i){c.classList.toggle('front',i===f);var l=one('.ul',c);if(l)l.tabIndex=i===f?0:-1;c.setAttribute('aria-hidden',i===f?'false':'true')})}
}
function go(k){from=ang;to=ang+k*2*Math.PI/n;t0=performance.now();going=true;wake()}
function snap(){var st=2*Math.PI/n;go(Math.round(ang/st)-ang/st)}
function ease(t){return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2}
function wake(){if(!raf)raf=requestAnimationFrame(tick)}
function tick(now){raf=0;
  if(going){var t=Math.min(1,(now-t0)/TURN);ang=from+(to-from)*ease(t);place();if(t>=1){going=false;next=now+HOLD}}
  else if(stopped||hold||drag)next=now+HOLD;
  else if(now>next)go(1);
  if(seen&&!document.hidden||going)wake()}
btn.addEventListener('click',function(){stopped=!stopped;btn.textContent=stopped?'Play':'Pause'});
box.addEventListener('pointerenter',function(e){if(e.pointerType==='mouse')hold=true});
box.addEventListener('pointerleave',function(){hold=false});
box.addEventListener('focusin',function(){hold=true});box.addEventListener('focusout',function(){hold=false});
box.addEventListener('dragstart',function(e){e.preventDefault()});
box.addEventListener('pointerdown',function(e){if(e.button)return;drag={x:e.clientX,a:ang};moved=false;going=false});
window.addEventListener('pointermove',function(e){if(!drag)return;var dx=e.clientX-drag.x;if(Math.abs(dx)>6){moved=true;box.classList.add('drag')}if(moved){ang=drag.a-dx/(cards[0].offsetWidth*1.1);place()}});
function end(){if(!drag)return;drag=null;box.classList.remove('drag');snap()}
window.addEventListener('pointerup',end);window.addEventListener('pointercancel',end);
box.addEventListener('click',function(e){
  if(moved){e.preventDefault();e.stopPropagation();moved=false;return}
  var c=e.target.closest('.cl'),i=cards.indexOf(c);if(i<0||i===last)return;
  e.preventDefault();e.stopPropagation();var k=((i-last)%n+n)%n;if(k>n/2)k-=n;
  var st=2*Math.PI/n;ang=Math.round(ang/st)*st;go(k);
},true);
new IntersectionObserver(function(es){seen=es[0].isIntersecting;if(seen){next=performance.now()+1400;wake()}},{threshold:.35}).observe(box);
document.addEventListener('visibilitychange',wake);
window.addEventListener('resize',size);if(document.fonts)document.fonts.ready.then(size);size();
})();

var back=null;
function openHome(id,from,ret){var h=document.getElementById(id);if(!h)return;all('.home.open').forEach(function(x){x.classList.remove('open')});h.scrollTop=0;h.classList.add('open');document.body.classList.add('lock');if(ret)back=ret;
var g=one('.h-gal',h);g.scrollLeft=0;var main=one('img',g);
if(from&&!RM&&main&&main.naturalWidth&&main.animate){var fr=from.getBoundingClientRect(),bx=main.parentElement.getBoundingClientRect(),c=document.createElement('img');c.className='fly';c.alt='';c.src=main.src;document.body.appendChild(c);main.style.visibility='hidden';
var an=c.animate([{left:fr.left+'px',top:fr.top+'px',width:fr.width+'px',height:fr.height+'px',borderRadius:'5px',objectPosition:(from.dataset.pos||'50%')+' 50%'},{left:bx.left+'px',top:bx.top+'px',width:bx.width+'px',height:bx.height+'px',borderRadius:'0px',objectPosition:getComputedStyle(main).objectPosition}],{duration:780,easing:'cubic-bezier(.16,1,.3,1)',fill:'forwards'});
an.onfinish=function(){main.style.visibility='';c.remove()}}
var cl=one('.close',h);if(cl)cl.focus({preventScroll:true});try{history.replaceState(null,'','#'+id)}catch(_){}}
function closeHome(){var o=all('.home.open');if(!o.length)return;o.forEach(function(h){h.classList.remove('open');var m=one('.h-gal img',h);if(m)m.style.visibility=''});all('.fly').forEach(function(f){f.remove()});if(!cur)document.body.classList.remove('lock');try{history.replaceState(null,'',cur?'#'+cur.dataset.name:location.pathname+location.search)}catch(_){}if(back)back.focus({preventScroll:true})}
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href^="#home-"]');if(!a)return;e.preventDefault();openHome(a.getAttribute('href').slice(1),null,a)});
all('.home .close').forEach(function(a){a.addEventListener('click',function(e){e.preventDefault();closeHome()})});
all('.home .brand').forEach(function(a){a.addEventListener('click',function(){closeHome()})});
addEventListener('keydown',function(e){if(e.key==='Escape'){if(one('.home.open')){closeHome();return}if(roomEsc())return;setMenu(false);return}var h=one('.home.open');if(h&&(e.key==='ArrowRight'||e.key==='ArrowLeft')){var a=one(e.key==='ArrowRight'?'.h-next':'.h-prev',h);if(a)openHome(a.getAttribute('href').slice(1))}});
all('.h-gal').forEach(function(g){var n=one('.h-count b',g.parentElement);g.addEventListener('scroll',function(){n.textContent=Math.round(g.scrollLeft/Math.max(1,g.clientWidth))+1},{passive:true})});
if(location.hash.indexOf('#home-')===0)openHome(location.hash.slice(1));

addEventListener('resize',function(){lay();lifeSize();frame()});
lay();frame();

function radios(sel){var bs=all(sel);bs.forEach(function(b){b.addEventListener('click',function(){bs.forEach(function(x){x.classList.toggle('on',x===b);x.setAttribute('aria-checked',x===b)})})})}
radios('.intent button');
function mail(subject,body){var a=document.createElement('a');a.href='mailto:'+MAIL+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);document.body.appendChild(a);a.click();a.remove()}
function need(f){var ok=true;all('[required]',f).forEach(function(i){var bad=!i.value.trim()||(i.type==='email'&&i.value.indexOf('@')<1);i.closest('.fld').classList.toggle('bad',bad);if(bad&&ok){i.focus();ok=false}});return ok}
function send(f,subject,body,ev){var fd=new FormData(f);if(window.sinayTrack)window.sinayTrack(ev.name,ev.params);fetch('/',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams(fd).toString()}).then(function(r){if(!r.ok)throw 0;if(f.name==='newsletter')f.nextElementSibling.textContent='You\u2019re on the list.';done(f);f.reset&&0})['catch'](function(){mail(subject,body);done(f)})} function done(f){var s=one('.sent',f)||f.nextElementSibling;if(s&&s.classList.contains('sent'))s.hidden=false}
var inq=one('.inq');if(inq)inq.addEventListener('submit',function(e){e.preventDefault();if(!need(inq))return;var t=one('.intent .on',inq),it=t?t.textContent:'Hello',n=inq.name.value.trim(); inq.intent.value=it; send(inq,it+': website inquiry from '+n,'I would like to: '+it+'\nName: '+n+'\nReach me at: '+inq.reach.value.trim(),{name:'Lead',params:{form:'contact',intent:it}})});
all('.ld-fs button').forEach(function(b){b.addEventListener('click',function(){var f=b.dataset.f;all('.ld-fs button').forEach(function(x){x.setAttribute('aria-pressed',x===b)});all('.ld-g').forEach(function(g){var n=0;all('li',g).forEach(function(l){var on=!f||l.dataset.t.split(' ').indexOf(f)>-1;l.hidden=!on;if(on)n++});g.hidden=!n})})});
all('.sub').forEach(function(sub){sub.addEventListener('submit',function(e){e.preventDefault();if(!need(sub))return;send(sub,'Subscribe me to The Sinay Way','Please add '+sub.email.value.trim()+' to The Sinay Way.',{name:'Subscribe',params:{form:'newsletter'}})})});

var ck=one('[data-clock]');function clock(){try{ck.textContent=new Date().toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit',timeZone:'America/New_York'})}catch(_){}}
clock();setInterval(clock,20000);
(document.fonts&&document.fonts.ready?document.fonts.ready:Promise.resolve()).then(function(){document.body.classList.add('ready');lay();lifeSize();frame();document.body.dataset.ready='1'});

var rp={};try{rp=JSON.parse(one('#rp').textContent)}catch(_){}
function fill(root){all('img[data-k]',root).forEach(function(i){if(i.getAttribute('src'))return;var k=i.dataset.k,s=rp[k];if(!s){var e=document.getElementById('ph-'+k);s=e&&e.getAttribute('src')}if(s)i.src=s})}
var rooms={},hooks={},cur=null,rret=null;
all('.room').forEach(function(r){rooms[r.dataset.name]=r});
function shutRoom(){if(!cur)return;var h=hooks[cur.dataset.name];if(h&&h.close)h.close();cur.classList.remove('open');cur.setAttribute('aria-hidden','true');cur=null}
function openRoom(name,ret){var r=rooms[name];if(!r)return;if(cur!==r)shutRoom();setMenu(false);fill(r);cur=r;rret=ret||null;r.classList.add('open');r.setAttribute('aria-hidden','false');document.body.classList.add('lock');var h=hooks[name];if(h&&h.open)h.open();var f=one('[data-first]',r)||one('.r-x',r);if(f)f.focus({preventScroll:true});try{history.replaceState(null,'','#'+name)}catch(_){}}
function closeRoom(){if(!cur)return;shutRoom();if(!one('.home.open'))document.body.classList.remove('lock');try{history.replaceState(null,'',location.pathname+location.search)}catch(_){}if(rret&&rret.focus)rret.focus({preventScroll:true});rret=null}
function roomEsc(){if(!cur)return false;var h=hooks[cur.dataset.name];if(h&&h.esc&&h.esc())return true;closeRoom();return true}
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-room],a[data-leave],.r-x,.r-home');if(!t)return;e.preventDefault();
if(t.dataset.room){openRoom(t.dataset.room,t);return}
if(t.hasAttribute('data-leave')){if(t.getAttribute('href').charAt(0)!=='#'){location.href=t.getAttribute('href');return}var to=one(t.getAttribute('href'));rret=null;closeRoom();if(to)to.scrollIntoView({behavior:RM?'auto':'smooth'});return}
var home=t.classList.contains('r-home');if(home)rret=null;closeRoom();if(home)scrollTo({top:0,behavior:RM?'auto':'smooth'})});
addEventListener('keydown',function(e){if(e.key!=='Tab')return;var box=one('.home.open')||cur;if(!box)return;
var f=all('a[href],button:not([disabled]),input,textarea,[tabindex]:not([tabindex="-1"])',box).filter(function(x){return x.getClientRects().length&&getComputedStyle(x).visibility!=='hidden'});if(!f.length)return;var a=f[0],z=f[f.length-1];
if(!box.contains(document.activeElement)){e.preventDefault();a.focus();return}
if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}});
addEventListener('resize',function(){if(cur){var h=hooks[cur.dataset.name];if(h&&h.resize)h.resize()}});
function ease(p){return p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2}

var xr=one('.xr');
if(xr)(function(){
var st=one('.xr-stage',xr),lys=all('.xr-l',xr),XN=lys.length,scan=one('.xr-scan',xr),pgs=all('.xr-pg',xr),rail=one('.xr-rail',xr),tks=all('.xr-tk',xr),rd=one('.xr-read',xr),rb=one('b',rd),rn=one('.xr-rn',rd),rph=one('.xr-rp',rd),its=all('.xr-it',xr),d=0,xc=-1,xa=0,idle=0,dir=1,pd=null,rg=null;
function used(){xr.classList.add('used')}
function xlab(c){xc=c;var l=lys[c];rb.textContent=l.dataset.n;rn.textContent=l.dataset.name;rph.textContent=l.dataset.ph;rail.setAttribute('aria-valuenow',XN-c);rail.setAttribute('aria-valuetext',l.dataset.name);
tks.forEach(function(t,k){t.classList.toggle('on',k===c)});its.forEach(function(it,k){it.classList.toggle('on',k===c);one('button',it).setAttribute('aria-expanded',k===c)});pgs.forEach(function(g,k){g.classList.toggle('on',k===c)})}
function xpins(){var g=pgs[xc];if(!g)return;var l=lys[xc],W=st.clientWidth,H=st.clientHeight,iw=+l.dataset.w,ih=+l.dataset.h,ps=l.dataset.pos.split(' '),px=parseFloat(ps[0])/100,py=parseFloat(ps[1])/100,s=Math.max(W/iw,H/ih),dw=iw*s,dh=ih*s,ox=(W-dw)*px,oy=(H-dh)*py,sr=st.getBoundingClientRect();
var bad=[rail,rd].map(function(e){var r=e.getBoundingClientRect();return {l:r.left-sr.left-18,t:r.top-sr.top-18,r:r.right-sr.left+18,b:r.bottom-sr.top+18}});
all('.xr-pin',g).forEach(function(p){var x=ox+(+p.dataset.x)*dw,y=oy+(+p.dataset.y)*dh;p.hidden=x<28||x>W-28||y<28||y>H-28||bad.some(function(b){return x>b.l&&x<b.r&&y>b.t&&y<b.b});p.style.transform='translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px)';p.classList.toggle('fl',x>W*.6)})}
function xpaint(){lys.forEach(function(l,i){var p=clamp(d-i,0,1);l.style.clipPath=p>0?'inset('+(p*100).toFixed(2)+'% 0 0 0)':'none'});
var c=Math.round(d),f=d-Math.floor(d),still=Math.abs(d-c)<.002;scan.style.setProperty('--sc',(f*100).toFixed(2)+'%');xr.classList.toggle('scan',!still);rail.style.setProperty('--t',(d/(XN-1)).toFixed(4));if(c!==xc)xlab(c);xr.classList.toggle('rest',still);if(still)xpins()}
function xgo(t){t=clamp(t,0,XN-1);cancelAnimationFrame(xa);if(RM){d=t;xpaint();return}var d0=d,t0=performance.now(),du=Math.min(1200,420+Math.abs(t-d0)*380);
function step(n){var p=Math.min(1,(n-t0)/du);d=d0+(t-d0)*ease(p);xpaint();if(p<1)xa=requestAnimationFrame(step)}xa=requestAnimationFrame(step)}
function xsnap(){xgo(dir>0?Math.ceil(d-.25):Math.floor(d+.25))}
st.addEventListener('wheel',function(e){e.preventDefault();var dy=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1);if(!dy)return;cancelAnimationFrame(xa);dir=dy>0?1:-1;d=clamp(d+dy/480,0,XN-1);used();xpaint();clearTimeout(idle);idle=setTimeout(xsnap,200)},{passive:false});
st.addEventListener('pointerdown',function(e){if(e.button>0||e.target.closest('.xr-rail'))return;pd={id:e.pointerId,x:e.clientX,y:e.clientY,d:d,t:e.pointerType,on:false};cancelAnimationFrame(xa)});
st.addEventListener('pointermove',function(e){if(!pd||pd.id!==e.pointerId)return;var dx=e.clientX-pd.x,dy=e.clientY-pd.y;
if(!pd.on){if(Math.hypot(dx,dy)<6)return;if(pd.t==='touch'&&Math.abs(dy)>Math.abs(dx)){pd=null;return}pd.on=true;used();try{st.setPointerCapture(e.pointerId)}catch(_){}}
var nd=pd.t==='touch'?pd.d-dx/(st.clientWidth*.5):pd.d+dy/(st.clientHeight*.6);dir=nd>=d?1:-1;d=clamp(nd,0,XN-1);xpaint()});
function pup(e){if(!pd||pd.id!==e.pointerId)return;var on=pd.on;pd=null;if(on)xsnap()}
st.addEventListener('pointerup',pup);st.addEventListener('pointercancel',pup);
function rset(e){var r=rail.getBoundingClientRect(),v=r.height>r.width?(e.clientY-r.top)/r.height:(e.clientX-r.left)/r.width;d=clamp(v,0,1)*(XN-1);xpaint()}
rail.addEventListener('pointerdown',function(e){rg=e.pointerId;used();cancelAnimationFrame(xa);try{rail.setPointerCapture(e.pointerId)}catch(_){}rset(e)});
rail.addEventListener('pointermove',function(e){if(rg===e.pointerId)rset(e)});
function rup(e){if(rg!==e.pointerId)return;rg=null;xgo(Math.round(d))}
rail.addEventListener('pointerup',rup);rail.addEventListener('pointercancel',rup);
rail.addEventListener('keydown',function(e){var k=e.key,c=Math.round(d),t=null;if(k==='ArrowDown'||k==='ArrowRight'||k==='PageDown')t=c+1;else if(k==='ArrowUp'||k==='ArrowLeft'||k==='PageUp')t=c-1;else if(k==='Home')t=0;else if(k==='End')t=XN-1;if(t===null)return;e.preventDefault();used();xgo(t)});
its.forEach(function(it,i){one('button',it).addEventListener('click',function(){used();xgo(i)})});
hooks.xray={open:function(){xpaint();requestAnimationFrame(xpins)},resize:xpins};
xpaint();
})();

var lk=one('.lk');
if(lk)(function(){
var vp=one('.lk-vp',lk),wd=one('.lk-world',lk),WW=+wd.dataset.w,WH=+wd.dataset.h,BG=wd.dataset.bg.split(',').map(Number),BOX=JSON.parse(wd.dataset.box),panel=one('.lk-panel',lk),ctl=one('.lk-ctl',lk),mks=all('.mk',lk),lcs=all('.lk-card',lk),ls=.3,lx=WW/2,ly=WH/2,LMAX=1.6,anim=0,started=false,open=null,pts={},drag=null,moved=false,pinch=null;
function larea(){var r=vp.getBoundingClientRect(),x0=0,y0=0,x1=r.width,y1=r.height;
if(DESK.matches){x0=panel.getBoundingClientRect().right-r.left+16;if(open)x1=open.getBoundingClientRect().left-r.left-16}
else{y0=ctl.getBoundingClientRect().bottom-r.top+8;y1=(open||panel).getBoundingClientRect().top-r.top-8}
return {x:x0,y:y0,w:Math.max(80,x1-x0),h:Math.max(80,y1-y0)}}
function lmin(){return Math.max(.04,vp.clientWidth/(BG[2]-BG[0]),vp.clientHeight/(BG[3]-BG[1]))}
function lkApply(){var a=larea(),W=vp.clientWidth,H=vp.clientHeight,ax=a.x+a.w/2,ay=a.y+a.h/2;ls=clamp(ls,lmin(),LMAX);
var x0=BG[0]+ax/ls,x1=BG[2]-(W-ax)/ls,y0=BG[1]+ay/ls,y1=BG[3]-(H-ay)/ls;lx=x0>x1?(x0+x1)/2:clamp(lx,x0,x1);ly=y0>y1?(y0+y1)/2:clamp(ly,y0,y1);
wd.style.transform='translate3d('+(ax-lx*ls).toFixed(1)+'px,'+(ay-ly*ls).toFixed(1)+'px,0) scale('+ls.toFixed(4)+')';wd.style.setProperty('--ik',(1/ls).toFixed(4));lk.classList.toggle('far',ls<.42)}
function zoomAt(f,px,py){var a=larea(),ax=a.x+a.w/2,ay=a.y+a.h/2,wx=lx+(px-ax)/ls,wy=ly+(py-ay)/ls,n=clamp(ls*f,lmin(),LMAX);lx=wx-(px-ax)/n;ly=wy-(py-ay)/n;ls=n;lkApply()}
function lkFly(tx,ty,ts,du){cancelAnimationFrame(anim);ts=clamp(ts,lmin(),LMAX);if(RM||!du){lx=tx;ly=ty;ls=ts;lkApply();return}var x0=lx,y0=ly,s0=Math.log(ls),s1=Math.log(ts),t0=performance.now();
function step(n){var p=Math.min(1,(n-t0)/du),e=ease(p);lx=x0+(tx-x0)*e;ly=y0+(ty-y0)*e;ls=Math.exp(s0+(s1-s0)*e);lkApply();if(p<1)anim=requestAnimationFrame(step)}anim=requestAnimationFrame(step)}
function lkFit(b,du){var a=larea();lkFly((b[0]+b[2])/2,(b[1]+b[3])/2,Math.min(a.w/(b[2]-b[0]),a.h/(b[3]-b[1]))*.94,du===undefined?1300:du)}
function lkShow(id,fly){lcs.forEach(function(c){c.hidden=c.dataset.id!==id});open=id?one('.lk-card[data-id="'+id+'"]',lk):null;lk.classList.toggle('carded',!!open);mks.forEach(function(m){m.classList.toggle('on',m.dataset.id===id)});
if(!open){lkApply();return}fill(open);open.scrollTop=0;var m=one('.mk[data-id="'+id+'"]',lk);if(m&&fly)lkFly(+m.dataset.x,+m.dataset.y,Math.max(ls,.85),1200);else lkApply();var x=one('.lk-x',open);if(x)x.focus({preventScroll:true})}
function lkHide(){if(!open)return false;lkShow(null);vp.focus({preventScroll:true});return true}
vp.addEventListener('pointerdown',function(e){if(e.button>0)return;pts[e.pointerId]={x:e.clientX,y:e.clientY};var ids=Object.keys(pts);
if(ids.length===1){drag={id:e.pointerId,x:e.clientX,y:e.clientY,lx:lx,ly:ly,cap:false};moved=false;cancelAnimationFrame(anim)}
else if(ids.length===2){var a=pts[ids[0]],b=pts[ids[1]];pinch={d:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y)),s:ls};drag=null;moved=true}});
vp.addEventListener('pointermove',function(e){if(!pts[e.pointerId])return;pts[e.pointerId]={x:e.clientX,y:e.clientY};var ids=Object.keys(pts);
if(pinch&&ids.length===2){var a=pts[ids[0]],b=pts[ids[1]],r=vp.getBoundingClientRect();zoomAt(pinch.s*Math.hypot(a.x-b.x,a.y-b.y)/pinch.d/ls,(a.x+b.x)/2-r.left,(a.y+b.y)/2-r.top);return}
if(!drag||drag.id!==e.pointerId)return;var dx=e.clientX-drag.x,dy=e.clientY-drag.y;
if(!drag.cap){if(Math.hypot(dx,dy)<5)return;drag.cap=true;moved=true;lk.classList.add('grab');try{vp.setPointerCapture(e.pointerId)}catch(_){}}
lx=drag.lx-dx/ls;ly=drag.ly-dy/ls;lkApply()});
function pend(e){delete pts[e.pointerId];if(Object.keys(pts).length<2)pinch=null;if(drag&&drag.id===e.pointerId){drag=null;lk.classList.remove('grab')}}
vp.addEventListener('pointerup',pend);vp.addEventListener('pointercancel',pend);
vp.addEventListener('click',function(e){if(moved){moved=false;return}var m=e.target.closest('.mk');if(m)lkShow(m.dataset.id,true)});
vp.addEventListener('wheel',function(e){e.preventDefault();var dl=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?400:1),r=vp.getBoundingClientRect();cancelAnimationFrame(anim);zoomAt(Math.exp(-dl*.0018),e.clientX-r.left,e.clientY-r.top)},{passive:false});
vp.addEventListener('dblclick',function(e){if(e.target.closest('.mk'))return;var r=vp.getBoundingClientRect(),a=larea();lkFly(lx+(e.clientX-r.left-a.x-a.w/2)/ls,ly+(e.clientY-r.top-a.y-a.h/2)/ls,ls*2,700)});
vp.addEventListener('keydown',function(e){if(e.target!==vp)return;var k=e.key,s=90/ls;
if(k==='+'||k==='='){e.preventDefault();lkFly(lx,ly,ls*1.4,320);return}if(k==='-'||k==='_'){e.preventDefault();lkFly(lx,ly,ls/1.4,320);return}if(k==='0'){e.preventDefault();lkFit(BOX.both);return}
if(k==='ArrowLeft')lx-=s;else if(k==='ArrowRight')lx+=s;else if(k==='ArrowUp')ly-=s;else if(k==='ArrowDown')ly+=s;else return;e.preventDefault();cancelAnimationFrame(anim);lkApply()});
all('.lk-ctl button',lk).forEach(function(b){b.addEventListener('click',function(){var z=b.dataset.z;if(z==='fit')lkFit(BOX.both);else lkFly(lx,ly,ls*(z==='in'?1.6:1/1.6),450)})});
var tabs=all('.lk-tab',lk),panes=all('.lk-pane',lk);
tabs.forEach(function(t){t.addEventListener('click',function(){tabs.forEach(function(x){x.classList.toggle('on',x===t);x.setAttribute('aria-selected',x===t)});panes.forEach(function(p){p.hidden=p.dataset.pane!==t.dataset.tab})})});
all('.lk-tg input',lk).forEach(function(c){c.addEventListener('change',function(){wd.classList.toggle('no-'+c.dataset.layer,!c.checked);if(open&&!c.checked){var m=one('.mk[data-id="'+open.dataset.id+'"]',lk);if(m&&m.dataset.layer===c.dataset.layer)lkShow(null)}})});
var szb=all('.lk-sz button',lk),sns=all('.lk-sn',lk);
szb.forEach(function(b){b.addEventListener('click',function(){szb.forEach(function(x){x.classList.toggle('on',x===b);x.setAttribute('aria-checked',x===b)});sns.forEach(function(g){g.hidden=g.dataset.s!==b.dataset.s})})});
one('.lk-sz',lk).addEventListener('keydown',function(e){if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft')return;var on=szb.filter(function(b){return !b.disabled}),k=on.indexOf(one('.lk-sz .on',lk)),n=on[clamp(k+(e.key==='ArrowRight'?1:-1),0,on.length-1)];e.preventDefault();n.click();n.focus()});
all('[data-fit]',lk).forEach(function(b){b.addEventListener('click',function(){var k=b.dataset.fit;all('.lk-shore path',lk).forEach(function(p){p.classList.toggle('on',k==='both'||p.dataset.lake===k)});lkShow(null);lkFit(BOX[k])})});
all('[data-go]',lk).forEach(function(b){b.addEventListener('click',function(){var id=b.dataset.go,m=one('.mk[data-id="'+id+'"]',lk);if(m){var c=one('.lk-tg input[data-layer="'+m.dataset.layer+'"]',lk);if(c&&!c.checked){c.checked=true;wd.classList.remove('no-'+c.dataset.layer)}}lkShow(id,!!m)})});
all('.lk-x',lk).forEach(function(b){b.addEventListener('click',lkHide)});
var lf=one('.lk-form',lk);lf.addEventListener('submit',function(e){e.preventDefault();if(!need(lf))return;var p=one('input[name=lake]:checked',lf),lake=p?p.value:'Both',n=lf.name.value.trim();
send(lf,'My lake life: '+lake,'Lake: '+lake+'\nMy lake life: '+lf.life.value.trim()+'\nName: '+n+'\nReach me at: '+lf.reach.value.trim(),{name:'Lead',params:{form:'lake-life',lake:lake}})});
hooks.lakes={open:function(){if(started){lkApply();return}started=true;lkApply();requestAnimationFrame(function(){lkFit(BOX.both,0)})},resize:lkApply,esc:lkHide};
})();

var lb=one('.lb');
if(lb)(function(){
var room=lb.closest('.room'),tiles=all('.lb-t',lb),tabs=all('.lb-tab',lb),view=one('.lb-view',room),fig=one('.lb-ph',view),vim=one('img',fig),ring=one('.lb-ring',fig),lens=one('.lb-lens',fig),inn=one('.lb-in',view),cnt=one('.lb-ct',view),li=-1,tid=0,lt=0;
function vis(){return tiles.filter(function(t){return !t.classList.contains('out')})}
tabs.forEach(function(b){b.addEventListener('click',function(){var c=b.dataset.cat;tabs.forEach(function(x){x.classList.toggle('on',x===b);x.setAttribute('aria-selected',x===b)});tiles.forEach(function(t){t.classList.toggle('out',c!=='all'&&t.dataset.cat!==c)})})});
if(FINE)tiles.forEach(function(t){t.addEventListener('pointermove',function(e){var r=t.getBoundingClientRect();t.style.setProperty('--lx',((e.clientX-r.left)/r.width*100).toFixed(1)+'%');t.style.setProperty('--ly',((e.clientY-r.top)/r.height*100).toFixed(1)+'%')})});
function lopen(i){var t=tiles[i],src=one('img',t),cx=+t.dataset.cx,cy=+t.dataset.cy,s=+t.dataset.s;li=i;fill(room);
fig.style.setProperty('--ar',t.dataset.ar);vim.classList.remove('go');vim.src=src.getAttribute('src')||'';vim.alt=src.alt;
ring.style.left=(cx*100)+'%';ring.style.top=(cy*100)+'%';ring.style.width=(s*100)+'%';
inn.innerHTML=one('#lbi-'+t.dataset.i).innerHTML;var v=vis();cnt.textContent=(v.indexOf(t)+1)+' / '+v.length;lens.style.backgroundImage='url("'+vim.src+'")';
fig.classList.remove('ringed','lensed');clearTimeout(tid);
var k=Math.min(1/s,3.2),ex=clamp(cx,.5/k,1-.5/k),ey=clamp(cy,.5/k,1-.5/k);
vim.style.transform=RM?'':'scale('+k.toFixed(3)+') translate('+((.5-ex)*100).toFixed(2)+'%,'+((.5-ey)*100).toFixed(2)+'%)';void vim.offsetWidth;
view.classList.add('on');view.setAttribute('aria-hidden','false');
requestAnimationFrame(function(){requestAnimationFrame(function(){vim.classList.add('go');vim.style.transform='';tid=setTimeout(function(){fig.classList.add('ringed')},RM?0:1250)})});
one('.lb-back',view).focus({preventScroll:true})}
function lclose(){if(!view.classList.contains('on'))return false;view.classList.remove('on');view.setAttribute('aria-hidden','true');if(tiles[li])tiles[li].focus({preventScroll:true});return true}
function lstep(n){var v=vis(),k=v.indexOf(tiles[li]);if(k<0)return;lopen(tiles.indexOf(v[(k+n+v.length)%v.length]))}
tiles.forEach(function(t,i){t.addEventListener('click',function(){lopen(i)})});
one('.lb-prev',view).addEventListener('click',function(){lstep(-1)});one('.lb-next',view).addEventListener('click',function(){lstep(1)});
one('.lb-back',view).addEventListener('click',lclose);
view.addEventListener('keydown',function(e){if(e.key==='ArrowRight'){e.preventDefault();lstep(1)}else if(e.key==='ArrowLeft'){e.preventDefault();lstep(-1)}});
function lensAt(px,py){var W=fig.clientWidth,H=fig.clientHeight,Z=clamp((vim.naturalWidth||1800)/W,1.6,2.8),R=lens.offsetWidth/2;lens.style.transform='translate('+(px-R).toFixed(1)+'px,'+(py-R).toFixed(1)+'px)';lens.style.backgroundSize=(W*Z).toFixed(0)+'px '+(H*Z).toFixed(0)+'px';lens.style.backgroundPosition=(R-px*Z).toFixed(1)+'px '+(R-py*Z).toFixed(1)+'px'}
fig.addEventListener('pointermove',function(e){if(e.pointerType==='touch')return;var r=fig.getBoundingClientRect();fig.classList.add('lensed');lensAt(e.clientX-r.left,e.clientY-r.top)});
fig.addEventListener('pointerleave',function(e){if(e.pointerType!=='touch')fig.classList.remove('lensed')});
fig.addEventListener('pointerdown',function(e){if(e.pointerType!=='touch')return;var r=fig.getBoundingClientRect();fig.classList.add('lensed');lensAt(e.clientX-r.left,e.clientY-r.top);clearTimeout(lt);lt=setTimeout(function(){fig.classList.remove('lensed')},1400)});
hooks.library={esc:lclose,close:lclose};
})();
var hn=location.hash.slice(1);if(rooms[hn])openRoom(hn);

})();
