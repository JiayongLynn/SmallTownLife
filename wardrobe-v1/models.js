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
  const m=obj(new T.SphereGeometry(1,24,16),c,x,y,z);m.scale.set(a,b,d);return m
 }
 function pipe(a,b,r,c){
  const start=new T.Vector3(...a),end=new T.Vector3(...b),v=end.clone().sub(start);
  const m=obj(new T.CylinderGeometry(r,r,v.length(),12),c,...start.lerp(end,.5).toArray());
  m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return m;
 }
 function shape(profile,c,x=0,z=0,depth=.65){
  const m=obj(new T.LatheGeometry(profile.map(([y,r])=>new T.Vector2(r,y)),32),c,x,0,z);m.scale.z=depth;return m;
 }
 const female=[0,2,5,6,7].includes(id),skin=[3,8].includes(id)?0xb67958:0xe4aa81;
 const hair=id<0?(stage()>=3?0x776e67:0x262026):tastes[id][3],dark=0x191c29,white=0xfff4dd;
 const [, ,style,top,pants]=clothes[wear],dress=style==='正式',long=[10,14].includes(wear);
 const w=female?.19:.22;
 // 躯干和四肢按衣型分段建模。
 shape([[long?.58:.87,.196],[.98,.18],[1.1,.155],[1.27,w*.95],[1.36,w],[1.4,.135],[1.42,0]],top);
 shape([[1.34,.068],[1.55,.063]],skin,0,0,.94);
 for(const side of [-1,1]){
  const x=side*.1;
  shape([[.087,.066],[.23,.065],[.4,.08],[.49,.071],[.65,.087],[.85,.101],[.94,.092]],pants,x,0,.97);
  oval(x,.065,.03,.077,.06,.143,dark);oval(x,.031,.03,.079,.022,.145,white);
  const ax=side*w;
  pipe([ax*.86,1.329,0],[ax*1.23,1.089,.005],.064,top);
  oval(ax*.86,1.33,0,.069,.068,.069,top);
  pipe([ax*1.23,1.1,0],[ax*1.25,.895,.055],.049,wear===9?white:top);
  oval(ax*1.22,1.1,0,.055,.065,.055,top);
  oval(ax*1.25,.841,.063,.04,.077,.047,skin);
  oval(ax*1.12,.853,.088,.019,.044,.019,skin);
  if(dress||wear===9)pipe([side*.083,1.399,.105],[0,1.19,.15],.016,white);
  if(style==='运动')pipe([ax*1.1,1.35,0],[ax*1.5,1.07,0],.012,white);
  if(!wear)pipe([side*.044,1.385,.11],[side*.052,1.24,.14],.006,white);
 }
 if(dress||wear===9){
  oval(0,1.305,.145,.052,.11,.009,white);
  pipe([0,1.39,.162],[0,1.21,.162],.016,wear===15?0xd8ab44:0x78323b);
 }
 if(!wear||wear===7)oval(0,1.389,-.055,.172,.074,.127,top);
 if([1,2,5,6,7,10,11,12,13,14,15,16].includes(wear))
  for(let k=0;k<5;k++)oval(0,1.32-k*.08,.143-.006*k,.009,.009,.009,wear===15?0xffce79:dark);
 if(wear===10||wear===14)oval(0,1.39,0,.16,.058,.15,0x823a30);
 // 脸型、眼睑、眉毛和发型。
 const wide=id===3||id===8?.14:.126;
 shape([[1.45,.036],[1.472,.076],[1.52,wide*.88],[1.586,wide],[1.69,wide*.96],[1.74,.08],[1.76,0]],skin,0,.01,1);
 for(const side of [-1,1]){
  const x=.052*side;
  oval(side*wide,1.56,0,.022,.035,.023,skin);
  oval(x,1.587,.127,.026,.012,.009,white);
  oval(x,1.587,.135,.011,.012,.005,0x321f1b);
  oval(x-.003,1.592,.14,.003,.003,.002,white);
  oval(x,1.612,.13,.031,.005,.005,hair).rotation.z=side*.11;
  oval(x*1.29,1.55,.112,.027,.011,.008,0xcb8267);
  if([1,4,5,-1].includes(id))obj(new T.TorusGeometry(.039,.003,8,32),dark,x,1.586,.15);
 }
 if([1,4,5,-1].includes(id))pipe([-.014,1.59,.15],[.014,1.59,.15],.003,dark);
 oval(0,1.557,.139,.014,.022,.015,skin);
 for(const side of [-1,1])pipe([0,1.515,.128],[.027*side,1.521,.123],.004,female?0xa34743:0x733e36);
 oval(0,1.674,-.023,wide+.023,.134,.16,hair);
 for(let k=-3;k<=3;k++){
  const fringe=oval(k*.033,1.704-.013*Math.abs(k),.111-.005*k*k,.052,.078,.045,hair);
  fringe.rotation.z=(id===2?.05:id%2?.65:-.64);
 }
 if(female){
  const len=id===2?.12:.195;
  oval(0,1.565,-.086,.155,len,.1,hair);
  for(const side of [-1,1])oval(.13*side,1.56,.012,.034,len,.079,hair);
  if(id===0||id===6)oval(.055,1.766,-.09,.082,.083,.08,hair);
 }
 if(id===8||id===3){oval(0,1.746,0,.16,.09,.175,id===8?0x225763:white);oval(0,1.697,.129,.159,.013,.125,id===8?0x225763:white)}
 if(id===7)for(const side of [-1,1])oval(side*.142,1.526,.078,.012,.024,.012,0xeeba61);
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
 scene.add(new T.HemisphereLight(0xfff5e8,0x9aa6ca,1.55));
 const key=new T.DirectionalLight(0xffefd8,2.1);key.position.set(2,4,4);scene.add(key);
 const rim=new T.DirectionalLight(0xffb257,2.7);rim.position.set(-2,2,-3);scene.add(rim);
 const pivot=new T.Group();scene.add(pivot);pivot.add(group);
 const width=host.clientWidth,height=host.clientHeight;
 renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(width,height);
 camera.aspect=width/height;camera.updateProjectionMatrix();
 camera.position.set(0,1.21,ride?Math.max(4.5,7/camera.aspect):3.86);camera.lookAt(0,.91,0);
 pivot.rotation.y=-.26;
 const paint=()=>renderer.render(scene,camera);
 let drag=null;
 canvas.onpointerdown=e=>{drag=e.clientX;canvas.setPointerCapture(e.pointerId)};
 canvas.onpointermove=e=>{if(drag!==null){pivot.rotation.y+=(e.clientX-drag)*.016;drag=e.clientX;paint()}};
 canvas.onpointerup=canvas.onpointercancel=()=>drag=null;
 canvas.tabIndex=0;canvas.setAttribute('aria-label','左右方向键旋转模型');
 canvas.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){pivot.rotation.y+=e.key==='ArrowLeft'?-.3:.3;paint()}};
 paint();
 const clean=new MutationObserver(()=>{if(!host.isConnected){group.traverse(m=>m.geometry?.dispose());mats.forEach(m=>m.dispose());clean.disconnect()}});
 clean.observe(popup,{childList:true});
}
