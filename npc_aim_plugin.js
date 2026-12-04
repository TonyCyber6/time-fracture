(function installNpcAimUpgrade(){
  'use strict';
  // Keep the story rigs and scripted motion intact; replace only the visible cast.
  const cast=[
    {actor:hunter,id:'hunter',height:2.78,skin:0xa87956,hair:0x2c2119,top:0x72543b,legs:0x594332,trim:0x98774e,kind:'hunter'},
    {actor:scholar,id:'scholar',height:2.71,skin:0xc8a58b,hair:0x77716a,top:0x69614f,legs:0x494238,trim:0xb1a17c,kind:'scholar'},
    {actor:castleGuard,id:'guard',height:2.89,skin:0xc59e80,hair:0x372c23,top:0x596069,legs:0x42474b,trim:0x9aa2a6,kind:'guard',helmet:guardHelm},
    {actor:radioOperator,id:'radioOperator',height:2.75,skin:0xc39d80,hair:0x403026,top:0x505940,legs:0x53583f,trim:0x8a8b62,kind:'operator',helmet:warHelmet}
  ];
  const npcState=[];
  function tintNpc(model,c){
    model.traverse(o=>{
      if(!o.isMesh)return;
      o.frustumCulled=false;o.castShadow=true;o.receiveShadow=false;
      const wasArray=Array.isArray(o.material);
      const mats=(wasArray?o.material:[o.material]).map(original=>{
        const m=original.clone(),n=(m.name||'').toLowerCase(),part=(o.name||'').toLowerCase();
        let color;
        if(/skin/.test(n))color=c.skin;
        else if(/hair|eyebrow|beard/.test(n))color=c.hair;
        else if(/eye|teeth/.test(n))color=null;
        else if(/legs|feet|shoe|pants/.test(part))color=/feet|shoe/.test(part)?0x302c25:c.legs;
        else if(/white|yellow|lightblue|red_dark/.test(n))color=c.trim;
        else color=c.top;
        if(color!==null&&m.color)m.color.setHex(color);
        if('roughness' in m)m.roughness=.88;
        if('metalness' in m)m.metalness=0;
        return m;
      });
      o.material=wasArray?mats:mats[0];
      o.userData.action=c.id;
    });
  }
  function decorate(c,model,bounds){
    const actor=c.actor,h=c.height;
    const mat=(color,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness:.85,metalness});
    const add=(geo,color,x,y,z,metal=0)=>{
      const mesh=new THREE.Mesh(geo,mat(color,metal));mesh.position.set(x,y,z);
      mesh.castShadow=true;mesh.userData.action=c.id;actor.add(mesh);clickable.push(mesh);return mesh;
    };
    // Era-specific silhouette details over the skin-weighted outfit.
    if(c.kind==='hunter'||c.kind==='scholar'){
      const robe=add(new THREE.CylinderGeometry(c.kind==='scholar'?.31:.29,c.kind==='scholar'?.43:.35,c.kind==='scholar'?.52:.34,24,1,true),c.top,0,h*.435,0);
      robe.scale.z=.78;robe.material.side=THREE.DoubleSide;
      const belt=add(new THREE.CylinderGeometry(.326,.326,.075,24),0x493323,0,h*.51,0);belt.scale.z=.8;
      add(new THREE.BoxGeometry(.105,.085,.034),c.trim,0,h*.51,.272);
      if(c.kind==='hunter'){
        const strap=add(new THREE.BoxGeometry(.078,.73,.035),0x98744c,-.04,h*.65,.25);strap.rotation.z=-.53;
        add(new THREE.SphereGeometry(.15,16,12),0x8c6944,-.32,h*.47,.02).scale.set(.7,1.1,.6);
      }
    }
    if(c.kind==='guard'){
      const chest=add(new THREE.SphereGeometry(1,22,14),0x777f86,0,h*.65,.13,.48);
      chest.scale.set(.35,.39,.19);
      for(const x of [-.37,.37])add(new THREE.SphereGeometry(1,16,12),0x858e95,x,h*.75,0,.45).scale.set(.19,.17,.19);
      const belt=add(new THREE.CylinderGeometry(.335,.335,.08,24),0x3c3027,0,h*.49,0);belt.scale.z=.8;
    }
    if(c.kind==='operator'){
      for(const x of [-.17,.17])add(new THREE.BoxGeometry(.19,.19,.045),0x626c4a,x,h*.63,.255);
      const belt=add(new THREE.CylinderGeometry(.32,.32,.085,24),0x383c2d,0,h*.49,0);belt.scale.z=.8;
      add(new THREE.BoxGeometry(.105,.07,.035),0x8b825b,0,h*.49,.27,.18);
      headphoneHeadband.position.y=h-.04;headphoneHeadband.scale.setScalar(.77);
    }
    if(c.helmet){
      c.helmet.position.y=h-.07;
      c.helmet.scale.set(.86,.46,.88);
      c.helmet.visible=true;
    }
    if(c.kind==='scholar')scholarBook.position.set(-.38,h*.46,-.32);
    if(c.kind==='guard')guardSpear.position.y=1.48;
  }
  // Use the imported rig's real wrist as the grip, and join shaft and point
  // into a single rigid prop. No separate spearhead or root-space floating pole.
  function buildHeldSpear(c,model){
    if(c.kind!=='hunter'&&c.kind!=='guard')return null;
    const bones={};model.traverse(o=>{if(o.isBone)bones[o.name.replace(/[^a-z0-9]/gi,'').toLowerCase()]=o;});
    const wrist=bones.wristr||bones.righthand||bones.handr;
    const forearm=bones.lowerarmr||bones.rightforearm||bones.forearmr;
    if(!wrist){console.warn('Spear wrist unavailable',c.id);return null;}
    const shaft=c.kind==='hunter'?spear:guardSpear;
    const point=c.kind==='hunter'?spearhead:guardPoint;
    const group=new THREE.Group();group.name='TF_HeldSpear_'+c.id;c.actor.add(group);
    group.add(shaft,point);
    shaft.rotation.set(0,0,0);shaft.scale.set(1,2.25/2.9,1);
    shaft.position.set(0,.17,0);
    point.rotation.set(0,0,0);point.position.set(0,.17+1.125+(c.kind==='hunter'?.46:.38)/2-.025,0);
    shaft.visible=point.visible=true;
    // A lash collar overlaps both meshes to make the join read as one weapon.
    const collar=new THREE.Mesh(new THREE.CylinderGeometry(.057,.057,.11,10),new THREE.MeshStandardMaterial({color:0x503c29,roughness:.94}));
    collar.position.y=.17+1.125-.035;group.add(collar);collar.castShadow=true;
    const fingers=['index','middle','ring','pinky','little','thumb'].flatMap(name=>[1,2,3].map(i=>bones[name+i+'r']).filter(Boolean));
    const upper=bones.upperarmr||bones.rightarm;
    return {group,wrist,forearm,upper,bones,rest:[upper,forearm,wrist,...fingers].filter(Boolean).map(b=>[b,b.quaternion.clone()]),fingers};
  }
  const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
  const Y=V(0,1,0);
  function boneAim(b,child,desired){
    if(!b||!child||desired.lengthSq()<1e-8)return;
    const from=child.getWorldPosition(V()).sub(b.getWorldPosition(V()));
    tfBoneDelta(b,from,desired.clone());b.updateWorldMatrix(true,true);
  }
  function restoreGrip(n){
    if(n.heldSpear)for(const [b,q] of n.heldSpear.rest)b.quaternion.copy(q);
  }
  function updateHeldSpear(n){
    const h=n.heldSpear;if(!h)return;
    const a=n.c.actor, w=h.wrist, b=h.bones;
    a.updateWorldMatrix(true,true);
    if(h.upper&&h.forearm){
      // Bend the actual arm into a stable carrying pose; keep the other arm animated.
      const shoulder=h.upper.getWorldPosition(V());
      const origin=a.getWorldPosition(V());
      const side=V(1,0,0).transformDirection(a.matrixWorld);
      const forward=V(0,0,1).transformDirection(a.matrixWorld);
      const sign=Math.sign(shoulder.clone().sub(origin).dot(side))||-1;
      const elbow=h.forearm.getWorldPosition(V()),wp=w.getWorldPosition(V());
      const len1=shoulder.distanceTo(elbow),len2=elbow.distanceTo(wp);
      if(len1>.04&&len2>.04){
        const reach=shoulder.clone().addScaledVector(side,sign*.08).addScaledVector(forward,.37).addScaledVector(Y,-.39);
        const d=reach.clone().sub(shoulder),len=Math.max(.06,Math.min(d.length(),len1+len2-.015)),dir=d.normalize();
        const along=(len*len+len1*len1-len2*len2)/(2*len);
        const pole=Y.clone().negate().addScaledVector(side,sign*.5);
        pole.addScaledVector(dir,-pole.dot(dir)).normalize();
        const elbowGoal=shoulder.clone().addScaledVector(dir,along).addScaledVector(pole,Math.sqrt(Math.max(0,len1*len1-along*along)));
        const wristGoal=shoulder.clone().addScaledVector(dir,len);
        boneAim(h.upper,h.forearm,elbowGoal.sub(shoulder));
        boneAim(h.forearm,w,wristGoal.sub(h.forearm.getWorldPosition(V())));
      }
    }
    const middle=b.middle1r,thumb=b.thumb1r||b.thumb2r;
    let wp=w.getWorldPosition(V()),grip=wp.clone();
    if(middle){
      // The hand extends forward, with its thumb above the curled fingers.
      const forward=V(0,0,1).transformDirection(a.matrixWorld);
      const handDir=forward.clone().addScaledVector(Y,.04).normalize();
      boneAim(w,middle,handDir);
      wp=w.getWorldPosition(V());
      const knuckle=middle.getWorldPosition(V());
      const axis=knuckle.clone().sub(wp).normalize();
      if(thumb){
        const across=thumb.getWorldPosition(V()).sub(wp);
        across.addScaledVector(axis,-across.dot(axis)).normalize();
        const up=Y.clone().addScaledVector(axis,-Y.dot(axis)).normalize();
        if(across.lengthSq()>.1&&up.lengthSq()>.1){
          const roll=Math.atan2(axis.dot(across.clone().cross(up)),across.dot(up));
          w.rotateOnAxis(axis.clone().applyQuaternion(w.getWorldQuaternion(new THREE.Quaternion()).invert()),roll);
          w.updateWorldMatrix(true,true);
        }
      }
      const palmLen=wp.distanceTo(middle.getWorldPosition(V()));
      const thumbSide=thumb?thumb.getWorldPosition(V()).sub(wp):Y.clone();
      thumbSide.addScaledVector(axis,-thumbSide.dot(axis)).normalize();
      const palmNormal=axis.clone().cross(thumbSide).normalize();
      // Shaft center lies just inside the fingers, not in front of an open hand.
      grip=middle.getWorldPosition(V()).addScaledVector(axis,Math.max(.025,palmLen*.30)).addScaledVector(palmNormal,Math.max(.030,palmLen*.30));
      for(const name of ['index','middle','ring','pinky','little']){
        const one=b[name+'1r'],two=b[name+'2r'],three=b[name+'3r'];
        if(!one||!two)continue;
        boneAim(one,two,axis.clone().multiplyScalar(.74).addScaledVector(palmNormal,.67));
        if(three){
          boneAim(two,three,palmNormal.clone().addScaledVector(axis,-.42));
          const tip=three.children.find(x=>x.isBone);
          if(tip)boneAim(three,tip,axis.clone().negate().addScaledVector(palmNormal,.15));
        }
      }
      if(thumb&&b.thumb2r&&thumb!==b.thumb2r){
        boneAim(thumb,b.thumb2r,axis.clone().addScaledVector(palmNormal,.45).addScaledVector(Y,-.3));
        if(b.thumb3r)boneAim(b.thumb2r,b.thumb3r,grip.clone().sub(b.thumb2r.getWorldPosition(V())));
      }
    }else if(h.forearm){
      grip.addScaledVector(wp.clone().sub(h.forearm.getWorldPosition(V())).normalize(),.07);
    }
    h.group.position.copy(a.worldToLocal(grip));
    h.group.rotation.set(0,0,0);
  }
  function installCastModel(gltf,c){
    const model=gltf.scene;
    const bounds=new THREE.Box3().setFromObject(model);
    const size=bounds.getSize(new THREE.Vector3());
    if(!Number.isFinite(size.y)||size.y<.1||!model.getObjectByProperty('isSkinnedMesh',true))throw Error('Missing skeletal NPC');
    const k=c.height/size.y;
    model.scale.multiplyScalar(k);
    model.position.set(-(bounds.min.x+size.x*.5)*k,-bounds.min.y*k,-(bounds.min.z+size.z*.5)*k);
    model.name='TF_NPC_'+c.id;
    tintNpc(model,c);
    const old=[];
    // Preserve separately attached period props: helmet, spear, book, headset.
    for(const node of c.actor.children){
      if(node.isGroup)node.traverse(o=>{if(o.isMesh)old.push(o)});
    }
    c.actor.add(model);
    decorate(c,model,bounds);
    old.forEach(o=>o.visible=false);
    model.traverse(o=>{if(o.isMesh)clickable.push(o)});
    const mixer=new THREE.AnimationMixer(model),actions={};
    for(const clip of gltf.animations)actions[clip.name]=mixer.clipAction(clip);
    const idle=actions.Idle||Object.values(actions)[0];
    if(idle)idle.play();
    const n={c,model,mixer,actions,current:idle,last:c.actor.position.clone(),wasVisible:false,heldSpear:buildHeldSpear(c,model)};
    npcState.push(n);mixer.update(0);updateHeldSpear(n);
  }
  function castLoad(tries=0){
    if(typeof TFGLTF==='undefined'||!TFGLTF.GLTFLoader){
      if(tries<100)setTimeout(()=>castLoad(tries+1),100);
      return;
    }
    // Existing, locally hosted Quaternius CC0 asset (same rig family as hero).
    // Each parse gets its own bones and animation mixer.
    const loader=new TFGLTF.GLTFLoader();
    fetch('./assets/characters/casual_2.glb').then(r=>{
      if(!r.ok)throw Error('NPC asset HTTP '+r.status);return r.arrayBuffer();
    }).then(buffer=>{
      for(const c of cast)loader.parse(buffer.slice(0),'./assets/characters/',gltf=>{
        try{installCastModel(gltf,c)}catch(e){console.warn('NPC retained original model:',c.id,e)}
      },e=>console.warn('NPC retained original model:',c.id,e));
    }).catch(e=>console.warn('NPC model upgrade unavailable; original cast retained',e));
  }
  castLoad();
  function updateCast(dt){
    for(const n of npcState){
      const a=n.c.actor;
      if(!tfFpsVisibleObject(a)){n.wasVisible=false;continue;}
      const moving=n.wasVisible&&a.position.distanceToSquared(n.last)>.000008;
      n.last.copy(a.position);n.wasVisible=true;
      const next=(moving?n.actions.Walk:null)||n.actions.Idle||n.current;
      if(next&&next!==n.current){
        if(n.current)n.current.fadeOut(.18);
        next.reset().fadeIn(.18).play();n.current=next;
      }
      restoreGrip(n);n.mixer.update(Math.max(0,Math.min(.06,dt)));
    }
  }
  // All desktop exploration interaction routes share one central, forward ray.
  // Existing range conditions and puzzle progression remain authoritative.
  const aimRay=new THREE.Raycaster(),center=new THREE.Vector2(0,0);
  const aimBox=new THREE.Box3(),aimMin=new THREE.Vector3(),aimMax=new THREE.Vector3(),aimHit=new THREE.Vector3();
  const aimWorld=new THREE.Vector3();
  const shapes={
    desk:[0,1.25,0,1.1,.85,.7],window:[0,2.35,-.6,1.1,1.05,.35],
    shelf:[.55,1.7,0,.5,1.5,1.05],bed:[0,.45,0,1.0,.55,1.2],
    homeCouch:[0,.85,0,1.35,.85,.8],homeDesk:[0,1.1,-.5,1.1,.9,1.0],
    homePosters:[0,2.15,-.9,1.55,1.05,.55],homeBed:[0,.65,0,1.1,.65,1.3],
    openingBox:[.72,.32,-.1,.8,.35,.75],
    homeTv:[-1.42,1.92,-1.44,1.10,.66,.25],
    homeWatch:[0,1.2,0,.28,.24,.28],
    ch1Guitars:[0,.95,0,.65,1.0,.65],ch1Figures:[0,1.35,0,.55,.68,.5],ch1Window:[0,2.1,-.1,1.05,.85,.3],
    painting:[.5,2.85,-1.55,3.5,1.7,.38],camp:[-.5,.65,-.1,1.7,.75,1.45],
    puzzle:[0,1.45,0,1.0,1.35,1.1],watch:[0,.65,0,.36,.43,.36],
    hunter:[0,1.4,0,.52,1.4,.55],guard:[0,1.4,0,.52,1.45,.55],scholar:[0,1.35,0,.52,1.4,.55],
    radioOperator:[0,1.4,0,.52,1.4,.55],
    hall:[0,2.1,0,1.0,1.1,.6],scroll:[-.60,1.4,0,.65,.25,.45],
    cipher:[0,2.1,-.45,1.45,1.15,.65],storage:[0,1.5,0,.85,1.2,.8],
    chest:[-.75,1.0,0,.9,1.05,.8],
    frequency:[0,1.32,0,.40,.19,.30],radio:[0,1.84,-.2,1,.52,.35],
    routeMap:[-1,2.78,-1.61,1.93,1.26,.22],patch:[0,1.66,-1.05,2.0,1.31,.43],
    watchCase:[0,.75,0,.74,.6,.52],echo:[0,1.6,0,.8,1.5,.8],
    optics:[0,1.5,0,1.2,.9,.65],synchronizer:[0,1.15,0,1.15,.8,.6],
    watchgate:[0,1.15,0,.85,1.15,.85],warExit:[0,1.15,0,.85,1.15,.85],
    futureExit:[0,.22,0,1.15,.32,1.15],fracture:[0,2.3,.95,1.45,2.3,.8]
  };
  const fracture={id:'fracture',label:'Approach time fracture',pos:new THREE.Vector3(0,0,10.5),range:4,fn:()=>escapeChoice()};
  function aimTargets(){
    const targets=activeTargets();
    return state==='explore'&&solved?targets.concat(fracture):targets;
  }
  function aimProxy(t){
    const s=shapes[t.id]||(t.id.startsWith('archive')?[0,2.25,0,1.0,1.0,.45]:[0,1.3,0,.75,.8,.65]);
    let x=t.pos.x+s[0],y=t.pos.y+s[1],z=t.pos.z+s[2];
    if(t.id==='homeWatch'){
      homeWatch.getWorldPosition(aimWorld);x=aimWorld.x;y=aimWorld.y;z=aimWorld.z;
    }
    if(t.id==='homeTv'){
      homeTvScreen.getWorldPosition(aimWorld);x=aimWorld.x;y=aimWorld.y;z=aimWorld.z;
    }
    aimMin.set(x-s[3],y-s[4],z-s[5]);aimMax.set(x+s[3],y+s[4],z+s[5]);aimBox.set(aimMin,aimMax);
    if(!aimRay.ray.intersectBox(aimBox,aimHit))return Infinity;
    const distance=aimRay.ray.origin.distanceTo(aimHit);
    // Never activate a region around the camera if the player is looking away.
    aimWorld.set(x,y,z).sub(aimRay.ray.origin);
    if(aimWorld.dot(aimRay.ray.direction)<=.02)return Infinity;
    return distance<=t.range+2.3?distance:Infinity;
  }
  function aimedTarget(){
    if(!tfFpsExploring()||document.body.classList.contains('cinematic'))return null;
    playerCamera();camera.updateMatrixWorld(true);
    aimRay.setFromCamera(center,camera);
    const near=aimTargets().filter(t=>player.distanceTo(t.pos)<=t.range);
    if(!near.length)return null;
    const byId=new Map(near.map(t=>[t.id,t]));
    const relevant=clickable.filter(o=>byId.has(o.userData.action)&&tfFpsVisibleObject(o));
    const hits=aimRay.intersectObjects(relevant,false);
    let best=null,dist=Infinity;
    for(const hit of hits){
      const t=byId.get(hit.object.userData.action);
      if(t&&hit.distance<=t.range+2.3){best=t;dist=hit.distance;break;}
    }
    // Narrow target volumes cover untagged models, including the under-bed box,
    // mural, camp, and portal. The ray must actually cross the volume.
    for(const t of near){
      const d=aimProxy(t);
      if(!Number.isFinite(d))continue;
      if(t.id==='openingBox'&&pitch<-.12&&(best===null||best.id==='homeBed')){best=t;dist=d;continue;}
      if(t.id==='homeWatch'&&d<dist+.25){best=t;dist=d;continue;}
      if(d<dist&&(best===null||!hits.length||d<dist-.25)){best=t;dist=d;}
    }
    return best;
  }
  const originalRefresh=refreshActions;
  const originalFpsInteract=tfFpsInteract;
  refreshActions=function(){
    if(!tfFpsDesktop)return originalRefresh();
    const a=$('actions');
    if(!tfFpsExploring()){nearbyAction=null;nearbyId='';a.innerHTML='';tfFpsDot.classList.remove('tfAimReady');return;}
    const candidate=aimedTarget(),id=state+':aim:'+(candidate?.id||'');
    nearbyAction=candidate;
    tfFpsDot.classList.toggle('tfAimReady',!!candidate);
    if(nearbyId===id)return;
    nearbyId=id;a.innerHTML='';
    if(candidate){
      const b=document.createElement('button');
      b.textContent=promptFor(candidate);
      b.onclick=()=>{const now=aimedTarget();if(now&&now.id===candidate.id)now.fn();};
      a.appendChild(b);
    }
  };
  tfFpsInteract=function(){
    if(!tfFpsDesktop)return originalFpsInteract();
    const t=aimedTarget();if(t)t.fn();
  };
  // Capture E before the original proximity-only keyboard listener.
  // Leave the watch pickup cinematic and puzzle shortcuts untouched.
  window.addEventListener('keydown',e=>{
    if(!tfFpsDesktop||e.key.toLowerCase()!=='e'||!tfFpsExploring())return;
    e.preventDefault();e.stopImmediatePropagation();
    if(!e.repeat)tfFpsInteract();
  },true);
  const style=document.createElement('style');
  style.textContent='#caveProgress,#objective{display:none!important} #tfFpsDot.tfAimReady{background:#b9ffcc;border-color:#b9ffcc;box-shadow:0 0 0 2px #08111bc9,0 0 9px #9bf9b5}';
  document.head.appendChild(style);
  const oldUpdate=update;
  update=function(dt,t,cinematicDt=dt){
    updateCast(cinematicDt);
    const result=oldUpdate(dt,t,cinematicDt);

    if(tfFpsExploring()&&tfFpsDesktop){
      if(!update._lastAim||performance.now()-update._lastAim>75){update._lastAim=performance.now();refreshActions();}
      const hint=$('hint');
      if(hint&&!hint.textContent.includes('Aim crosshair'))hint.textContent='WASD — Move · Mouse — Look · Aim crosshair at a nearby object · E / click — Interact';
    }else tfFpsDot.classList.remove('tfAimReady');
    return result;
  };
  // Render the posed skeleton and its attached spear in the same frame.
  const priorRender=renderer.render.bind(renderer);
  renderer.render=function(sc,cam){
    for(const n of npcState)if(n.heldSpear&&tfFpsVisibleObject(n.c.actor))updateHeldSpear(n);
    return priorRender(sc,cam);
  };

  // The first campsite visit triggers the hunter; all subsequent visits are safe.
  const firstCamp=inspectCamp;
  inspectCamp=function(){
    if(metHunter){toast('The campfire is still burning.');return;}
    return firstCamp();
  };
  const campTarget=caveTargets.find(t=>t.id==='camp');
  if(campTarget)campTarget.fn=inspectCamp;

  // The seals are cylinders whose local Y axis points toward the viewer.
  // Rotate around that axis instead of the world/local Z Euler component.
  const plateBase=new THREE.Quaternion().setFromAxisAngle(V(1,0,0),Math.PI/2);
  const sealSpin=new THREE.Quaternion();
  for(const f of sealFaces){
    for(const k of [0,1,2]){
      const theta=k*Math.PI*2/3;
      const notch=new THREE.Mesh(new THREE.BoxGeometry(.065,.04,.10),new THREE.MeshStandardMaterial({color:0x6d5530,roughness:.75,metalness:.4}));
      notch.position.set(Math.cos(theta)*.355,.087,Math.sin(theta)*.355);
      notch.rotation.y=-theta;f.plate.add(notch);
    }
  }
  const caveAnimate=animateCaveSet;
  animateCaveSet=function(t,dt){
    caveAnimate(t,dt);
    for(const f of sealFaces){
      sealSpin.setFromAxisAngle(Y,f.rot);
      f.plate.quaternion.copy(plateBase).multiply(sealSpin);
      f.inset.quaternion.copy(plateBase).multiply(sealSpin);
      f.text.rotation.set(0,0,0);
      f.text.position.z=-3.485;
    }
    if(relic.visible){
      relic.position.set(7,3.04+.025*Math.sin(t*2.2),-3.23);
      relic.rotation.set(.04,.18*Math.sin(t*.9),-.12);
      relicLight.intensity=.65;
    }
  };

  // Replace the abstract diamond and ring with a broken sector of the
  // original brass watch: curved case, ivory dial, marks, and exposed gear.
  relicBody.visible=false;relicFrame.visible=false;
  const brass=antique.clone(),ivory=watchDial.material.clone();
  const dark=new THREE.MeshStandardMaterial({color:0x443a2c,roughness:.65,metalness:.35});
  const edgeMat=new THREE.MeshStandardMaterial({color:0x73552b,roughness:.62,metalness:.68});
  const rOuter=.275, rInner=.225, a0=-.63,a1=1.78;
  function shardShape(radius){
    const sh=new THREE.Shape();sh.moveTo(Math.cos(a0)*radius,Math.sin(a0)*radius);
    sh.absarc(0,0,radius,a0,a1,false);
    sh.lineTo(-.055,.114);sh.lineTo(.014,.074);sh.lineTo(-.018,.025);
    sh.lineTo(.074,-.026);sh.lineTo(.042,-.081);sh.lineTo(.123,-.097);
    sh.closePath();return sh;
  }
  function shardMesh(shape,depth,mat,z){
    const mesh=new THREE.Mesh(new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:false,curveSegments:36}),mat);
    mesh.position.z=z;mesh.castShadow=true;relic.add(mesh);return mesh;
  }
  shardMesh(shardShape(rOuter),.045,brass,-.036);
  shardMesh(shardShape(rInner),.012,ivory,.010);
  const rimShape=new THREE.Shape();
  rimShape.moveTo(rOuter*Math.cos(a0),rOuter*Math.sin(a0));rimShape.absarc(0,0,rOuter,a0,a1,false);
  rimShape.lineTo(rInner*Math.cos(a1),rInner*Math.sin(a1));rimShape.absarc(0,0,rInner,a1,a0,true);rimShape.closePath();
  shardMesh(rimShape,.018,edgeMat,.013);
  for(let i=0;i<12;i++){
    const ang=Math.PI/2-i*Math.PI/6;if(ang<a0+.08||ang>a1-.08)continue;
    const mark=new THREE.Mesh(new THREE.BoxGeometry(.012,.035,.009),dark);
    mark.position.set(.190*Math.cos(ang),.190*Math.sin(ang),.029);mark.rotation.z=ang-Math.PI/2;relic.add(mark);
  }
  const gear=new THREE.Group();gear.position.set(-.014,.061,-.020);relic.add(gear);
  const cog=new THREE.Mesh(new THREE.CylinderGeometry(.078,.078,.018,24),edgeMat);cog.rotation.x=Math.PI/2;gear.add(cog);
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6, tooth=new THREE.Mesh(new THREE.BoxGeometry(.026,.021,.019),brass);
    tooth.position.set(.082*Math.cos(a),.082*Math.sin(a),0);tooth.rotation.z=a;gear.add(tooth);
  }
  const hub=new THREE.Mesh(new THREE.TorusGeometry(.031,.008,8,18),brass);hub.position.z=-.015;gear.add(hub);
  const crackPts=[V(.16,.18,.025),V(.115,.14,.025),V(.13,.103,.025),V(.07,.075,.025),V(.08,.039,.025)];
  relic.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(crackPts),new THREE.LineBasicMaterial({color:0x3b3028})));
  relic.scale.setScalar(1.13);

  // Keep the existing story and solution, but reveal the fragment from the
  // open side of the console, with the final dialogue framed above its edge.
  const priorSolve=solvePuzzle;
  solvePuzzle=function(){
    const priorFilm=film;
    film=function(shots,duration,done,motion){
      return priorFilm([
        pose(8.45,3.8,-.45,7,2.55,-3.55),
        pose(7.55,3.55,-1.55,7,3.03,-3.23),
        pose(7.35,3.18,-2.02,7.05,3.05,-3.23),
        pose(7.10,3.14,-2.23,7.07,3.09,-3.23)
      ],duration,done,motion);
    };
    try{return priorSolve();}finally{film=priorFilm;}
  };
  $('puzzleCheck').onclick=solvePuzzle;
  window.TIME_FRACTURE_NPC_AIM=()=>({cast:npcState.map(n=>n.c.id),target:tfFpsExploring()?aimedTarget()?.id||null:null,desktop:tfFpsDesktop});
})();
