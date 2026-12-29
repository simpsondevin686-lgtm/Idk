import * as THREE from 'three';

const canvas=document.querySelector('#world'),scene=new THREE.Scene();
scene.background=new THREE.Color('#9ac6d2');scene.fog=new THREE.Fog('#9ac6d2',28,85);
const camera=new THREE.PerspectiveCamera(48,innerWidth/innerHeight,.1,150);
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.outputColorSpace=THREE.SRGBColorSpace;
scene.add(new THREE.HemisphereLight(0xd7f1ff,0x53664b,2));
const sun=new THREE.DirectionalLight(0xffedcf,3);sun.position.set(-12,22,10);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);scene.add(sun);
const world=new THREE.Group();scene.add(world);
const groundMat=new THREE.ShaderMaterial({uniforms:{time:{value:0},baseColor:{value:new THREE.Color('#527c61')}},vertexShader:`varying vec3 vWorld;void main(){vec4 w=modelMatrix*vec4(position,1.);vWorld=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,fragmentShader:`uniform vec3 baseColor;uniform float time;varying vec3 vWorld;float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}void main(){float n=hash(floor(vWorld.xz*2.));vec3 c=baseColor*(.88+n*.2);gl_FragColor=vec4(c,1.);}`});
const ground=new THREE.Mesh(new THREE.PlaneGeometry(100,100),groundMat);ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;world.add(ground);
const material=c=>new THREE.MeshStandardMaterial({color:c,roughness:.86});
function cube(w,h,d,c,x,y,z){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material(c));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;world.add(m);return m}
function tree(x,z,s=1){const g=new THREE.Group();g.position.set(x,0,z);const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.12*s,.19*s,1.3*s,7),material('#75523b'));trunk.position.y=.65*s;g.add(trunk);for(let i=0;i<3;i++){const crown=new THREE.Mesh(new THREE.IcosahedronGeometry((.58-i*.07)*s,1),material(i===1?'#43875c':'#57986a'));crown.position.set((i-1)*.22*s,(1.5+i*.25)*s,0);crown.castShadow=true;g.add(crown)}world.add(g);return g}
function building(x,z,w,d,h,c){cube(w,h,d,c,x,h/2,z);cube(w+.12,.15,d+.12,'#35444b',x,h+.08,z);for(let y=1;y<h-.4;y+=1.1)for(let xx=-w/2+.4;xx<w/2-.2;xx+=.8){const win=cube(.32,.4,.035,'#b6d7d3',x+xx,y,z+d/2+.02);win.material.emissive=new THREE.Color('#416d75');win.material.emissiveIntensity=.22}}
building(-7,-5,4,4,6,'#d18e68');building(0,-8,5,4,9,'#758c9b');building(7,-5,4,4,5,'#d5b77c');building(-8,4,4,5,4,'#8c9f83');building(7,4,5,4,7,'#b87d75');
for(let i=0;i<22;i++){const a=i*2.399;tree(Math.cos(a)*(10+i%3*2),Math.sin(a)*(10+i%4*2),.8+i%3*.1)}
const plaza=new THREE.Mesh(new THREE.CircleGeometry(5.2,48),material('#b8b49a'));plaza.rotation.x=-Math.PI/2;plaza.position.y=.025;world.add(plaza);
const residents=[],names=['Mira','Jonah','Ari','Nia','Theo','Zara'],colors=['#e8a16d','#7da9d1','#d9a7c8','#8dbb91','#d8bd72','#a99ad7'];
for(let i=0;i<names.length;i++){const g=new THREE.Group(),body=new THREE.Mesh(new THREE.CapsuleGeometry(.28,.55,4,8),material(colors[i])),head=new THREE.Mesh(new THREE.SphereGeometry(.25,12,10),material('#e8b994'));body.position.y=.75;head.position.y=1.32;g.add(body,head);g.position.set(Math.cos(i*2.1)*3,0,Math.sin(i*2.1)*3);world.add(g);residents.push({name:names[i],group:g,memories:['Moved into the neighbourhood today.'],activity:'Exploring the plaza',mood:['Curious','Cheerful','Thoughtful'][i%3],thought:'I wonder what is happening around here.',target:new THREE.Vector3((Math.random()-.5)*13,0,(Math.random()-.5)*13),speed:.65+Math.random()*.35,wait:Math.random()*2})}
const props=[];
function spawn(kind){const x=(Math.random()-.5)*12,z=(Math.random()-.5)*12;let obj,label;if(kind==='tree'){obj=tree(x,z,1.1);label='tree'}else if(kind==='bench'){obj=new THREE.Group();obj.position.set(x,0,z);const seat=new THREE.Mesh(new THREE.BoxGeometry(1.7,.16,.48),material('#a56d43'));seat.position.y=.65;obj.add(seat);for(const dx of [-.65,.65]){const leg=new THREE.Mesh(new THREE.BoxGeometry(.12,.65,.4),material('#4d514c'));leg.position.set(dx,.32,0);obj.add(leg)}world.add(obj);label='bench'}else{obj=new THREE.Group();obj.position.set(x,0,z);const b=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),material('#bd8a4e'));b.position.y=.5;obj.add(b);world.add(obj);label='mystery crate'}props.push({x,z,label});residents.forEach(r=>r.memories.push('A '+label+' appeared in the neighbourhood.'));return label}
let selected=null;
function inspect(r){selected=r;document.querySelector('#residentPanel').classList.add('visible');document.querySelector('#residentName').textContent=r.name;document.querySelector('#residentMood').textContent=r.mood+' · “'+r.thought+'”';document.querySelector('#residentActivity').textContent=r.activity;document.querySelector('#residentMemoryCount').textContent=r.memories.length;document.querySelector('#residentMemories').textContent=r.memories.slice(-4).map(m=>'• '+m).join('\n')}
const ray=new THREE.Raycaster(),pointer=new THREE.Vector2();let downX=0,downY=0;
canvas.addEventListener('pointerdown',e=>{downX=e.clientX;downY=e.clientY});
canvas.addEventListener('pointerup',e=>{if(Math.hypot(e.clientX-downX,e.clientY-downY)>8)return;pointer.set(e.clientX/innerWidth*2-1,-e.clientY/innerHeight*2+1);ray.setFromCamera(pointer,camera);const hit=ray.intersectObjects(residents.flatMap(r=>r.group.children),true)[0];if(hit){const r=residents.find(r=>r.group===hit.object.parent);if(r)inspect(r)}});
import { ScriptRuntime } from '../engine/script-runtime.js';

const input=document.querySelector('#scriptEditor'),output=document.querySelector('#consoleOutput');
const runtime=new ScriptRuntime({
  onCreate: spec=>{
    const position=spec.position||[0,0,0],size=spec.size||[1,1,1];
    const object=new THREE.Mesh(new THREE.BoxGeometry(...size),new THREE.MeshStandardMaterial({color:spec.color||'#c58d54',roughness:.72}));
    object.position.set(position[0],size[1]/2+position[1],position[2]);object.castShadow=true;object.receiveShadow=true;world.add(object);
    props.push({x:position[0],z:position[2],label:spec.name||'custom object',object});
    residents.forEach(r=>r.memories.push('A new '+(spec.name||'custom object')+' appeared in the world.'));
    return spec.name||'custom object';
  },
  onLog: message=>{output.textContent=String(message)}
});
document.querySelector('#runCommand').onclick=()=>{const source=input.value.trim();if(!source){output.textContent='Write a JavaScript game script first.';return}runtime.run(source);};
const panel=document.querySelector('#consolePanel');
document.querySelector('#consoleToggle').onclick=()=>panel.classList.add('open');
document.querySelector('#closeConsole').onclick=()=>panel.classList.remove('open');
document.querySelector('#closeResident').onclick=()=>document.querySelector('#residentPanel').classList.remove('visible');

// First-person player controller: ground-level movement and look.
const player={position:new THREE.Vector3(0,0,1),yaw:0,pitch:0};
const keys=new Set(),moveInput={forward:false,back:false,left:false,right:false};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
addEventListener('keydown',e=>{keys.add(e.key.toLowerCase());if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright',' '].includes(e.key.toLowerCase()))e.preventDefault()});
addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
const look=(dx,dy)=>{player.yaw-=dx*.004;player.pitch=clamp(player.pitch-dy*.003,-1.25,1.25)};
let lookDrag=false,lastX=0,lastY=0;
canvas.addEventListener('pointerdown',e=>{if(e.target.closest('button,input'))return;lookDrag=true;lastX=e.clientX;lastY=e.clientY});
addEventListener('pointerup',()=>lookDrag=false);
canvas.addEventListener('pointermove',e=>{if(!lookDrag)return;look(e.clientX-lastX,e.clientY-lastY);lastX=e.clientX;lastY=e.clientY});
document.querySelectorAll('[data-move]').forEach(btn=>{const key=btn.dataset.move;const on=e=>{e.preventDefault();moveInput[key]=true};const off=e=>{e.preventDefault();moveInput[key]=false};btn.addEventListener('pointerdown',on);btn.addEventListener('pointerup',off);btn.addEventListener('pointercancel',off);btn.addEventListener('pointerleave',off)});
const touchLook=document.querySelector('#touch-look');
if(touchLook){let active=false,x=0,y=0;touchLook.addEventListener('pointerdown',e=>{active=true;x=e.clientX;y=e.clientY;touchLook.setPointerCapture(e.pointerId)});touchLook.addEventListener('pointermove',e=>{if(!active)return;look(e.clientX-x,e.clientY-y);x=e.clientX;y=e.clientY});touchLook.addEventListener('pointerup',()=>active=false);touchLook.addEventListener('pointercancel',()=>active=false)}
document.querySelector('#consoleToggle').onclick=()=>{panel.classList.add('open');input.focus()};document.querySelector('#closeConsole').onclick=()=>panel.classList.remove('open');document.querySelector('#closeResident').onclick=()=>document.querySelector('#residentPanel').classList.remove('visible');
let elapsed=0,last=performance.now();function frame(now){requestAnimationFrame(frame);const dt=Math.min((now-last)/1000,.05);last=now;elapsed+=dt;groundMat.uniforms.time.value=elapsed;const forward=(keys.has('w')||keys.has('arrowup')||moveInput.forward?1:0)-(keys.has('s')||keys.has('arrowdown')||moveInput.back?1:0);const side=(keys.has('d')||keys.has('arrowright')||moveInput.right?1:0)-(keys.has('a')||keys.has('arrowleft')||moveInput.left?1:0);const movement=new THREE.Vector3(side,0,-forward);if(movement.lengthSq()>0){movement.normalize().applyAxisAngle(new THREE.Vector3(0,1,0),player.yaw);player.position.addScaledVector(movement,dt*5)}player.position.x=clamp(player.position.x,-43,43);player.position.z=clamp(player.position.z,-43,43);camera.position.set(player.position.x,1.68,player.position.z);camera.rotation.order='YXZ';camera.rotation.set(player.pitch,player.yaw,0);for(const r of residents){r.wait-=dt;if(r.wait<=0&&r.group.position.distanceTo(r.target)<.5){r.target.set((Math.random()-.5)*17,0,(Math.random()-.5)*17);r.wait=1+Math.random()*3;r.activity='Wandering around'}const d=r.target.clone().sub(r.group.position);if(d.length()>.25){d.normalize();r.group.position.addScaledVector(d,dt*r.speed);r.group.rotation.y=Math.atan2(d.x,d.z)}const found=props.find(p=>Math.hypot(p.x-r.group.position.x,p.z-r.group.position.z)<2.2);if(found&&!r.memories.includes('I discovered a '+found.label+'.')){r.activity='Inspecting '+found.label;r.thought='What is this '+found.label+' doing here?';r.memories.push('I discovered a '+found.label+'.')}}if(selected)inspect(selected);document.querySelector('#clock').textContent='DAY 01 · '+String(8+Math.floor(elapsed/60)%12).padStart(2,'0')+':'+String(Math.floor(elapsed)%60).padStart(2,'0');renderer.render(scene,camera)}requestAnimationFrame(frame);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.6))});
output.textContent='SYSTEM READY. Type help to see commands.';
