'use strict';
let studioRenderer;
function makeFigure(){
 const host=popup.querySelector('.lookStage');if(!host)return;
 const id=+host.dataset.person,wear=+host.dataset.wear,ride=+host.dataset.ride;
 const T=window.THREE;
 try{studioRenderer??=new T.WebGLRenderer({alpha:true,antialias:true})}
 catch{host.innerHTML=(id<0?selfPortrait():portrait(id))+note('当前浏览器不支持 3D 显示');return}
 const renderer=studioRenderer,canvas=renderer.domElement;
 host.appendChild(canvas);
 const scene=new T.Scene(),group=new T.Group(),camera=new T.PerspectiveCamera(30,1,.1,30);
 scene.add(group);
 const mats=new Map();
 function obj(geo,c,x,y,z){
  if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.69,side:T.DoubleSide}));
  const mesh=new T.Mesh(geo,mats.get(c));mesh.position.set(x,y,z);group.add(mesh);return mesh;
 }
 function oval(x,y,z,a,b,d,c){
  const m=obj(new T.SphereGeometry(1,28,20),c,x,y,z);m.scale.set(a,b,d);return m
 }
 function pipe(a,b,r,c){
  const start=new T.Vector3(...a),end=new T.Vector3(...b),v=end.clone().sub(start);
  const m=obj(new T.CylinderGeometry(r,r,v.length(),12),c,...start.lerp(end,.5).toArray());
  m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return m;
 }
 function shape(profile,c,x=0,z=0,depth=.65){
  const m=obj(new T.LatheGeometry(profile.map(([y,r])=>new T.Vector2(r,y)),32),c,x,0,z);m.scale.z=depth;return m;
 }
 const female=[0,2,5,6,7].includes(id),skin=[3,8].includes(id)?0xc88b6a:0xffc49f;
 const hair=id<0?(stage()>=3?0x776e67:0x262026):tastes[id][3],dark=0x191c29,white=0xfff4dd;
 const [, ,style,top,pants]=clothes[wear],dress=style==='正式',long=[10,14].includes(wear);
 const w=female?.19:.22;
 // 躯干和四肢按衣型分段建模。
 shape([[long?.58:.85,long?.258:.222],[.96,.203],[1.1,.155],[1.27,w*.95],[1.36,w],[1.4,.135],[1.42,0]],top);
 shape([[1.34,.068],[1.55,.055]],skin,0,0,.94);
 for(const side of [-1,1]){
  const x=side*.1;
  shape([[.087,.066],[.23,.065],[.4,.08],[.49,.071],[.65,.087],[.85,.101],[.89,.079]],pants,x,0,.97);
  oval(x,.065,.03,.077,.06,.143,dark);oval(x,.031,.03,.079,.022,.145,white);
  const ax=side*w;
  sweep([[ax*.58,1.323,0],[ax*.91,1.317,0],[ax*1.14,1.128,.005],[ax*1.19,.92,.053],[ax*1.19,.891,.06]],[.051,.076,.064,.058,.045],top);
  oval(ax*1.19,.902,.059,.054,.026,.055,wear===9?white:top);
  oval(ax*1.25,.841,.063,.04,.077,.047,skin);
  oval(ax*1.12,.853,.088,.019,.044,.019,skin);
  
  if(style==='运动')pipe([ax*1.1,1.35,0],[ax*1.5,1.07,0],.012,white);
  if(!wear)sweep([[side*.044,1.395,.127],[side*.05,1.331,.146],[side*.055,1.21,.146]],[.004,.005,.005],white);
 }
 if(dress||wear===9){
  function panel(points,color){
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3));geo.computeVertexNormals();obj(geo,color,0,0,0)
  }
  panel([[-.094,1.407,.143],[.094,1.407,.143],[0,1.13,.149]],white);
  for(const d of [-1,1]){
   panel([[d*.09,1.42,.147],[0,1.40,.155],[d*.043,1.334,.16]],0xfffdf4);
   panel([[d*.092,1.41,.145],[d*.113,1.317,.15],[0,1.124,.152]],0x374053);
  }
  const silk=wear===15?0xd8ab44:0x78323b;
  oval(0,1.379,.159,.019,.019,.01,silk);
  panel([[0,1.391,.16],[-.019,1.201,.16],[.019,1.201,.16]],silk);
  panel([[0,1.153,.16],[-.019,1.201,.16],[.019,1.201,.16]],silk);
 }else{
  oval(0,1.407,0,.113,.029,.098,top);
  if(wear===4){
   sweep([[-.099,1.4,.076],[0,1.338,.147],[.099,1.4,.076]],[.002,.002,.002],0xffd57d);
   oval(0,1.328,.149,.011,.014,.005,0xffde81)
  }
 }
 if(!wear||wear===7)oval(0,1.389,-.055,.172,.074,.127,top);
 if([1,2,5,6,7,10,11,12,13,14,15,16].includes(wear))
  for(let k=0;k<5;k++)oval(0,1.32-k*.08,[.145,.133,.115,.108,.128][k],.009,.009,.009,wear===15?0xffce79:dark);
 if(wear===10||wear===14)oval(0,1.39,0,.16,.058,.15,0x823a30);
 // Smooth tapered sweeps for sleeves, sculpted locks and facial contours.
 function sweep(points,radii,color,depth=1){
  const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
  const steps=16,sides=9,g=new T.TubeGeometry(path,steps,1,sides,false),pos=g.attributes.position;
  for(let k=0;k<=steps;k++){
   const t=k/steps*(radii.length-1),j=Math.floor(t),r=radii[j]+((radii[j+1]??radii[j])-radii[j])*(t-j);
   const p=path.getPointAt(k/steps);
   for(let n=0;n<=sides;n++){
    const i=k*(sides+1)+n;
    pos.setXYZ(i,p.x+(pos.getX(i)-p.x)*r,p.y+(pos.getY(i)-p.y)*r,p.z+(pos.getZ(i)-p.z)*r*depth)
   }
  }
  g.computeVertexNormals();return obj(g,color,0,0,0)
 }
 const faceStart=group.children.length;
 const wide=female?.148:.145;
 const blush=[3,8].includes(id)?0xb96750:0xf69882;
 const head=oval(0,1.625,.008,wide,.176,.144,skin);
 const verts=head.geometry.attributes.position;
 for(let i=0;i<verts.count;i++){
  const y=verts.getY(i),low=Math.max(0,-y);
  verts.setXYZ(i,verts.getX(i)*(1-.18*low*low),y,verts.getZ(i)+.38*low*low)
 }
 head.geometry.computeVertexNormals();
 const iris=[0x753e22,0x354759,0x73503c,0x412425,0x423127,0x685040,0x49604a,0x654562,0x322727][id]||0x603c24;
 const glasses=[1,4,5,-1].includes(id);
 for(const sgn of [-1,1]){
  const x=.058*sgn;
  oval(.14*sgn,1.576,0,.024,.038,.02,skin);
  oval(.149*sgn,1.576,.013,.011,.022,.008,blush);
  const h=female?.020:.016;
  oval(x,1.594,.137,.032,h,.009,0xfff5ea).rotation.y=sgn*.35;
  oval(x,1.594,.146,h*.91,h,.006,iris);
  oval(x,1.597,.151,h*.64,h*.76,.004,0x221922);
  oval(x-.005,1.602,.155,.0045,.0045,.002,0xffffff);
  sweep([[sgn*.027,1.594,.15],[x,1.594+h,.15],[sgn*.084,1.603,.135],[sgn*.096,1.606,.123]],[.001,.004,.004,.0002],0x34212a);
  sweep([[sgn*.031,1.634,.151],[x,1.642,.143],[sgn*.092,1.635,.119]],[.002,female?.005:.007,.001],hair);
  const cheek=oval(x*1.32,1.558,.12,.022,.009,.003,blush);cheek.rotation.y=sgn*.58;
  if(glasses){
   obj(new T.TorusGeometry(.043,.0032,8,48),dark,x,1.595,.164).scale.y=id===4?.75:.94;
   pipe([sgn*.1,1.6,.164],[sgn*.155,1.603,.01],.0028,dark);
  }
  if(female&&id!==0)oval(.15*sgn,1.543,.017,.009,id===7?.025:.009,.009,0xfad38e)
 }
 if(glasses)pipe([-.017,1.6,.164],[.017,1.6,.164],.003,dark);
 oval(0,1.561,.147,.012,.011,.012,skin);
 sweep([[-.029,1.529,.145],[0,1.519,.146],[.029,id===7?1.536:1.529,.145]],[.001,.004,.001],female?0xa74f50:0x853f34);
 // Hairline follows the temples, wrapping around the nape.
 const cap=oval(0,1.69,-.026,.166,.149,.174,hair);
 const hv=cap.geometry.attributes.position;
 for(let i=0;i<hv.count;i++){
  const y=hv.getY(i),z=hv.getZ(i);
  hv.setY(i,y+Math.min(y,0)*(.38-1.05*Math.max(z,0)))
 }
 cap.geometry.computeVertexNormals();
 const part=[1,2,4,7].includes(id)?-1:1;
 for(let k=0;k<7;k++){
  const a=(k-3)/3,dir=a<.35?-1:1;
  const end=id===2?1.657:1.677-.061*Math.abs(a)+.013*Math.cos(k*2+id);
  sweep([[part*(.04+.04*a),1.789,.012],[part*(.04+.061*a),1.775,.095],[part*(a*.106+.016),1.724,.145-.028*a*a],[part*(.134*a+dir*.012),end,.149-.058*a*a]],
    [.013,.049,.038,.001],hair,.77)
 }
 for(const side of [-1,1]){
  const len=female?[.29,0,.18,0,0,.36,.25,.33][id]:.085;
  sweep([[side*.096,1.76,.02],[side*.143,1.684,.048],[side*.153,1.63-len*.36,.058],[side*(id===2?.135:.17),1.69-len,.037]],[.04,.037,.021,.001],hair,1.4);
  if(female){
   sweep([[side*.069,1.76,-.058],[side*.101,1.63,-.086],[side*.106,1.56-len*.49,-.09],[side*.122,1.57-len,-.08]],[.074,.079,.069,.012],hair,1.2)
  }
 }
 if([0,6].includes(id))oval(.079,1.803,-.078,.088,.085,.087,hair);
 if(id===0){
  for(let j=0;j<5;j++){const a=j*Math.PI*.4;oval(.126+.022*Math.cos(a),1.726+.022*Math.sin(a),.168,.014,.014,.011,0xfff2d5)}
  oval(.126,1.726,.18,.011,.011,.009,0xf4a53a)
 }
 if([3,8].includes(id)){
  const color=id===8?0x225763:white;
  oval(0,1.784,-.01,.183,.091,.198,color);oval(0,1.73,.129,.17,.013,.134,color)
 }
 const headGroup=new T.Group();headGroup.position.y=1.45;
 for(const mesh of group.children.slice(faceStart)){mesh.position.y-=1.45;headGroup.add(mesh)}
 headGroup.rotation.z=female?.06:-.026;group.add(headGroup);
 if(ride)makeVehicle();
 function makeVehicle(){
  const c=vehicles[ride][4],car=ride>5;
  const start=group.children.length;
  for(const side of [-1,1]){
   if(car){
    for(const z of [-.66,.66]){
     const x=side*1.12;
     oval(x,.33,z,.33,.33,.19,dark);oval(x,.33,z*1.27,.195,.195,.025,0xafbbc2);
     oval(x,.33,z*1.3,.075,.075,.02,dark);
    }
   }else{
    obj(new T.TorusGeometry(.32,ride>3?.062:.026,10,40),dark,.61*side,.35,0);
    for(let j=0;j<8;j++)pipe([.61*side,.35,0],[.61*side+.31*Math.cos(j*.785),.35+.31*Math.sin(j*.785),0],.005,0xb6c6d2);
   }
  }
  if(car){
   function body(points,width,color){
    const outline=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)));
    obj(new T.ExtrudeGeometry(outline,{depth:width*2,bevelSize:.055,bevelThickness:.07,bevelSegments:4}),color,0,0,-width);
   }
   const roof=ride===9?1.04:ride===8?1.38:1.22;
   const tail=ride===8?-1.44:-.87;
   body([[-1.67,.33],[-1.72,.72],[-1.35,.82],[.83,.74],[1.61,.61],[1.76,.45],[1.7,.31]],.63,c);
   body([[-1.41,.78],[tail,roof],[-.1,roof],[.82,.75]],.52,0x203447);
   for(const z of [-1,1]){
    pipe([-.52,.77,.59*z],[-.52,roof,.59*z],.032,c);
    pipe([-.38,.64,.705*z],[-.18,.64,.705*z],.022,dark);
    pipe([-.85,.31,.708*z],[.83,.31,.708*z],.027,dark);
    oval(1.59,.57,.66*z,.134,.047,.062,white);
    oval(-1.65,.66,.66*z,.096,.056,.065,0xe31817);
    oval(.55,.8,.689*z,.094,.046,.076,c);
    for(let j=0;j<5;j++)for(const x of [-1.12,1.12])pipe([x,.33,z*.864],[x+.16*Math.cos(j*1.257),.33+.16*Math.sin(j*1.257),z*.864],.013,white);
   }
   pipe([tail,roof+.06,0],[-.06,roof+.06,0],.03,c).scale.z=18;
  }else{
   const hubs=[[-.61,.35,0],[-.23,.87,0],[0,.34,0],[.44,.84,0],[.61,.35,0],[.37,1.09,0]];
   for(const [a,b] of [[0,1],[0,2],[1,2],[1,3],[2,3],[4,5]])pipe(hubs[a],hubs[b],.03,c);
   oval(-.25,.91,0,.16,.042,.095,dark);pipe([.37,1.09,-.19],[.37,1.09,.19],.023,dark);
   if(ride>3){oval(-.17,.61,0,.445,.246,.15,c);oval(.415,.9,0,.115,.23,.13,c);oval(.5,1,0,.058,.058,.07,white)}
  }
  const vehicle=new T.Group();
  for(const child of group.children.slice(start))vehicle.add(child);
  vehicle.position.set(car?1.43:1.04,0,-.35);if(car)vehicle.scale.setScalar(.75);
  group.add(vehicle);group.position.x=car?-1.01:-.68;
 }
 scene.add(new T.HemisphereLight(0xfff5e8,0xd4c4ca,1.98));
 const key=new T.DirectionalLight(0xfff4ed,1.93);key.position.set(-3,4,5);scene.add(key);
 const rim=new T.DirectionalLight(0xffd4a6,3.4);rim.position.set(2,2,-3);scene.add(rim);
 const pivot=new T.Group();scene.add(pivot);pivot.add(group);
 let closeUp=id>=0;
 pivot.rotation.y=-.18;
 const paint=()=>renderer.render(scene,camera);
 function frame(){
  const w=host.clientWidth,h=host.clientHeight;
  if(!w||!h||!host.isConnected)return;
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(w,h);
  camera.aspect=w/h;camera.updateProjectionMatrix();
  camera.position.set(0,closeUp?1.62:1.15,closeUp?1.55:ride?Math.max(4.5,7/camera.aspect):3.98);
  camera.lookAt(0,closeUp?1.51:.93,0);paint()
 }
 const resize=new ResizeObserver(()=>{if(canvas.clientWidth!==host.clientWidth||canvas.clientHeight!==host.clientHeight)frame()});resize.observe(host);
 if(!ride){
  const toggle=document.createElement('button');toggle.className='frameToggle';
  const label=()=>toggle.textContent=closeUp?'看全身':'看近景';
  toggle.onclick=()=>{closeUp=!closeUp;label();frame()};label();host.appendChild(toggle)
 }
 frame();
 let drag=null;
 canvas.onpointerdown=e=>{drag=e.clientX;canvas.setPointerCapture(e.pointerId)};
 canvas.onpointermove=e=>{if(drag!==null){pivot.rotation.y+=(e.clientX-drag)*.016;drag=e.clientX;paint()}};
 canvas.onpointerup=canvas.onpointercancel=()=>drag=null;
 canvas.tabIndex=0;canvas.setAttribute('aria-label','左右方向键旋转模型');
 canvas.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){pivot.rotation.y+=e.key==='ArrowLeft'?-.3:.3;paint()}};
 const clean=new MutationObserver(()=>{if(!host.isConnected){resize.disconnect();group.traverse(m=>m.geometry?.dispose());mats.forEach(m=>m.dispose());clean.disconnect()}});
 clean.observe(popup,{childList:true});
}
