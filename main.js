import * as THREE from 'three';
import './style.css';

const $ = id => document.getElementById(id);
const data = {
  coins: 0, power: 1, level: 0, taps: 0, owned: [], home: -1,
  shirt: '#c9c8c3', pants: '#252525', hat: false, shoes: '#77716b'
};
const upgrades = [{cost:100,gain:1},{cost:1000,gain:5},{cost:10000,gain:10},{cost:100000,gain:50},{cost:1000000,gain:100},{cost:10000000,gain:500}];
const clothes = [
  {name:'Майка',emoji:'👕',price:100,key:'shirt',value:'#3479c7'},
  {name:'Шапка',emoji:'🧢',price:1000,key:'hat',value:true},
  {name:'Штаны',emoji:'👖',price:10000,key:'pants',value:'#244a83'},
  {name:'Ботинки',emoji:'👟',price:100000,key:'shoes',value:'#e8e8e8'}
];
const homes = [
  {name:'Старая комната',emoji:'🛏️',price:500},
  {name:'Маленькая квартира',emoji:'🏠',price:5000},
  {name:'Большой дом',emoji:'🏡',price:50000},
  {name:'Особняк',emoji:'🏰',price:500000}
];
try { Object.assign(data, JSON.parse(localStorage.getItem('koichu-save') || '{}')); } catch {}
const save = () => localStorage.setItem('koichu-save', JSON.stringify(data));
let toastTimer;
function toast(msg){$('toast').textContent=msg;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),1500)}
function render(){
  $('balance').textContent=data.coins.toLocaleString('ru-RU');
  $('taps').textContent=data.taps.toLocaleString('ru-RU');
  $('power').textContent='+'+data.power;
  $('power-stat').textContent='+'+data.power;
  $('clothes-count').textContent=`${data.owned.length} / 4`;
  $('home-count').textContent=`${data.home+1} / 4`;
  $('rank').textContent=data.home>=3?'МИЛЛИОНЕР':data.home>=1?'БОГАТЫЙ':data.owned.length>=2?'СРЕДНИЙ':'БЕДНЫЙ';
  $('level-fill').style.width=(data.level/upgrades.length*100)+'%';
  if(data.level<upgrades.length){$('next-gain').textContent=`+${upgrades[data.level].gain} дублей за тап`;$('upgrade').textContent=`Улучшить — ${upgrades[data.level].cost.toLocaleString('ru-RU')} дублей`;$('upgrade').disabled=data.coins<upgrades[data.level].cost}
  else {$('next-gain').textContent='Максимальный уровень';$('upgrade').textContent='МАКСИМУМ';$('upgrade').disabled=true}
  $('clothes-list').innerHTML=clothes.map((x,i)=>`<div class="item"><span class="item-emoji">${x.emoji}</span><div><div class="item-name">${x.name}</div><div class="item-price">${x.price.toLocaleString('ru-RU')} дублей</div></div>${data.owned.includes(i)?'<span class="owned">НАДЕТО ✓</span>':`<button class="buy" data-cloth="${i}" ${data.coins<x.price?'disabled':''}>Купить</button>`}</div>`).join('');
  $('homes-list').innerHTML=homes.map((x,i)=>`<div class="item"><span class="item-emoji">${x.emoji}</span><div><div class="item-name">${x.name}</div><div class="item-price">${x.price.toLocaleString('ru-RU')} дублей</div></div>${data.home>=i?'<span class="owned">КУПЛЕНО ✓</span>':`<button class="buy" data-home="${i}" ${data.coins<x.price||i!==data.home+1?'disabled':''}>Купить</button>`}</div>`).join('');
}
$('tap').addEventListener('click',()=>{
  data.coins+=data.power;data.taps++;
  const phrase=['КОЙЧУ!','КОЧ!','БРАТАН!'][data.taps%3];
  $('speech').textContent=phrase;
  try { const u=new SpeechSynthesisUtterance(phrase);u.lang='ru-RU';u.rate=1.05;speechSynthesis.cancel();speechSynthesis.speak(u); } catch {}
  man.userData.bounce=0.16;render();save();
});
$('upgrade').addEventListener('click',()=>{
  const u=upgrades[data.level];if(!u||data.coins<u.cost)return;
  data.coins-=u.cost;data.power+=u.gain;data.level++;render();save();toast('Сила тапа улучшена!');
});
$('clothes-list').addEventListener('click',e=>{
  const b=e.target.closest('[data-cloth]');if(!b)return;
  const i=Number(b.dataset.cloth),x=clothes[i];if(data.coins<x.price||data.owned.includes(i))return;
  data.coins-=x.price;data.owned.push(i);data[x.key]=x.value;applyClothes();render();save();toast(`${x.name} куплена и надета!`);
});
$('homes-list').addEventListener('click',e=>{
  const b=e.target.closest('[data-home]');if(!b)return;
  const i=Number(b.dataset.home),x=homes[i];if(i!==data.home+1||data.coins<x.price)return;
  data.coins-=x.price;data.home=i;render();save();toast(`Поздравляем! ${x.name}!`);
});

// Three.js sauna scene
const canvas=$('scene'),wrap=$('scene-wrap');
const scene=new THREE.Scene();scene.background=new THREE.Color('#986743');scene.fog=new THREE.Fog('#986743',9,22);
const camera=new THREE.PerspectiveCamera(34,1,.1,100);camera.position.set(0,2.8,9.5);camera.lookAt(0,1.65,0);
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;
scene.add(new THREE.HemisphereLight(0xffdfb5,0x49301e,2.0));
const key=new THREE.DirectionalLight(0xffd6a1,3.2);key.position.set(-3,7,5);key.castShadow=true;scene.add(key);
const fill=new THREE.PointLight(0xffa45a,35,12);fill.position.set(3,3,2);scene.add(fill);
function mat(color,rough=.85){return new THREE.MeshStandardMaterial({color,roughness:rough})}
function box(w,h,d,m,x,y,z){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;scene.add(o);return o}
const wood=mat('#89542f'),wood2=mat('#a96d3c'),darkWood=mat('#56331f'),floorMat=mat('#9a6138');
box(12,8,.25,wood,0,3,-2.8);
for(let y=.35;y<7;y+=.48)box(12,.045,.04,wood2,0,y,-2.63);
box(12,.22,12,floorMat,0,-.12,0);
for(let z=-2;z<6;z+=.5)box(12,.035,.035,wood2,0,.01,z);
box(12,.22,.85,darkWood,0,1.0,-1.7);box(12,.12,.8,wood2,0,1.16,-1.7);
box(3.2,.25,.8,darkWood,-3,1.7,-1.5);box(3.2,.12,.8,wood2,-3,1.84,-1.5);
function barrel(x,z){const g=new THREE.Group();const body=new THREE.Mesh(new THREE.CylinderGeometry(.48,.43,1.05,16),wood);body.castShadow=true;g.add(body);for(let y of [-.35,.35]){const ring=new THREE.Mesh(new THREE.TorusGeometry(.47,.045,8,24),mat('#59432d'));ring.rotation.x=Math.PI/2;ring.position.y=y;g.add(ring)}g.position.set(x,.53,z);scene.add(g)}
barrel(-3.9,.2);barrel(3.8,-1.4);
for(let i=0;i<6;i++)box(.025,7,.035,darkWood,-5.7+i*2.25,3,-2.45);

// Mannequin built from smooth 3D forms
const man=new THREE.Group();man.position.set(0,0,.3);scene.add(man);man.userData.bounce=0;
function sphere(parent,r,scale,material,pos){const o=new THREE.Mesh(new THREE.SphereGeometry(r,24,18),material);o.scale.set(...scale);o.position.set(...pos);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
function limb(parent,a,b,r1,r2,material){const va=new THREE.Vector3(...a),vb=new THREE.Vector3(...b),dir=new THREE.Vector3().subVectors(vb,va);const mesh=new THREE.Mesh(new THREE.CylinderGeometry(r2,r1,dir.length(),16),material);mesh.position.copy(va).add(vb).multiplyScalar(.5);mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir.normalize());mesh.castShadow=true;parent.add(mesh);sphere(parent,r1,[1,1,1],material,a);sphere(parent,r2,[1,1,1],material,b);return mesh}
const skin=mat('#d9a77d'),skinLight=mat('#e7b98e'),face=mat('#c9916b');
const shirtMat=mat(data.shirt),pantsMat=mat(data.pants),shoeMat=mat(data.shoes),black=mat('#202020');
sphere(man,.48,[.72,1.02,.68],skin,[0,2.55,0]); // head
sphere(man,.12,[.35,.25,.3],skin,[0,2.05,0]); // neck
sphere(man,.76,[.92,.85,.48],shirtMat,[0,1.55,0]); // torso
sphere(man,.34,[1.15,.42,.49],shirtMat,[0,1.05,0]); // waist
// facial features on front (camera faces +Z)
sphere(man,.045,[1,.65,.5],black,[-.17,2.63,.32]);sphere(man,.045,[1,.65,.5],black,[.17,2.63,.32]);
sphere(man,.045,[.7,.6,.7],face,[0,2.48,.34]);
const mouth=new THREE.Mesh(new THREE.BoxGeometry(.19,.025,.025),mat('#6c3e32'));mouth.position.set(0,2.34,.34);man.add(mouth);
// Arms
limb(man,[-.65,1.82,0],[-.91,1.15,.03],.19,.13,skin);
limb(man,[-.91,1.15,.03],[-1.02,.55,.12],.13,.09,skin);
limb(man,[.65,1.82,0],[.91,1.15,.03],.19,.13,skin);
limb(man,[.91,1.15,.03],[1.02,.55,.12],.13,.09,skin);
sphere(man,.105,[.8,1.3,.55],skin,[-1.02,.43,.13]);sphere(man,.105,[.8,1.3,.55],skin,[1.02,.43,.13]);
// Legs and shoes
limb(man,[-.29,.94,0],[-.32,.42,0],.22,.16,pantsMat);
limb(man,[-.32,.42,0],[-.34,.13,.02],.16,.13,pantsMat);
limb(man,[.29,.94,0],[.32,.42,0],.22,.16,pantsMat);
limb(man,[.32,.42,0],[.34,.13,.02],.16,.13,pantsMat);
sphere(man,.18,[1.5,.65,2.0],shoeMat,[-.34,.12,.12]);sphere(man,.18,[1.5,.65,2.0],shoeMat,[.34,.12,.12]);
// Hat is a detachable cap
const cap=new THREE.Group();const capTop=new THREE.Mesh(new THREE.SphereGeometry(.37,24,16,0,Math.PI*2,0,Math.PI/2),black);capTop.scale.set(1, .65, .9);capTop.position.y=2.98;cap.add(capTop);
const brim=new THREE.Mesh(new THREE.CylinderGeometry(.39,.39,.07,24),black);brim.position.set(0,2.94,0);cap.add(brim);man.add(cap);
function applyClothes(){
  shirtMat.color.set(data.shirt);pantsMat.color.set(data.pants);shoeMat.color.set(data.shoes);cap.visible=!!data.hat;
}
applyClothes();
const rug=box(2.5,.045,1.5,mat('#555039'),0,.02,1.2);rug.receiveShadow=true;
const resize=()=>{const w=wrap.clientWidth,h=wrap.clientHeight;if(!w||!h)return;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false)};
new ResizeObserver(resize).observe(wrap);resize();
const clock=new THREE.Clock();
function animate(){requestAnimationFrame(animate);const t=clock.getElapsedTime();if(man.userData.bounce>0){man.position.y=Math.sin((.16-man.userData.bounce)*Math.PI/.16)*.12;man.userData.bounce-=clock.getDelta();if(man.userData.bounce<=0)man.position.y=0;}else{man.position.y=0;clock.getDelta()}man.rotation.y=Math.sin(t*.35)*.025;renderer.render(scene,camera)}
animate();
render();
