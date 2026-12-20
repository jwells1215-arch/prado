/* The Prado, cut from the Garage model by make_prado_car.py. Generated: edit the Garage model, not this. */
import * as THREE from './three.module.js';
export function buildPradoCar(renderer, scene) {
  const preview = { classList: { toggle() {} } }, requestDraw = () => {};
  const envScene=new THREE.Scene();
  {const g=new THREE.SphereGeometry(20,32,16),p=g.attributes.position,c=[],top=new THREE.Color(0x5f93cf),hor=new THREE.Color(0xdfe7ea),gnd=new THREE.Color(0x54503f),t=new THREE.Color();
    for(let i=0;i<p.count;i++){const h=p.getY(i)/20;t.copy(hor).lerp(h>0?top:gnd,Math.min(1,Math.abs(h)*(h>0?1.5:5)));c.push(t.r,t.g,t.b);}
    g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));envScene.add(new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide})));
    const glare=new THREE.Mesh(new THREE.SphereGeometry(1.6,16,8),new THREE.MeshBasicMaterial({color:new THREE.Color(9,8.4,7)}));glare.position.set(-7,14,9);envScene.add(glare);}
  const pmrem=new THREE.PMREMGenerator(renderer),envMap=pmrem.fromScene(envScene,.03).texture,envMats=new Set();pmrem.dispose();
  const hemi=new THREE.HemisphereLight(0xdcecff,0x435544,1.5);scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff3db,4);
  sun.position.set(-4,8,5);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
  sun.shadow.camera.left=-5;sun.shadow.camera.right=5;sun.shadow.camera.top=5;sun.shadow.camera.bottom=-5;
  scene.add(sun);
  const rim = new THREE.DirectionalLight(0x9dc5eb,2);rim.position.set(4,4,-5);scene.add(rim);
  const material = (color,roughness=.6,metalness=0) => new THREE.MeshStandardMaterial({color,roughness,metalness});
  const white=new THREE.MeshPhysicalMaterial({color:0xe9e8df,roughness:.34,metalness:0,clearcoat:1,clearcoatRoughness:.07});
  const silver=new THREE.MeshPhysicalMaterial({color:0x9d9b92,roughness:.39,metalness:.72,clearcoat:.12});
  const chrome=new THREE.MeshPhysicalMaterial({color:0xc4c6c2,roughness:.16,metalness:.9,clearcoat:.45});
  const black=material(0x111411,.68), rubber=material(0x101210,.98), glass=new THREE.MeshPhysicalMaterial({color:0x253a3d,roughness:.12,metalness:.12,transmission:.05,transparent:true,opacity:.86,clearcoat:.8}), red=material(0x9d2524,.25), amber=material(0xc58931,.3), blue=material(0x1f50bd,.4), timber=material(0xaa8a5e,.9), bag=material(0x151616,.84);
  const car=new THREE.Group();scene.add(car);
  const Y_UP=new THREE.Vector3(0,1,0);
  const decal=(text,w,h,px,fg,bg)=>{const c=document.createElement('canvas');c.width=Math.round(512*w/h)>1024?1024:Math.round(256*w/h);c.height=Math.round(c.width*h/w);const g=c.getContext('2d');if(bg){g.fillStyle=bg;g.fillRect(0,0,c.width,c.height);}else g.clearRect(0,0,c.width,c.height);
    g.fillStyle=fg;g.font=`700 ${Math.round(c.height*px)}px ui-sans-serif,system-ui,sans-serif`;g.textAlign='center';g.textBaseline='middle';text.split('\n').forEach((l,i,a)=>g.fillText(l,c.width/2,c.height*(i+.5)/a.length));
    const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;return new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:tex,transparent:!bg,roughness:.5}));};
  const tagFrom=()=>car.children.length, tag=(key,from)=>{for(const c of car.children.slice(from))c.userData.part??=key;};
  const partDefs={bullbar:/^(?!.*light).*bull[ -]?bar/i,winch:/winch/i,hooplight:/light bar.*(hoop|bull)/i,uhf:/uhf|antenna/i,snorkel:/snorkel/i,rack:/^(?!.*light).*roof rack/i,tent:/tent/i,
    rooflight:/light bar.*(roof|rack)/i,awning:/awning/i,solar:/solar/i,shields:/weather ?shield/i,steps:/side ?steps?/i,towbar:/tow ?bar/i,bash:/bash ?plate/i,barrier:/cargo barrier/i,
    fridge:/fridge|recovery frame/i,drawers:/drawer/i,water:/water (bladder|tank)/i,wheels:/tyres?\b|wheels\b/i,scoop:/scoop/i,
    suspfront:/(shock|spring).*\bfront\b/i,susprear:/(shock|spring).*\brear\b/i,
    chairs:/\bchairs?\b/i,table:/\btable\b/i,levellers:/leveller/i,recovery:/^recovery gear/i,clothes:/^clothes/i,campgear:/camp equipment/i,toolkit:/tool kit/i,treds:/\btred\b/i,battery:/auxiliary battery/i,binbag:/bin bag/i};
  const LOAD_KEYS=new Set(['drawers','chairs','table','levellers','recovery','clothes','campgear','toolkit','treds','battery','binbag']);
  const extraPhotos={susprear:[['/static/assets/parts/dobinsons-coil-springs.jpg','Dobinsons coil springs (range photo)']]};
  const glow=color=>new THREE.MeshStandardMaterial({color,emissive:color,emissiveIntensity:0,roughness:.3});
  const ledMat=glow(0xf2f6ff), headMat=new THREE.MeshPhysicalMaterial({color:0xc9d3d6,emissive:0xfff1d0,emissiveIntensity:0,roughness:.08,metalness:.55,clearcoat:1}), fogMat=glow(0xffb347), tailMat=glow(0xc0302c);
  function box(w,h,d,x,y,z,mat,parent=car){const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;}
  function cylinder(radius,length,x,y,z,mat,parent=car){const mesh=new THREE.Mesh(new THREE.CylinderGeometry(radius,radius,length,20),mat);mesh.position.set(x,y,z);mesh.castShadow=true;parent.add(mesh);return mesh;}
  function rod(a,b,r,mat,parent=car){const start=new THREE.Vector3(...a),end=new THREE.Vector3(...b);const mesh=new THREE.Mesh(new THREE.CylinderGeometry(r,r,start.distanceTo(end),12),mat);mesh.position.copy(start).add(end).multiplyScalar(.5);mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),end.sub(start).normalize());mesh.castShadow=true;parent.add(mesh);return mesh;}
  function panel(points,mat,parent=car){const geom=new THREE.BufferGeometry();const coords=[];for(let i=1;i<points.length-1;i++)coords.push(...points[0],...points[i],...points[i+1]);geom.setAttribute('position',new THREE.Float32BufferAttribute(coords,3));geom.computeVertexNormals();const mesh=new THREE.Mesh(geom,mat.clone());mesh.material.side=THREE.DoubleSide;parent.add(mesh);return mesh;}
  function profile(points,width,mat,parent=car){const shape=new THREE.Shape();shape.moveTo(...points[0]);points.slice(1).forEach(p=>shape.lineTo(...p));shape.closePath();const geometry=new THREE.ExtrudeGeometry(shape,{depth:width,bevelEnabled:true,bevelThickness:.035,bevelSize:.035,bevelSegments:2,steps:1});const mesh=new THREE.Mesh(geometry,mat);mesh.position.z=-width/2;mesh.castShadow=true;parent.add(mesh);return mesh;}
  const shell=new THREE.Group();car.add(shell);
  white.side=silver.side=THREE.DoubleSide;
  const sm=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
  const roofY=x=>x<1.55?2.335-.03*(x-.55)**2:2.305-.205*((x-1.55)/.59)**1.8;
  const bonnetY=x=>{const t=Math.max(0,(-.93-x)/1.37);return 1.6-.05*t-.12*t**6;};
  const sideIn=(x,y)=>.14*Math.max(0,Math.min(1,(y-1.62)/.7))**1.3+.035*Math.max(0,(1.3-y)/.4)**2+.11*Math.max(0,Math.min(1,(-1.25-x)/1.03))**2+.14*sm(-1.95,-2.3,x)**2+.06*Math.max(0,(x-1.55)/.65)**2;
  const sz=(x,y,z)=>z-Math.sign(z)*sideIn(x,y);
  const side=p=>{p[2]-=Math.sign(p[2])*sideIn(p[0],p[1]);};
  function bend(mesh,fn,L=.12){
    const src=mesh.geometry.index?mesh.geometry.toNonIndexed():mesh.geometry,P=src.attributes.position,off=mesh.position;
    const d2=(a,b)=>(a[0]-b[0])**2+(a[1]-b[1])**2+(a[2]-b[2])**2,mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2];
    const face=t=>{const [a,b,c]=t,ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];return [uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx];};
    let tris=[];
    for(let i=0;i<P.count;i+=3){const t=[0,1,2].map(k=>[P.getX(i+k),P.getY(i+k),P.getZ(i+k)]),n=face(t),l=Math.hypot(...n)||1;t.n=n.map(v=>Math.round(v/l*4)).join();tris.push(t);}
    for(let again=true;again;){again=false;const next=[];
      for(const t of tris){const e=[d2(t[0],t[1]),d2(t[1],t[2]),d2(t[2],t[0])],k=e.indexOf(Math.max(...e));if(e[k]<=L*L){next.push(t);continue;}
        const a=t[k],b=t[(k+1)%3],c=t[(k+2)%3],m=mid(a,b),t1=[a,m,c],t2=[m,b,c];t1.n=t2.n=t.n;next.push(t1,t2);again=true;}
      tris=next;}
    const sums=new Map(),pos=new Float32Array(tris.length*9),nor=new Float32Array(tris.length*9),keys=[];
    tris.forEach((t,ti)=>{const key=t.map(p=>`${t.n}|${Math.round(p[0]*2000)},${Math.round(p[1]*2000)},${Math.round(p[2]*2000)}`);
      const w=t.map(p=>{const q=[p[0]+off.x,p[1]+off.y,p[2]+off.z];fn(q);return [q[0]-off.x,q[1]-off.y,q[2]-off.z];}),n=face(w);
      w.forEach((p,k)=>{pos.set(p,ti*9+k*3);const s=sums.get(key[k])||sums.set(key[k],[0,0,0]).get(key[k]);s[0]+=n[0];s[1]+=n[1];s[2]+=n[2];keys.push(key[k]);});});
    keys.forEach((k,i)=>{const s=sums.get(k),l=Math.hypot(...s)||1;nor.set([s[0]/l,s[1]/l,s[2]/l],i*3);});
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nor,3));
    mesh.geometry.dispose();mesh.geometry=g;return mesh;
  }
  function loft(nu,nv,at,mat,parent=shell){
    const pos=[],idx=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)pos.push(...at(i/nu,j/nv));
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+nu+1;idx.push(a,b,a+1,a+1,b,b+1);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
    mat.side=THREE.DoubleSide;const mesh=new THREE.Mesh(g,mat);mesh.castShadow=mesh.receiveShadow=true;parent.add(mesh);return mesh;
  }
  const AR=.52, RW=.44, DROP=.24;
  const outline=[[-2.28,.92]];
  for(let i=0;i<=9;i++){const x=-2.28+i*.15;outline.push([x,bonnetY(x)-.045]);}
  outline.push([-.92,1.6]);
  for(let i=0;i<=21;i++){const x=-.43+i*.123;outline.push([x,roofY(x)]);}
  outline.push([2.2,1.9],[2.2,.92]);
  for(let i=0;i<=12;i++){const a=i/12*Math.PI;outline.push([1.38+AR*Math.cos(a),.82+AR*Math.sin(a)]);}
  outline.push([-.77,.82]);
  for(let i=0;i<=12;i++){const a=i/12*Math.PI;outline.push([-1.34+AR*Math.cos(a),.82+AR*Math.sin(a)]);}
  const trim=material(0x2a2d2b,.9), bay=material(0x1b1d1c,.85), engineMetal=material(0x5d615f,.45,.55);
  function slab(points,z0,z1,mat,parent=shell,holes=[]){
    const shape=new THREE.Shape();shape.moveTo(...points[0]);points.slice(1).forEach(p=>shape.lineTo(...p));shape.closePath();
    for(const h of holes){const path=new THREE.Path();path.moveTo(...h[0]);h.slice(1).forEach(p=>path.lineTo(...p));path.closePath();shape.holes.push(path);}
    const mesh=new THREE.Mesh(new THREE.ExtrudeGeometry(shape,{depth:z1-z0,bevelEnabled:false}),mat);mesh.position.z=z0;mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;
  }
  const bslab=(...a)=>bend(slab(...a),side);
  const rect=(x0,x1,y0,y1)=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];
  const openers=[];
  function hinged(key,label,pivot,axis,angle,parent=shell){const g=new THREE.Group();g.position.set(...pivot);parent.add(g);const inner=new THREE.Group();inner.position.set(-pivot[0],-pivot[1],-pivot[2]);g.add(inner);const o={key,label,t:0,target:0,apply:e=>{g.rotation[axis]=angle*e;}};g.userData.opener=o;openers.push(o);return inner;}
  const frontDoorShape=[[-.7,.9],[.29,.9],[.29,2.25],[-.33,2.25],[-.73,1.7]];
  const rearDoorShape=[[.31,.9],[.79,.9]];
  for(let a=169;a>=107.7;a-=6.8){const r=a*Math.PI/180;rearDoorShape.push([1.38+(AR+.07)*Math.cos(r),.82+(AR+.07)*Math.sin(r)]);}
  rearDoorShape.push([1.2,2.25],[.31,2.25]);
  const frontWin=[[-.64,1.72],[-.35,2.17],[.21,2.17],[.21,1.72]], rearWin=[[.39,1.72],[.39,2.17],[1.11,2.17],[1.11,1.72]], quarterWin=[[1.28,1.72],[1.28,2.17],[1.62,2.17],[1.95,2.03],[1.99,1.72]];
  const arcOf=pts=>{const g=new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(...p)),44,Math.PI/2,Math.PI);g.rotateX(Math.PI/2);return g;};
  const flareGeo=arcOf([[-.005,-.03],[.004,.03],[.035,.06],[.085,.064],[.122,.04],[.135,-.03]].map(p=>[AR+p[0],p[1]])), linerGeo=arcOf([[AR+.03,0],[AR+.03,-.45],[0,-.45]]);bay.side=THREE.DoubleSide;
  const mirrorGeo=new THREE.SphereGeometry(1,16,12), shieldMat=new THREE.MeshStandardMaterial({color:0x14181a,roughness:.3,transparent:true,opacity:.8});
  for(const s of [-1,1]){
    const z=.9*s, z0=s>0?.845:-.895, zin=s>0?z0-.025:z0+.05, zout=s>0?z0+.05:z0-.018, zmid=z0+.025, side_=s>0?'left':'right';
    const glassIn=(pts,parent)=>bend(panel(pts.map(p=>[p[0],p[1],zmid]),glass,parent),side);
    bslab(outline,z0,z0+.05,white,shell,[frontDoorShape,rearDoorShape,quarterWin]);glassIn(quarterWin,shell);
    bslab(rect(-2.27,-1.92,.92,1.2),zout,zout+.018,silver);bslab(rect(1.96,2.2,.92,1.2),zout,zout+.018,silver);
    for(const x of [-1.34,1.38]){
      const flare=new THREE.Mesh(flareGeo,silver);flare.position.set(x,.82,sz(x,1.2,s*.895));flare.scale.z=s;flare.castShadow=true;shell.add(flare);
      const liner=new THREE.Mesh(linerGeo,bay);liner.position.copy(flare.position);liner.scale.z=s;shell.add(liner);
      box(.03,.34,.3,x+.57,.56,s*.8,black,shell);
    }
    {const i=tagFrom();box(1.56,.04,.13,.03,.87,s*.94,black);for(const x of [-.55,.03,.6])box(.04,.04,.1,x,.9,s*.88,black);tag('steps',i);}
    for(const y of [1.6,1.635,1.67])rod([1.93,y,sz(2,y,z*1.005)],[2.09,y,sz(2,y,z*1.005)],.008,black,shell);
    bslab(rect(1.8,1.95,1.3,1.45),zout,zout+.006,white);
    const fd=hinged(`${side_}-front`,`${side_==='right'?'Driver':'Passenger'} door`,[-.7,1.5,.87*s],'y',-s*1.15);
    bslab(frontDoorShape,z0,z0+.05,white,fd,[frontWin]);bslab(frontDoorShape,zin,zin+.025,trim,fd,[frontWin]);glassIn(frontWin,fd);
    bslab(rect(-.7,.29,.92,1.2),zout,zout+.018,silver,fd);
    for(const y of [1.0,1.07,1.14])rod([-.69,y,sz(-.2,y,z*1.02)],[.28,y,sz(-.2,y,z*1.02)],.011,silver,fd);
    box(.13,.055,.03,-.04,1.52,sz(-.04,1.52,z*1.03),black,fd);
    bslab([[-.4,2.08],[.22,2.08],[.22,2.2],[-.33,2.2]],zout,zout+.012,shieldMat,fd).userData.part='shields';
    const mirror=new THREE.Mesh(mirrorGeo,black);mirror.scale.set(.06,.1,.12);mirror.position.set(-.6,1.82,sz(-.6,1.82,z)+s*.2);mirror.castShadow=true;fd.add(mirror);
    rod([-.6,1.8,sz(-.6,1.8,z)],[-.6,1.82,sz(-.6,1.82,z)+s*.12],.022,black,fd);
    const rd=hinged(`${side_}-rear`,`${side_==='right'?'Right':'Left'} rear door`,[.31,1.5,.87*s],'y',-s*1.15);
    bslab(rearDoorShape,z0,z0+.05,white,rd,[rearWin]);bslab(rearDoorShape,zin,zin+.025,trim,rd,[rearWin]);glassIn(rearWin,rd);
    bslab(rect(.31,.79,.92,1.2),zout,zout+.018,silver,rd);
    for(const y of [1.0,1.07,1.14])rod([.32,y,sz(.5,y,z*1.02)],[.78,y,sz(.5,y,z*1.02)],.011,silver,rd);
    box(.13,.055,.03,.91,1.52,sz(.91,1.52,z*1.03),black,rd);
    bslab(rect(.38,1.12,2.08,2.2),zout,zout+.012,shieldMat,rd).userData.part='shields';
  }
  const lerp=(a,b,t)=>a+(b-a)*t;
  loft(14,30,(u,v)=>{const x=lerp(-.47,2.21,v),w=2*u-1,hw=.895-sideIn(x,roofY(x));return [x,roofY(x)+.03*(1-w*w)-.02*w**8,w*hw];},white);
  loft(14,8,(u,v)=>{const w=2*u-1,y=lerp(1.64,2.285,v),x=lerp(-.95,-.5,v)-.06*(1-w*w);return [x,y,w*(.87-sideIn(x,y))];},glass);
  box(.16,.05,1.69,-.93,1.61,0,black,shell);
  rod([-.97,1.68,-.65],[-.72,1.74,-.12],.012,black,shell);rod([-.97,1.68,.1],[-.72,1.74,.6],.012,black,shell);
  const nose=(w,y,out=0)=>[-2.31+.16*Math.abs(w)**2.5-out,y,w*.8];
  loft(24,8,(u,v)=>nose(2*u-1,lerp(.95,1.45,v)),white);
  loft(12,5,(u,v)=>nose(lerp(-.5,.5,u),lerp(1.15,1.4,v),.012),chrome);
  loft(12,5,(u,v)=>nose(lerp(-.47,.47,u),lerp(1.17,1.38,v),.02),black);
  for(const y of [1.22,1.275,1.33])rod(nose(-.46,y,.03),nose(.46,y,.03),.008,chrome,shell);
  {const badge=new THREE.Mesh(new THREE.TorusGeometry(.05,.009,8,24),chrome);badge.scale.set(1.45,1,1);badge.rotation.y=Math.PI/2;badge.position.set(-2.345,1.275,0);shell.add(badge);}
  for(const s of [-1,1]){
    loft(8,5,(u,v)=>nose(s*lerp(.52,1,u),lerp(1.17,1.42,v),.008),black);loft(8,5,(u,v)=>nose(s*lerp(.54,.985,u),lerp(1.19,1.4,v),.016),headMat);
    bslab(rect(-2.27,-2.1,1.19,1.4),s>0?.895:-.905,s>0?.905:-.895,black);bslab(rect(-2.25,-2.13,1.21,1.29),s>0?.905:-.915,s>0?.915:-.905,amber);bslab(rect(-2.25,-2.13,1.3,1.38),s>0?.905:-.915,s>0?.915:-.905,headMat);
  }
  box(1.2,.04,1.24,-1.55,.95,0,bay,shell);box(.05,.68,1.69,-.95,1.26,0,bay,shell);
  for(const s of [-1,1])box(1.0,.32,.06,-1.46,1.27,s*.72,bay,shell);
  box(.07,.44,1.2,-2.15,1.18,0,material(0x2c3030,.7,.3),shell);
  box(.86,.42,.5,-1.45,1.12,-.05,engineMetal,shell);box(.8,.1,.36,-1.45,1.38,-.05,black,shell);
  box(.46,.08,.52,-1.28,1.47,-.05,silver,shell);
  rod([-1.05,1.47,-.2],[-1.0,1.25,-.45],.045,black,shell);rod([-1.51,1.47,.1],[-1.7,1.3,.4],.045,black,shell);
  for(const s of [-1,1]){box(.26,.22,.17,-1.93,1.2,s*.5,black,shell);cylinder(.022,.04,-1.86,1.33,s*.54,red,shell);}
  box(.42,.2,.26,-1.15,1.22,.55,black,shell);
  box(.1,.18,.14,-2.0,1.28,-.3,new THREE.MeshStandardMaterial({color:0xe8ecd8,roughness:.5,transparent:true,opacity:.75}),shell);
  const bonnet=hinged('bonnet','Bonnet',[-.93,1.6,0],'z',-.95);
  const bonnetAt=(u,v,drop=0)=>{const x=lerp(-.93,-2.31,v),w=2*u-1,hw=.895-sideIn(x,1.5)-drop;return [x,bonnetY(x)+.035*(1-w*w)-.045*w**6-drop,w*hw];};
  loft(18,22,(u,v)=>bonnetAt(u,v),white,bonnet);loft(10,12,(u,v)=>bonnetAt(u,v*.96,.03),trim,bonnet);
  box(.4,.07,.45,-1.25,1.65,0,white,bonnet).userData.part='scoop';box(.03,.045,.32,-1.46,1.66,0,black,bonnet).userData.part='scoop';
  for(const z of [-.4,.4])box(4.12,.14,.1,0,.67,z,black);for(const x of [-1.95,-.7,.45,1.9])box(.1,.1,.8,x,.67,0,black);box(.8,.22,.55,.55,.68,-.05,material(0x1a1c1b,.7)).userData.part=null;
  const axles=[-1.34,1.38].map(x=>rod([x,RW,-.9],[x,RW,.9],.05,black));
  axles.forEach((ax,i)=>{const diff=new THREE.Mesh(new THREE.SphereGeometry(.15,18,12),material(0x2a2c2b,.55,.4));diff.scale.set(1,.9,.8);diff.position.set(0,i?-.04:0,0);diff.castShadow=true;ax.add(diff);});
  const tyreGeo=new THREE.LatheGeometry([[.3,-.125],[.4,-.15],[.5,-.148],[.538,-.12],[.55,-.07],[.55,.07],[.538,.12],[.5,.148],[.4,.15],[.3,.125]].map(p=>new THREE.Vector2(...p)),48);tyreGeo.rotateX(Math.PI/2);
  const rimGeo=new THREE.LatheGeometry([[.3,-.13],[.3,.13],[.285,.14],[.27,.1],[.1,.07],[0,.07]].map(p=>new THREE.Vector2(...p)),32);rimGeo.rotateX(Math.PI/2);
  const wheelBlack=material(0x151715,.5,.35);
  function wheel(x,z,parent=car,rimMat=wheelBlack){
    const g=new THREE.Group();g.position.set(x,RW,z);g.scale.set(.8,.8,.9);parent.add(g);
    const out=z>0?1:-1;
    const tyre=new THREE.Mesh(tyreGeo,rubber);tyre.castShadow=true;g.add(tyre);
    const rimMesh=new THREE.Mesh(rimGeo,rimMat);rimMesh.scale.z=out;rimMat.side=THREE.DoubleSide;g.add(rimMesh);
    for(let i=0;i<8;i++){const a=i/8*Math.PI*2;const spoke=box(.07,.3,.035,Math.sin(-a)*.16,Math.cos(a)*.16,out*.105,rimMat,g);spoke.rotation.z=a;}
    const hub=new THREE.Mesh(new THREE.CylinderGeometry(.075,.085,.05,16),rimMat);hub.rotation.x=Math.PI/2;hub.position.z=out*.1;g.add(hub);
    for(let i=0;i<5;i++){const a=i/5*Math.PI*2;const nut=cylinder(.012,.02,Math.cos(a)*.055,Math.sin(a)*.055,out*.13,chrome,g);nut.rotation.x=Math.PI/2;}
    for(let i=0;i<32;i++){const a=i/32*Math.PI*2;for(const offset of [-.09,0,.09]){const tread=box(.075,.03,.075,Math.cos(a+offset*2)*.553,Math.sin(a+offset*2)*.553,offset,rubber,g);tread.rotation.z=a+offset*2-Math.PI/2;tread.castShadow=false;}}
    return g;
  }
  const roadWheels=[];for(const x of [-1.34,1.38])for(const z of [-.9,.9])roadWheels.push(wheel(x,z));
  roadWheels.forEach(w=>{w.userData.part='wheels';});
  let mark=tagFrom();
  box(.26,.3,1.5,-2.43,.98,0,silver);
  for(const s of [-1,1]){const wing=box(.24,.28,.46,-2.275,.98,s*.855,silver);wing.rotation.y=s*.85;}
  for(const z of [-.47,.47])box(.3,.43,.15,-2.5,1.03,z,black);
  rod([-2.53,1.12,-.47],[-2.53,1.5,-.42],.042,chrome);rod([-2.53,1.5,-.42],[-2.53,1.5,.42],.042,chrome);rod([-2.53,1.5,.42],[-2.53,1.12,.47],.042,chrome);
  for(const z of [-.64,.64]){const lamp=cylinder(.075,.04,-2.58,.99,z,fogMat);lamp.rotation.z=Math.PI/2;}
  tag('bullbar',mark);mark=tagFrom();
  box(.16,.17,.4,-2.6,.9,0,black);rod([-2.7,.9,-.14],[-2.7,.9,.14],.03,chrome);tag('winch',mark);
  box(.7,.025,.95,-1.8,.62,0,silver).userData.part='bash';
  const roundLights=new THREE.Group();car.add(roundLights);
  for(const z of [-.35,.35]){const lamp=cylinder(.17,.085,-2.6,1.42,z,chrome,roundLights);lamp.rotation.z=Math.PI/2;for(let i=0;i<16;i++){const a=i/16*Math.PI*2;const led=cylinder(.017,.01,-2.65,1.42+Math.cos(a)*.12,z+Math.sin(a)*.12,white,roundLights);led.rotation.z=Math.PI/2;}}
  const barLight=box(.09,.075,.61,-2.55,1.56,0,black);barLight.userData.part='hooplight';roundLights.visible=false;
  box(.015,.04,.56,-2.61,1.56,0,ledMat,barLight).position.set(-.055,0,0);
  mark=tagFrom();for(const z of [-.85,.85]){rod([-2.4,1.1,z],[-2.4,3.3,z],.009,black);rod([-2.4,1.08,z],[-2.4,1.34,z],.025,chrome);}tag('uhf',mark);mark=tagFrom();
  rod([-1.35,1.47,.9],[-.72,1.66,.93],.075,black);rod([-.72,1.66,.93],[-.36,2.42,.86],.065,black);box(.22,.17,.19,-.36,2.5,.86,black);tag('snorkel',mark);
  const roofStart = car.children.length;
  for(const x of [-.45,.55,1.55]){
    box(.1,.06,1.5,x,2.44,0,black);box(.03,.012,1.46,x,2.475,0,rubber);
    for(const z of [-.72,.72]){box(.16,.22,.11,x,2.32,z,black);box(.12,.05,.13,x,2.2,z*1.02,black);}
    cylinder(.02,.07,x,2.51,.35,chrome);
  }
  tag('rack',roofStart);mark=tagFrom();
  box(2.55,.1,1.57,.55,2.54,0,black);
  const tentLid=hinged('tent','Rooftop tent',[-.725,2.59,0],'z',.42,car);
  box(2.55,.1,1.57,.55,2.64,0,black,tentLid);box(1.2,.02,1.0,1.0,2.702,0,new THREE.MeshPhysicalMaterial({color:0x16243f,roughness:.25,metalness:.4,clearcoat:.6}),tentLid).userData.part='solar';
  box(2.4,.01,1.45,.55,2.585,0,trim,tentLid);
  const canvasMat=new THREE.MeshStandardMaterial({color:0x5d6a5a,roughness:.95,side:THREE.DoubleSide});
  const tentWall=new THREE.Mesh(new THREE.BufferGeometry(),canvasMat);tentWall.geometry.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(36),3));tentWall.visible=false;car.add(tentWall);
  {const o=openers.at(-1),lid=o.apply;o.speed=.8;o.apply=e=>{lid(e);const f=.42*e,L=2.55,w=.76,hx=-.725,hy=2.59,cx=hx+L*Math.cos(f),cy=hy+L*Math.sin(f);
    const v=[[hx,hy,w],[hx+L,hy,w],[cx,cy,w],[hx,hy,-w],[cx,cy,-w],[hx+L,hy,-w],[hx+L,hy,w],[hx+L,hy,-w],[cx,cy,-w],[hx+L,hy,w],[cx,cy,-w],[cx,cy,w]];
    const pos=tentWall.geometry.attributes.position;v.forEach((p,i)=>pos.setXYZ(i,...p));pos.needsUpdate=true;tentWall.geometry.computeVertexNormals();tentWall.geometry.computeBoundingSphere();tentWall.visible=e>.01;};}
  for(const x of [-.5,.65,1.6])for(const z of [-.81,.81]){box(.045,.13,.025,x,2.6,z,chrome);box(.015,.05,.035,x,2.6,z*1.015,black);}
  const rib=material(0x2b2f31,.45,.6);
  for(const y of [2.515,2.565])box(2.565,.012,1.585,.55,y,0,rib);
  for(const y of [2.615,2.665])box(2.565,.012,1.585,.55,y,0,rib,tentLid);
  {const k=decal('KINGS',.3,.07,.75,'#f2f2ee','#151617');k.position.set(.1,2.64,-.7865);k.rotation.y=Math.PI;tentLid.add(k);}
  const mattress=box(2.4,.05,1.44,.55,2.615,0,material(0x8d918d,.95));mattress.visible=false;
  const strutMat=material(0x1c1e1d,.4,.6),struts=[0,1,2,3].map(()=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,1,8),strutMat);m.visible=false;car.add(m);return m;});
  const winMat=new THREE.MeshStandardMaterial({color:0x1d2622,roughness:.9,side:THREE.DoubleSide});
  const tentWin=new THREE.Mesh(new THREE.BufferGeometry(),winMat);tentWin.geometry.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(36),3));tentWin.visible=false;car.add(tentWin);
  const ladder=new THREE.Group();ladder.visible=false;car.add(ladder);
  {const alu=material(0xb9bcbc,.35,.7),top=new THREE.Vector3(1.86,2.58,.45),bot=new THREE.Vector3(2.75,.26,.45),L=top.distanceTo(bot);
    for(const dz of [-.2,.2]){const r=new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,1,8),alu);placeRod(r,top.clone().setZ(.45+dz),bot.clone().setZ(.45+dz));r.castShadow=true;ladder.add(r);}
    for(let i=1;i<8;i++){const p=top.clone().lerp(bot,i/8);const step=new THREE.Mesh(new THREE.CylinderGeometry(.014,.014,.4,8),alu);step.rotation.x=Math.PI/2;step.position.copy(p);ladder.add(step);}}
  {const o=openers.find(x=>x.key==='tent'),prev=o.apply;o.apply=e=>{prev(e);const f=.42*e,L=2.55,w=.77,hx=-.725,hy=2.59;
    mattress.visible=e>.02;ladder.visible=e>.55;
    [[ .35,1],[.35,-1],[1.85,1],[1.85,-1]].forEach(([d,s],i)=>{const m=struts[i];placeRod(m,new THREE.Vector3(hx+d+.25,2.6,s*.74),new THREE.Vector3(hx+d*Math.cos(f),hy+d*Math.sin(f)+.02,s*.74));m.visible=e>.05;});
    const ex=hx+L,cx=hx+L*Math.cos(f),cy=hy+L*Math.sin(f),pos=tentWin.geometry.attributes.position;
    const tri=(i,a,b,c,z)=>{const m=[(a[0]+b[0]+c[0])/3,(a[1]+b[1]+c[1])/3];[a,b,c].forEach((p,j)=>pos.setXYZ(i*3+j,m[0]+(p[0]-m[0])*.55,m[1]+(p[1]-m[1])*.55,z));};
    tri(0,[hx,hy],[ex,hy],[cx,cy],w+.006);tri(1,[hx,hy],[ex,hy],[cx,cy],-w-.006);
    const q=(u,v)=>[ex+(cx-ex)*v+.006,hy+(cy-hy)*v];const d0=q(0,.12),d1=q(0,.85);
    [[d0,-.3],[d0,.3],[d1,.3],[d0,-.3],[d1,.3],[d1,-.3]].forEach(([p,z],j)=>pos.setXYZ(6+j,p[0],p[1],z));
    pos.needsUpdate=true;tentWin.geometry.computeVertexNormals();tentWin.geometry.computeBoundingSphere();tentWin.visible=e>.15;};}
  tag('tent',mark);mark=tagFrom();
  box(.09,.08,1.52,-.86,2.42,0,black);for(let i=0;i<26;i++)box(.014,.03,.035,-.91,2.42,-.72+i*.055,ledMat);tag('rooflight',mark);mark=tagFrom();
  const awning=box(2.7,.21,.21,.6,2.45,1.0,bag);
  for(const x of [-.35,1.5])box(.04,.22,.23,x,2.45,1.0,black);
  box(2.58,.03,.03,.6,2.58,1.105,chrome);
  for(const x of [-.42,.22,.92,1.55])box(.055,.18,.28,x,2.38,.96,black);
  function placeRod(m,a,b){m.position.copy(a).add(b).multiplyScalar(.5);m.scale.set(1,a.distanceTo(b),1);m.quaternion.setFromUnitVectors(Y_UP,b.clone().sub(a).normalize());}
  const awningPivot=new THREE.Vector3(1.93,2.52,1.0), AWN_R=2.62, AWN_SEG=40;
  const awningFabric=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshStandardMaterial({color:0x4f5650,roughness:.9,side:THREE.DoubleSide}));
  awningFabric.geometry.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(AWN_SEG*9),3));awningFabric.castShadow=true;awningFabric.visible=false;car.add(awningFabric);
  const awningArms=[0,1,2,3,4].map(()=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(.02,.02,1,8),silver);m.visible=false;car.add(m);return m;});
  const awningOpener={key:'awning',label:'Awning',t:0,target:0,speed:.6,apply(e){
    const sweep=1.5*Math.PI*e,pos=awningFabric.geometry.attributes.position,rim=a=>new THREE.Vector3(awningPivot.x+AWN_R*Math.cos(a),awningPivot.y-.32*Math.min(1,(Math.PI-a)/(Math.PI/3)),awningPivot.z+AWN_R*Math.sin(a));
    for(let i=0;i<AWN_SEG;i++){const p=rim(Math.PI-sweep*i/AWN_SEG),q=rim(Math.PI-sweep*(i+1)/AWN_SEG);pos.setXYZ(i*3,awningPivot.x,awningPivot.y,awningPivot.z);pos.setXYZ(i*3+1,p.x,p.y,p.z);pos.setXYZ(i*3+2,q.x,q.y,q.z);}
    pos.needsUpdate=true;awningFabric.geometry.computeVertexNormals();awningFabric.geometry.computeBoundingSphere();awningFabric.visible=e>.01;
    awningArms.forEach((m,i)=>{placeRod(m,awningPivot,rim(Math.PI-sweep*i/4));m.visible=e>.01;});}};
  openers.push(awningOpener);awning.userData.opener=awningFabric.userData.opener=awningOpener;
  tag('awning',mark);
  const roofParts = car.children.slice(roofStart);
  box(.22,.27,1.97,2.3,.91,0,silver);
  for(const z of [-.83,.83]){box(.08,.25,.17,2.26,1.29,z,tailMat);box(.08,.23,.17,2.26,1.53,z,chrome);box(.08,.13,.25,2.43,.91,z,tailMat);}
  for(const s of [-1,1])box(.07,1.1,.1,2.165,1.47,s*.74,white,shell);
  box(.07,.14,1.69,2.165,.995,0,white,shell);box(.07,.06,1.5,2.165,2.05,0,white,shell);
  const backDoor=hinged('back','Back door',[2.26,1.5,-.8],'y',1.35);
  box(.06,1.0,1.49,2.17,1.565,0,white,backDoor);box(.02,.95,1.45,2.13,1.565,0,trim,backDoor);
  panel([[2.205,1.62,-.65],[2.205,1.62,.65],[2.205,2.02,.65],[2.205,2.02,-.65]],glass,backDoor);
  const plateMat=(()=>{const c=document.createElement('canvas');c.width=256;c.height=88;const g=c.getContext('2d');g.fillStyle='#f3f1e6';g.fillRect(0,0,256,88);g.strokeStyle='#1c1c1c';g.lineWidth=5;g.strokeRect(4,4,248,80);
    g.fillStyle='#1c1c1c';g.font='700 54px ui-monospace,Menlo,monospace';g.textAlign='center';g.textBaseline='middle';g.fillText('PRADO',128,47);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return new THREE.MeshStandardMaterial({map:t,roughness:.6});})();
  function plate(x,y,z,facing,parent=car){const m=new THREE.Mesh(new THREE.PlaneGeometry(.37,.13),plateMat);m.position.set(x,y,z);m.rotation.y=facing;parent.add(m);return m;}
  plate(-2.585,1.06,0,-Math.PI/2).userData.part='bullbar';plate(2.205,1.2,.42,Math.PI/2,backDoor);
  box(.03,.16,.42,2.2,1.37,.42,black,backDoor);{const g=decal('LAND CRUISER  PRADO',.38,.06,.62,'#c9ccca');g.position.set(2.217,1.37,.42);g.rotation.y=Math.PI/2;backDoor.add(g);}
  {const badge=cylinder(.05,.012,2.21,1.53,.52,chrome,backDoor);badge.rotation.z=Math.PI/2;badge.scale.set(1,1,.7);const tb=decal('TOYOTA',.1,.025,.8,'#c9ccca');tb.position.set(2.205,1.53,.36);tb.rotation.y=Math.PI/2;backDoor.add(tb);}
  box(.02,.035,.3,2.2,2.0,0,tailMat,backDoor);rod([2.21,1.62,.1],[2.21,1.66,.5],.01,black,backDoor);
  const spare=new THREE.Group();backDoor.add(spare);spare.position.set(2.37,.79,-.24);spare.rotation.y=Math.PI/2;
  wheel(0,.01,spare).position.set(0,.6,0);spare.userData.part='wheels';
  box(.25,.65,.59,2.68,1.42,-.24,bag,backDoor).userData.part='binbag';rod([2.82,1.72,-.52],[2.82,1.1,-.48],.025,black,backDoor);rod([2.82,1.72,.04],[2.82,1.1,0],.025,black,backDoor);
  mark=tagFrom();box(.23,.1,.18,2.46,.65,0,black);rod([2.56,.66,0],[2.65,.62,0],.04,chrome);
  box(.2,.06,.06,2.66,.62,0,black);rod([2.62,.62,-.08],[2.62,.62,.08],.01,chrome);rod([2.72,.62,0],[2.72,.68,0],.02,chrome);
  const ball=new THREE.Mesh(new THREE.SphereGeometry(.04,14,10),chrome);ball.position.set(2.72,.71,0);car.add(ball);
  for(const z of [-.09,.09]){const ring=new THREE.Mesh(new THREE.TorusGeometry(.025,.006,6,12),chrome);ring.position.set(2.55,.6,z);car.add(ring);}tag('towbar',mark);
  box(.13,.012,1.3,2.33,1.05,0,black);
  for(const s of [-1,1])box(.082,.13,.1,2.432,.91,s*.9,amber);
  rod([1.7,.52,-.55],[2.42,.55,-.62],.032,material(0x3b3a38,.5,.6));
  {const g=decal('GXL',.12,.04,.8,'#d9dcda');g.position.set(2.412,.99,.55);g.rotation.y=Math.PI/2;car.add(g);}
  for(const s of [-1,1]){const d=decal('3000\nturbo',.16,.08,.42,'#9aa09d');const x=1.88,y=1.3;d.position.set(x,y,s*(.92-sideIn(x,y))+s*.004);d.rotation.y=s>0?0:Math.PI;shell.add(d);}
  box(3.65,.08,1.55,.25,.94,0,material(0x454844,1));
  for(const z of [-.48,.48]){box(.52,.2,.53,-.49,1.12,z,bag);box(.17,.65,.53,-.18,1.48,z,bag);box(.16,.22,.3,-.17,1.89,z,bag);}
  mark=tagFrom();box(.78,.63,1.4,.43,1.28,0,black);box(.8,.035,1.43,.43,1.61,0,blue);
  for(const z of [-.34,.34]){box(.73,.04,.65,.43,1.65,z,black);box(.06,.05,.34,.83,1.61,z,blue);}
  tag('fridge',mark);mark=tagFrom();
  box(.77,.38,.5,1.37,1.2,.2,timber);box(.8,.045,.7,1.37,1.42,.4,timber);
  box(.72,.3,.42,1.38,1.2,.2,bag);tag('drawers',mark);box(.84,.2,.4,1.35,1.06,-.27,material(0x65777a,.8)).userData.part='water';
  mark=tagFrom();for(const y of [1.02,2.16])rod([.94,y,-.7],[.94,y,.7],.014,black);for(let z=-.7;z<=.71;z+=.14)rod([.94,1.02,z],[.94,2.16,z],.008,black);tag('barrier',mark);
  const softBag=(r,len,x,y,z,color,part)=>{const m=new THREE.Mesh(new THREE.CapsuleGeometry(r,len,6,12),material(color,.9));m.rotation.x=Math.PI/2;m.position.set(x,y,z);m.castShadow=true;m.userData.part=part;car.add(m);return m;};
  softBag(.12,.3,1.93,1.58,.34,0x3c4b5c,'clothes');softBag(.11,.26,1.93,1.57,-.1,0x4b4036,'clothes');
  for(const x of [1.12,1.3])softBag(.07,.85,x,1.52,0,0x2f3d2c,'chairs');
  box(1.0,.5,.05,1.52,1.73,-.72,material(0xd9d9d3,.6)).userData.part='table';
  box(.34,.24,.36,1.48,1.58,-.45,material(0xa3271f,.85)).userData.part='recovery';
  {const tub=box(.44,.27,.34,1.55,1.6,.5,material(0x56595a,.7));tub.userData.part='campgear';box(.46,.03,.36,1.55,1.745,.5,material(0x2f3133,.6)).userData.part='campgear';}
  for(const [i,y] of [[0,1.48],[1,1.56]]){const w=box(.3,.07,.2,1.95,y,-.52,material(0xe2b21d,.6));w.rotation.z=i?-.18:.18;w.userData.part='levellers';}
  box(.42,.2,.22,1.55,1.55,.05,material(0x1b1d1c,.6)).userData.part='toolkit';
  for(const x of [-.01,.035])box(.035,.75,.3,x,1.36,.5,material(0x1d5fbf,.5)).userData.part='treds';
  {const b=box(.33,.22,.17,.02,1.09,-.46,material(0x202221,.6));b.userData.part='battery';for(const [z,c] of [[-.5,red],[-.42,blue]])cylinder(.015,.03,.02,1.215,z,c).userData.part='battery';}
  const extinguisher=cylinder(.065,.37,.86,1.58,.75,red);box(.13,.04,.13,.86,1.8,.75,black);
  const beamMat=new THREE.MeshBasicMaterial({color:0xfff4d6,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
  const fogBeamMat=beamMat.clone();fogBeamMat.color.set(0xffb347);
  const beams=new THREE.Group();beams.visible=false;car.add(beams);
  function beam(x,y,z,len,radius,wide,tall,mat=beamMat){const m=new THREE.Mesh(new THREE.ConeGeometry(radius,len,32,1,true),mat);m.rotation.z=-Math.PI/2;m.position.set(x-len/2,y,z);m.scale.set(tall,1,wide);beams.add(m);return m;}
  beam(-2.64,1.56,0,7,1,2.2,.55);beam(-.95,2.42,0,8,1,2,.5);
  for(const s of [-1,1]){beam(-2.32,1.3,s*.72,5,.6,1,.7);beam(-2.62,.99,s*.78,3.5,.5,1.2,.6,fogBeamMat);}
  const spot=new THREE.SpotLight(0xfff4e0,0,24,.55,.6,1);spot.position.set(-2.7,1.8,0);spot.target.position.set(-10,0,0);car.add(spot,spot.target);
  const lightsOpener={key:'lights',label:'Lights',t:0,target:0,speed:2.5,apply(e){
    ledMat.emissiveIntensity=headMat.emissiveIntensity=3*e;fogMat.emissiveIntensity=2.2*e;tailMat.emissiveIntensity=1.6*e;
    beams.visible=e>.01;beamMat.opacity=.09*e;fogBeamMat.opacity=.08*e;spot.intensity=60*e;
    hemi.intensity=1.5-1.2*e;envMats.forEach(m=>{m.envMapIntensity=1-.88*e;});sun.intensity=4-3.6*e;rim.intensity=2-1.6*e;preview.classList.toggle('is-night',e>.5);}};
  openers.push(lightsOpener);barLight.userData.opener=lightsOpener;
  const fairlead=new THREE.Vector3(-2.72,.9-DROP,0), TREE_X=-8.5, PULL=3;
  const rope=new THREE.Mesh(new THREE.CylinderGeometry(.014,.014,1,8),material(0xa9aea8,.8));rope.visible=false;scene.add(rope);
  const hook=box(.12,.07,.06,0,0,0,chrome,scene);hook.visible=false;
  const tree=new THREE.Group();tree.visible=false;scene.add(tree);
  cylinder(.22,3.4,0,1.7,0,material(0x5a4634,.95),tree);cylinder(.235,.14,0,.6,0,material(0x2c2f2d,.9),tree);
  for(const [x,y,z,r] of [[0,3.9,0,1.3],[.5,3.3,.6,.9],[-.4,3.4,-.5,.95]]){const leaf=new THREE.Mesh(new THREE.IcosahedronGeometry(r,1),material(0x4b6443,.9));leaf.position.set(x,y,z);leaf.castShadow=true;tree.add(leaf);}
  box(.3,.26,1.66,-.78,1.5,0,trim);box(.36,.05,1.66,-.74,1.645,0,material(0x1c1e1d,.8));
  const steering=new THREE.Mesh(new THREE.TorusGeometry(.16,.022,10,32),black);steering.position.set(-.56,1.66,-.42);steering.rotation.y=Math.PI/2;steering.rotation.x=-.45;car.add(steering);
  rod([-.62,1.58,-.42],[-.56,1.66,-.42],.025,black);
  const susp=new THREE.Group();car.add(susp);
  const teal=new THREE.MeshStandardMaterial({color:0x1fb2aa,roughness:.32,metalness:.15}),purple=material(0x7434c4,.35,.4),ttSilver=material(0xc5c9cb,.35,.6),ttBlue=material(0x2b3fb8,.35,.4),armMat=material(0x1e201f,.6,.3);
  function springGeo(r,len,turns,wire){const n=turns*20,pts=[];for(let i=0;i<=n;i++){const a=i/20*Math.PI*2;pts.push(new THREE.Vector3(Math.cos(a)*r,len*i/n,Math.sin(a)*r));}return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),n,wire,6,false);}
  const sMesh=(geo,mat,part)=>{const m=new THREE.Mesh(geo,mat);m.castShadow=true;m.userData.part=part;susp.add(m);return m;};
  const uCyl=(r,mat,part)=>sMesh(new THREE.CylinderGeometry(r,r,1,12),mat,part);
  const _up=new THREE.Vector3(0,1,0),_d=new THREE.Vector3(),_v=new THREE.Vector3();
  function spanTo(m,a,b){_d.subVectors(b,a);const L=_d.length()||1e-4;m.position.copy(a).addScaledVector(_d,.5);m.quaternion.setFromUnitVectors(_up,_d.divideScalar(L));m.scale.set(1,L,1);}
  function stretch(m,a,b,L0){_d.subVectors(b,a);const L=_d.length()||1e-4;m.position.copy(a);m.quaternion.setFromUnitVectors(_up,_d.divideScalar(L));m.scale.set(1,L/L0,1);}
  const corners=roadWheels.map((w,k)=>{const front=k<2,s=Math.sign(w.position.z),x=w.position.x,part=front?'suspfront':'susprear',c={k,front,s,x,part};
    if(front){c.L0=.43;c.spring=sMesh(springGeo(.075,.43,6,.016),teal,part);c.body=uCyl(.045,black,part);c.shaft=uCyl(.018,chrome,part);c.collar=uCyl(.088,purple,part);c.hose=uCyl(.011,black,part);
      c.arms=[0,1,2,3].map(()=>uCyl(.022,armMat,part));
      const res=cylinder(.04,.2,x+.3,1.06,s*.6,black);res.rotation.z=Math.PI/2;res.userData.part=part;const cap=cylinder(.043,.03,x+.41,1.06,s*.6,purple);cap.rotation.z=Math.PI/2;cap.userData.part=part;c.res=[x+.2,1.06,s*.6];}
    else{c.L0=.22;c.spring=sMesh(springGeo(.078,.22,4,.017),teal,part);c.body=uCyl(.03,ttSilver,part);c.shaft=uCyl(.012,chrome,part);c.collar=uCyl(.036,ttBlue,part);c.hose=uCyl(.01,ttSilver,part);
      c.arms=[0,1].map(()=>uCyl(.028,armMat,part));
      const res=cylinder(.033,.24,x-.42,.8,s*.6,ttSilver);res.rotation.z=Math.PI/2;res.userData.part=part;c.res=[x-.3,.8,s*.6];}
    return c;});
  const ghostMat=new THREE.MeshStandardMaterial({color:0xaab3b0,roughness:.6,transparent:true,opacity:.16,depthWrite:false});
  let suspView=false;
  function setSuspView(on){suspView=on;roadWheels.forEach(w=>w.traverse(o=>{if(!o.isMesh)return;if(on){if(!o.userData.mat){o.userData.mat=o.material;o.userData.cast=o.castShadow;}o.material=ghostMat;o.castShadow=false;}else if(o.userData.mat){o.material=o.userData.mat;o.castShadow=o.userData.cast;delete o.userData.mat;}}));requestDraw();}
  const bodyPt=(x,y,z,out)=>out.set(x,y,z).applyMatrix4(body.matrix);
  const axleY=(z)=>{const r=roadWheels[2].position.y,l=roadWheels[3].position.y;return (r+l)/2+(z/.9)*(l-r)/2;};
  const A=new THREE.Vector3(),B=new THREE.Vector3(),C=new THREE.Vector3();
  function updateSusp(){body.updateMatrix();
    for(const c of corners){const w=roadWheels[c.k].position,s=c.s,x=c.x;
      if(c.front){A.set(x,w.y-.04,s*.6);bodyPt(x+.04,1.22,s*.5,B);}
      else{A.set(x+.12,axleY(s*.66)-.06,s*.66);bodyPt(x-.06,1.02,s*.64,B);}
      _v.subVectors(B,A).normalize();
      C.copy(A).addScaledVector(_v,c.front?.26:.24);spanTo(c.body,A,C);spanTo(c.shaft,C,B);
      const collarAt=A.clone().addScaledVector(_v,c.front?.16:.2);spanTo(c.collar,collarAt,collarAt.clone().addScaledVector(_v,.03));
      if(c.front)stretch(c.spring,collarAt.clone().addScaledVector(_v,.03),B,c.L0);
      else{const y0=axleY(s*.52)+.03;stretch(c.spring,new THREE.Vector3(x,y0,s*.52),bodyPt(x,.86,s*.52,new THREE.Vector3()),c.L0);}
      spanTo(c.hose,bodyPt(...c.res,new THREE.Vector3()),A.clone().addScaledVector(_v,.12));
      if(c.front){const hubLo=new THREE.Vector3(x,w.y-.1,s*.72),hubHi=new THREE.Vector3(x,w.y+.13,s*.7);
        spanTo(c.arms[0],hubLo,bodyPt(x-.24,.66,s*.4,new THREE.Vector3()));spanTo(c.arms[1],hubLo,bodyPt(x+.2,.66,s*.4,new THREE.Vector3()));
        spanTo(c.arms[2],hubHi,bodyPt(x-.16,.98,s*.45,new THREE.Vector3()));spanTo(c.arms[3],hubHi,bodyPt(x+.12,.98,s*.45,new THREE.Vector3()));}
      else{spanTo(c.arms[0],new THREE.Vector3(x,axleY(s*.5)-.1,s*.5),bodyPt(x-.95,.64,s*.42,new THREE.Vector3()));
        spanTo(c.arms[1],new THREE.Vector3(x,axleY(s*.25)+.11,s*.25),bodyPt(x-.7,.78,s*.32,new THREE.Vector3()));}}
    susp.updateMatrixWorld(true);}
  scene.onBeforeRender=()=>{if(body)updateSusp();};
  const body=new THREE.Group();for(const c of [...car.children])if(!roadWheels.includes(c)&&!axles.includes(c)&&c!==susp)body.add(c);body.position.y=-DROP;car.add(body);
  car.traverse(o=>{const m=o.material;if(m?.isMeshStandardMaterial&&!envMats.has(m)){m.envMap=envMap;envMats.add(m);}});
  updateSusp();
  return { car, body, roadWheels, sun, hemi, rim, envMats };
}
