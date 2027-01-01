import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
const host=document.getElementById('marketWorld'); if(!host) throw new Error('marketWorld fehlt');
host.classList.add('world3d');
const old=[...host.children].filter(x=>!['marketHint'].includes(x.id)); old.forEach(x=>x.style.display='none');
const hint=document.getElementById('marketHint'); hint.style.zIndex='10'; hint.textContent='Tippe auf den Weg, um dich zu bewegen · Tippe auf Марія zum Sprechen';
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
// character builder: colorful low-poly body, head, hair, cap
function person(clothes,skin,hair){const g=new THREE.Group();mesh(new THREE.CapsuleGeometry(.34,.75,4,8),mat(clothes),0,1.0,0,g);mesh(new THREE.SphereGeometry(.32,16,12),mat(skin),0,1.85,0,g);mesh(new THREE.SphereGeometry(.34,12,8),mat(hair),0,2.03,-.04,g);mesh(new THREE.ConeGeometry(.38,.3,8),mat('#b74332'),0,2.35,0,g);return g;}
const player=person('#315d83','#e8b58c','#583c2b');player.position.set(-1.6,0,6);scene.add(player);const npc=person('#a34c3b','#edbd94','#4b3027');npc.position.set(2.8,0,-1.7);scene.add(npc);
// label sprites
function label(text){const c=document.createElement('canvas');c.width=512;c.height=128;const ctx=c.getContext('2d');ctx.fillStyle='rgba(255,255,255,.92)';ctx.roundRect(8,8,496,112,28);ctx.fill();ctx.fillStyle='#183d56';ctx.font='bold 46px Arial';ctx.textAlign='center';ctx.fillText(text,256,78);const t=new THREE.CanvasTexture(c);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true}));s.scale.set(2.3,.58,1);return s;}
const tag=label('Марія · Händlerin');tag.position.set(2.8,3,-1.7);scene.add(tag);
const ground=new THREE.Mesh(new THREE.PlaneGeometry(34,34),new THREE.MeshBasicMaterial({visible:false}));ground.rotation.x=-Math.PI/2;scene.add(ground);
const ray=new THREE.Raycaster(),pointer=new THREE.Vector2();let target=null,moving=false;
function resize(){const w=host.clientWidth,h=host.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}new ResizeObserver(resize).observe(host);resize();
canvas.addEventListener('pointerdown',e=>{const r=canvas.getBoundingClientRect();pointer.x=((e.clientX-r.left)/r.width)*2-1;pointer.y=-((e.clientY-r.top)/r.height)*2+1;ray.setFromCamera(pointer,camera);const hit=ray.intersectObject(npc,true);if(hit.length){document.getElementById('marketNpc').click();target=new THREE.Vector3(1.7,0,-.8);return;}const h=ray.intersectObject(ground);if(h.length){target=h[0].point;target.x=Math.max(-8,Math.min(8,target.x));target.z=Math.max(-9,Math.min(9,target.z));document.getElementById('marketStatus').textContent='Du erkundest den Marktplatz …';}});
const clock=new THREE.Clock();function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04);if(target){const dx=target.x-player.position.x,dz=target.z-player.position.z,dist=Math.hypot(dx,dz);if(dist>.12){player.position.x+=dx/dist*dt*2.7;player.position.z+=dz/dist*dt*2.7;player.rotation.y=Math.atan2(dx,dz);player.position.y=Math.abs(Math.sin(performance.now()*.012))*.06;}else{target=null;player.position.y=0;}}npc.position.y=Math.sin(performance.now()*.0015)*.045;tag.position.y=3+Math.sin(performance.now()*.0015)*.045;camera.lookAt(player.position.x*.18,0,0);renderer.render(scene,camera);}animate();
