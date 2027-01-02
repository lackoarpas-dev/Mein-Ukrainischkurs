import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import { GLTFLoader } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/GLTFLoader.js';
const host=document.getElementById('marketWorld'); if(!host) throw new Error('marketWorld fehlt');
host.classList.add('world3d');
const old=[...host.children].filter(x=>!['marketHint'].includes(x.id)); old.forEach(x=>x.style.display='none');
const hint=document.getElementById('marketHint'); hint.style.zIndex='10'; hint.textContent='Tippe auf den Weg, um dich zu bewegen · Tippe auf Марія zum Sprechen';
const modelStatus=document.createElement('div'); modelStatus.style.cssText='position:absolute;z-index:20;left:8px;bottom:8px;max-width:92%;padding:7px 10px;border-radius:9px;background:#183d56;color:white;font:12px Arial;box-shadow:0 2px 8px #0004'; modelStatus.textContent='3D-Figur: Lade lokale GLB-Datei …'; host.appendChild(modelStatus);
const canvas=document.createElement('canvas'); canvas.className='world3d-canvas'; host.appendChild(canvas);
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false}); renderer.setPixelRatio(Math.min(devicePixelRatio,2)); renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap; renderer.outputColorSpace=THREE.SRGBColorSpace;
const scene=new THREE.Scene(); scene.background=new THREE.Color('#a8d5e8'); scene.fog=new THREE.Fog('#a8d5e8',18,38);
const camera=new THREE.PerspectiveCamera(36,1,.1,100); camera.position.set(11,13,16); camera.lookAt(0,0,0);
scene.add(new THREE.HemisphereLight('#e5f6ff','#66734a',2)); const sun=new THREE.DirectionalLight('#fff0ce',3); sun.position.set(-7,13,8); sun.castShadow=true; sun.shadow.mapSize.set(1024,1024); scene.add(sun);
const mat=(c,r=.85)=>new THREE.MeshStandardMaterial({color:c,roughness:r});
function mesh(g,m,x,y,z,group=scene){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;group.add(o);return o;}
mesh(new THREE.PlaneGeometry(34,34),mat('#91b978')).rotation.x=-Math.PI/2;
// cobbled square and winding path
const path=mesh(new THREE.PlaneGeometry(5,25),mat('#c5ad86'));path.rotation.x=-Math.PI/2;path.position.set(0,.025,0);
for(let i=0;i<95;i++){let x=(Math.random()-.5)*4.7,z=(Math.random()-.5)*23;let stone=mesh(new THREE.BoxGeometry(.35,.07,.28),mat(i%2?'#b8a181':'#d0bd9b'),x,.07,z);stone.rotation.y=Math.random()*.3;}
// stylized Ukrainian timber houses
function house(x,z,w,d,wall,roof){const g=new THREE.Group();scene.add(g);mesh(new THREE.BoxGeometry(w,2.4,d),mat(wall),0,1.2,0,g);mesh(new THREE.ConeGeometry(Math.max(w,d)*.78,1.55,4),mat(roof),0,3.15,0,g).rotation.y=Math.PI/4;mesh(new THREE.BoxGeometry(.8,1.45,.12),mat('#51382a'),0,.75,d/2+.07,g);for(let xx of [-w*.28,w*.28]){mesh(new THREE.BoxGeometry(.48,.55,.1),mat('#8dd0df'),xx,1.5,d/2+.08,g)}g.position.set(x,0,z);return g;}
house(-7,-5,4,3,'#d7ad77','#74452e');house(7,-7,4.2,3.2,'#e1c18b','#67402c');house(-8,5,3.5,3,'#c98e62','#75472e');
// market stalls
function stall(x,z,colors){const g=new THREE.Group();scene.add(g);mesh(new THREE.BoxGeometry(2.5,1.15,1.2),mat('#8a5737'),0,.75,0,g);let roof=mesh(new THREE.BoxGeometry(2.8,.16,1.55),mat('#a33f35'),0,1.55,0,g);roof.rotation.z=.03;for(let i=0;i<8;i++){let fruit=mesh(new THREE.SphereGeometry(.16,12,10),mat(colors[i%colors.length]),(i%4-.0)*.43-.65,1.38,((i/4)|0)*.35-.15,g);fruit.scale.set(1,.8,1)}g.position.set(x,0,z);}
stall(-3,-2,['#c83e31','#e5b53c','#7d9d3e']);stall(3,-3,['#d84d35','#e9c44b','#8eaf55']);
// trees, sunflowers
function tree(x,z){const g=new THREE.Group();scene.add(g);mesh(new THREE.CylinderGeometry(.13,.2,1.4,7),mat('#765035'),0,.7,0,g);mesh(new THREE.IcosahedronGeometry(.95,1),mat('#43834c'),0,1.8,0,g);g.position.set(x,0,z)}
for(const p of [[-11,-9],[-11,0],[-10,9],[10,-10],[11,1],[9,9],[-5,10],[5,10]])tree(...p);
// Vollwertige 3D-Charaktere statt der bisherigen geometrischen Platzhalter.
// Die Modelle sind frei nutzbar (CC0) und werden mit eingebetteten Texturen geladen.
const loader=new GLTFLoader();
const player=new THREE.Group();player.position.set(-1.6,0,6);scene.add(player);
const npc=new THREE.Group();npc.position.set(2.8,0,-1.7);scene.add(npc);
let playerMixer=null,walkAction=null,idleAction=null,playerReady=false;
function fitModel(root,height=1.75){
  const box=new THREE.Box3().setFromObject(root),size=box.getSize(new THREE.Vector3()),center=box.getCenter(new THREE.Vector3());
  const scale=height/Math.max(size.y,.001);root.scale.setScalar(scale);
  root.position.set(-center.x*scale,-box.min.y*scale,-center.z*scale);
  root.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;if(o.material){o.material.side=THREE.FrontSide;}}});
}
function showFallback(group,clothes,skin,hair){const body=new THREE.Group();mesh(new THREE.CapsuleGeometry(.34,.75,6,12),mat(clothes),0,1,0,body);mesh(new THREE.SphereGeometry(.32,24,18),mat(skin),0,1.85,0,body);mesh(new THREE.SphereGeometry(.34,20,14),mat(hair),0,2.03,-.04,body);mesh(new THREE.ConeGeometry(.38,.3,12),mat('#b74332'),0,2.35,0,body);group.add(body);}
// Animierter Dorfbewohner: Idle/Walk-Clips aus dem GLB.
const villagerUrl=new URL('./villager_eamfqm.glb',import.meta.url).href;
loader.load(villagerUrl,g=>{
  const model=g.scene;fitModel(model,1.72);player.add(model);playerMixer=new THREE.AnimationMixer(model);
  const clips=g.animations||[];const walk=clips.find(c=>/^walk$/i.test(c.name));const idle=clips.find(c=>/^idle$/i.test(c.name));
  if(walk){walkAction=playerMixer.clipAction(walk);walkAction.play();walkAction.paused=true;}
  if(idle){idleAction=playerMixer.clipAction(idle);idleAction.play();}
  playerReady=true;
  modelStatus.textContent='✓ Poly-Molly-Figur geladen · '+clips.length+' Animationen';
  modelStatus.style.background='#245b79';
},xhr=>{
  if(xhr.total>0) modelStatus.textContent='3D-Figur: '+Math.round(xhr.loaded/xhr.total*100)+' % geladen …';
},error=>{
  console.error('Poly Molly Villager konnte nicht geladen werden:',error);
  modelStatus.textContent='FEHLER beim Laden der GLB-Datei. Erwarteter Pfad: '+villagerUrl;
  modelStatus.style.background='#8b2f2f';
  document.getElementById('marketStatus').textContent='Die lokale 3D-Figur konnte nicht geladen werden. Bitte prüfe Dateiname und Speicherort.';
});
// Händlerin mit detailreichem mittelalterlichem Gewand und Korb.
loader.load('https://mint.gg/free-3d-models/download/medieval-peasant-woman.glb',g=>{
  const model=g.scene;fitModel(model,1.68);npc.add(model);
},undefined,()=>{showFallback(npc,'#a34c3b','#edbd94','#4b3027');});
// label sprites
function label(text){const c=document.createElement('canvas');c.width=512;c.height=128;const ctx=c.getContext('2d');ctx.fillStyle='rgba(255,255,255,.92)';ctx.roundRect(8,8,496,112,28);ctx.fill();ctx.fillStyle='#183d56';ctx.font='bold 46px Arial';ctx.textAlign='center';ctx.fillText(text,256,78);const t=new THREE.CanvasTexture(c);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true}));s.scale.set(2.3,.58,1);return s;}
const tag=label('Марія · Händlerin');tag.position.set(2.8,3,-1.7);scene.add(tag);
const ground=new THREE.Mesh(new THREE.PlaneGeometry(34,34),new THREE.MeshBasicMaterial({visible:false}));ground.rotation.x=-Math.PI/2;scene.add(ground);
const ray=new THREE.Raycaster(),pointer=new THREE.Vector2();let target=null,moving=false;
function resize(){const w=host.clientWidth,h=host.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}new ResizeObserver(resize).observe(host);resize();
canvas.addEventListener('pointerdown',e=>{const r=canvas.getBoundingClientRect();pointer.x=((e.clientX-r.left)/r.width)*2-1;pointer.y=-((e.clientY-r.top)/r.height)*2+1;ray.setFromCamera(pointer,camera);const hit=ray.intersectObject(npc,true);if(hit.length){document.getElementById('marketNpc').click();target=new THREE.Vector3(1.7,0,-.8);return;}const h=ray.intersectObject(ground);if(h.length){target=h[0].point;target.x=Math.max(-8,Math.min(8,target.x));target.z=Math.max(-9,Math.min(9,target.z));document.getElementById('marketStatus').textContent='Du erkundest den Marktplatz …';}});
const clock=new THREE.Clock();let wasMoving=false;function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04);let movingNow=false;if(target){const dx=target.x-player.position.x,dz=target.z-player.position.z,dist=Math.hypot(dx,dz);if(dist>.12){movingNow=true;player.position.x+=dx/dist*dt*2.7;player.position.z+=dz/dist*dt*2.7;player.rotation.y=Math.atan2(dx,dz);}else{target=null;}}if(playerMixer)playerMixer.update(dt);if(walkAction){if(movingNow&&!wasMoving){if(idleAction)idleAction.fadeOut(.18);walkAction.reset().fadeIn(.18).play();}else if(!movingNow&&wasMoving){walkAction.fadeOut(.18);if(idleAction)idleAction.reset().fadeIn(.18).play();else walkAction.stop();}}wasMoving=movingNow;npc.position.y=Math.sin(performance.now()*.0015)*.025;tag.position.y=3+Math.sin(performance.now()*.0015)*.045;camera.lookAt(player.position.x*.18,0,0);renderer.render(scene,camera);}animate();
