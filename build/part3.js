// ===== PART3: крипы (скины/роли/анимация), 3D-босс с телеграфом, мир-арена/обелиски, синергия Q/E, перки, оптимизация =====
const PART3=(()=>{
const T=THREE,PI=Math.PI,PI2=PI*2,AB=T.AdditiveBlending;
const CL=v=>Math.max(-292,Math.min(292,v));
const D3=new T.Object3D(),C3=new T.Color(),V3=T.Vector3;
const DASH=28;   // длина рывка босса по красной полосе

// ---------- 1. КРИПЫ: улучшенная геометрия + фикс шейдера ходьбы + 3 роли ----------
// pt: 0 — тело/броня, 1/2 — левая/правая нога, 3/4 — левая/правая рука, 5 — голова/рога
function betterEnemyGeo(){
 const B=new T.BoxGeometry(1,1,1),Sp=new T.SphereGeometry(.5,8,6),Co=new T.ConeGeometry(.5,1,5),Cy=new T.CylinderGeometry(.35,.45,1,6);
 const C=h=>new T.Color(h);
 return mergeG([
  // торс, наплечники, нагрудная руна-ядро (светящаяся), спинные шипы
  [Cy,MX(0,1.42,-.03,.25,0,1.05,1.18,.68),C(0x3a2a48),0],
  [B,MX(0,1.02,.04,0,0,.78,.46,.48),C(0x281c34),0],
  [B,MX(0,1.45,.32,0,0,.36,.36,.12),C(0xff2020),0],
  [Co,MX(-.66,1.92,.02,0,.55,.52,.5,.52),C(0x5a426e),0],
  [Co,MX(.66,1.92,.02,0,-.55,.52,.5,.52),C(0x5a426e),0],
  [Co,MX(0,2.05,-.42,-1.0,0,.22,.6,.22),C(0xb02840),0],
  [Co,MX(0,1.62,-.52,-1.15,0,.19,.52,.19),C(0xb02840),0],
  [Co,MX(0,1.22,-.48,-1.25,0,.16,.46,.16),C(0xb02840),0],
  // голова: череп/шлем, пасть, клыки, светящиеся глаза, изогнутые рога
  [Sp,MX(0,2.28,.34,0,0,.74,.68,.76),C(0xdad2c4),5],
  [B,MX(0,2.42,.26,.15,0,.78,.28,.78),C(0x2d2038),5],
  [B,MX(0,1.98,.60,0,0,.44,.16,.24),C(0x1a0608),5],
  [Co,MX(-.13,1.92,.69,PI,0,.07,.24,.07),C(0xffffff),5],
  [Co,MX(.13,1.92,.69,PI,0,.07,.24,.07),C(0xffffff),5],
  [B,MX(-.17,2.30,.68,0,0,.18,.10,.10),C(0xff2020),5],
  [B,MX(.17,2.30,.68,0,0,.18,.10,.10),C(0xff2020),5],
  [Co,MX(-.34,2.82,.20,-.35,.55,.15,.85,.15),C(0x180e14),5],
  [Co,MX(.34,2.82,.20,-.35,-.55,.15,.85,.15),C(0x180e14),5],
  // ноги (pt=1,2)
  [Cy,MX(-.29,.52,0,0,0,.38,1.02,.38),C(0x28182e),1],
  [Cy,MX(.29,.52,0,0,0,.38,1.02,.38),C(0x28182e),2],
  // руки и когти (pt=3,4)
  [B,MX(-.72,1.42,.32,-1.15,0,.26,1.12,.26),C(0x6e5c78),3],
  [B,MX(.72,1.42,.32,-1.15,0,.26,1.12,.26),C(0x6e5c78),4],
  [Co,MX(-.80,1.18,.95,1.6,0,.09,.44,.09),C(0xf0e8e8),3],
  [Co,MX(-.62,1.18,.95,1.6,0,.09,.44,.09),C(0xf0e8e8),3],
  [Co,MX(.80,1.18,.95,1.6,0,.09,.44,.09),C(0xf0e8e8),4],
  [Co,MX(.62,1.18,.95,1.6,0,.09,.44,.09),C(0xf0e8e8),4]
 ]);
}
const ePhase=new Float32Array(NE);for(let i=0;i<NE;i++)ePhase[i]=(i*1.618)%PI2;
try{
 const ng=betterEnemyGeo();
 ng.setAttribute('aPhase',new T.InstancedBufferAttribute(ePhase,1));
 EM.geometry.dispose();EM.geometry=ng;
 EM.userData.noShadow=true;EM.castShadow=false;   // круглые тени под крипами уже рисует GFX.blob
 EMM.customProgramCacheKey=()=>'em_p3_v1';
 EMM.onBeforeCompile=sh=>{sh.uniforms.uT=EUT;
  sh.vertexShader='attribute float pt;attribute float aPhase;uniform float uT;\n'+sh.vertexShader.replace('#include <begin_vertex>',`vec3 transformed=vec3(position);
float ph=uT*7.5+aPhase;
if(pt>.5&&pt<2.5){float s=(pt<1.5?1.:-1.)*sin(ph)*.72;vec3 q=transformed-vec3(0.,1.,0.);transformed=vec3(q.x,q.y*cos(s)-q.z*sin(s),q.y*sin(s)+q.z*cos(s))+vec3(0.,1.,0.);}
else if(pt>2.5&&pt<4.5){float s=(pt<3.5?-1.:1.)*sin(ph)*.48-.22+.32*sin(ph*2.+pt);vec3 c=vec3(0.,1.75,.1);vec3 q=transformed-c;transformed=vec3(q.x,q.y*cos(s)-q.z*sin(s),q.y*sin(s)+q.z*cos(s))+c;}
else if(pt>4.5){transformed.y+=.06*sin(ph*2.);transformed.x+=.04*sin(ph*1.3);}
transformed.y+=.08*abs(sin(ph));`);
  sh.fragmentShader=sh.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n#ifdef USE_COLOR\ntotalEmissiveRadiance+=vec3(1.,.12,.08)*2.*step(.7,vColor.r)*step(vColor.g,.2);\n#endif')};
 EMM.needsUpdate=true;
}catch(e){console.error('p3 enemy',e)}

// Роли крипов: 0 — обычный, 1 — золотой (награда при убийстве), 2 — камикадзе, 3 — дальник-маг
const etype=new Uint8Array(NE),ekam=new Float32Array(NE),eshoot=new Float32Array(NE);
const EC_KAMI=new T.Color(0xff5222),EC_MAGE=new T.Color(0x5aaeff);
const _spawn=spawn;
// роль по номеру (одинаково у хоста и клиентов): клиент получает крипов из пакета 'N' без spawn() — там вызывается tagMob
function tagMob(i){ekam[i]=0;eshoot[i]=1.2+rnd()*2;
 if(im[i]){etype[i]=1;return}
 if(mode!=='menu'&&i!==NE-1){
  if(i%7===0){etype[i]=2;hpv[i]=18;EM.setColorAt(i,EC_KAMI);EM.instanceColor.needsUpdate=true;return}
  if(i%9===0){etype[i]=3;hpv[i]=40;EM.setColorAt(i,EC_MAGE);EM.instanceColor.needsUpdate=true;return}
 }
 etype[i]=0;
}
spawn=function(i){_spawn(i);tagMob(i)};
const net3=()=>mode==='duel'&&typeof net!=='undefined'&&net.on;   // кооп/PvP по сети: события хоста рассылаются всем

// Снаряды дальников и второй фазы босса (блокируются Стеной Q и Куполом E!)
const NP=64,PR=[];
const PR_G=new T.SphereGeometry(.55,10,8);
const PR_M_MOB=new T.MeshBasicMaterial({color:0x66ccff,transparent:true,opacity:.92,blending:AB,depthWrite:false});
const PR_M_BOSS=new T.MeshBasicMaterial({color:0xff3040,transparent:true,opacity:.95,blending:AB,depthWrite:false});
for(let i=0;i<NP;i++){
 const m=new T.Mesh(PR_G,PR_M_MOB);m.visible=false;m.userData.noShadow=true;S.add(m);
 PR.push({m,on:0,x:0,y:2.4,z:0,vx:0,vz:0,t:0,dmg:10,boss:0});
}
let pri=0;
function shootOrb(x,z,vx,vz,dmg,boss){
 const p=PR[pri];pri=(pri+1)%NP;p.on=1;p.x=x;p.y=boss?3.2:2.3;p.z=z;p.vx=vx;p.vz=vz;p.t=boss?4:3.2;p.dmg=dmg;p.boss=boss?1:0;
 p.m.material=boss?PR_M_BOSS:PR_M_MOB;p.m.scale.setScalar(boss?1.7:1);p.m.position.set(x,p.y,z);p.m.visible=true;
}
function clearOrbs(){for(const p of PR){p.on=0;p.m.visible=false}}

// ---------- 2. НАСТОЯЩИЙ 3D-БОСС С АНИМАЦИЕЙ И ТЕЛЕГРАФОМ ----------
const BOSS=(()=>{
 const g=new T.Group(),body=new T.Group();g.add(body);
 const arm=(c,e)=>new T.MeshStandardMaterial({color:c,emissive:e||0,roughness:.5,metalness:.35,flatShading:true});
 const dark=arm(0x160a14,0x090208),redArm=arm(0x52101a,0x1e0308),horn=arm(0x12080a,0x050002);
 const coreM=new T.MeshBasicMaterial({color:0xff2030,transparent:true,opacity:.95,blending:AB,depthWrite:false});
 const eyeM=new T.MeshBasicMaterial({color:0xffd040});
 const ad=(p,geo,mt,x,y,z,rx,ry,rz)=>{const m=new T.Mesh(geo,mt);m.position.set(x,y,z);if(rx||ry||rz)m.rotation.set(rx||0,ry||0,rz||0);m.castShadow=true;p.add(m);return m};
 // Торс и плечи
 ad(body,new T.CylinderGeometry(1.7,1.25,4.2,8),dark,0,5.2,0);
 ad(body,new T.BoxGeometry(3.8,1.5,2.2),redArm,0,6.6,0);
 for(const q of[-1,1]){
  ad(body,new T.ConeGeometry(1.1,2.4,6),redArm,q*2.6,7.6,0,0,0,-q*.6);
  ad(body,new T.ConeGeometry(.45,1.8,5),horn,q*3.1,8.8,0,0,0,-q*.4);
 }
 const core=ad(body,new T.OctahedronGeometry(1.05,0),coreM,0,5.6,1.25);core.userData.noShadow=true;
 // Голова, рога, корона, глаза
 const head=new T.Group();head.position.set(0,8.4,.2);body.add(head);
 ad(head,new T.DodecahedronGeometry(1.25,0),dark,0,0,0);
 for(const q of[-1,1]){
  ad(head,new T.ConeGeometry(.38,2.6,6),horn,q*.9,1.4,-.1,-.25,0,-q*.45);
  ad(head,new T.BoxGeometry(.42,.22,.2),eyeM,q*.45,.15,1.1);
 }
 // Руки с когтями
 const mkArm=q=>{const G=new T.Group();G.position.set(q*2.65,6.8,0);body.add(G);
  ad(G,new T.CylinderGeometry(.55,.45,3.2,7),dark,0,-1.6,0);
  ad(G,new T.BoxGeometry(1.1,1.3,1.2),redArm,0,-3.4,.2);
  for(let k=-1;k<=1;k++)ad(G,new T.ConeGeometry(.14,1.1,4),horn,k*.28,-4.1,.55,1.2,0,0);
  return G};
 const aL=mkArm(-1),aR=mkArm(1);
 // Ноги
 const mkLeg=q=>{const G=new T.Group();G.position.set(q*1.05,3.1,0);body.add(G);
  ad(G,new T.CylinderGeometry(.68,.52,3.1,7),dark,0,-1.55,0);return G};
 const lL=mkLeg(-1),lR=mkLeg(1);
 // Огненное рунное кольцо за спиной
 const halo=new T.Mesh(new T.TorusGeometry(3.8,.16,8,32),coreM);halo.position.set(0,6.8,-1.5);halo.userData.noShadow=true;body.add(halo);
 // Телеграф-круг на земле (виден всем при замахе CO.bw > 0)
 const teleM=new T.MeshBasicMaterial({color:0xff1828,transparent:true,opacity:0,blending:AB,depthWrite:false,side:2});
 const tele=new T.Mesh(new T.RingGeometry(.4,1,40),teleM);tele.rotation.x=-PI/2;tele.position.y=.22;tele.visible=false;tele.userData.noShadow=true;S.add(tele);
 const teleFillM=new T.MeshBasicMaterial({color:0xff1020,transparent:true,opacity:0,blending:AB,depthWrite:false,side:2});
 const teleFill=new T.Mesh(new T.CircleGeometry(1,36),teleFillM);teleFill.rotation.x=-PI/2;teleFill.position.y=.2;teleFill.visible=false;teleFill.userData.noShadow=true;S.add(teleFill);

 // Телеграф рывка: красная полоса 5×28 вперёд от босса (заполняется к удару)
 const dashG=new T.Group(),dashL=new T.Mesh(new T.PlaneGeometry(5,1).rotateX(-PI/2).translate(0,0,.5),teleM),dashF=new T.Mesh(new T.PlaneGeometry(4.2,1).rotateX(-PI/2).translate(0,0,.5),teleFillM);
 dashL.scale.z=DASH;dashL.position.y=.22;dashF.position.y=.2;dashL.userData.noShadow=dashF.userData.noShadow=true;dashG.add(dashL,dashF);dashG.visible=false;S.add(dashG);
 g.visible=false;S.add(g);
 let p2Announced=0;
 return{g,tele,teleFill,upd(dt,now){
  const show=al[BI]&&((CO&&CO.bossOn&&!CO.end)||mode==='test');
  g.visible=!!show;
  if(!show){tele.visible=teleFill.visible=dashG.visible=false;return}
  const p2=CO&&CO.bossOn&&hpv[BI]<=BHP*.5;
  if(p2&&!p2Announced){p2Announced=1;FX3.star(ex[BI],6,ez[BI],0xffaa20,40,.8);shock(ex[BI],ez[BI],0xff3020,35,1)}
  if(!CO||!CO.bossOn)p2Announced=0;
  coreM.color.setHex(p2?0xffaa20:0xff2030);eyeM.color.setHex(p2?0xffffff:0xffd040);
  halo.rotation.z=now*(p2?2.4:1.1);core.rotation.y=now*2;core.scale.setScalar(1+.14*Math.sin(now*6));
  const ba=CO?CO.ba:0;
  let lift=0,lean=0,aRot=-.2,walk=0;
  if(CO&&CO.bw>0){
   const k=1-Math.min(1,CO.bw/.9);
   lift=1.8*k;lean=-.35*k;aRot=-2.4*k;
   const dash=CO.bat===1;tele.visible=teleFill.visible=!dash;dashG.visible=dash;
   if(dash){dashG.position.set(ex[BI],0,ez[BI]);dashG.rotation.y=ba;teleM.opacity=.55+.35*Math.sin(now*16);dashF.scale.z=Math.max(.5,DASH*k);teleFillM.opacity=.22+.18*k}
   tele.position.set(ex[BI],.22,ez[BI]);tele.scale.setScalar(10);teleM.opacity=.55+.35*Math.sin(now*16);
   teleFill.position.set(ex[BI],.2,ez[BI]);teleFill.scale.setScalar(Math.max(.5,10*k));teleFillM.opacity=.22+.18*k;
  }else{
   tele.visible=teleFill.visible=dashG.visible=false;
   if(CO&&CO.bk>0){const k=1-CO.bk/.4;lean=.75*Math.sin(Math.min(1,k*1.8)*PI*.5);aRot=1.3*lean}
   else if(CO&&CO.bossOn){walk=Math.sin(now*(p2?8.5:6));lift=Math.abs(walk)*.3}
  }
  g.position.set(ex[BI],lift,ez[BI]);g.rotation.set(0,ba,0);body.rotation.x=lean;
  lL.rotation.x=walk*.55;lR.rotation.x=-walk*.55;
  if(CO&&CO.bw>0){aL.rotation.x=aR.rotation.x=aRot;aL.rotation.z=.25;aR.rotation.z=-.25}
  else{aL.rotation.x=aRot-walk*.45;aR.rotation.x=aRot+walk*.45;aL.rotation.z=.15;aR.rotation.z=-.15}
 },reset(){p2Announced=0;g.visible=false;tele.visible=teleFill.visible=dashG.visible=false}}})();

const _bossTick=bossTick,_bossStrike=bossStrike,_bossSpawn=bossSpawn,_bossGone=bossGone;
bossSpawn=function(x,z,h){BOSS.reset();_bossSpawn(x,z,h)};
bossGone=function(){BOSS.reset();_bossGone()};
bossTick=function(dt){
 const now=performance.now()/1000;
 _bossTick(dt);
 // Во 2-й фазе босс шагает быстрее (+30%)
 if(CO&&!CO.end&&CO.bossOn&&hpv[BI]<=BHP*.5&&auth()&&CO.bw<=0){
  let bd=1e9,bx=0,bz=0;const addT=p=>{const dx=p.x-ex[BI],dz=p.z-ez[BI],d=Math.hypot(dx,dz);if(d<bd){bd=d;bx=dx;bz=dz}};
  if(ME.dead<=0)addT(CP().position);RP.forEach(q=>{if(q.nid!=null&&q.dead<=0&&q.g.visible)addT(q.g.position)});
  if(bd>6){ex[BI]+=bx/bd*1.1*dt;ez[BI]+=bz/bd*1.1*dt}
 }
 // Прячем старый масштабированный инстанс EM[BI] — вместо него рисуется 3D-модель BOSS.g
 D3.position.set(0,-20,0);D3.scale.setScalar(0);D3.updateMatrix();EM.setMatrixAt(BI,D3.matrix);
 BOSS.upd(dt,now);
};
// отрезок → расстояние (для полосы рывка)
const segD3=(px,pz,ax,az,bx,bz)=>{const vx=bx-ax,vz=bz-az,t=Math.max(0,Math.min(1,((px-ax)*vx+(pz-az)*vz)/(vx*vx+vz*vz||1)));return Math.hypot(px-ax-vx*t,pz-az-vz*t)};
function bossDash(x,z,a){
 const sx=Math.sin(a),sz=Math.cos(a),nx=CL(x+sx*(DASH-2)),nz=CL(z+sz*(DASH-2));if(CO)CO.bk=.4;
 // хост/соло двигает босса за 0.25 с (клиенты получат позицию пакетом B)
 if(auth()){let t=0;fx.push(dt=>{t+=dt;const k=Math.min(1,t/.25);ex[BI]=x+(nx-x)*k;ez[BI]=z+(nz-z)*k;if(CO){CO.bx=ex[BI];CO.bz=ez[BI]}return k<1})}
 try{const cr=UFX.cracks((x+nx)/2,(z+nz)/2,0,0xff2020,{line:1,L:DASH+4,w:6,ang:a-PI/2,dark:0x140306});UFX.run(2,t=>cr.set(Math.min(1,t*6),Math.max(.3,1.4-t*.5),t<1.4?1:Math.max(0,1-(t-1.4)/.6)),()=>cr.kill())}catch(e){}
 for(let k=0;k<=6;k++){const u=k/6,px=x+(nx-x)*u,pz=z+(nz-z)*u;later3(u*.22,()=>{try{FX3.gflash(px,pz,7,0xff3020,.45);UFX.burst(px,pz,5,10,8,.4,1,0x3a1014)}catch(e){};shock(px,pz,0xff4020,7,.35)})}
 const q=CP().position;
 if(ME.dead<=0&&segD3(q.x,q.z,x,z,nx,nz)<4.5){
  const side=((q.x-x)*sz-(q.z-z)*sx)>=0?1:-1;
  if(domeCov(ME))triggerBlock(ME);pHurt(ME,32,undefined,x,z);   // источник — старт рывка: Стена перед боссом засчитывает блок
  if(!domeCov(ME)&&!(ME.wall>0&&wallBlocks(ME,x,z))){ME.kx=sz*side*45;ME.kz=-sx*side*45}
 }
 if(CO&&hpv[BI]<=BHP*.5)for(let k=0;k<6;k++){const an=a+k/6*PI2;shootOrb(nx+Math.sin(an)*3,nz+Math.cos(an)*3,Math.sin(an)*20,Math.cos(an)*20,16,true)}
}
const later3=(d,fn)=>{let t=0;fx.push(dt=>{t+=dt;if(t<d)return true;try{fn()}catch(e){}return false})};
bossStrike=function(x,z,a){
 if(CO&&CO.bat===1)return bossDash(x,z,a);
 if(CO)CO.bk=.4;
 shock(x+Math.sin(a)*5,z+Math.cos(a)*5,0xff2020,12,.55);shock(x,z,0xffa030,16,.75);
 try{FX3.gflash(x,z,14,0xff2020,.7);UFX.burst(x,z,12,18,14,.5,1.2,0x3a1014)}catch(e){}
 const q=CP().position,dx=q.x-x,dz=q.z-z,d=Math.hypot(dx,dz)||1;
 if(ME.dead<=0&&d<10){
  if(domeCov(ME))triggerBlock(ME);
  pHurt(ME,28,undefined,x,z);
  if(!domeCov(ME)&&!(ME.wall>0&&wallBlocks(ME,x,z))){ME.kx=dx/d*50;ME.kz=dz/d*50}
 }
 // Во 2-й фазе — 6 веерных снарядов, которые можно перепрыгнуть или закрыть Q/E
 if(CO&&hpv[BI]<=BHP*.5){
  for(let k=0;k<6;k++){const an=a+k/6*PI2;shootOrb(x+Math.sin(an)*3,z+Math.cos(an)*3,Math.sin(an)*20,Math.cos(an)*20,16,true)}
 }
};

// ---------- 3. МИР: центральная рунная арена, разрушаемые обелиски, внешний каньон, босс-атмосфера ----------
const WORLD=(()=>{
 const G=new T.Group();S.add(G);
 // Центральный каменный подиум-кольцо на (0,0)
 const ringM=new T.MeshStandardMaterial({color:0x2b2540,roughness:.9,metalness:.1,flatShading:true});
 const pod=new T.Mesh(new T.RingGeometry(18,37,36).rotateX(-PI/2),ringM);pod.position.y=.04;pod.receiveShadow=true;pod.userData.noShadow=true;G.add(pod);
 const rim=new T.Mesh(new T.TorusGeometry(37,.75,6,36).rotateX(PI/2),ringM);rim.position.y=.35;rim.userData.noShadow=true;G.add(rim);
 // 8 рунных колонн вокруг центральной арены (радиус 40)
 const pilG=new T.CylinderGeometry(.85,1.25,9,6),cryG=new T.OctahedronGeometry(.8,0),cryM=new T.MeshBasicMaterial({color:0x80b8ff,transparent:true,opacity:.85});
 for(let i=0;i<8;i++){
  const a=i/8*PI2,x=Math.cos(a)*40,z=Math.sin(a)*40,p=new T.Mesh(pilG,ringM);p.position.set(x,4.5,z);p.rotation.y=a;p.castShadow=true;G.add(p);
  const c=new T.Mesh(cryG,cryM);c.position.set(x,10.2,z);c.userData.noShadow=true;G.add(c);
 }
 // Разрушаемые обелиски (48 штук в 4 зонах-ориентирах)
 const NOB=48,obX=new Float32Array(NOB),obZ=new Float32Array(NOB),obS=new Float32Array(NOB),obT=new Float32Array(NOB);
 const obGeo=new T.ConeGeometry(1.6,8.5,5).translate(0,4.25,0);
 const obMat=new T.MeshStandardMaterial({color:0xffffff,emissive:0x101830,roughness:.65,metalness:.2,flatShading:true});
 const OBM=new T.InstancedMesh(obGeo,obMat,NOB);OBM.frustumCulled=false;S.add(OBM);
 const zones=[[120,120,0x66ccff],[-120,120,0xff6088],[120,-120,0x60ffa8],[-120,-120,0xb070ff]];
 for(let i=0;i<NOB;i++){
  const Z=zones[i%4],a=rnd()*PI2,r=14+rnd()*58;
  obX[i]=CL(Z[0]+Math.cos(a)*r);obZ[i]=CL(Z[1]+Math.sin(a)*r);obS[i]=.85+rnd()*.7;obT[i]=0;
  D3.position.set(obX[i],0,obZ[i]);D3.rotation.set(0,rnd()*PI2,0);D3.scale.setScalar(obS[i]);D3.updateMatrix();
  OBM.setMatrixAt(i,D3.matrix);OBM.setColorAt(i,C3.set(Z[2]));
 }
 OBM.instanceMatrix.needsUpdate=true;OBM.instanceColor.needsUpdate=true;
 // Внешние скалы-хребты по краю карты (радиус 308..335) — граница мира
 const NCR=64,crGeo=new T.DodecahedronGeometry(1,0),crMat=new T.MeshStandardMaterial({color:0x1c182e,roughness:.95,flatShading:true});
 const CRM=new T.InstancedMesh(crGeo,crMat,NCR);CRM.userData.noShadow=true;S.add(CRM);
 for(let i=0;i<NCR;i++){
  const a=i/NCR*PI2+(rnd()-.5)*.06,r=308+rnd()*26,h=18+rnd()*26,w=12+rnd()*14;
  D3.position.set(Math.cos(a)*r,h*.35,Math.sin(a)*r);D3.rotation.set(rnd()*.4,rnd()*PI2,rnd()*.4);D3.scale.set(w,h,w);D3.updateMatrix();CRM.setMatrixAt(i,D3.matrix);
 }
 CRM.instanceMatrix.needsUpdate=true;

 const _killIn=killIn;
 killIn=function(x,z,r){
  if(r>=5){
   let ch=0;const rr=r+3;
   for(let i=0;i<NOB;i++)if(obT[i]<=0){
    const dx=obX[i]-x,dz=obZ[i]-z;
    if(dx*dx+dz*dz<rr*rr){obT[i]=25;ch=1;D3.position.set(0,-30,0);D3.scale.setScalar(0);D3.updateMatrix();OBM.setMatrixAt(i,D3.matrix);
     try{UFX.rock(obX[i],2,obZ[i],(rnd()-.5)*14,10+rnd()*10,(rnd()-.5)*14,.8,1.5,0x6a6090);FX3.sparks(obX[i],3,obZ[i],8,20,12,0x80c0ff,.4)}catch(e){}}
   }
   if(ch)OBM.instanceMatrix.needsUpdate=true;
  }
  return _killIn.apply(this,arguments);
 };
 return{tick(dt,now){
  let ch=0;for(let i=0;i<NOB;i++)if(obT[i]>0){obT[i]-=dt;if(obT[i]<=0){obT[i]=0;ch=1;D3.position.set(obX[i],0,obZ[i]);D3.rotation.set(0,i,0);D3.scale.setScalar(obS[i]);D3.updateMatrix();OBM.setMatrixAt(i,D3.matrix)}}
  if(ch)OBM.instanceMatrix.needsUpdate=true;
  cryM.opacity=.68+.25*Math.sin(now*2.5);
 }}})();

// ---------- 4. СИНЕРГИЯ Q/E, ЗОЛОТЫЕ МОБЫ, ПЕРКИ УРОВНЯ (Z/X/C), СОБЫТИЕ КООПА 20с ----------
function triggerBlock(q){
 if(!q||q!==ME)return;const tn=performance.now()/1000;if(tn-(q._blkT||0)<1.4)return;q._blkT=tn;
 for(let i=0;i<cd.length;i++)if(cd[i]>0)cd[i]=Math.max(0,cd[i]-2.5);
 q.buff=Math.max(q.buff||0,tn+2.5);
 try{FX3.star(q.g.position.x,3.5,q.g.position.z,0xffd060,12,.35)}catch(e){}
 if(typeof toastE!=='undefined'){toastE.textContent='🛡️ Контр-блок! −2.5с отката и бафф';toastE.style.opacity=1;clearTimeout(toastT);toastT=setTimeout(()=>toastE.style.opacity=0,1100)}
}
const _wallHit=wallHit;
wallHit=function(q,x,z){_wallHit.apply(this,arguments);triggerBlock(q)};

// Награда за золотых бессмертных (im[i]=1): при убийстве (dm) лечит и снижает откаты
const _kill=kill;
kill=function(i,rem){
 const was=i<NE-1&&al[i]&&im[i];
 _kill.apply(this,arguments);
 if(was&&!al[i]&&!rem&&(!CTX||CTX.o===ME)){
  ME.hp=Math.min(ME.maxhp,ME.hp+ME.maxhp*.18);
  for(let j=0;j<cd.length;j++)if(cd[j]>0)cd[j]=Math.max(0,cd[j]-4);
  try{FX3.star(ex[i],2.5,ez[i],0xffd060,14,.4)}catch(e){}
  if(typeof toastE!=='undefined'){toastE.textContent='✨ Золотой моб: +18% HP и −4с откатов';toastE.style.opacity=1;clearTimeout(toastT);toastT=setTimeout(()=>toastE.style.opacity=0,1200)}
 }
 if(!al[i]&&ME.pkVamp&&!rem&&(!CTX||CTX.o===ME)&&kills%5===0)ME.hp=Math.min(ME.maxhp,ME.hp+ME.pkVamp);
};

// Перки уровня (Z/X/C) в режимах «Против крипов» и «Бой»
const PERKS=[
 {id:'cd',ic:'⚡',nm:'Быстрая мана',ds:'−15% откаты',fn:q=>{q.pkCD=(q.pkCD||1)*.85}},
 {id:'dm',ic:'💥',nm:'Сила кругов',ds:'+20% урон',fn:q=>{q.pkDmg=(q.pkDmg||1)*1.2}},
 {id:'vp',ic:'🩸',nm:'Вампиризм',ds:'+25 HP и хил',fn:q=>{q.pkHP=(q.pkHP||0)+25;q.maxhp+=25;q.hp=Math.min(q.maxhp,q.hp+35);q.pkVamp=(q.pkVamp||0)+4}},
 {id:'sp',ic:'💨',nm:'Ветер шага',ds:'+18% скорость',fn:q=>{q.pkSpd=(q.pkSpd||1)*1.18;q.hp=Math.min(q.maxhp,q.hp+15)}},
 {id:'hp',ic:'🛡️',nm:'Броня титана',ds:'+45 макс. HP',fn:q=>{q.pkHP=(q.pkHP||0)+45;q.maxhp+=45;q.hp=Math.min(q.maxhp,q.hp+45)}}
];
let perkBox=null,perkOpts=null,perkEnd=0,nextPerkLvl=2,nextKillLvl=35;
function hidePerks(){perkOpts=null;if(perkBox)perkBox.style.display='none'}
function pickPerk(idx){
 if(!perkOpts||!perkOpts[idx])return;
 const p=perkOpts[idx];p.fn(ME);hidePerks();
 try{FX3.star(CP().position.x,4,CP().position.z,0xffd060,14,.4);sNovaUp&&sNovaUp(.45)}catch(e){}
 if(typeof toastE!=='undefined'){toastE.textContent=p.ic+' '+p.nm+': '+p.ds;toastE.style.opacity=1;clearTimeout(toastT);toastT=setTimeout(()=>toastE.style.opacity=0,1400)}
}
function showPerks(){
 if(mode!=='run'&&!(mode==='duel'&&!PVP))return;
 if(!perkBox){
  perkBox=document.createElement('div');
  perkBox.style.cssText='position:fixed;left:50%;bottom:84px;transform:translateX(-50%);display:none;gap:8px;z-index:15;pointer-events:auto;flex-wrap:wrap;justify-content:center;max-width:95vw';
  document.body.appendChild(perkBox);
 }
 const pool=PERKS.slice().sort(()=>rnd()-.5).slice(0,3);perkOpts=pool;perkEnd=performance.now()/1000+12;
 perkBox.innerHTML='';const keys=['Z','X','C'];
 pool.forEach((p,idx)=>{
  const b=document.createElement('button');
  b.style.cssText='background:rgba(24,14,48,.88);color:#fff;border:1px solid #ffd060;border-radius:10px;padding:7px 11px;font:600 12px system-ui;cursor:pointer;box-shadow:0 0 12px rgba(255,208,96,.25)';
  b.textContent='['+keys[idx]+'] '+p.ic+' '+p.nm+' · '+p.ds;
  b.onpointerdown=e=>{e.preventDefault();e.stopPropagation();pickPerk(idx)};
  perkBox.appendChild(b);
 });
 perkBox.style.display='flex';
}
addEventListener('keydown',e=>{if(!perkOpts)return;if(e.code==='KeyZ')pickPerk(0);else if(e.code==='KeyX')pickPerk(1);else if(e.code==='KeyC')pickPerk(2)});

function resetPerks(q){q.pkCD=1;q.pkDmg=1;q.pkSpd=1;q.pkHP=0;q.pkVamp=0}
const _pRespawn=pRespawn,_startMode=startMode;
pRespawn=function(q){_pRespawn(q);resetPerks(q);if(q===ME){nextPerkLvl=2;nextKillLvl=35;hidePerks()}};
// смена режима через меню: доигрывающие умения старого режима завершаются (с end-коллбэками), системные тики остаются
function clearFx(){for(let i=fx.length-1;i>=0;i--){const o=fx[i];if(o.keep)continue;fx.splice(i,1);try{o.end&&o.end()}catch(e){}}}
startMode=function(m){clearFx();_startMode(m);resetPerks(ME);nextPerkLvl=2;nextKillLvl=35;hidePerks();clearOrbs();BOSS.reset();evtDone=0;evtOn=0;if(evtM)evtM.visible=false};

// Событие коопа на 20-й секунде: Сфера Силы в центре рунной арены
let evtDone=0,evtOn=0,evtM=null;
function spawnPowerOrb(){
 if(evtOn)return;evtOn=1;
 if(!evtM){evtM=new T.Mesh(new T.OctahedronGeometry(1.8,0),new T.MeshBasicMaterial({color:0xffd060,transparent:true,opacity:.95,blending:AB,depthWrite:false}));evtM.userData.noShadow=true;S.add(evtM)}
 evtM.position.set(0,3.2,0);evtM.visible=true;
 try{FX3.seal(0,.2,0,12,0xffd060,18,0,3);shock(0,0,0xffd060,24,.9)}catch(e){}
 if(typeof toastE!=='undefined'){toastE.textContent='✨ В центре арены появилась Сфера Силы!';toastE.style.opacity=1;clearTimeout(toastT);toastT=setTimeout(()=>toastE.style.opacity=0,2000)}
}

// ---------- 5. ПОКАДРОВОЕ ОБНОВЛЕНИЕ: поведение ролей крипов, снаряды, адаптивный FXK ----------
window.FXK=1;
let fpsAcc=0,fpsN=0;
// взрыв камикадзе: эффект у всех, урон — каждый считает себе сам
function kamBoom(x,z){shock(x,z,0xff4518,9,.45);try{FX3.gflash(x,z,10,0xff4010,.45)}catch(e){}
 const p=CP().position,d=Math.hypot(p.x-x,p.z-z)||1;
 if(ME.dead<=0&&d<8){if(domeCov(ME))triggerBlock(ME);pHurt(ME,14,undefined,x,z);if(!domeCov(ME)&&!(ME.wall>0&&wallBlocks(ME,x,z))){ME.kx=(p.x-x)/d*28;ME.kz=(p.z-z)/d*28}}}
// пакеты Части 3 от хоста/игроков
function onNet(m){if(mode!=='duel'||(CO&&CO.end))return;   // в PvP CO нет
 if(m.k==='kam')kamBoom(+m.x||0,+m.z||0);
 else if(m.k==='shot')shootOrb(+m.x||0,+m.z||0,+m.vx||0,+m.vz||0,10,false);
 else if(m.k==='kb'){const i=m.i|0;if(i>=0&&i<NE-1&&al[i])ekam[i]=.85}
 else if(m.k==='orb'){evtOn=0;evtDone=1;if(evtM)evtM.visible=false}}
function eStep(i,dt,bd,bx,bz,csp,now){
 const tp=etype[i];
 if(tp===2){
  // Камикадзе: быстрее бежит, вблизи мигает и взрывается
  if(bd<5.5&&ekam[i]<=0){ekam[i]=.85;if(net3())netSend({t:'P3',k:'kb',i})}   // клиенты тоже видят мигание
  if(ekam[i]>0){
   ekam[i]-=dt;
   EM.setColorAt(i,(Math.floor(now*16)&1)?C3.set(0xffffff):EC_KAMI);EM.instanceColor.needsUpdate=true;
   if(ekam[i]<=0){
    al[i]=0;D3.position.set(0,-9,0);D3.scale.setScalar(0);D3.updateMatrix();EM.setMatrixAt(i,D3.matrix);
    kamBoom(ex[i],ez[i]);if(net3())netSend({t:'P3',k:'kam',x:Math.round(ex[i]*10)/10,z:Math.round(ez[i]*10)/10});
    return true;
   }
  }else if(bd>2.5){ex[i]+=bx/bd*6.6*csp*dt;ez[i]+=bz/bd*6.6*csp*dt}
  return true;
 }
 if(tp===3){
  // Дальник: держится на дистанции 20..32 и стреляет шаром
  if(bd>30){ex[i]+=bx/bd*3.6*csp*dt;ez[i]+=bz/bd*3.6*csp*dt}
  else if(bd<16){ex[i]-=bx/bd*3*csp*dt;ez[i]-=bz/bd*3*csp*dt}
  if((eshoot[i]-=dt)<=0&&bd<55){
   eshoot[i]=3.4+rnd()*.8;
   const d=bd||1,vx=bx/d*22,vz=bz/d*22;shootOrb(ex[i],ez[i],vx,vz,10,false);
   if(net3())netSend({t:'P3',k:'shot',x:Math.round(ex[i]*10)/10,z:Math.round(ez[i]*10)/10,vx:Math.round(vx*10)/10,vz:Math.round(vz*10)/10});
  }
  return true;
 }
 return false;
}
function eScale(i){return im[i]?1.6:etype[i]===2?.85:etype[i]===3?1.15:1}

const _tick=UFX.tick;
UFX.tick=function(dt){
 _tick(dt);
 const now=performance.now()/1000;
 // Адаптивный троттлинг эффектов при просадках FPS
 fpsAcc+=dt;fpsN++;
 if(fpsAcc>=1){const f=fpsN/fpsAcc;fpsAcc=0;fpsN=0;window.FXK=f<34?.65:f>52?1:Math.min(1,window.FXK+.1)}
 if(paused)return;

 WORLD.tick(dt,now);
 // клиент: мигание камикадзе перед взрывом (сам взрыв придёт пакетом kam)
 if(isCli())for(let i=0;i<NE-1;i++)if(ekam[i]>0){ekam[i]-=dt;EM.setColorAt(i,ekam[i]>0&&(Math.floor(now*16)&1)?C3.set(0xffffff):EC_KAMI);EM.instanceColor.needsUpdate=true}
 // Прогрессия уровня в «Против крипов» и коопе по убийствам крипов
 if((mode==='run'||(mode==='duel'&&!PVP))&&kills>=nextKillLvl){
  nextKillLvl+=35+ME.lvl*15;
  ME.lvl++;ME.maxhp=100+HP_PER_LVL*ME.lvl+(ME.pkHP||0);ME.hp=Math.min(ME.maxhp,ME.hp+HP_PER_LVL);
  try{const p=CP().position;shock(p.x,p.z,0xffd060,10,.8);sNovaUp&&sNovaUp(.5)}catch(e){}
 }
 if((mode==='run'||(mode==='duel'&&!PVP))&&ME.lvl>=nextPerkLvl&&!perkOpts){nextPerkLvl+=2;showPerks()}
 if(perkOpts&&now>perkEnd)hidePerks();

 // Кооп-событие на 20-й секунде (Сфера Силы)
 if(mode==='duel'&&CO&&!CO.end){
  if(!evtDone&&CO.t>=20&&!CO.bossOn){evtDone=1;spawnPowerOrb()}
  if(evtOn&&evtM){
   evtM.rotation.y=now*2.2;evtM.position.y=3.2+Math.sin(now*3)*.45;
   const p=CP().position;
   if(ME.dead<=0&&Math.hypot(p.x,p.z)<5){
    evtOn=0;evtM.visible=false;if(net3())netSend({t:'P3',k:'orb'});ME.buff=Math.max(ME.buff||0,now+10);ME.lvl++;ME.maxhp+=HP_PER_LVL;ME.hp=Math.min(ME.maxhp,ME.hp+35);
    try{FX3.star(0,3.5,0,0xffd060,22,.6);shock(0,0,0xffd060,18,.7);sNovaUp&&sNovaUp(.6)}catch(e){}
    if(typeof toastE!=='undefined'){toastE.textContent='🔥 Сфера Силы! +1 уровень и бафф на 10с';toastE.style.opacity=1;clearTimeout(toastT);toastT=setTimeout(()=>toastE.style.opacity=0,1800)}
   }
  }
  // Тревожный оттенок тумана при живом боссе
  if(CO.bossOn&&al[BI]&&typeof FC0!=='undefined'){
   S.fog.color.lerp(C3.set(0x2a0c18),Math.min(1,dt*1.5));S.background.copy(S.fog.color);
  }
 }

 // Обновление магических шаров дальников и 2-й фазы босса
 for(const p of PR){
  if(!p.on)continue;
  p.t-=dt;p.x+=p.vx*dt;p.z+=p.vz*dt;p.m.position.set(p.x,p.y,p.z);
  if(p.t<=0||Math.abs(p.x)>295||Math.abs(p.z)>295){p.on=0;p.m.visible=false;continue}
  // Блокировка Стеной (Q) или Куполом (E)
  if(ME.wall>0&&wallBlocks(ME,p.x,p.z)){wallHit(ME,p.x,p.z);p.on=0;p.m.visible=false;continue}
  if(ME.dome>0&&Math.hypot(p.x-ME.dx,p.z-ME.dz)<ME.dr+1.2){triggerBlock(ME);p.on=0;p.m.visible=false;try{FX3.star(p.x,p.y,p.z,0x60c8ff,6,.2)}catch(e){}continue}
  const mp=CP().position;
  if(ME.dead<=0&&Math.hypot(mp.x-p.x,mp.z-p.z)<1.9){pHurt(ME,p.dmg,undefined,p.x,p.z);p.on=0;p.m.visible=false;try{FX3.star(p.x,p.y,p.z,p.boss?0xff3040:0x66ccff,7,.25)}catch(e){}}
 }
};

return{eStep,eScale,tagMob,onNet};
})();
