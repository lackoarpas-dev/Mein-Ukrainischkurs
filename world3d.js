import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import { GLTFLoader } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/GLTFLoader.js';

const host=document.getElementById('marketWorld');
if(!host) throw new Error('marketWorld fehlt');
host.classList.add('world3d');
[...host.children].filter(x=>!['marketHint'].includes(x.id)).forEach(x=>x.style.display='none');

const hint=document.getElementById('marketHint');
hint.style.zIndex='10';
hint.textContent='Tippe auf einen Weg, um das Dorf zu erkunden · Tippe auf Марія, um mit ihr zu sprechen';

const modelStatus=document.createElement('div');
modelStatus.style.cssText='position:absolute;z-index:20;left:8px;bottom:8px;max-width:92%;padding:7px 10px;border-radius:9px;background:#183d56;color:white;font:12px Arial;box-shadow:0 2px 8px #0004';
modelStatus.textContent='3D-Figur: Lade lokale GLB-Datei …';
host.appendChild(modelStatus);

const canvas=document.createElement('canvas');
canvas.className='world3d-canvas';
host.appendChild(canvas);

const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;

const scene=new THREE.Scene();
scene.background=new THREE.Color('#a9d8ec');
scene.fog=new THREE.Fog('#a9d8ec',48,100);

const camera=new THREE.PerspectiveCamera(42,1,.1,150);
camera.position.set(12,15,18);

scene.add(new THREE.HemisphereLight('#e7f7ff','#62734b',2.1));
const sun=new THREE.DirectionalLight('#fff0d2',3.1);
sun.position.set(-18,28,12);
sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048);
sun.shadow.camera.left=-42; sun.shadow.camera.right=42;
sun.shadow.camera.top=42; sun.shadow.camera.bottom=-42;
scene.add(sun);

const mat=(c,r=.88)=>new THREE.MeshStandardMaterial({color:c,roughness:r});
function mesh(g,m,x,y,z,group=scene){
  const o=new THREE.Mesh(g,m);
  o.position.set(x,y,z);
  o.castShadow=true; o.receiveShadow=true;
  group.add(o); return o;
}
function groupAt(x,z){const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);return g;}

const grass=mat('#8fb879');
mesh(new THREE.PlaneGeometry(76,76),grass,0,-.08,0).rotation.x=-Math.PI/2;

// River along the eastern edge, with grassy banks and a wooden bridge.
const riverMat=new THREE.MeshStandardMaterial({color:'#4eabc1',roughness:.22,metalness:.08});
const river=mesh(new THREE.PlaneGeometry(8,76),riverMat,27,.015,0); river.rotation.x=-Math.PI/2;
for(let z=-34;z<=34;z+=3.5){
  const bank1=mesh(new THREE.BoxGeometry(1.0,.22,3.8),mat('#789c61'),22.5,.04,z);
  const bank2=mesh(new THREE.BoxGeometry(1.0,.22,3.8),mat('#789c61'),31.5,.04,z);
}
const bridge=groupAt(27,8);
mesh(new THREE.BoxGeometry(10,.35,3.6),mat('#795238'),0,.42,0,bridge);
for(const x of [-4.6,4.6]) for(const z of [-1.6,1.6]){
  mesh(new THREE.BoxGeometry(.22,1.15,.22),mat('#5d3d2a'),x,.9,z,bridge);
}
for(let x=-4.5;x<=4.5;x+=.65) mesh(new THREE.BoxGeometry(.12,.75,.12),mat('#a8794f'),x,.95,-1.6,bridge);
for(let x=-4.5;x<=4.5;x+=.65) mesh(new THREE.BoxGeometry(.12,.75,.12),mat('#a8794f'),x,.95,1.6,bridge);

// Paths: main road, village lane, and branch to the smithy.
function road(x,z,w,d,rotation=0){
  const r=mesh(new THREE.PlaneGeometry(w,d),mat('#c5ad89'),x,.012,z);
  r.rotation.x=-Math.PI/2; r.rotation.z=rotation; return r;
}
road(0,0,7,60);
road(-12,-7,4,36,.12);
road(10,-10,4,30,-.18);
road(18,7,4,20,-.25);
road(2,20,4,16,.25);

// Cobblestones on the central square and roads.
function stones(cx,cz,count,spreadX,spreadZ){
  for(let i=0;i<count;i++){
    const x=cx+(Math.random()-.5)*spreadX, z=cz+(Math.random()-.5)*spreadZ;
    const s=mesh(new THREE.BoxGeometry(.38+Math.random()*.2,.07,.27+Math.random()*.13),
      mat(i%3===0?'#d4c2a2':i%2?'#b8a181':'#c8b28e'),x,.07,z);
    s.rotation.y=(Math.random()-.5)*.25;
  }
}
stones(0,0,150,8,13);
stones(-12,-7,80,4,30);
stones(10,-10,60,4,24);

// Detailed timber-and-plaster village houses.
function house(x,z,w,d,wall,roof,angle=0){
  const g=groupAt(x,z); g.rotation.y=angle;
  mesh(new THREE.BoxGeometry(w,2.65,d),mat(wall),0,1.34,0,g);
  // dark timber framing
  for(const xx of [-w*.43,w*.43]) mesh(new THREE.BoxGeometry(.13,2.7,.16),mat('#68452f'),xx,1.35,d/2+.06,g);
  mesh(new THREE.BoxGeometry(w,.14,.16),mat('#68452f'),0,.22,d/2+.06,g);
  mesh(new THREE.BoxGeometry(w,.14,.16),mat('#68452f'),0,2.56,d/2+.06,g);
  const roofGroup=new THREE.Group();g.add(roofGroup);roofGroup.position.y=2.65;
  const half=Math.max(w,d)*.78;
  const left=mesh(new THREE.BoxGeometry(half, .18, d+1.0),mat(roof),-half*.25,.55,0,roofGroup);left.rotation.z=-.55;
  const right=mesh(new THREE.BoxGeometry(half,.18,d+1.0),mat(roof),half*.25,.55,0,roofGroup);right.rotation.z=.55;
  mesh(new THREE.BoxGeometry(.9,1.55,.14),mat('#503625'),0,.78,d/2+.09,g);
  for(const xx of [-w*.27,w*.27]){
    mesh(new THREE.BoxGeometry(.55,.65,.13),mat('#8bc9d4'),xx,1.65,d/2+.1,g);
    mesh(new THREE.BoxGeometry(.65,.09,.18),mat('#573a29'),xx,1.65,d/2+.18,g);
    mesh(new THREE.BoxGeometry(.09,.75,.18),mat('#573a29'),xx,1.65,d/2+.18,g);
  }
  // chimney
  mesh(new THREE.BoxGeometry(.48,.9,.48),mat('#9a765c'),w*.28,3.35,-d*.2,g);
  mesh(new THREE.BoxGeometry(.6,.12,.6),mat('#62483a'),w*.28,3.82,-d*.2,g);
  return g;
}
house(-11,-9,5,4,'#e0c18c','#784832',-.12);
house(10,-12,5,4,'#d7ad77','#68402d',.15);
house(-15,8,4.5,3.8,'#c98e62','#75472e',.25);
house(8,12,4.8,4,'#e6d09e','#784832',-.15);
house(-20,-20,5,4,'#d9b77e','#68402d',.1);
house(15,-25,5,4,'#d4a875','#75472e',-.2);
house(-17,25,5,4,'#e4c78f','#68402d',.15);
house(8,28,5,4,'#c98f67','#75472e',-.15);

// Market stalls with awnings, counter, produce and baskets.
function stall(x,z,colors,cloth){
  const g=groupAt(x,z);
  mesh(new THREE.BoxGeometry(2.8,1.05,1.35),mat('#875638'),0,.72,0,g);
  mesh(new THREE.BoxGeometry(3.05,.17,1.7),mat(cloth),0,1.5,0,g);
  for(const xx of [-1.35,1.35]) for(const zz of [-.7,.7])
    mesh(new THREE.CylinderGeometry(.055,.07,1.55,8),mat('#68452f'),xx,.8,zz,g);
  for(let i=0;i<12;i++){
    const x0=-1.05+(i%4)*.68,z0=-.42+Math.floor(i/4)*.42;
    const fruit=mesh(new THREE.SphereGeometry(.19,16,12),mat(colors[i%colors.length]),x0,1.18,z0,g);
    fruit.scale.set(1,.82,1);
  }
  for(const xx of [-.85,.85]){
    const basket=mesh(new THREE.CylinderGeometry(.28,.22,.28,12),mat('#b98a4f'),xx,.25,.83,g);
  }
}
stall(-3,-1,['#c83e31','#e5b53c','#7d9d3e'],'#b64c3c');
stall(3,-2,['#d84d35','#e9c44b','#8eaf55'],'#426f83');
stall(-3,3,['#e2b83d','#b83c30','#76a34c'],'#d6a64b');

// Blacksmith workshop, anvil, chimney smoke and woodpile in the north-east district.
house(15,1,7,5,'#9b795a','#4d3a32',-.2);
const smith=groupAt(15,1);
mesh(new THREE.BoxGeometry(1.25,1.05,.8),mat('#3c4246'),-1.8,.58,3.0,smith);
mesh(new THREE.CylinderGeometry(.22,.28,.18,8),mat('#6a7074'),-1.8,1.18,3.0,smith);
mesh(new THREE.BoxGeometry(1.5,.18,.7),mat('#68452f'),2,.9,3.2,smith);
for(let i=0;i<5;i++) mesh(new THREE.CylinderGeometry(.1,.1,1.2,8),mat('#a87845'),1.4+i*.22,.55,4,smith);
const forge=mesh(new THREE.BoxGeometry(1.25,.9,.85),mat('#493b36'),17,.48,3.4);
mesh(new THREE.SphereGeometry(.3,16,12),new THREE.MeshStandardMaterial({color:'#ff9b35',emissive:'#d84d15',emissiveIntensity:1.5}),17,.9,3.4);

// Village well and benches.
const well=groupAt(0,7);
mesh(new THREE.CylinderGeometry(1,1.1,.65,16),mat('#8a8171'),0,.35,0,well);
mesh(new THREE.CylinderGeometry(.72,.72,.08,16),mat('#4b9db3'),0,.72,0,well);
for(const x of [-1.2,1.2]) mesh(new THREE.BoxGeometry(.14,2,.14),mat('#704a2e'),x,1.3,0,well);
mesh(new THREE.BoxGeometry(2.8,.15,.18),mat('#704a2e'),0,2.25,0,well);
for(const z of [-3,4]){
  const b=groupAt(-6,z);
  mesh(new THREE.BoxGeometry(2,.18,.55),mat('#865a37'),0,.6,0,b);
  for(const x of [-.75,.75]) mesh(new THREE.BoxGeometry(.14,.6,.14),mat('#62442e'),x,.3,0,b);
}

// Fences, flower beds, crops and garden patches.
function fence(x,z,length,rot=0){
  const g=groupAt(x,z);g.rotation.y=rot;
  for(let i=0;i<=length;i+=.8){
    mesh(new THREE.BoxGeometry(.12,.9,.12),mat('#795334'),i-length/2,.45,0,g);
  }
  mesh(new THREE.BoxGeometry(length,.12,.12),mat('#a77b4e'),0,.68,0,g);
  mesh(new THREE.BoxGeometry(length,.12,.12),mat('#a77b4e'),0,.32,0,g);
}
fence(-20,-13,9,.1);fence(19,-20,8,-.2);fence(-21,20,8,.1);
function flower(x,z,color){
  const g=groupAt(x,z);
  mesh(new THREE.CylinderGeometry(.025,.035,.45,6),mat('#477a43'),0,.22,0,g);
  mesh(new THREE.SphereGeometry(.13,10,8),mat(color),0,.48,0,g);
  mesh(new THREE.SphereGeometry(.06,10,8),mat('#e6bd3c'),0,.49,0,g);
}
for(let i=0;i<50;i++){
  const x=-24+Math.random()*44,z=-30+Math.random()*60;
  if(Math.abs(x)<5 && Math.abs(z)<8) continue;
  flower(x,z,['#e6c34c','#d85c55','#f1e4c5'][i%3]);
}

// Trees with layered foliage and trunks.
function tree(x,z,scale=1){
  const g=groupAt(x,z);g.scale.setScalar(scale);
  mesh(new THREE.CylinderGeometry(.18,.28,1.7,8),mat('#765035'),0,.85,0,g);
  mesh(new THREE.SphereGeometry(1.05,16,12),mat('#4b874c'),0,2.05,0,g);
  mesh(new THREE.SphereGeometry(.78,16,12),mat('#659b50'),-.48,2.35,.1,g);
  mesh(new THREE.SphereGeometry(.72,16,12),mat('#3e7845'),.45,2.28,-.12,g);
}
for(const p of [
  [-28,-28,1.2],[-25,-8,1.1],[-28,12,1.2],[-25,29,1.1],
  [21,-31,1.2],[22,-23,1.1],[21,20,1.15],[20,30,1.2],
  [-8,-30,1],[-2,-30,1.15],[5,-31,1.05],[-10,31,1.1],[2,32,1.2],
  [-23,3,1.15],[-23,13,1],[-22,-23,1.1],[18,-3,.9],[19,12,1]
]) tree(...p);

// Sunflowers near the village gardens.
function sunflower(x,z){
  const g=groupAt(x,z);
  mesh(new THREE.CylinderGeometry(.045,.055,1.4,8),mat('#477a43'),0,.7,0,g);
  mesh(new THREE.SphereGeometry(.28,14,10),mat('#5d8d45'),0,1.4,0,g);
  mesh(new THREE.SphereGeometry(.22,14,10),mat('#5b3827'),0,1.62,0,g);
  for(let i=0;i<8;i++){const a=i*Math.PI/4;const petal=mesh(new THREE.SphereGeometry(.11,10,8),mat('#efc83d'),Math.cos(a)*.28,1.62+Math.sin(a)*.28,0,g);petal.scale.set(1.4,.7,.7);}
}
for(let i=0;i<18;i++) sunflower(-19+(i%6)*.7,15+Math.floor(i/6)*.8);

// Player and market merchant.
const loader=new GLTFLoader();
const player=new THREE.Group();player.position.set(-1.6,0,6);scene.add(player);
const npc=new THREE.Group();npc.position.set(2.8,0,-1.7);scene.add(npc);
let playerMixer=null,walkAction=null,idleAction=null;
function fitModel(root,height=1.75){
  const box=new THREE.Box3().setFromObject(root),size=box.getSize(new THREE.Vector3()),center=box.getCenter(new THREE.Vector3());
  const scale=height/Math.max(size.y,.001);root.scale.setScalar(scale);
  root.position.set(-center.x*scale,-box.min.y*scale,-center.z*scale);
  root.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
}
function showFallback(group,clothes,skin,hair){
  const body=new THREE.Group();
  mesh(new THREE.CapsuleGeometry(.34,.75,6,12),mat(clothes),0,1,0,body);
  mesh(new THREE.SphereGeometry(.32,24,18),mat(skin),0,1.85,0,body);
  mesh(new THREE.SphereGeometry(.34,20,14),mat(hair),0,2.03,-.04,body);
  group.add(body);
}
const villagerUrl=new URL('./villager_eamfqm.glb',import.meta.url).href;
loader.load(villagerUrl,g=>{
  const model=g.scene;fitModel(model,1.72);player.add(model);
  playerMixer=new THREE.AnimationMixer(model);
  const clips=g.animations||[];
  const walk=clips.find(c=>/^walk$/i.test(c.name));
  const idle=clips.find(c=>/^idle$/i.test(c.name));
  if(walk){walkAction=playerMixer.clipAction(walk);walkAction.play();walkAction.paused=true;}
  if(idle){idleAction=playerMixer.clipAction(idle);idleAction.play();}
  modelStatus.textContent='✓ Poly-Molly-Figur geladen · '+clips.length+' Animationen';
  modelStatus.style.background='#245b79';
},xhr=>{
  if(xhr.total>0) modelStatus.textContent='3D-Figur: '+Math.round(xhr.loaded/xhr.total*100)+' % geladen …';
},error=>{
  console.error(error);
  modelStatus.textContent='FEHLER beim Laden der GLB-Datei: '+villagerUrl;
  modelStatus.style.background='#8b2f2f';
});

// Merchant model.
loader.load('https://mint.gg/free-3d-models/download/medieval-peasant-woman.glb',g=>{
  const model=g.scene;fitModel(model,1.68);npc.add(model);
},undefined,()=>showFallback(npc,'#a34c3b','#edbd94','#4b3027'));

function label(text){
  const c=document.createElement('canvas');c.width=512;c.height=128;
  const ctx=c.getContext('2d');ctx.fillStyle='rgba(255,255,255,.94)';
  ctx.beginPath();ctx.roundRect(8,8,496,112,28);ctx.fill();
  ctx.fillStyle='#183d56';ctx.font='bold 46px Arial';ctx.textAlign='center';ctx.fillText(text,256,78);
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true}));
  s.scale.set(2.8,.7,1);return s;
}
const tag=label('Марія · Händlerin');tag.position.set(2.8,3,-1.7);scene.add(tag);

// Click-to-move ground and world limits.
const ground=new THREE.Mesh(new THREE.PlaneGeometry(76,76),new THREE.MeshBasicMaterial({visible:false}));
ground.rotation.x=-Math.PI/2;scene.add(ground);
const ray=new THREE.Raycaster(),pointer=new THREE.Vector2();
let target=null;
function resize(){
  const w=host.clientWidth,h=host.clientHeight;
  renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(host);resize();

canvas.addEventListener('pointerdown',e=>{
  const r=canvas.getBoundingClientRect();
  pointer.x=((e.clientX-r.left)/r.width)*2-1;
  pointer.y=-((e.clientY-r.top)/r.height)*2+1;
  ray.setFromCamera(pointer,camera);
  const hit=ray.intersectObject(npc,true);
  if(hit.length){
    document.getElementById('marketNpc').click();
    target=new THREE.Vector3(1.7,0,-.8);
    return;
  }
  const h=ray.intersectObject(ground);
  if(h.length){
    target=h[0].point;
    target.x=Math.max(-31,Math.min(31,target.x));
    target.z=Math.max(-31,Math.min(31,target.z));
    document.getElementById('marketStatus').textContent='Du erkundest das ukrainische Dorf …';
  }
});

const clock=new THREE.Clock();
let wasMoving=false;
const cameraOffset=new THREE.Vector3(11,15,18);
function animate(){
  requestAnimationFrame(animate);
  const dt=Math.min(clock.getDelta(),.04);
  let movingNow=false;
  if(target){
    const dx=target.x-player.position.x,dz=target.z-player.position.z,dist=Math.hypot(dx,dz);
    if(dist>.12){
      movingNow=true;
      player.position.x+=dx/dist*dt*3.1;
      player.position.z+=dz/dist*dt*3.1;
      player.rotation.y=Math.atan2(dx,dz);
    }else target=null;
  }
  if(playerMixer) playerMixer.update(dt);
  if(walkAction){
    if(movingNow&&!wasMoving){
      if(idleAction) idleAction.fadeOut(.18);
      walkAction.reset().fadeIn(.18).play();
    }else if(!movingNow&&wasMoving){
      walkAction.fadeOut(.18);
      if(idleAction) idleAction.reset().fadeIn(.18).play();
      else walkAction.stop();
    }
  }
  wasMoving=movingNow;
  npc.position.y=Math.sin(performance.now()*.0015)*.025;
  tag.position.y=3+Math.sin(performance.now()*.0015)*.045;
  const look=new THREE.Vector3(player.position.x,0,player.position.z);
  camera.position.lerp(look.clone().add(cameraOffset),.055);
  camera.lookAt(look.x,0,look.z);
  renderer.render(scene,camera);
}
animate();
