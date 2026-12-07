import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.js';

const canvas=document.querySelector('#game');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.8));
renderer.shadowMap.enabled=false; renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=1.15;
const scene=new THREE.Scene(); scene.background=new THREE.Color('#a9b5b4'); scene.fog=new THREE.Fog('#a9b5b4',28,95);
const camera=new THREE.OrthographicCamera(-12,12,7.5,-7.5,.1,140); camera.position.set(9,7,30); camera.lookAt(9,7,0);
scene.add(new THREE.HemisphereLight('#e7eee6','#344153',2.1));
const sun=new THREE.DirectionalLight('#ffe3c3',2.5);sun.position.set(-5,12,18);scene.add(sun);
const mats={rock:new THREE.MeshStandardMaterial({color:'#3c5060',roughness:1}),rockLight:new THREE.MeshStandardMaterial({color:'#526775',roughness:1}),edge:new THREE.MeshStandardMaterial({color:'#d89b76',roughness:.7}),dark:new THREE.MeshStandardMaterial({color:'#253442',roughness:1}),player:new THREE.MeshStandardMaterial({color:'#ed9a76',roughness:.58}),skin:new THREE.MeshStandardMaterial({color:'#f4cba3',roughness:.7}),hair:new THREE.MeshStandardMaterial({color:'#394052',roughness:.8}),white:new THREE.MeshStandardMaterial({color:'#fff0df',roughness:.5}),gem:new THREE.MeshStandardMaterial({color:'#8fe0dd',emissive:'#247c80',emissiveIntensity:1.6,roughness:.3}),spike:new THREE.MeshStandardMaterial({color:'#df947d',emissive:'#6d332f',emissiveIntensity:.35}),glow:new THREE.MeshBasicMaterial({color:'#ffc492',transparent:true,opacity:.22}),pine:new THREE.MeshStandardMaterial({color:'#344c53',roughness:1}),snow:new THREE.MeshStandardMaterial({color:'#e4e6d9',roughness:.8})};
const boxGeo=new THREE.BoxGeometry(1,1,1);
function box(x,y,z,w,h,d,mat,parent=scene){const m=new THREE.Mesh(boxGeo,mat);m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);return m}
const levels=[
 {name:'THE LOWLANDS',title:'A quiet beginning.',base:0,color:'#a9b5b4',platforms:[[0,0.2,5.6,.6],[5.3,1.15,2.3,.42],[8.5,2.1,2.3,.42],[12,2.95,2.8,.42],[15.9,3.8,3.1,.42]],hazards:[[3.9,.51,1.15],[10.45,.51,1.25]],walls:[[7.05,.5,2.8,3.3]],gem:[9.8,3.1],checkpoint:[12.8,3.2],exitY:3.8},
 {name:'THE WINDING PATH',title:'Find your footing.',base:2.4,platforms:[[18,2.6,4.8,.55],[22.6,3.55,2.3,.4],[26,4.45,2.7,.4],[29.8,5.35,2.4,.4],[33.5,6.35,3.4,.45]],hazards:[[24.1,2.9,1.1],[31.15,2.9,1.1]],walls:[[27.65,4.7,3.2,2.8]],gem:[30.4,5.9],checkpoint:[31.6,5.55],exitY:6.35},
 {name:'THE OLD QUARRY',title:'One more ledge.',base:4.8,platforms:[[36,5,4.9,.55],[40.6,5.95,2.4,.4],[44,6.85,2.2,.4],[47.2,7.8,2.3,.4],[50.5,8.75,3.5,.45]],hazards:[[42.1,5.3,1],[48.3,5.3,1.2]],walls:[[45.6,7.05,3.2,2.6]],gem:[48.8,8.25],checkpoint:[48.5,7.95],exitY:8.75},
 {name:'THE CLOUDLINE',title:'The air gets thinner.',base:7.2,platforms:[[54,7.4,4.7,.55],[58.5,8.35,2.4,.4],[62,9.25,2.3,.4],[65.4,10.15,2.5,.4],[68.9,11.1,3.8,.45]],hazards:[[60,7.7,1],[66.5,7.7,1.1]],walls:[[63.65,9.4,3.5,2.9]],gem:[67.1,10.7],checkpoint:[66.8,10.35],exitY:11.1},
 {name:'THE SUMMIT',title:'There you are.',base:9.6,platforms:[[72,9.8,4.8,.55],[76.5,10.75,2.4,.4],[80,11.65,2.3,.4],[83.4,12.55,2.5,.4],[86.9,13.45,4.7,.5]],hazards:[[78,10.1,1],[84.5,10.1,1.1]],walls:[[81.65,11.8,3.3,2.7]],gem:[85.2,13.1],checkpoint:[84.8,12.8],exitY:13.45}
];
let world=[];const levelGroups=[];
function makeMountainLayer(z,color,seed,amp,baseY){const g=new THREE.Group();scene.add(g);let x=-25;let s=seed;while(x<115){s=(s*9301+49297)%233280;const w=5+(s/233280)*9;const h=amp*(.55+(s/233280)*.85);const geom=new THREE.ConeGeometry(w*.75,h,4);const m=new THREE.Mesh(geom,new THREE.MeshStandardMaterial({color,roughness:1,flatShading:true}));m.position.set(x,baseY+h*.35,z);m.rotation.y=Math.PI/4;g.add(m);x+=w*.75}return g}
makeMountainLayer(-15,'#718587',73,5,1);makeMountainLayer(-10,'#526976',31,7,0);makeMountainLayer(-6,'#384c5a',18,8,-.4);
// tiny distant sky flecks
for(let i=0;i<42;i++){const m=new THREE.Mesh(new THREE.CircleGeometry(.025+(i%3)*.012,8),new THREE.MeshBasicMaterial({color:i%4?'#fff0d3':'#f3c8a4',transparent:true,opacity:.45}));m.position.set((i*37%100)-5,2+(i*19%14),-18);scene.add(m)}
const crystals=[];const checkpoints=[];const exits=[];const hazards=[];
levels.forEach((lvl,idx)=>{const group=new THREE.Group();scene.add(group);levelGroups.push(group);
 lvl.platforms.forEach(([x,y,w,h],j)=>{box(x+w/2,y-h/2,0,w,h,2.2,j===0?mats.rockLight:mats.rock,group);box(x+w/2,y-h+.045,.05,w,.08,2.25,mats.edge,group);if(j>0){for(let k=0;k<Math.floor(w/1.5);k++)box(x+.5+k*1.35,y-h-.14,.13,.08,.2,.08,mats.dark,group)}});
 lvl.hazards.forEach(([x,y,w])=>{for(let p=0;p<Math.floor(w/.34);p++){const m=new THREE.Mesh(new THREE.ConeGeometry(.22,.38,4),mats.spike);m.position.set(x+p*.34+.17,y+.18,.02);m.rotation.z=Math.PI;m.scale.z=1.6;group.add(m)}hazards.push({x,y,w})});
 lvl.walls.forEach(([x,y,h,w])=>{box(x,y+h/2,0,.24,h,2,mats.rockLight,group);box(x-.02,y+h/2,.08,.12,h,.04,mats.edge,group);world.push({x:x-.12,y,h,w:.24,type:'wall'})});
 // ambient pines on ledges
 for(let n=0;n<4;n++){const x=idx*18+1.5+n*4.2;if(x>idx*18+17)continue;const y=lvl.base+.25;const trunk=box(x,y+.45,-.4,.14,.9,.16,mats.dark,group);for(let t=0;t<3;t++){const pine=new THREE.Mesh(new THREE.ConeGeometry(.5-t*.08,1.15,5),mats.pine);pine.position.set(x,y+1+t*.48,-.4);group.add(pine)}}
 const cgeo=new THREE.OctahedronGeometry(.27,0),cr=new THREE.Mesh(cgeo,mats.gem);cr.position.set(lvl.gem[0],lvl.gem[1],.25);group.add(cr);crystals.push({mesh:cr,x:lvl.gem[0],y:lvl.gem[1],got:false});
 const cp=box(lvl.checkpoint[0],lvl.checkpoint[1]+.3,.15,.13,.6,.16,mats.edge,group);box(lvl.checkpoint[0],lvl.checkpoint[1]+.58,.15,.42,.22,.08,mats.edge,group);checkpoints.push({mesh:cp,x:lvl.checkpoint[0],y:lvl.checkpoint[1],active:false});
 if(idx<4){const e=box((idx+1)*18-.45,lvl.exitY+.6,.1,.18,1.2,.25,mats.edge,group);box((idx+1)*18-.45,lvl.exitY+1.19,.1,.48,.12,.3,mats.edge,group);exits.push({mesh:e,x:(idx+1)*18-.45,y:lvl.exitY})}
});
world=levels.flatMap(l=>l.platforms.map(([x,y,w,h])=>({x,y,w,h,type:'platform'})));
// summit flag and sunset halo
const halo=new THREE.Mesh(new THREE.CircleGeometry(3.2,48),new THREE.MeshBasicMaterial({color:'#f4c39d',transparent:true,opacity:.12}));halo.position.set(88,15.2,-4);scene.add(halo);
const flagpole=box(89,14.4,.2,.1,1.7,.12,mats.snow);const flag=box(89.3,15,.2,.65,.38,.1,mats.edge);
// player silhouette with independently animated limbs
const player=new THREE.Group();scene.add(player);const body=box(0,.1,0,.55,.65,.42,mats.player,player);const head=new THREE.Mesh(new THREE.SphereGeometry(.25,12,10),mats.skin);head.position.set(.03,.58,.02);player.add(head);const hair=new THREE.Mesh(new THREE.SphereGeometry(.26,10,8,0,Math.PI*2,0,Math.PI*.6),mats.hair);hair.position.set(.02,.68,.02);player.add(hair);const scarf=box(-.08,.22,.23,.55,.12,.1,mats.edge,player);const legL=box(-.15,-.32,.08,.17,.22,.18,mats.dark,player),legR=box(.15,-.32,.08,.17,.22,.18,mats.dark,player);
const aura=new THREE.Mesh(new THREE.CircleGeometry(.8,20),new THREE.MeshBasicMaterial({color:'#f5aa7e',transparent:true,opacity:.18}));aura.position.z=-.4;player.add(aura);
const state={x:1.2,y:.97,vx:0,vy:0,ground:false,wall:0,wallClimb:0,dash:0,dashReady:true,face:1,started:false,paused:false,done:false,deaths:0,gems:0,time:0,checkpoint:{x:1.2,y:.97},section:0};
const held=new Set();let jumpPressed=false,dashPressed=false;const keyMap={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'up',KeyW:'up',Space:'jump',KeyX:'dash',ShiftLeft:'dash',ShiftRight:'dash',Escape:'pause'};
window.addEventListener('keydown',e=>{const key=keyMap[e.code];if(!key)return;e.preventDefault();if(key==='jump'&&!held.has(key))jumpPressed=true;if(key==='dash'&&!held.has(key))dashPressed=true;if(key==='pause'&&!e.repeat)togglePause();held.add(key)});window.addEventListener('keyup',e=>{const key=keyMap[e.code];if(key)held.delete(key)});
document.querySelectorAll('.mobile-controls button').forEach(btn=>{const k=btn.dataset.key==='left'?'left':btn.dataset.key==='right'?'right':btn.dataset.key;const down=e=>{e.preventDefault();if(k==='jump'&&!held.has(k))jumpPressed=true;if(k==='dash'&&!held.has(k))dashPressed=true;held.add(k)};const up=e=>{e.preventDefault();held.delete(k)};btn.addEventListener('pointerdown',down);btn.addEventListener('pointerup',up);btn.addEventListener('pointercancel',up);btn.addEventListener('pointerleave',up)});
let muted=false;document.querySelector('#sound-btn').onclick=()=>{muted=!muted;document.querySelector('#sound-btn').style.opacity=muted?.45:1};
function overlay(id,show){document.getElementById(id).classList.toggle('hidden',!show)}
function startGame(){state.started=true;state.paused=false;overlay('start-overlay',false);overlay('pause-overlay',false);document.querySelector('#control-hint').style.opacity=1}
document.querySelector('#start-btn').onclick=startGame;document.querySelector('#resume-btn').onclick=()=>{state.paused=false;overlay('pause-overlay',false)};
function togglePause(){if(!state.started||state.done)return;state.paused=!state.paused;overlay('pause-overlay',state.paused)}
document.querySelector('#pause-btn').onclick=togglePause;document.querySelector('#restart-btn').onclick=()=>{state.deaths=0;state.gems=0;crystals.forEach(c=>{c.got=false;c.mesh.visible=true});state.checkpoint={x:1.2,y:.97};respawn(true);state.time=0;state.started=true;state.paused=false;overlay('pause-overlay',false);updateHud()};document.querySelector('#again-btn').onclick=()=>location.reload();
function showToast(text){const t=document.querySelector('#toast');t.textContent=text;t.classList.add('show');clearTimeout(showToast.timer);showToast.timer=setTimeout(()=>t.classList.remove('show'),1900)}
function respawn(initial=false){state.x=state.checkpoint.x;state.y=state.checkpoint.y;state.vx=state.vy=0;state.dash=0;state.dashReady=true;state.ground=false;if(!initial){state.deaths++;showToast('THE MOUNTAIN IS STILL HERE. TRY AGAIN.');updateHud()}}
function updateHud(){const sec=Math.min(4,Math.floor(state.x/18));state.section=sec;const lvl=levels[sec];document.querySelector('#room-name').textContent=lvl.name;document.querySelector('#room-count').textContent=`0${sec+1} / 05`;document.querySelector('#room-kicker').textContent=`0${sec+1} — ${lvl.name}`;document.querySelector('#room-title').textContent=lvl.title;document.querySelector('#progress-fill').style.width=`${Math.min(100,state.x/90*100)}%`;document.querySelector('.progress-pin').style.left=`${Math.min(100,state.x/90*100)}%`;document.querySelector('#altitude').textContent=`${String(Math.max(0,Math.floor(state.y*10))).padStart(3,'0')} m`;document.querySelector('#gems').textContent=state.gems;document.querySelector('#death-count').textContent=String(state.deaths).padStart(2,'0');document.querySelector('#timer').textContent=`${String(Math.floor(state.time/60)).padStart(2,'0')}:${String(Math.floor(state.time%60)).padStart(2,'0')}`}
function touchingWall(dir){let wall=0;for(const w of world.filter(o=>o.type==='wall')){if(state.y+.2>w.y&&state.y-.45<w.y+w.h&&Math.abs((state.x+dir*.42)-w.x)<.22)wall=dir}return wall}
function floorAt(x,oldBottom,newBottom){let found=null;for(const p of world){if(p.type!=='platform')continue;if(x+.28>p.x&&x-.28<p.x+p.w&&oldBottom>=p.y-.08&&newBottom<=p.y+.04&&state.vy<=0){if(!found||p.y>found.y)found=p}}return found}
function move(dt){const left=held.has('left'),right=held.has('right'),up=held.has('up');let dir=(right?1:0)-(left?1:0);if(dir)state.face=dir;
 const wall=touchingWall(dir||state.face);state.wall=wall;
 if(state.ground){state.dashReady=true;state.wallClimb=0}
 if(wall&&Math.abs(state.vy)<1.4)state.dashReady=true;
 if(jumpPressed){if(state.ground){state.vy=9.4;state.ground=false}else if(wall){state.vy=9.1;state.vx=-wall*6.6;state.face=-wall;state.wall=0}else if(state.wall&&state.wallClimb<1.4){state.vy=7.1;state.vx=-state.wall*6.2}}
 if(dashPressed&&state.dashReady){state.dash=.16;state.dashReady=false;state.vx=state.face*15;state.vy=0;showToast('DASH READY')}
 if(state.dash>0){state.dash-=dt;state.vy=0;state.vx=state.face*15}else{const speed=5.1;state.vx=THREE.MathUtils.damp(state.vx,dir*speed,dir?14:10,dt);if(wall&&up&&!state.ground){state.vy=3.3;state.wallClimb+=dt}else state.vy-=22*dt;state.vy=Math.max(state.vy,-14)}
 const oldBottom=state.y-.47;let nextX=state.x+state.vx*dt;
 for(const w of world.filter(o=>o.type==='wall')){if(state.y+.18>w.y&&state.y-.46<w.y+w.h&&nextX+.27>w.x-.12&&nextX-.27<w.x+.12){nextX=state.vx>0?w.x-.12-.28:w.x+.12+.28;state.vx=0}}
 state.x=THREE.MathUtils.clamp(nextX,0,89.3);let nextY=state.y+state.vy*dt;
 const floor=floorAt(state.x,oldBottom,nextY-.47);if(floor){nextY=floor.y+.47;state.vy=0;state.ground=true}else state.ground=false;state.y=nextY;
 if(state.y< -4||state.y>22)respawn();
 if(state.dash<=0){for(const h of hazards){if(state.x+.27>h.x&&state.x-.27<h.x+h.w&&state.y-.42<h.y+.38&&state.y+.35>h.y-.05)respawn()}}
 crystals.forEach(c=>{if(!c.got&&Math.hypot(state.x-c.x,state.y-c.y)<.8){c.got=true;c.mesh.visible=false;state.gems++;showToast('A LITTLE PIECE OF THE SKY');updateHud()}});
 checkpoints.forEach(c=>{if(!c.active&&Math.abs(state.x-c.x)<.7&&Math.abs(state.y-c.y)<1.3){c.active=true;const surface=world.filter(p=>p.type==='platform'&&c.x>=p.x&&c.x<=p.x+p.w).reduce((best,p)=>Math.max(best,p.y),-Infinity);state.checkpoint={x:c.x,y:(Number.isFinite(surface)?surface:c.y)+.48};c.mesh.material=mats.gem;showToast('TRAIL MARKER FOUND');}});
 if(state.x>18&&state.section===0)state.section=1;
 if(state.x>=89&&state.y>12.4){state.done=true;state.started=false;document.querySelector('#finish-summary').textContent=`Five places climbed · ${String(state.deaths).padStart(2,'0')} falls · ${state.gems} crystals`;overlay('finish-overlay',true)}
 body.rotation.z=state.dash>0?-state.face*.22:THREE.MathUtils.damp(body.rotation.z,0,12,dt);player.position.set(state.x,state.y,1);player.scale.x=state.face;const run=Math.abs(state.vx)>.5&&state.ground;legL.rotation.z=run?Math.sin(state.time*13)*.38:0;legR.rotation.z=run?-Math.sin(state.time*13)*.38:0;scarf.rotation.z=state.dash>0?-.2:0;
}
function animateWorld(dt){crystals.forEach((c,i)=>{if(!c.got){c.mesh.rotation.y+=dt*1.5;c.mesh.rotation.x+=dt*.7;c.mesh.position.y=c.y+Math.sin(state.time*2+i)*.12}});checkpoints.forEach(c=>{c.mesh.scale.y=1+.08*Math.sin(state.time*3+c.x)});exits.forEach(e=>{e.mesh.material=mats.edge;e.mesh.scale.y=1+.06*Math.sin(state.time*2)});halo.material.opacity=.1+.025*Math.sin(state.time*1.3)}
function resize(){const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);const aspect=w/h;const viewH=15;camera.left=-viewH*aspect/2;camera.right=viewH*aspect/2;camera.top=viewH/2;camera.bottom=-viewH/2;camera.updateProjectionMatrix()}
window.addEventListener('resize',resize);resize();let prev=performance.now();
function frame(now){requestAnimationFrame(frame);const dt=Math.min(.033,(now-prev)/1000);prev=now;if(state.started&&!state.paused){state.time+=dt;move(dt);animateWorld(dt);updateHud()}else{animateWorld(dt)}
 const aspect=canvas.clientWidth/canvas.clientHeight,viewW=15*aspect;let targetX=THREE.MathUtils.clamp(state.x,viewW/2,90-viewW/2);if(viewW<90)targetX=THREE.MathUtils.damp(camera.position.x,targetX,3.5,dt);else targetX=45;const targetY=THREE.MathUtils.clamp(state.y+1.4,7.5,15.3);camera.position.x=targetX;camera.position.y=THREE.MathUtils.damp(camera.position.y,targetY,2.6,dt);camera.lookAt(camera.position.x,camera.position.y,0);renderer.render(scene,camera);jumpPressed=false;dashPressed=false}
requestAnimationFrame(frame);setTimeout(()=>{document.querySelector('#loading').classList.add('done')},350);
