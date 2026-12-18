// Self-contained three.js scene rendered inside a WebView. No backticks or dollar-braces inside the HTML.
export const SCENE_HTML = `<!doctype html><html><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<style>html,body{margin:0;height:100%;overflow:hidden;background:#050505;touch-action:none}canvas{display:block}</style>
<script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js","three/addons/":"https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/"}}</script>
</head><body><script type="module">
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';

const post=(o)=>{try{window.ReactNativeWebView.postMessage(JSON.stringify(o))}catch(e){}};
const hash=(s)=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return (h>>>0)/4294967295};
const EXP=3.0,FH=1.35;
const SLOTS=[[6,-10,18,9],[-18,-9,16,9],[28,-9,11,11],[-6,10,12,8],[10,10,12,9],[-22,10,12,9],[-34,-9,9,10],[26,10,10,9]];
const BOXG=new THREE.BoxGeometry(1,1,1),CYLG=new THREE.CylinderGeometry(1,1,1,16),CYL8=new THREE.CylinderGeometry(1,1,1,8),CONEG=new THREE.ConeGeometry(1,1,8),SPHG=new THREE.SphereGeometry(1,12,10);

let dark=true,T,data={rooms:[],free:new Set()},B=[],campusG,roomG,R=null,S={stage:'campus',bId:null,rId:null,seat:null},fly=null,hitRoom=[];

const renderer=new THREE.WebGLRenderer({antialias:true});
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);
const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(45,innerWidth/innerHeight,0.1,900);
const controls=new OrbitControls(camera,renderer.domElement);
controls.enableDamping=true;controls.maxPolarAngle=Math.PI/2.05;controls.minDistance=3;controls.maxDistance=300;
addEventListener('resize',()=>{renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()});

/* ---------- helpers ---------- */
const M=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:0.85,metalness:0.05},o||{}));
function box(w,h,d,mat,x,y,z,p,cast){const m=new THREE.Mesh(BOXG,mat);m.scale.set(w,h,d);m.position.set(x,y,z);m.castShadow=cast!==false;m.receiveShadow=true;p.add(m);return m}
function cyl(r,h,mat,x,y,z,p){const m=new THREE.Mesh(CYLG,mat);m.scale.set(r,h,r);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;p.add(m);return m}
function inst(geo,mat,arr,p){const im=new THREE.InstancedMesh(geo,mat,Math.max(1,arr.length));const d=new THREE.Object3D();arr.forEach((a,i)=>{d.position.set(a[0],a[1],a[2]);d.scale.set(a[3],a[4],a[5]);d.rotation.set(0,a[6]||0,0);d.updateMatrix();im.setMatrixAt(i,d.matrix)});im.count=arr.length;im.castShadow=true;im.receiveShadow=true;p.add(im);return im}
function label(t,sub){const c=document.createElement('canvas');c.width=512;c.height=sub?128:80;const g=c.getContext('2d');g.fillStyle=dark?'rgba(0,0,0,0.8)':'rgba(255,255,255,0.88)';g.fillRect(0,0,c.width,c.height);g.strokeStyle=dark?'#ffffff':'#0a0a0a';g.lineWidth=3;g.strokeRect(2,2,c.width-4,c.height-4);g.fillStyle=dark?'#ffffff':'#0a0a0a';g.textAlign='center';g.font='bold 34px monospace';g.fillText(String(t).toUpperCase(),256,sub?52:52);if(sub){g.font='24px monospace';g.fillText(sub,256,98)}const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,depthTest:false,transparent:true}));const h=sub?1.6:1.0;s.scale.set(c.width/c.height*h,h,1);s.renderOrder=10;return s}
const statusOf=(r)=>r.status==='UNDER_MAINTENANCE'?'maint':data.free.has(r.id)?'free':'busy';
function palette(){return dark?{bg:0x050505,fg:0xffffff,ground:0x0e0e0e,lawn:0x141414,road:0x1b1b1b,wall:0x4c4c4c,slab:0x6e6e6e,roof:0x2a2a2a,glass:0x090c10,glassE:0x5d6d80,fin:0x5f5f5f,free:0xe8e8e8,busy:0x5a5a5a,maint:0x2a2a2a,sel:0xffffff,tk:0x3a3a3a,fr:0xa8a8a8,crown:0x262626}:{bg:0xf3f3f3,fg:0x0a0a0a,ground:0xeaeaea,lawn:0xdcdcdc,road:0xa8a8a8,wall:0xf0f0f0,slab:0xc6c6c6,roof:0xb2b2b2,glass:0x39424d,glassE:0x000000,fin:0xdcdcdc,free:0x111111,busy:0x9a9a9a,maint:0xd2d2d2,sel:0x000000,tk:0x6a6a6a,fr:0xc2c2c2,crown:0x9c9c9c}}
const fitDist=(width)=>{const hf=2*Math.atan(Math.tan(THREE.MathUtils.degToRad(camera.fov/2))*camera.aspect);return (width/2)/Math.tan(hf/2)*1.05};

/* ---------- campus ---------- */
function makeBuilding(b,i){
  const s=i<SLOTS.length?SLOTS[i]:[-40+(i-SLOTS.length)*14,32,10,9];
  const x=s[0],z=s[1],w=s[2],d=s[3],nf=Math.min(8,Math.max(1,b.floors));
  const g=new THREE.Group();g.position.set(x,0,z);campusG.add(g);
  const bodyM=M(T.wall,{transparent:true}),glass=M(T.glass,{emissive:T.glassE,emissiveIntensity:0.35,roughness:0.15,metalness:0.6,transparent:true}),slabM=M(T.slab,{transparent:true}),finM=M(T.fin,{transparent:true});
  const o={b:b,g:g,x:x,z:z,w:w,d:d,floors:nf,fl:[],rm:[],mats:[bodyM,glass,slabM,finM],hit:[],roomMeshes:[],exp:false};
  box(w+8,0.04,d+8,M(T.lawn,{roughness:1}),0,0.02,0,g,false);
  const cols=Math.max(2,Math.floor(w/2.3)),sc=Math.max(2,Math.floor(d/2.3)),cw=w/cols,sw=d/sc;
  const byF=new Map();b.rooms.forEach((r)=>{const k=Math.min(nf-1,r.floor-b.minFloor);if(!byF.has(k))byF.set(k,[]);byF.get(k).push(r)});
  for(let f=0;f<nf;f++){
    const fg=new THREE.Group();g.add(fg);o.fl.push(fg);
    box(w+0.5,0.12,d+0.5,slabM,0,0.06,0,fg);
    const body=box(w,FH-0.12,d,bodyM,0,0.12+(FH-0.12)/2,0,fg);body.userData.bid=b.id;o.hit.push(body);
    const wy=0.12+(FH-0.12)/2+0.02,wins=[],fins=[];
    for(let c=0;c<cols;c++){const px=(c-(cols-1)/2)*cw;if(!(f===0&&Math.abs(px)<1.8))wins.push([px,wy,d/2+0.02,cw*0.55,0.72,0.06]);wins.push([px,wy,-d/2-0.02,cw*0.55,0.72,0.06])}
    for(let c=0;c<=cols;c++){const px=(c-cols/2)*cw;fins.push([px,wy,d/2+0.05,0.1,FH-0.14,0.12],[px,wy,-d/2-0.05,0.1,FH-0.14,0.12])}
    for(let c=0;c<sc;c++){const pz=(c-(sc-1)/2)*sw;wins.push([w/2+0.02,wy,pz,0.06,0.72,sw*0.55],[-w/2-0.02,wy,pz,0.06,0.72,sw*0.55])}
    inst(BOXG,glass,wins,fg);inst(BOXG,finM,fins,fg);
    if(f===0){
      box(1.9,1.0,0.1,M(0x0b0b0b,{roughness:0.3,metalness:0.5}),0,0.62,d/2+0.03,fg);
      box(4.4,0.12,1.8,slabM,0,1.28,d/2+0.9,fg);
      cyl(0.1,1.2,slabM,-2,0.7,d/2+1.7,fg);cyl(0.1,1.2,slabM,2,0.7,d/2+1.7,fg);
      box(4.6,0.1,1.2,slabM,0,0.05,d/2+1.1,fg);
    }
    const rs=byF.get(f)||[];
    const rg=new THREE.Group();rg.visible=false;fg.add(rg);o.rm.push(rg);
    const n=rs.length,rowsN=n>3?2:1,per=Math.max(1,Math.ceil(n/rowsN)),cwid=(w-1.2)/per,cdep=(d-1.2)/rowsN;
    rs.forEach((r,k)=>{
      const col=k%per,row=Math.floor(k/per),st=statusOf(r);
      const mt=M(st==='free'?T.free:st==='busy'?T.busy:T.maint,{emissive:st==='free'?T.free:0x000000,emissiveIntensity:0.12,transparent:true,opacity:st==='maint'?0.4:1});
      const px=(col-(per-1)/2)*cwid,pz=(row-(rowsN-1)/2)*cdep;
      const m=box(cwid-0.3,1.0,cdep-0.3,mt,px,0.62,pz,rg);m.userData.rid=r.id;o.roomMeshes.push(m);
      const sp=label(r.name+(st==='busy'?' (in use)':st==='maint'?' (maint)':''));sp.scale.multiplyScalar(0.55);sp.position.set(px,2.0,pz);rg.add(sp);
    });
  }
  const rf=new THREE.Group();g.add(rf);o.roof=rf;rf.position.y=nf*FH;
  const roofM=M(T.roof,{roughness:1});
  box(w+0.5,0.2,d+0.5,roofM,0,0.1,0,rf);
  box(w+0.5,0.5,0.16,slabM,0,0.45,d/2+0.17,rf);box(w+0.5,0.5,0.16,slabM,0,0.45,-d/2-0.17,rf);
  box(0.16,0.5,d+0.5,slabM,w/2+0.17,0.45,0,rf);box(0.16,0.5,d+0.5,slabM,-w/2-0.17,0.45,0,rf);
  box(Math.min(3,w/3),1.3,Math.min(3,d/3),M(T.wall),-w/4,0.85,-d/4,rf);
  cyl(0.75,1.1,roofM,w/4,0.8,-d/4,rf);
  [-1,0,1].forEach((k)=>box(0.9,0.5,0.6,roofM,k*1.6,0.45,d/5,rf));
  const fc=b.rooms.filter((r)=>statusOf(r)==='free').length;
  const lab=label(b.name,fc+'/'+b.rooms.length+' free now');lab.scale.multiplyScalar(2.4);lab.position.set(0,nf*FH+4,0);g.add(lab);o.lab=lab;
  B.push(o);
}
function makeEnv(){
  const gr=new THREE.Mesh(new THREE.PlaneGeometry(500,500),M(T.ground,{roughness:1}));gr.rotation.x=-Math.PI/2;gr.receiveShadow=true;campusG.add(gr);
  box(150,0.06,3.4,M(T.road,{roughness:1}),0,0.03,0,campusG,false);
  box(150,0.1,1.2,M(T.slab,{roughness:1}),0,0.05,-2.5,campusG,false);
  box(150,0.1,1.2,M(T.slab,{roughness:1}),0,0.05,2.5,campusG,false);
  const dash=[];for(let x=-70;x<=70;x+=4)dash.push([x,0.07,0,1.6,0.02,0.12]);
  inst(BOXG,M(T.fg,{emissive:T.fg,emissiveIntensity:0.1}),dash,campusG);
  const tk=[],cr=[];
  for(let x=-60;x<=60;x+=7){[-1,1].forEach((sg)=>{const z=sg*4.4;if(B.some((o)=>Math.abs(x-o.x)<o.w/2+2&&Math.abs(z-o.z)<o.d/2+3))return;tk.push([x,0.7,z,0.14,1.4,0.14]);cr.push([x,2.7,z,1.3,3,1.3])})}
  inst(CYL8,M(T.slab),tk,campusG);inst(CONEG,M(T.crown,{roughness:1}),cr,campusG);
  const lp=[],lh=[];for(let x=-55;x<=55;x+=11){[-1,1].forEach((sg)=>{lp.push([x,1.6,sg*3.35,0.07,3.2,0.07]);lh.push([x,3.25,sg*3.35,0.5,0.1,0.25])})}
  inst(BOXG,M(T.slab),lp,campusG);inst(BOXG,M(0xffffff,{emissive:0xffffff,emissiveIntensity:1}),lh,campusG);
}

/* ---------- interior ---------- */
function tileTex(rx,ry){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.fillStyle=dark?'#1c1c1c':'#e4e4e4';g.fillRect(0,0,64,64);g.strokeStyle=dark?'#303030':'#c6c6c6';g.lineWidth=2;g.strokeRect(0,0,64,64);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);return t}
function buildRoom(r){
  while(roomG.children.length)roomG.remove(roomG.children[0]);
  const lab=/lab/i.test(r.name),cols=lab?5:6,rows=lab?15:Math.min(10,Math.max(3,Math.ceil(r.capacity/12)));
  const sx=lab?2.2:1.7,sz=lab?1.55:1.6,aisle=lab?0:1.1,w=cols*sx+(lab?4:5),d=rows*sz+6.5;
  const pos=(rr,cc)=>[(cc-(cols-1)/2)*sx+(aisle?(cc>=cols/2?aisle/2:-aisle/2):0),-d/2+4.6+rr*sz];
  R={lab:lab,cols:cols,rows:rows,w:w,d:d,pos:pos,room:r,taken:[],free:0};
  const g=roomG,wallM=M(T.wall,{roughness:0.95}),darkM=M(0x151515,{roughness:0.5}),whiteM=M(0xf5f5f5,{roughness:0.4,emissive:0xffffff,emissiveIntensity:0.08}),woodM=M(dark?0x6e6e6e:0x8a8a8a,{roughness:0.6});
  const fl=new THREE.Mesh(BOXG,new THREE.MeshStandardMaterial({map:tileTex(w/1.2,d/1.2),roughness:0.35,metalness:0.1}));fl.scale.set(w,0.2,d);fl.position.y=-0.1;fl.receiveShadow=true;g.add(fl);
  box(w+0.5,4.2,0.25,wallM,0,2.1,-d/2-0.12,g);
  [-1,1].forEach((sg)=>box(0.25,4.2,d,wallM,sg*(w/2+0.12),2.1,0,g));
  const wn=Math.max(2,Math.floor((d-6)/3.4)),z0=-d/2+4,z1=d/2-3,wins=[],frames=[];
  for(let k=0;k<wn;k++){const z=z0+k*(z1-z0)/Math.max(1,wn-1);[-1,1].forEach((sg)=>{wins.push([sg*(w/2-0.01),2.45,z,0.04,1.5,2.0]);frames.push([sg*(w/2-0.005),2.45,z,0.06,1.64,2.14])})}
  inst(BOXG,M(0x151515),frames,g);inst(BOXG,M(0xdfe3e8,{emissive:0xffffff,emissiveIntensity:0.7}),wins,g);
  box(0.12,2.3,1.1,darkM,-(w/2-0.02),1.15,d/2-2.2,g);
  box(0.3,0.3,d,wallM,-w/4,4.05,0,g,false);box(0.3,0.3,d,wallM,w/4,4.05,0,g,false);
  const lz=[];const ln=Math.max(2,Math.floor(d/3.4));for(let k=0;k<ln;k++){const z=-d/2+2.5+k*(d-4)/Math.max(1,ln-1);lz.push([-w/4,3.9,z,1.5,0.08,0.45],[w/4,3.9,z,1.5,0.08,0.45])}
  inst(BOXG,M(0xffffff,{emissive:0xffffff,emissiveIntensity:1.2}),lz,g);
  [-d/3,0,d/3].forEach((z)=>{const pl=new THREE.PointLight(0xffffff,dark?28:9,18,1.6);pl.position.set(0,3.6,z);g.add(pl)});
  const bw=Math.min(8,w-3);
  box(bw+0.2,1.5,0.08,darkM,0,1.95,-d/2+0.05,g);box(bw,1.3,0.06,whiteM,0,1.95,-d/2+0.1,g);box(bw,0.06,0.14,darkM,0,1.22,-d/2+0.15,g);
  box(bw*0.7,1.2,0.04,M(0xe8e8e8),0,3.3,-d/2+0.35,g);box(bw*0.7+0.2,0.12,0.12,darkM,0,3.95,-d/2+0.35,g);
  box(0.6,0.25,0.5,darkM,0,3.7,-1,g);box(0.05,0.4,0.05,darkM,0,3.95,-1,g);
  box(Math.min(w-2,9),0.2,2.8,M(dark?0x3a3a3a:0xcfcfcf),0,0.1,-d/2+1.6,g);
  const tz=-d/2+2.0;
  box(2.4,0.08,0.9,woodM,-1.6,0.98,tz,g);box(0.06,0.74,0.8,woodM,-2.7,0.57,tz,g);box(0.06,0.74,0.8,woodM,-0.5,0.57,tz,g);
  box(0.5,0.06,0.5,darkM,-1.6,0.65,tz+0.9,g);box(0.5,0.55,0.05,darkM,-1.6,1.0,tz+1.15,g);cyl(0.04,0.4,darkM,-1.6,0.4,tz+0.9,g);
  const px=Math.min(w/2-1.5,3.2);
  box(0.9,1.1,0.6,darkM,px,0.75,-d/2+1.5,g);const top=box(1.0,0.06,0.7,woodM,px,1.33,-d/2+1.5,g);top.rotation.x=-0.25;
  const tops=[],legs=[],seats=[],backs=[],posts=[],mons=[],stands=[],kbs=[],bodies=[],heads=[];
  const dw=Math.min(sx-0.25,lab?1.8:1.35);
  for(let rr=0;rr<rows;rr++)for(let cc=0;cc<cols;cc++){
    const p=pos(rr,cc),x=p[0],z=p[1],idx=rr*cols+cc,tkn=hash(r.id+':'+rr+':'+cc)<0.28;
    R.taken[idx]=tkn;if(!tkn)R.free++;
    tops.push([x,0.76,z,dw,0.06,0.6]);legs.push([x-dw/2+0.04,0.38,z,0.05,0.76,0.5],[x+dw/2-0.04,0.38,z,0.05,0.76,0.5]);
    seats.push([x,0.45,z+0.75,0.5,0.06,0.5]);backs.push([x,0.78,z+1.0,0.5,0.5,0.05]);posts.push([x,0.22,z+0.75,0.05,0.44,0.05]);
    if(lab){mons.push([x,1.08,z-0.1,0.6,0.36,0.03]);stands.push([x,0.9,z-0.1,0.05,0.28,0.05]);kbs.push([x,0.8,z+0.12,0.42,0.02,0.15])}
    if(tkn){bodies.push([x,0.78,z+0.78,0.22,0.55,0.17]);heads.push([x,1.28,z+0.78,0.15,0.15,0.15])}
  }
  const dm=M(0xffffff,{roughness:0.5}),cm=M(0xffffff,{roughness:0.6});
  R.desk=inst(BOXG,dm,tops,g);R.chair=inst(BOXG,cm,seats,g);
  inst(BOXG,M(0x222222,{metalness:0.6}),legs,g);inst(BOXG,M(dark?0x2c2c2c:0x555555),backs,g);inst(BOXG,M(0x222222),posts,g);
  if(lab){inst(BOXG,M(0x0a0a0a,{emissive:0xb8c4d0,emissiveIntensity:0.35}),mons,g);inst(BOXG,darkM,stands,g);inst(BOXG,M(0x1a1a1a),kbs,g);
    box(1.0,2.2,0.9,darkM,-w/2+1.2,1.1,-d/2+1.0,g);[0,1].forEach((k)=>box(1.6,0.4,0.3,M(0xe6e6e6),w/2-0.3,3.4,-d/4+k*d/2,g))}
  if(bodies.length){inst(CYL8,M(dark?0x7a7a7a:0x333333),bodies,g);inst(SPHG,M(dark?0x9a9a9a:0x222222),heads,g)}
  const mk=new THREE.Group();mk.visible=false;
  const ring=new THREE.Mesh(new THREE.RingGeometry(0.75,0.88,40),new THREE.MeshBasicMaterial({color:T.fg,side:THREE.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.y=0.04;mk.add(ring);
  const pil=new THREE.Mesh(new THREE.CylinderGeometry(0.03,0.03,2.4,8),new THREE.MeshBasicMaterial({color:T.fg,transparent:true,opacity:0.55}));pil.position.y=1.2;mk.add(pil);
  g.add(mk);R.marker=mk;
  paint();
}
function paint(){
  const c=new THREE.Color(),n=R.rows*R.cols;
  for(let i=0;i<n;i++){const sel=S.seat&&S.seat.r*R.cols+S.seat.c===i;c.setHex(sel?T.sel:R.taken[i]?T.tk:T.fr);R.desk.setColorAt(i,c);R.chair.setColorAt(i,c)}
  R.desk.instanceColor.needsUpdate=true;R.chair.instanceColor.needsUpdate=true;
}

/* ---------- camera targets ---------- */
function camCampus(){const d=Math.min(150,Math.max(70,fitDist(54)));return {p:[0,d*0.75,d*0.7],l:[0,0,0]}}
function camBuilding(o){const dd=Math.min(80,Math.max(24,fitDist(o.w+8))),H=o.floors*EXP;return {p:[o.x,H*0.55+dd*0.35,o.z+dd*0.9],l:[o.x,H*0.4,o.z]}}
function camRoom(){const dd=Math.max(20,fitDist(R.w));return {p:[0,dd*0.62,R.d/2+dd*0.55],l:[0,0.6,-1]}}
function camSeat(rr,cc){const p=R.pos(rr,cc);return {p:[p[0]*0.7,3.6,p[1]+5.5],l:[p[0],0.6,p[1]-1.5]}}
const flyTo=(c)=>{fly={p:new THREE.Vector3(c.p[0],c.p[1],c.p[2]),l:new THREE.Vector3(c.l[0],c.l[1],c.l[2]),t:0}};

/* ---------- stages ---------- */
function emit(){
  const r=S.rId&&R?R.room:null,o=S.bId?B.find((x)=>x.b.id===S.bId):null;
  post({type:'state',stage:S.stage,bName:o?o.b.name:null,rName:r?r.name:null,floor:r?r.floor:null,cap:r?r.capacity:null,lab:r?R.lab:false,rows:r?R.rows:0,cols:r?R.cols:0,free:r?R.free:0,seat:S.seat});
}
function openCampus(){
  S={stage:'campus',bId:null,rId:null,seat:null};campusG.visible=true;roomG.visible=false;
  B.forEach((o)=>{o.exp=false;o.g.visible=true;o.lab.visible=true;o.rm.forEach((g)=>{g.visible=false})});
  flyTo(camCampus());emit();
}
function openBuilding(id){
  const o=B.find((x)=>x.b.id===id);if(!o)return;
  S={stage:'building',bId:id,rId:null,seat:null};campusG.visible=true;roomG.visible=false;
  B.forEach((x)=>{x.g.visible=x===o;x.exp=x===o;x.lab.visible=false;x.rm.forEach((g)=>{g.visible=x===o})});
  hitRoom=o.roomMeshes;flyTo(camBuilding(o));emit();
}
function openRoom(id){
  const r=data.rooms.find((x)=>x.id===id);if(!r)return;
  S={stage:'room',bId:r.building.id,rId:id,seat:null};campusG.visible=false;roomG.visible=true;
  buildRoom(r);flyTo(camRoom());emit();
}
function selectSeat(rr,cc){
  const idx=rr*R.cols+cc;
  if(R.taken[idx]){post({type:'toast',msg:'Row '+(rr+1)+', seat '+(cc+1)+' is taken'});return}
  S.seat={r:rr,c:cc};paint();
  const mk=R.marker,p=R.pos(rr,cc);mk.visible=true;mk.position.set(p[0],0,p[1]+0.5);
  if(mk.userData.sp)mk.remove(mk.userData.sp);
  const sp=label('Row '+(rr+1),'Seat '+(cc+1));sp.scale.multiplyScalar(0.6);sp.position.y=2.9;mk.add(sp);mk.userData.sp=sp;
  flyTo(camSeat(rr,cc));emit();
}
function back(){
  if(S.stage==='room'&&S.seat){S.seat=null;R.marker.visible=false;paint();flyTo(camRoom());emit()}
  else if(S.stage==='room')openBuilding(S.bId);
  else if(S.stage==='building')openCampus();
}

/* ---------- init + messages ---------- */
function init(m){
  dark=!!m.dark;data={rooms:m.rooms||[],free:new Set(m.free||[])};T=palette();
  while(scene.children.length)scene.remove(scene.children[0]);
  scene.background=new THREE.Color(T.bg);scene.fog=new THREE.Fog(T.bg,140,420);
  scene.add(new THREE.HemisphereLight(0xffffff,dark?0x111111:0xcccccc,dark?0.55:0.9));
  const sun=new THREE.DirectionalLight(0xffffff,dark?1.4:2.2);sun.position.set(25,40,30);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
  Object.assign(sun.shadow.camera,{left:-60,right:60,top:60,bottom:-60,near:1,far:140});sun.shadow.bias=-0.0005;scene.add(sun);
  campusG=new THREE.Group();roomG=new THREE.Group();roomG.visible=false;scene.add(campusG,roomG);
  B=[];R=null;
  const by=new Map();data.rooms.forEach((r)=>{const k=r.building.id;if(!by.has(k))by.set(k,[]);by.get(k).push(r)});
  let i=0;by.forEach((list)=>{const fl=list.map((r)=>r.floor),mn=Math.min.apply(null,fl),mx=Math.max.apply(null,fl);makeBuilding({id:list[0].building.id,name:list[0].building.name,minFloor:mn,floors:mx-mn+1,rooms:list},i++)});
  makeEnv();
  S={stage:'campus',bId:null,rId:null,seat:null};fly=null;
  const c=camCampus();camera.position.set(c.p[0],c.p[1],c.p[2]);controls.target.set(c.l[0],c.l[1],c.l[2]);controls.update();
  emit();
}
window.onRN=(m)=>{
  if(m.type==='init')init(m);
  else if(!T)return;
  else if(m.type==='back')back();
  else if(m.type==='campus')openCampus();
  else if(m.type==='building')openBuilding(m.id);
  else if(m.type==='room')openRoom(m.id);
  else if(m.type==='seat'&&S.stage==='room'&&m.r>=0&&m.r<R.rows&&m.c>=0&&m.c<R.cols)selectSeat(m.r,m.c);
  else if(m.type==='seat')post({type:'toast',msg:'No such seat in this room'});
};

/* ---------- tap picking ---------- */
const ray=new THREE.Raycaster(),v2=new THREE.Vector2();
function pick(x,y){
  const b=renderer.domElement.getBoundingClientRect();v2.set((x-b.left)/b.width*2-1,-((y-b.top)/b.height)*2+1);ray.setFromCamera(v2,camera);
  if(S.stage==='campus'){const h=ray.intersectObjects(B.flatMap((o)=>o.hit),false)[0];if(h)openBuilding(h.object.userData.bid)}
  else if(S.stage==='building'){const h=ray.intersectObjects(hitRoom,false)[0];if(h)openRoom(h.object.userData.rid)}
  else if(R){const h=ray.intersectObjects([R.desk,R.chair],false)[0];if(h&&h.instanceId!=null)selectSeat(Math.floor(h.instanceId/R.cols),h.instanceId%R.cols)}
}
let down=null;const el=renderer.domElement;
el.addEventListener('pointerdown',(e)=>{down={x:e.clientX,y:e.clientY,t:performance.now()}});
el.addEventListener('pointerup',(e)=>{if(!down)return;const dx=e.clientX-down.x,dy=e.clientY-down.y,dt=performance.now()-down.t;down=null;if(dx*dx+dy*dy>64||dt>400)return;pick(e.clientX,e.clientY)});

/* ---------- loop ---------- */
const clock=new THREE.Clock();
const TG=[0.12,0.3,0.5,0.15];
function tick(){
  requestAnimationFrame(tick);
  const dt=Math.min(clock.getDelta(),0.05),k=1-Math.pow(0.001,dt),t=clock.elapsedTime;
  B.forEach((o)=>{
    o.fl.forEach((fg,f)=>{const ty=o.exp?f*EXP:f*FH;fg.position.y+=(ty-fg.position.y)*k});
    const ry=o.exp?o.floors*EXP+0.4:o.floors*FH;o.roof.position.y+=(ry-o.roof.position.y)*k;
    o.mats.forEach((m,i)=>{const tg=o.exp?TG[i]:1;m.opacity+=(tg-m.opacity)*k;m.depthWrite=m.opacity>0.85});
  });
  if(R&&R.marker.visible){const s=1+0.1*Math.sin(t*4);R.marker.children[0].scale.set(s,s,s)}
  if(fly){fly.t+=dt;const a=1-Math.pow(0.02,dt);camera.position.lerp(fly.p,a);controls.target.lerp(fly.l,a);if(fly.t>2.2)fly=null}
  controls.update();
  renderer.render(scene,camera);
}
tick();
post({type:'ready'});
</script></body></html>`
