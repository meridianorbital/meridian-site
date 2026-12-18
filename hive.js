/* Decorative copy of the Command Center look: a sphere of squares in six bands, glow, links and moving packets.
   It reads no data and shows no names, only random codes. View only. */
(function(){
var cv=document.getElementById('hive');if(!cv)return;var ctx=cv.getContext('2d'),hero=cv.parentNode;
var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
var C={gold:'#f4b942',goldHi:'#ffd98a',neon:'#2ea8ff',neonHi:'#9fd8ff',ok:'#3fe08f',grey:'#8a92a4',white:'#f4f6fa'};
var UI='ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',TAU=Math.PI*2,F=3.2,SLOTS=520,LAT=.92,INNER=.58;
function rgba(h,a){var n=parseInt(h.slice(1),16);return'rgba('+(n>>16&255)+','+(n>>8&255)+','+(n&255)+','+a+')'}
function clamp(v,a,b){return v<a?a:v>b?b:v}
var seed=20261218;function rnd(){seed|=0;seed=seed+0x6D2B79F5|0;var t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
var SPR={};function sprite(h){if(SPR[h])return SPR[h];var o=document.createElement('canvas');o.width=o.height=64;var g=o.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,rgba(h,1));r.addColorStop(.22,rgba(h,.5));r.addColorStop(1,rgba(h,0));g.fillStyle=r;g.fillRect(0,0,64,64);return SPR[h]=o}
function fib(i,n){var y=1-(i+.5)/n*2,r=Math.sqrt(Math.max(0,1-y*y)),a=i*2.399963229728653;return[Math.cos(a)*r,y,Math.sin(a)*r]}
function cross(a,b){return[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]}
function unit(a){var m=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/m,a[1]/m,a[2]/m]}
var A='ABCDEFGHJKLMNPQRSTUVWXYZ';
var nodes=[],roles=[],tasks=[],ideas=[];
function tile(o,p,r,s){var ref=Math.abs(p[1])>.92?[1,0,0]:[0,1,0],u=unit(cross(ref,p)),v=cross(p,u);o.n=p;o.r=r;o.s=s;o.u=u;o.v=v;o.ph=rnd()*TAU;o.q=[[0,0],[0,0],[0,0],[0,0]];o.boost=0;o.zone=clamp(Math.floor((p[1]+1)*3),0,5);nodes.push(o);return o}
/* inner layer: roles (gold) and reserve squares (grey) */
(function(){var N=66;for(var i=0;i<N;i++){var p=fib(i,N);if(i%2===0&&roles.length<30){var heat=rnd(),w=rnd()<.25;var o={kind:'role',col:C.gold,fill:w?1:.64+.3*heat,edge:1,glow:w?1:.3+heat*.5,working:w,code:A[rnd()*24|0]+A[rnd()*24|0]};roles.push(tile(o,p,INNER,.046))}
 else tile({kind:'bench',col:C.grey,fill:.3,edge:.55,glow:0,code:''},p,INNER,.036)}})();
/* outer layer: 520 cells; some are ideas (large) and tasks (small), the rest stay empty */
(function(){var dirs=[],used={};for(var i=0;i<SLOTS;i++)dirs.push(fib(i,SLOTS));
 var want=[8,5,3,2,2,2];
 for(var z=0;z<6;z++){var ids=[];for(var i=0;i<SLOTS;i++)if(!used[i]&&Math.floor((dirs[i][1]+1)*3)===z)ids.push(i);
  for(var k=0;k<want[z];k++){var i=ids[Math.floor((k+.5)/want[z]*ids.length)];if(i===undefined)continue;used[i]=1;var st=rnd();var col=st<.5?C.neon:st<.8?C.neonHi:C.ok;
   var o={kind:'idea',col:col,fill:col===C.neon?.3:.55,edge:1,glow:col===C.neon?.35:.6,code:'I'+(10+rnd()*89|0)};ideas.push(tile(o,dirs[i],LAT,.062+rnd()*.016))}}
 var tz=[30,24,32,24,20,20];
 for(var z=0;z<6;z++){var ids=[];for(var i=0;i<SLOTS;i++)if(!used[i]&&Math.floor((dirs[i][1]+1)*3)===z)ids.push(i);
  for(var k=0;k<tz[z];k++){var i=ids[Math.floor((k+rnd()*.9)/tz[z]*ids.length)];if(i===undefined||used[i])continue;used[i]=1;var r=rnd(),top=z<2,o;
   if(r<.09)o={col:C.goldHi,fill:.95,glow:1,working:true};
   else if(r<(top?.3:.5))o={col:C.gold,fill:.58,glow:.35};
   else if(r<(top?.8:.88))o={col:C.ok,fill:.42+.5*rnd(),glow:.18+rnd()*.6};
   else if(r<.95)o={col:C.neonHi,fill:.24,glow:.25};
   else o={col:C.white,fill:.18,glow:.35};
   o.kind='task';o.edge=1;o.code='P'+(100+rnd()*899|0);tasks.push(tile(o,dirs[i],LAT,.044))}}
 for(var i=0;i<SLOTS;i++)if(!used[i])tile({kind:'cell',col:C.gold,fill:0,edge:.5,glow:0,code:''},dirs[i],LAT,.044)})();
/* links: hub to roles, roles to nearby open tasks, tasks to ideas */
var LINK={spoke:{col:C.gold,alpha:.1,w:.8,bulge:0},work:{col:C.neon,alpha:.16,w:.9,bulge:.18},idea:{col:C.neon,alpha:.1,w:.8,bulge:.12}},links=[];
function dot(a,b){return a.n[0]*b.n[0]+a.n[1]*b.n[1]+a.n[2]*b.n[2]}
roles.forEach(function(r){links.push({a:null,b:r,kind:'spoke'});var near=tasks.filter(function(t){return t.working||t.col===C.gold}).sort(function(x,y){return dot(y,r)-dot(x,r)}).slice(0,2);near.forEach(function(t){links.push({a:r,b:t,kind:'work'})})});
tasks.forEach(function(t,i){if(i%6===0){var best=null,bd=-2;ideas.forEach(function(d){var v=dot(d,t);if(v>bd){bd=v;best=d}});if(best)links.push({a:t,b:best,kind:'idea'})}});
/* stars */
var stars=[];for(var i=0;i<150;i++)stars.push({x:rnd(),y:rnd(),z:.15+rnd()*.85,p:rnd()*TAU});
var packets=[];
var W=0,H=0,dpr=1,R=100,CX=0,CY=0,yaw=.6,tilt=.16,t=0,run=true,last=0,t0=0;
function size(){dpr=Math.min(devicePixelRatio||1,2);var b=cv.getBoundingClientRect();W=b.width;H=b.height;cv.width=W*dpr;cv.height=H*dpr;
 if(W/H>1.05){R=Math.min(H*.29,W*.21);CX=W*.66;CY=H*.52}else{R=Math.min(W*.37,H*.2);CX=W*.5;CY=H*.35}
 hero.style.setProperty('--cx',CX+'px');hero.style.setProperty('--sb',(CY+R*.95+20)+'px');ctx.setTransform(dpr,0,0,dpr,0,0)}
function dep(z){return clamp((z+1.05)/2.1,0,1)}
var cyw,syw,ct,st;
function rot(x,y,z){var x1=x*cyw+z*syw,z1=-x*syw+z*cyw;return[x1,y*ct-z1*st,y*st+z1*ct]}
function project(){cyw=Math.cos(yaw);syw=Math.sin(yaw);tilt=.16+.04*Math.sin(t*.07);ct=Math.cos(tilt);st=Math.sin(tilt);
 for(var i=0;i<nodes.length;i++){var n=nodes[i],q=rot(n.n[0]*n.r,n.n[1]*n.r,n.n[2]*n.r),k=F/(F+q[2]);n.wx=q[0];n.wy=q[1];n.wz=q[2];n.k=k;n.sx=CX+q[0]*R*k;n.sy=CY+q[1]*R*k;
  var sz=n.s,ua=n.u[0]*sz*cyw+n.u[2]*sz*syw,uz1=-n.u[0]*sz*syw+n.u[2]*sz*cyw,ub=n.u[1]*sz*ct-uz1*st,uc=n.u[1]*sz*st+uz1*ct;
  var va=n.v[0]*sz*cyw+n.v[2]*sz*syw,vz1=-n.v[0]*sz*syw+n.v[2]*sz*cyw,vb=n.v[1]*sz*ct-vz1*st,vc=n.v[1]*sz*st+vz1*ct;
  for(var c=0;c<4;c++){var ia=(c===0||c===3)?-1:1,ib=c<2?-1:1,kk=F/(F+q[2]+ia*uc+ib*vc);n.q[c][0]=CX+(q[0]+ia*ua+ib*va)*R*kk;n.q[c][1]=CY+(q[1]+ib*0+ia*ub+ib*vb)*R*kk}
  n.sr=Math.max(7,sz*R*k*1.3)}
 links.forEach(function(l){var a=l.a?l.a:{wx:0,wy:0,wz:0,sx:CX,sy:CY,n:[0,0,0],r:0},b=l.b,L=LINK[l.kind];
  var ax=l.a?l.a.wx:0,ay=l.a?l.a.wy:0,az=l.a?l.a.wz:0,mx=(ax+b.wx)/2,my=(ay+b.wy)/2,mz=(az+b.wz)/2,bu=1+L.bulge;
  var kc=F/(F+mz*bu);l.c=[a.sx||CX,a.sy||CY,CX+mx*bu*R*kc,CY+my*bu*R*kc,b.sx,b.sy];l.z=(az+b.wz)/2;if(!l.a){l.c[0]=CX;l.c[1]=CY}})}
function drawLinks(far){var groups={};links.forEach(function(l){if((l.z>0)!==far)return;var L=LINK[l.kind],al=Math.round(L.alpha*(1-.6*dep(l.z))*40);if(al<1)return;var key=l.kind+'|'+al;(groups[key]=groups[key]||{L:L,a:al/40,ls:[]}).ls.push(l)});
 Object.keys(groups).forEach(function(k){var g=groups[k];ctx.strokeStyle=rgba(g.L.col,Math.min(1,g.a*1.6));ctx.lineWidth=g.L.w;ctx.beginPath();g.ls.forEach(function(l){var c=l.c;ctx.moveTo(c[0],c[1]);ctx.quadraticCurveTo(c[2],c[3],c[4],c[5])});ctx.stroke()})}
function drawTiles(far){
 for(var i=0;i<nodes.length;i++){var n=nodes[i];if((n.wz>0)!==far)continue;var q=n.q;
  if(n.kind==='cell'){var face=far?.45:.62+.38*clamp(-n.wz/n.r,0,1),e=n.edge*(1-.6*dep(n.wz))*face*(.92+.08*Math.sin(t*.45+n.ph));
   ctx.beginPath();ctx.moveTo(q[0][0],q[0][1]);ctx.lineTo(q[1][0],q[1][1]);ctx.lineTo(q[2][0],q[2][1]);ctx.lineTo(q[3][0],q[3][1]);ctx.closePath();
   ctx.fillStyle=rgba(C.gold,e*.62);ctx.fill();ctx.globalCompositeOperation='lighter';ctx.strokeStyle=rgba(C.gold,e*.55);ctx.lineWidth=4;ctx.stroke();ctx.globalCompositeOperation='source-over';ctx.strokeStyle=rgba(C.goldHi,Math.min(1,e*1.3));ctx.lineWidth=1;ctx.stroke();continue}
  var face2=far?.62:.72+.28*clamp(-n.wz/(n.r||1),0,1),fade=(1-.6*dep(n.wz))*face2,pulse=n.working?.82+.18*Math.sin(t*5+n.sx):1,gl=Math.min(1.4,n.glow+n.boost);
  if(gl>.02){var g=n.sr*(n.working?2.8:2.2)*(1+n.boost*.6);ctx.globalCompositeOperation='lighter';ctx.globalAlpha=Math.min(1,gl*.8*fade*pulse);ctx.drawImage(sprite(n.col),n.sx-g,n.sy-g,g*2,g*2);ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1}
  ctx.beginPath();ctx.moveTo(q[0][0],q[0][1]);ctx.lineTo(q[1][0],q[1][1]);ctx.lineTo(q[2][0],q[2][1]);ctx.lineTo(q[3][0],q[3][1]);ctx.closePath();
  var fa=Math.min(1,(n.fill+n.boost*.5)*fade*pulse);ctx.fillStyle=rgba(n.col,fa);ctx.fill();
  ctx.globalCompositeOperation='lighter';ctx.strokeStyle=rgba(n.col,Math.min(1,n.edge*fade*.62));ctx.lineWidth=5;ctx.stroke();
  ctx.globalCompositeOperation='source-over';ctx.strokeStyle=rgba(n.col,Math.min(1,n.edge*fade*1.1));ctx.lineWidth=1.2;ctx.stroke();
  if(!far&&n.code){var facing=-n.wz/n.r,half=n.s*R*n.k;if(facing>.2&&half>=8.5){var fs=clamp(half*.66,6.5,10.5),strong=fa>.78,al=.55+.4*clamp((facing-.2)/.5,0,1);ctx.font='600 '+fs.toFixed(1)+'px '+UI;ctx.textAlign='center';ctx.textBaseline='middle';
    if(!strong){ctx.lineJoin='round';ctx.strokeStyle='rgba(0,0,0,0.7)';ctx.lineWidth=2.4;ctx.strokeText(n.code,n.sx,n.sy+.5);ctx.lineJoin='miter'}
    ctx.fillStyle=strong?'rgba(27,18,0,'+al.toFixed(2)+')':'rgba(255,248,230,'+al.toFixed(2)+')';ctx.fillText(n.code,n.sx,n.sy+.5)}}}}
function at(c,u){var a=1-u;return[a*a*c[0]+2*a*u*c[2]+u*u*c[4],a*a*c[1]+2*a*u*c[3]+u*u*c[5]]}
function draw(){ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);
 stars.forEach(function(s){var tw=.6+.4*Math.sin(t*1.2+s.p),x=(((s.x+yaw*.01*s.z)%1)+1)%1;ctx.fillStyle='rgba(255,255,255,'+(.18+.6*s.z*tw).toFixed(3)+')';ctx.fillRect(x*W,s.y*H,s.z*1.7,s.z*1.7)});
 drawLinks(true);drawTiles(true);
 var pls=1+.05*Math.sin(t*1.2);ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.55;var cg=R*.16*pls;ctx.drawImage(sprite(C.goldHi),CX-cg,CY-cg,cg*2,cg*2);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
 ctx.save();ctx.translate(CX,CY);ctx.rotate(t*.3);ctx.strokeStyle=rgba(C.goldHi,.9);ctx.lineWidth=1.5;ctx.strokeRect(-9,-9,18,18);ctx.rotate(-t*.8);ctx.strokeStyle=rgba(C.goldHi,.45);ctx.lineWidth=1;ctx.strokeRect(-15,-15,30,30);ctx.restore();
 ctx.fillStyle='#fff6df';ctx.fillRect(CX-3,CY-3,6,6);
 drawLinks(false);drawTiles(false);
 ctx.globalCompositeOperation='lighter';
 packets.forEach(function(p){var l=p.l,c=l.c,u=p.t,a=1-.5*dep(l.z);for(var j=1;j<=4;j++){var q=at(c,clamp(u-j*.03,0,1));ctx.globalAlpha=a*(1-j/5)*.8;ctx.fillStyle=p.col;ctx.beginPath();ctx.arc(q[0],q[1],Math.max(.6,p.size*(1-j/5.5)),0,TAU);ctx.fill()}
  var h=at(c,u),g=p.size*4.2;ctx.globalAlpha=a*.9;ctx.drawImage(sprite(p.col),h[0]-g,h[1]-g,g*2,g*2);ctx.globalAlpha=a;ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(h[0],h[1],p.size*.55,0,TAU);ctx.fill()});
 ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'}
function step(dt){t+=dt;var age=t;yaw+=(.03+.2*Math.exp(-age/2.2))*dt;
 for(var i=0;i<nodes.length;i++)if(nodes[i].boost>0)nodes[i].boost=Math.max(0,nodes[i].boost-dt*.9);
 if(rnd()<dt*1.6&&packets.length<9){var l=links[rnd()*links.length|0];if(l){var rev=l.kind==='spoke'?rnd()<.5:false;packets.push({l:l,t:0,sp:.35+rnd()*.4,col:l.kind==='spoke'?C.goldHi:C.neonHi,size:2+rnd()*1.2,rev:rev})}}
 packets=packets.filter(function(p){p.t+=dt*p.sp;if(p.t>=1){p.l.b.boost=1;return false}return true})}
function frame(ts){if(!run)return;var dt=Math.min((ts-last)/1000||0,.05);last=ts;step(dt);project();draw();requestAnimationFrame(frame)}
function start(){size();if(reduce){yaw=.9;t=3;project();for(var i=0;i<6;i++){var l=links[(i*37)%links.length];packets.push({l:l,t:.2+i*.12,sp:0,col:C.neonHi,size:2.4})}project();draw();return}requestAnimationFrame(frame)}
addEventListener('resize',function(){size();if(reduce){project();draw()}});
document.addEventListener('visibilitychange',function(){if(reduce)return;if(document.hidden)run=false;else if(!run){run=true;last=performance.now();requestAnimationFrame(frame)}});
if('IntersectionObserver' in window&&!reduce)new IntersectionObserver(function(e){var vis=e[0].isIntersecting;if(vis&&!run){run=true;last=performance.now();requestAnimationFrame(frame)}else if(!vis)run=false}).observe(cv);
start()})();
