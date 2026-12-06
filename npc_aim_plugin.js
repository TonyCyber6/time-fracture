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
        if(c.kind==='guard' && color!==null && !/skin|hair|eyebrow|beard/.test(n)){m.color.setHex(/feet|shoe/.test(part)?0x424a50:/legs|pants/.test(part)?0x707980:0x98a4ad);m.roughness=.43;m.metalness=.72;}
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
    // Keep the skin-weighted outfit continuous at the waist. The former
    // root-space cylinder belts and skirts intersected the animated pelvis.
    // No independent torso or waist geometry; retain the period colors.
    if(c.kind==='operator')headphoneHeadband.visible=false;
    if(c.helmet){
      c.helmet.visible=false;
      const headBones=[];model.traverse(o=>{if(o.isBone&&/^(head|head01|mixamorighead)$/i.test(o.name.replace(/[^a-z0-9]/gi,'')))headBones.push(o);});
      const head=headBones[0];
      if(head){
        actor.updateWorldMatrix(true,true);
        const center=actor.worldToLocal(head.getWorldPosition(new THREE.Vector3()));
        const cap=new THREE.Group();actor.add(cap);cap.position.set(center.x,h-.15,center.z);
        const steel=mat(c.kind==='guard'?0x89949d:0x545b3b,c.kind==='guard'?.72:.05);
        const dome=new THREE.Mesh(new THREE.SphereGeometry(.235,24,14,0,Math.PI*2,0,Math.PI*.53),steel);dome.scale.set(1,.84,1.04);cap.add(dome);
        const rim=new THREE.Mesh(new THREE.TorusGeometry(.235,.018,8,28),steel);rim.rotation.x=Math.PI/2;rim.scale.y=1.04;cap.add(rim);
        if(c.kind==='guard'){
          const nasal=new THREE.Mesh(new THREE.BoxGeometry(.052,.17,.038),steel);nasal.position.set(0,-.065,.239);cap.add(nasal);
          for(const side of [-1,1]){const cheek=new THREE.Mesh(new THREE.BoxGeometry(.055,.16,.16),steel);cheek.position.set(side*.207,-.075,.035);cap.add(cheek);}
        }
        actor.updateWorldMatrix(true,true);head.attach(cap);
        cap.traverse(o=>{if(o.isMesh){o.castShadow=true;o.userData.action=c.id;clickable.push(o);}});
      }
    }
    // The old decorative book is not held by the replacement rig. The library scroll and manuscript remain unchanged.
    if(c.kind==='scholar')scholarBook.visible=false;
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
    // Fixed carry pose is applied after the mixer; do not reset it before animation.
  }
  function updateHeldSpear(n){
    const h=n.heldSpear;if(!h)return;
    const a=n.c.actor, w=h.wrist, b=h.bones;
    // Solve the carry pose once from the initial neutral skeleton. Animation
    // never drives the held arm or fingers afterwards, and the spear is rigid
    // in wrist-local coordinates. No iterative IK on a live animated hand.
    if(h.fixedGrip){
      for(const [bone,q] of h.fixedGrip)bone.quaternion.copy(q);
      a.updateWorldMatrix(true,true);
      return;
    }
    if(n.actions.Idle_Sword&&b.middle2r&&b.middle3r&&b.middle4r&&b.index2r&&b.pinky2r){
      // Sample the rig's authored closed weapon grip. Finger 1 is a
      // palm helper; finger 2 is the actual knuckle.
      const carry=n.actions.Idle_Sword,old=n.current;
      n.mixer.stopAllAction();
      carry.reset().setEffectiveWeight(1).setEffectiveTimeScale(1).play();
      carry.time=Math.min(.22,carry.getClip().duration*.25);
      n.mixer.update(0);a.updateWorldMatrix(true,true);
      h.fixedGrip=h.rest.map(([bone])=>[bone,bone.quaternion.clone()]);
      const knuckle=b.middle2r.getWorldPosition(V()),tip=b.middle4r.getWorldPosition(V());
      const center=knuckle.clone().lerp(tip,.52).lerp(b.middle3r.getWorldPosition(V()),.12);
      const axis=b.index2r.getWorldPosition(V()).sub(b.pinky2r.getWorldPosition(V())).normalize();
      if(axis.dot(Y)<0)axis.negate();
      h.group.position.copy(a.worldToLocal(center));
      h.group.quaternion.copy(a.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(new THREE.Quaternion().setFromUnitVectors(Y,axis)));
      a.updateWorldMatrix(true,true);w.attach(h.group);
      n.mixer.stopAllAction();
      if(old)old.reset().setEffectiveWeight(1).play();
      n.mixer.update(0);
      for(const [bone,q] of h.fixedGrip)bone.quaternion.copy(q);
      a.updateWorldMatrix(true,true);
      h.authoredGrip=true;
      return;
    }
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
    a.updateWorldMatrix(true,true);
    w.attach(h.group);
    h.fixedGrip=h.rest.map(([bone])=>[bone,bone.quaternion.clone()]);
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
    watchgate:[0,1.10,0,.49,1.0,.43],warExit:[0,1.03,0,.43,.80,.38],
    futureExit:[0,.22,0,1.15,.32,1.15],fracture:[0,1.95,.7,1.55,1.85,.45]
  };
  const fracture={id:'fracture',label:'Approach time fracture',pos:new THREE.Vector3(0,0,7.5),range:3.4,fn:()=>escapeChoice()};
  function aimTargets(){
    const targets=activeTargets().filter(t=>t.id!=='watch');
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

  // The original watch disappears at the first fracture. Reconstruct it from
  // four complementary brass-and-ivory sectors, each found in a different era.
  watchGroup.visible=false;
  const groundWatchTarget=caveTargets.findIndex(t=>t.id==='watch');
  if(groundWatchTarget>=0)caveTargets.splice(groundWatchTarget,1);
  const priorSetWorld=setWorld;
  setWorld=function(...args){const result=priorSetWorld(...args);watchGroup.visible=false;return result;};
  rift.position.set(0,1.95,8.2);
  rescueRocks.position.z=7.5;
  portalSurface.material.opacity=.63;
  const brass=antique.clone(),ivory=watchDial.material.clone();
  const dark=new THREE.MeshStandardMaterial({color:0x443a2c,roughness:.65,metalness:.35});
  const edgeMat=new THREE.MeshStandardMaterial({color:0x73552b,roughness:.62,metalness:.68});
  const quarterAngles=[Math.PI/2,0,-Math.PI/2,-Math.PI];
  // Shared jagged seams: successive sectors form the same circular watch.
  function seam(a,r){
    return [[0,0],[.20,.012],[.39,-.021],[.57,.017],[.76,-.012],[1,0]].map(([k,d])=>V(Math.cos(a)*r*k-Math.sin(a)*d,Math.sin(a)*r*k+Math.cos(a)*d,0));
  }
  function sectorShape(index,r){
    const hi=quarterAngles[index],lo=hi-Math.PI/2,sh=new THREE.Shape();
    const low=seam(lo,r),high=seam(hi,r);
    sh.moveTo(0,0);low.slice(1).forEach(p=>sh.lineTo(p.x,p.y));
    sh.absarc(0,0,r,lo,hi,false);
    high.slice(0,-1).reverse().forEach(p=>sh.lineTo(p.x,p.y));
    sh.closePath();return sh;
  }
  function makeSector(parent,index){
    const g=new THREE.Group();parent.add(g);
    function part(shape,depth,mat,z){
      const m=new THREE.Mesh(new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:false,curveSegments:32}),mat);
      m.position.z=z;m.castShadow=true;g.add(m);return m;
    }
    part(sectorShape(index,.275),.047,brass,-.033);
    part(sectorShape(index,.231),.014,ivory,.015);
    const hi=quarterAngles[index],lo=hi-Math.PI/2;
    const rim=new THREE.Shape();
    rim.moveTo(.275*Math.cos(lo),.275*Math.sin(lo));rim.absarc(0,0,.275,lo,hi,false);
    rim.lineTo(.238*Math.cos(hi),.238*Math.sin(hi));rim.absarc(0,0,.238,hi,lo,true);rim.closePath();
    part(rim,.018,edgeMat,.014);
    for(let i=1;i<=3;i++){
      const a=lo+(i-.5)*Math.PI/6;
      const mark=new THREE.Mesh(new THREE.BoxGeometry(.012,.035,.009),dark);
      mark.position.set(.197*Math.cos(a),.197*Math.sin(a),.035);mark.rotation.z=a-Math.PI/2;g.add(mark);
    }
    if(index===0){
      const crown=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,.06,16),brass);crown.position.set(0,.294,0);g.add(crown);
      const loop=new THREE.Mesh(new THREE.TorusGeometry(.052,.014,8,24),brass);loop.position.set(0,.354,0);g.add(loop);
    }
    if(index===2){
      const pin=new THREE.Mesh(new THREE.SphereGeometry(.025,12,8),edgeMat);pin.position.z=.045;g.add(pin);
      const hand=new THREE.Mesh(new THREE.BoxGeometry(.014,.145,.012),dark);hand.position.set(-.061,-.044,.043);hand.rotation.z=-.95;g.add(hand);
    }
    return g;
  }
  relicBody.visible=false;relicFrame.visible=false;
  makeSector(relic,0);relic.scale.setScalar(1.28);
  for(const child of medievalFragment.children)if(child.isMesh)child.visible=false;
  makeSector(medievalFragment,1);
  for(const child of warPiece.children)if(child.isMesh)child.visible=false;
  makeSector(warPiece,2);
  const futureFragment=new THREE.Group();
  futureFragment.name='AEON final watch fragment';futureFragment.position.set(7.6,2.05,-27.3);futureFragment.scale.setScalar(1.85);
  futurePreview.add(futureFragment);makeSector(futureFragment,3);futureFragment.visible=false;
  // Watch inventory is a small, non-interactive reconstruction graphic in the
  // existing watch status area. It shows only collected pieces, not puzzle hints.
  const watchHud=$('watch');
  const reconstruction=document.createElement('canvas');
  reconstruction.width=120;reconstruction.height=120;
  reconstruction.style.cssText='width:47px;height:47px;vertical-align:middle;margin-right:7px;display:none';
  watchHud.insertBefore(reconstruction,watchHud.firstChild);
  const ctx=reconstruction.getContext('2d');
  let shownCount=-1;
  function drawReconstruction(count){
    if(count===shownCount)return;
    shownCount=count;ctx.clearRect(0,0,120,120);
    ctx.save();ctx.translate(60,65);
    ctx.strokeStyle='#9d978b88';ctx.lineWidth=2;ctx.setLineDash([3,4]);
    ctx.beginPath();ctx.arc(0,0,42,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);
    for(let i=0;i<count;i++){
      const lo=-quarterAngles[i],hi=lo+Math.PI/2;
      ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,42,lo,hi);ctx.closePath();ctx.fillStyle='#ba9658';ctx.fill();
      ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,34,lo,hi);ctx.closePath();ctx.fillStyle='#e4d4a9';ctx.fill();
      ctx.strokeStyle='#59452e';ctx.lineWidth=1.2;ctx.stroke();
      for(let j=0;j<3;j++){const a=lo+(j+.5)*Math.PI/6;ctx.beginPath();ctx.moveTo(Math.cos(a)*27,Math.sin(a)*27);ctx.lineTo(Math.cos(a)*32,Math.sin(a)*32);ctx.stroke();}
    }
    if(count){ctx.fillStyle='#bd9d61';ctx.fillRect(-6,-48,12,7);ctx.strokeStyle='#bd9d61';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,-53,6,0,Math.PI*2);ctx.stroke();}
    if(count===4){ctx.strokeStyle='#352b22';ctx.lineWidth=2.6;ctx.beginPath();ctx.moveTo(-13,10);ctx.lineTo(0,0);ctx.lineTo(4,-22);ctx.stroke();}
    ctx.restore();
    reconstruction.setAttribute('aria-label',count+' of 4 pocket watch pieces recovered');
  }
  function updateReconstruction(){
    const cave=document.body.classList.contains('in-cave'),medieval=document.body.classList.contains('in-medieval'),war=document.body.classList.contains('in-war'),future=document.body.classList.contains('in-future');
    if(!(cave||medieval||war||future)){reconstruction.style.display='none';futureFragment.visible=false;return;}
    const count=cave?(solved&&!relic.visible?1:0):medieval?(storageSolved&&!medievalFragment.visible?2:1):war?(warFragmentTaken?3:2):(futureCoreSolved&&(futureEndingStarted||state==='futureExplore'||state==='paused'||shownCount===4)?4:3);
    reconstruction.style.display='inline-block';drawReconstruction(count);
    const status=$('watchstatus');const label=count===0?'— missing':count===4?'— complete':'— '+count+'/4 pieces';
    if(status.textContent!==label)status.textContent=label;
    futureFragment.visible=future&&futureCoreSolved&&window.tfPhaseRevealActive&&(state==='film'||state==='dialog')&&!futureEndingStarted;
    if(futureFragment.visible){const q=state==='film'&&cinema?soft(Math.min(1,cinema.elapsed/2.2)):1;futureFragment.position.y=1.30+.80*q+.025*Math.sin(performance.now()*.003);futureFragment.rotation.y=.15*Math.sin(performance.now()*.0015); }
  }
  const renderWithGrip=renderer.render.bind(renderer);
  renderer.render=function(sc,cam){
    watchGroup.visible=false;
    updateReconstruction();
    return renderWithGrip(sc,cam);
  };

  // Explicit Stone Age blocking. The imported hero faces local +Z.
  let stoneShot='',stoneWalk=false,hunterPinned=false;
  const face=(actor,x,z)=>{actor.rotation.y=Math.atan2(x-actor.position.x,z-actor.position.z);};
  const step=(f,a,b)=>soft(Math.max(0,Math.min(1,(f-a)/(b-a))));
  const previousHeroMotion=tfHeroUpdate;
  tfHeroUpdate=function(dt){
    if(!stoneShot||!document.body.classList.contains('in-cave'))return previousHeroMotion(dt);
    if(!tfImportedHero.ready)return;
    tfHeroPlayAction(stoneWalk&&state==='film'?'Walk':'Idle',.12);
    tfImportedHero.mixer.update(Math.min(.06,Math.max(0,dt)));
  };
  const previousResume=resumeExplore;
  resumeExplore=function(...args){stoneShot='';stoneWalk=false;return previousResume(...args);};
  const priorSolve=solvePuzzle;
  solvePuzzle=function(){
    const priorFilm=film;
    film=function(shots,duration,done,motion){
      stoneShot='fragment';stoneWalk=false;
      hero.position.set(6.85,0,-1.68);face(hero,7,-3.23);resetActing(hero);
      return priorFilm([
        pose(9.15,3.05,.25,7,2.28,-2.45),
        pose(8.75,2.95,-.85,7,2.43,-2.72),
        pose(8.15,3.22,-1.55,7,2.72,-2.94),
        pose(7.75,3.32,-1.95,7,3.03,-3.23)
      ],duration,done,f=>{
        hero.position.set(6.85,0,-1.68);face(hero,7,-3.23);
        if(motion)motion(f);
      });
    };
    try{return priorSolve();}finally{film=priorFilm;}
  };
  $('puzzleCheck').onclick=solvePuzzle;
  // The portal remains in the clear central aisle; the rockfall is off to its left.
  rift.position.set(0,1.95,8.2);
  rescueRocks.position.set(-4.45,0,5.65);
  const rocks=rescueRocks.children.map((rock,i)=>({
    rock,landing:V((i%3)*.48-.45,i>=3?.51:.28,.38+(i%2)*.38),
    rotation:rock.rotation.clone(),delay:.21+i*.042
  }));
  for(const {rock} of rocks)rock.scale.setScalar(.70);
  const droppedSpear=new THREE.Group();
  const fallenShaft=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,2.25,8),spear.material);
  const fallenPoint=new THREE.Mesh(new THREE.ConeGeometry(.19,.46,5),spearhead.material);
  fallenPoint.position.y=1.33;droppedSpear.add(fallenShaft,fallenPoint);caveWorld.add(droppedSpear);
  droppedSpear.position.set(-3.65,.09,5.15);droppedSpear.rotation.set(Math.PI/2,0,-.4);droppedSpear.visible=false;
  function setPinned(pinned){
    hunterPinned=pinned;
    const n=npcState.find(n=>n.c.kind==='hunter');
    if(n?.heldSpear)n.heldSpear.group.visible=!pinned;
    else {spear.visible=!pinned;spearhead.visible=!pinned;}
    droppedSpear.visible=pinned;
  }
  const oldGripRender=renderer.render.bind(renderer);
  renderer.render=function(sc,cam){
    if(document.body.classList.contains('in-cave')&&hunterPinned){
      const n=npcState.find(n=>n.c.kind==='hunter');
      if(n?.heldSpear)n.heldSpear.group.visible=false;
    }
    if(stoneShot==='fragment'&&hero.visible&&tfImportedHero.ready){
      // Aim the real rig's neck toward the raised watch fragment.
      const neck=tfGetImportedBone('Neck'),head=tfGetImportedBone('Head');
      if(neck&&head){
        hero.updateMatrixWorld(true);
        const toward=relic.position.clone().sub(head.getWorldPosition(V())).normalize();
        tfActAim('Neck','Head',V(toward.x*.22,1+toward.y*.28,toward.z*.22));
      }
    }
    return oldGripRender(sc,cam);
  };
  const oldStoneWorld=setWorld;
  setWorld=function(which,...args){
    if(which!=='cave'){
      stoneShot='';stoneWalk=false;setPinned(false);rescueRocks.visible=false;
      hunter.rotation.x=hunter.rotation.z=0;hunter.position.y=0;
    }
    return oldStoneWorld(which,...args);
  };
  escapeChoice=function(){
    if(!solved||stoneShot==='rockfall'||stoneShot==='portal')return;
    // The encounter is optional. A player who solved without inspecting the
    // campfire goes straight through, with no forced rescue and no penalty.
    if(!metHunter){
      choice=null;
      hunter.visible=false;rescueRocks.visible=false;setPinned(false);
      return jumpToMedieval();
    }
    stoneShot='rockfall';stoneWalk=false;
    hero.visible=true;hunter.visible=true;rift.visible=true;
    hero.position.set(-.85,0,3.25);face(hero,-4.45,5.65);
    hunter.position.set(-4.45,0,5.65);face(hunter,hero.position.x,hero.position.z);
    hunter.rotation.x=hunter.rotation.z=0;setPinned(false);resetActing(hunter);
    rescueRocks.visible=true;
    for(const {rock,landing,rotation} of rocks){
      rock.position.copy(landing);rock.position.y+=4.2;rock.rotation.copy(rotation);rock.visible=false;
    }
    film([
      pose(-.25,2.75,1.85,-3.4,1.6,5.5),
      pose(-1.95,2.45,2.85,-4.45,1.45,5.65),
      pose(-1.75,1.85,3.8,-4.45,.90,5.75),
      pose(-.55,2.6,2.1,-2.65,1.45,6.25)
    ],5.8,()=>{
      setPinned(true);
      showDialog([
        {who:'Protagonist',text:'The cave is collapsing!'},
        {who:'Protagonist',text:'He is trapped. What should I do?'},
        {who:'Your decision',text:'What will you do?',options:[
          {text:'Help the hunter, then escape',action:()=>choice='help',next:ending},
          {text:'Go through the fracture now',action:()=>choice='leave',next:ending}
        ]}
      ]);
    },f=>{
      const fall=step(f,.28,.62);
      hunter.position.set(-4.45,-.12*fall,5.65);
      hunter.rotation.z=-.88*fall;
      if(f>.28)setPinned(true);
      for(const {rock,landing,rotation,delay} of rocks){
        const p=Math.max(0,Math.min(1,(f-delay)/.24));
        rock.visible=f>=delay;
        rock.position.copy(landing);rock.position.y+=4.2*(1-p*p);
        rock.rotation.set(rotation.x+p*.85,rotation.y+p*1.3,rotation.z+p*.65);
      }
    });
  };
  ending=function(){
    const help=choice==='help';
    stoneShot='rescue';stoneWalk=false;hero.visible=true;hunter.visible=true;
    hero.position.set(-.85,0,3.25);face(hero,-4.45,5.65);
    if(!help){
      return showDialog([{who:'Protagonist',text:'I am sorry. I do not know what the watch will do if I stay.'}],jumpToMedieval);
    }
    film([
      pose(-.65,2.45,2.1,-3.1,1.2,5.4),
      pose(-1.45,2.2,3.25,-3.95,1.1,5.75),
      pose(-1.9,2.0,4.0,-4.1,1.35,5.75)
    ],6.3,()=>{
      setPinned(false);hunter.rotation.z=0;hunter.position.y=0;
      showDialog([
        {who:'Protagonist',text:'There. You are free.'},
        {who:'Narrator',text:'The hunter gives you a small carved token, then points toward the fracture.'},
        {who:'Protagonist',text:'Thank you. I hope we meet again.'}
      ],jumpToMedieval);
    },f=>{
      const walk=step(f,0,.35);
      hero.position.set(-.85-2.35*walk,0,3.25+1.6*walk);
      face(hero,-4.45,5.65);stoneWalk=f<.35;
      const move=step(f,.36,.72);
      for(const {rock,landing} of rocks){
        rock.position.copy(landing);
        rock.position.x-=move*(.75+Math.abs(landing.x));rock.position.z+=move*.5;
      }
      const rise=step(f,.64,.95);
      hunter.rotation.z=-.88*(1-rise);hunter.position.y=-.12*(1-rise);
      if(rise>.96)setPinned(false);
      if(f>.35&&f<.76){
        const p=step(f,.35,.48)*(1-step(f,.64,.76));
        hero.userData.limbs[1].rotation.x=-.85*p;
        if(tfImportedHero.ready){
          tfActAim('UpperArm.R','LowerArm.R',tfActDir(-.14,-.4,.9));
          tfActAim('LowerArm.R','Wrist.R',tfActDir(.10,-.2,1));
        }
      }
    });
  };
  jumpToMedieval=function(){
    try{localStorage.setItem('timefracture_ch1_choice',JSON.stringify({hunter:choice,trust:hunterTrust,completed:new Date().toISOString()}));}catch(e){}
    stoneShot='portal';stoneWalk=true;hero.visible=true;resetActing(hero);
    hero.position.set(0,0,4.65);face(hero,0,8.2);
    rift.visible=true;
    chapterCard('THE NEXT FRACTURE',2600);
    film([
      pose(2.05,2.55,3.25,0,1.48,5.9),
      pose(2.0,2.35,4.2,0,1.55,6.9),
      pose(1.85,2.25,5.15,0,1.65,8.2),
      pose(1.6,2.2,5.55,0,1.65,8.2)
    ],4.7,()=>{
      stoneWalk=false;hero.visible=false;
      $('fade').style.background='#b0e8ff';$('fade').style.opacity='1';
      setTimeout(()=>{stoneShot='';stoneWalk=false;medievalArrival();$('fade').style.opacity='0';},550);
    },f=>{
      hero.position.set(0,0,4.65+3.68*Math.min(1,f/.93));
      hero.rotation.set(0,0,0);
      stoneWalk=f<.93;
      portalLight.intensity=11+4*f;
      if(f>.89){$('fade').style.background='#b0e8ff';$('fade').style.opacity=String(step(f,.89,1));}
    });
  };
  window.TIME_FRACTURE_NPC_AIM=()=>({cast:npcState.map(n=>({id:n.c.id,fixedGrip:!!n.heldSpear?.fixedGrip})),target:tfFpsExploring()?aimedTarget()?.id||null:null,desktop:tfFpsDesktop,watchPieces:shownCount,portal:rift.position.toArray()});
})();


// Chapter 02: finished castle architecture, genuine exterior views and a physical time reliquary.
(function(){
  const group=new THREE.Group();group.name='Castle completion';medievalSet.add(group);
  const standard=(color,roughness=.88,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
  function part(geo,mat,x,y,z,parent=group){
    const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.receiveShadow=true;parent.add(m);return m;
  }
  const box=(w,h,d,mat,x,y,z,parent=group)=>part(new THREE.BoxGeometry(w,h,d),mat,x,y,z,parent);
  const cylinder=(rt,rb,h,mat,x,y,z,parent=group,n=12)=>part(new THREE.CylinderGeometry(rt,rb,h,n),mat,x,y,z,parent);
  const trim=standard(0x8e8170),dark=standard(0x4d4944),wood=standard(0x4d3223),iron=standard(0x33363a,.52,.55),gold=standard(0xc3a263,.42,.7);
  const stone=standard(0xffffff),floor=standard(0xffffff);
  // Texture stone in actual courses instead of isolated dark strips and flat white surfaces.
  function masonryTexture(floorMode){
    const cv=document.createElement('canvas');cv.width=512;cv.height=512;const c=cv.getContext('2d');
    c.fillStyle=floorMode?'#514d46':'#514c44';c.fillRect(0,0,512,512);
    let seed=41;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
    for(let row=0;row<4;row++)for(let col=-1;col<4;col++){
      const w=128,h=128,x=col*w+(floorMode?0:(row%2)*64),y=row*h;
      const n=(floorMode?108:125)+Math.floor(rand()*22);
      c.fillStyle='rgb('+(n+8)+','+(n+3)+','+(n-6)+')';
      c.fillRect(x+3,y+3,w-6,h-6);
      c.fillStyle='rgba(255,245,220,.12)';c.fillRect(x+3,y+3,w-6,2);c.fillRect(x+3,y+3,2,h-6);
      for(let k=0;k<150;k++){const q=rand(),a=x+5+rand()*(w-10),b=y+5+rand()*(h-10);c.fillStyle=q>.5?'rgba(255,255,235,.055)':'rgba(12,8,4,.06)';c.fillRect(a,b,2+rand()*6,1+rand()*3);}
    }
    const t=new THREE.CanvasTexture(cv);t.wrapS=t.wrapT=THREE.RepeatWrapping;if('colorSpace' in t)t.colorSpace=THREE.SRGBColorSpace;else if('encoding' in t)t.encoding=THREE.sRGBEncoding;return t;
  }
  stone.map=masonryTexture(false);floor.map=masonryTexture(true);
  function tileBox(m,mat){
    const p=m.geometry.parameters;if(!p||!p.width)return;
    m.material=mat;
    const uv=m.geometry.attributes.uv,n=m.geometry.attributes.normal;
    if(!uv||!n)return;
    const unit=mat===floor?3.9:4.8;
    for(let i=0;i<uv.count;i++){
      const nx=Math.abs(n.getX(i)),ny=Math.abs(n.getY(i));
      const u=(nx>.5?p.depth:p.width)/unit,v=(ny>.5?p.depth:p.height)/unit;
      uv.setXY(i,uv.getX(i)*u,uv.getY(i)*v);
    }uv.needsUpdate=true;
  }
  const baseMeshes=medievalSet.children.slice();
  for(const m of baseMeshes){
    if(!m.isMesh||m.geometry.type!=='BoxGeometry')continue;
    const p=m.geometry.parameters;
    if(m.material===castleStone){
      if(m.position.y<.05&&p.width>5)tileBox(m,floor);
      else if(p.height>3&&Math.max(p.width,p.depth)>2)tileBox(m,stone);
    }
    // Remove the disconnected faux masonry ticks.
    if(m.material===castleDark&&p.width<.09&&p.height<.09&&p.depth>.6)m.visible=false;
  }
  function wallPiece(w,h,d,x,y,z){const m=box(w,h,d,stone,x,y,z);tileBox(m,stone);return m;}
  // True holes in three exterior walls. The openings have stone lintels,
  // deep sills and mullions; the view is actual 3-D geometry, not a black plane.
  function openWindow(cx,wallZ,wallX,wallW,wallH,thick,inside){
    const old=baseMeshes.find(m=>m.isMesh&&m.geometry.type==='BoxGeometry'&&Math.abs(m.position.x-wallX)<.015&&Math.abs(m.position.z-wallZ)<.015&&Math.abs(m.geometry.parameters.width-wallW)<.02&&Math.abs(m.geometry.parameters.height-wallH)<.02);
    if(!old)return;
    old.visible=false;
    const w=2.35,b=1.70,top=4.55,lo=-.04,hi=lo+wallH;
    const left=wallX-wallW/2,right=wallX+wallW/2;
    const l=cx-w/2,r=cx+w/2;
    wallPiece(l-left,wallH,thick,(l+left)/2,(hi+lo)/2,wallZ);
    wallPiece(right-r,wallH,thick,(r+right)/2,(hi+lo)/2,wallZ);
    wallPiece(w,b-lo,thick,cx,(b+lo)/2,wallZ);
    wallPiece(w,hi-top,thick,cx,(top+hi)/2,wallZ);
    const z=wallZ+inside*(thick/2+.10);
    for(const x of [l-.09,r+.09])box(.24,top-b+.23,.23,trim,x,(top+b)/2,z);
    box(w+.40,.23,.49,trim,cx,b-.02,z);
    box(w+.40,.23,.26,trim,cx,top+.03,z);
    box(.115,top-b,.15,trim,cx,(top+b)/2,wallZ);
    box(w,.10,.15,trim,cx,3.18,wallZ);
    // A thin pointed Gothic tracery frame, leaving the landscape unobstructed.
    const a=part(new THREE.TorusGeometry(.55,.075,7,20,Math.PI),trim,cx-.55,3.93,wallZ);
    const bArc=part(new THREE.TorusGeometry(.55,.075,7,20,Math.PI),trim,cx+.55,3.93,wallZ);
    a.rotation.y=bArc.rotation.y=0;
  }
  stained.visible=false;
  for(const m of baseMeshes)if(m.isMesh&&m.material===castleIron&&Math.abs(m.position.z-6.7)<.025&&m.position.x>.4&&m.position.x<2.6)m.visible=false;
  openWindow(1.5,7.1,0,13.8,5.8,.52,-1);
  openWindow(-6.2,-34.4,-9,11.8,5.7,.5,1);
  openWindow(6.6,-34.4,9,11.8,5.7,.5,1);
  // Exterior courtyard, fields, hills and trees. All are scoped to this chapter.
  const outside=new THREE.Group();outside.name='Castle grounds';group.add(outside);
  const grass=standard(0x536348),pathMat=standard(0x8a8270),leaf=standard(0x324e3a),leaf2=standard(0x58704b),bark=standard(0x594334),hillMat=standard(0x778675),hillFar=standard(0x909c91);
  box(180,.28,180,grass,0,-.40,-15,outside);
  box(13,.07,10,pathMat,0,-.22,13,outside);
  box(5,.07,30,pathMat,0,-.22,29,outside);
  box(29,.07,6,pathMat,0,-.22,-40,outside);
  let seed=1402;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  for(const side of [-1,1]){
    for(let i=0;i<13;i++){
      const x=-72+i*12+random()*6,z=side===1?42+random()*25:-66-random()*15;
      const h=part(new THREE.SphereGeometry(1,14,9),i%2?hillMat:hillFar,x,-2,z,outside);h.scale.set(12+random()*13,5+random()*10,8+random()*12);
    }
    for(let i=0;i<28;i++){
      const x=-52+random()*104,z=side===1?15+random()*30:-42-random()*26;
      if(side===1&&Math.abs(x)<4)continue;
      const h=2.7+random()*2.8;
      cylinder(.12,.24,h*.7,bark,x,h*.35,z,outside,7);
      for(let k=0;k<3;k++)part(new THREE.ConeGeometry(h*(.32-k*.05),h*.58,8),k%2?leaf2:leaf,x,h*(.65+k*.19),z,outside);
    }
  }
  // Crenellated courtyard wall with distant round towers, fully outside the walkable castle.
  const outerStone=standard(0x85867a);
  for(const z of [26,-52]){
    box(43,2.4,.7,outerStone,0,1.1,z,outside);
    for(let x=-20;x<=20;x+=2.8)box(1.4,.8,.8,outerStone,x,2.7,z,outside);
    for(const x of [-21,21]){
      cylinder(2.2,2.4,5.3,outerStone,x,2.65,z,outside,18);
      cylinder(2.55,2.35,.35,trim,x,5.25,z,outside,18);
      for(let i=0;i<10;i++){const a=i*Math.PI/5;box(.72,.75,.72,outerStone,x+2.15*Math.cos(a),5.72,z+2.15*Math.sin(a),outside);}
    }
  }
  // Continuous castle shell: every wall shares a common junction and overlaps
  // its perpendicular neighbor. Remove original wall segments before replacing.
  const structuralFloor=(w,d,x,z)=>{const m=box(w,.28,d,floor,x,-.155,z);tileBox(m,floor);};
  for(const m of baseMeshes){
    if(!m.isMesh||m.geometry.type!=='BoxGeometry')continue;
    const p=m.geometry.parameters;
    if(p.height<5.6)continue;
    const x=Math.abs(m.position.x),z=m.position.z;
    if((Math.abs(x-3.6)<.03||Math.abs(x-3.36)<.03||Math.abs(x-15)<.03)||
       (Math.abs(x-9)<.03&&Math.abs(z+21.06)<.03)||
       (Math.abs(x-6.9)<.03&&Math.abs(z)<.03)||
       (Math.abs(x-4.25)<.03&&Math.abs(z+7.1)<.03)||
       (x<.03&&Math.abs(z+24.15)<.03))m.visible=false;
  }
  const H=6.12,Y=2.96,T=.64;
  function spanX(a,b,z,h=H,y=Y){return wallPiece(b-a,h,T,(a+b)/2,y,z);}
  function spanZ(x,a,b,h=H,y=Y){return wallPiece(T,h,b-a,x,y,(a+b)/2);}
  structuralFloor(14.5,14.8,0,0);
  structuralFloor(7.8,18.2,0,-15.5);
  for(const side of [-1,1]){
    const x=side*3.6;
    // Corridor and chamber join directly into the side-room boundary.
    spanZ(side*6.9,-7.45,7.43);
    if(side<0)spanX(-7.22,-1.62,-7.1);else spanX(1.62,7.22,-7.1);
    // Only the real side-room entrance remains open: z -24.12 to -22.57.
    spanZ(x,-22.57,-6.78);
    spanZ(x,-34.74,-24.12);
    spanZ(x,-24.16,-22.53,2.95,4.65);
    // The front room wall terminates INSIDE the corridor wall, not alongside it.
    if(side<0)spanX(-15.32,-3.29,-21.06);else spanX(3.29,15.32,-21.06);
    spanZ(side*15,-34.74,-20.74);
    // The rear wall has a genuine window; close only its corner endpoints.
    for(const xx of [side*15,side*3.6])wallPiece(.66,H,.70,xx,Y,-34.40);
    structuralFloor(12.5,14.1,side*9,-27.7);
    structuralFloor(2.0,2.7,side*3.5,-23.35);
    box(12.6,.42,14.3,dark,side*9,5.91,-27.7);
    // Jamb trim is flush with the wall rather than a separate wall panel.
    for(const z of [-24.12,-22.57])box(.72,3.18,.18,trim,x,1.59,z);
    const arch=part(new THREE.TorusGeometry(.775,.12,8,24,Math.PI),trim,side*3.23,2.34,-23.345);arch.rotation.y=Math.PI/2;
  }
  spanX(-3.92,3.92,-24.48);
  box(14.5,.42,14.8,dark,0,5.91,0);
  box(7.8,.42,18.2,dark,0,5.91,-15.5);
  box(3.5,.42,3.0,dark,0,5.91,-7.0);
  for(const z of [4.4,-3.1,-9.6,-16.4]){
    part(new THREE.TorusGeometry(2.65,.19,8,30,Math.PI),trim,0,2.95,z);
    for(const x of [-2.9,2.9])box(.72,.21,.72,trim,x,2.94,z);
  }
  // Flush, arched oak gate with individual timber staves and forged hardware.
  for(const m of baseMeshes)if(m.isMesh&&m.material===castleDark&&Math.abs(m.position.z+24.20)<.03&&Math.abs(m.position.x)<.03&&m.geometry.parameters?.height===3.8)m.visible=false;
  const gateZ=-24.12,gateRadius=1.24,gateSpring=2.48;
  const grain=document.createElement('canvas');grain.width=128;grain.height=512;
  const gc=grain.getContext('2d');gc.fillStyle='#836044';gc.fillRect(0,0,128,512);
  let gs=827;const gr=()=>{gs=(Math.imul(gs,1664525)+1013904223)>>>0;return gs/4294967296;};
  for(let i=0;i<210;i++){const x=gr()*128,y=gr()*512;gc.strokeStyle=gr()<.5?'rgba(38,22,12,.20)':'rgba(220,170,100,.16)';gc.lineWidth=.4+gr()*2;gc.beginPath();gc.moveTo(x,y);gc.bezierCurveTo(x-3,y+45,x+4,y+120,x,y+150+gr()*200);gc.stroke();}
  const oak=new THREE.CanvasTexture(grain);oak.wrapS=oak.wrapT=THREE.RepeatWrapping;oak.repeat.set(1.4,.3);if('colorSpace' in oak)oak.colorSpace=THREE.SRGBColorSpace;
  const topAt=x=>gateSpring+Math.sqrt(Math.max(0,gateRadius*gateRadius-x*x));
  const boards=9;
  for(let i=0;i<boards;i++){
    const a=-gateRadius+i*2*gateRadius/boards+.008,b=-gateRadius+(i+1)*2*gateRadius/boards-.008;
    const shape=new THREE.Shape();shape.moveTo(a,.055);shape.lineTo(b,.055);shape.lineTo(b,topAt(b));
    for(let j=1;j<=8;j++){const x=b+(a-b)*j/8;shape.lineTo(x,topAt(x));}shape.closePath();
    const mat=standard([0x9b7756,0x896345,0x94704d,0xa17c59][i%4]);mat.map=oak;
    const stave=part(new THREE.ExtrudeGeometry(shape,{depth:.095,bevelEnabled:true,bevelSegments:1,bevelSize:.006,bevelThickness:.006,steps:1}),mat,0,0,gateZ);stave.castShadow=true;
  }
  const rim=standard(0x726b60);
  for(const x of [-1.35,1.35])box(.23,2.50,.17,rim,x,1.25,gateZ+.025);
  part(new THREE.TorusGeometry(1.35,.115,8,36,Math.PI),rim,0,gateSpring,gateZ+.025);
  const forged=standard(0x343431,.72,.58);
  for(const y of [.76,2.19]){
    for(const side of [-1,1]){
      const strap=new THREE.Shape();strap.moveTo(0,-.055);strap.lineTo(.99,-.055);strap.lineTo(1.10,0);strap.lineTo(.99,.055);strap.lineTo(0,.055);strap.closePath();
      const hinge=part(new THREE.ExtrudeGeometry(strap,{depth:.022,bevelEnabled:false}),forged,side*1.17,y,gateZ+.102);hinge.scale.x=-side;
      for(const dx of [.12,.40,.72,.98]){const rivet=part(new THREE.SphereGeometry(.025,8,6),forged,side*(1.17-dx),y,gateZ+.132);rivet.scale.z=.55;}
    }
  }
  for(const x of [-.24,.24]){
    const plate=part(new THREE.CylinderGeometry(.085,.085,.025,12),forged,x,1.48,gateZ+.13);plate.rotation.x=Math.PI/2;
    const ring=part(new THREE.TorusGeometry(.078,.014,8,20),forged,x,1.41,gateZ+.163);ring.rotation.x=.22;
  }
  const runner=standard(0x613c39);const rugEdge=standard(0x9a794b);
  for(const [z,len] of [[0,8],[-14.7,12.6]]){
    box(1.65,.025,len,runner,0,.016,z);
    for(const x of [-.77,.77])box(.055,.028,len,rugEdge,x,.022,z);
    for(const dz of [-len/2+.09,len/2-.09])box(1.65,.028,.06,rugEdge,0,.022,z+dz);
  }
  for(const x of [-5.85,5.85]){
    box(1.0,.15,2.55,wood,x,.55,4.7);
    for(const dz of [-.99,.99])box(.78,.50,.16,wood,x,.25,4.7+dz);
    box(.12,1.03,2.55,wood,x+Math.sign(x)*.43,1.02,4.7);
  }
  // A few fixed shelves and books on the actual library shelving.
  for(const z of [-32.4,-29.3,-26.2]){
    for(const y of [1.46,2.36])for(let i=0;i<7;i++){
      const col=[0x744b43,0x4a6267,0x94734d,0x64694d][i%4];
      box(.31,.45+(i%3)*.05,.20,standard(col),-13.55,y+.27,z-.86+i*.27);
    }
  }
  for(const [x,z] of [[-5.2,1.4],[5.2,-.4],[-2.85,-13.0],[2.85,-20.1],[-12.0,-24.0],[12.9,-24.5]]){
    // Existing sconces light their surrounding stone; modest fill only, no harsh white wash.
    const l=new THREE.PointLight(0xffbc79,1.35,5.5,2);l.position.set(x,3.0,z);group.add(l);
  }
  medievalSky.intensity=.80;medievalMoon.intensity=1.35;medievalMoon.color.setHex(0xffe2ba);
  const oldWorld=setWorld;
  setWorld=function(which,...args){
    const result=oldWorld(which,...args);
    if(which==='medieval'){
      scene.background.set(0xb1c4cd);scene.fog.color.set(0xb1c4cd);scene.fog.density=.009;
      renderer.toneMappingExposure=1.10;
    }
    return result;
  };
  // The charged watch now reacts to a real, ground-supported reliquary in the central hall.
  const rx=0,rz=-14.0;
  const stand=new THREE.Group();stand.position.set(rx,0,rz);group.add(stand);
  box(1.04,.18,.90,dark,0,.09,0,stand);
  box(.72,.94,.66,trim,0,.64,0,stand);
  box(.98,.15,.86,dark,0,1.17,0,stand);
  box(.82,.10,.70,gold,0,1.29,0,stand);
  const sigil=new THREE.Group();sigil.position.set(0,1.62,-.06);stand.add(sigil);
  const disc=cylinder(.32,.32,.13,iron,0,0,0,sigil,24);disc.rotation.x=Math.PI/2;
  const ring=part(new THREE.TorusGeometry(.32,.048,10,32),gold,0,0,.09,sigil);
  for(let i=0;i<8;i++){const a=i*Math.PI/4;const m=box(.055,.12,.035,gold,Math.sin(a)*.24,Math.cos(a)*.24,.10,sigil);m.rotation.z=-a;}
  const coreMat=new THREE.MeshStandardMaterial({color:0x4e8390,emissive:0x44dfff,emissiveIntensity:.05,roughness:.36,metalness:.25});
  const core=part(new THREE.OctahedronGeometry(.15),coreMat,0,0,.12,sigil);
  box(.12,.28,.17,gold,0,-.30,0,sigil);
  const light=new THREE.PointLight(0x75ddff,0,4.5,2);light.position.set(0,1.7,.34);stand.add(light);
  const auraMat=new THREE.MeshBasicMaterial({color:0x8de8ff,transparent:true,opacity:.65,depthWrite:false});
  const aura=part(new THREE.TorusGeometry(.40,.018,6,40),auraMat,0,0,.11,sigil);aura.visible=false;
  stand.traverse(o=>{if(o.isMesh){o.userData.action='watchgate';clickable.push(o);}});
  const gate=medievalTargets.find(t=>t.id==='watchgate');
  gate.pos.set(rx,0,rz);gate.range=3.1;gate.label='Activate pocket watch at reliquary';
  const oldNav=castleNav;
  castleNav=function(p){
    if(!oldNav(p))return false;
    if(Math.abs(p.x)<1.56&&p.z<-23.65&&p.z>-24.5)return false;
    if(Math.abs(Math.abs(p.x)-3.6)<.48&&!(p.z>-23.87&&p.z<-22.82))return false;
    if(Math.abs(p.z+7.1)<.42&&Math.abs(p.x)>1.35&&p.z>-7.52)return false;
    // Do not allow the player through the new pedestal or the original columns.
    if(Math.abs(p.x-rx)<.66&&Math.abs(p.z-rz)<.61)return false;
    for(const z of [4.4,-3.1,-9.6,-16.4])for(const x of [-2.9,2.9])
      if((p.x-x)**2+(p.z-z)**2<.45**2)return false;
    return true;
  };
  const oldObj=updateObj;
  updateObj=function(s,...args){
    if(typeof s==='string'&&s.includes('Return to the central corridor'))s='The charged watch is reacting to the glowing reliquary in the central hall.';
    return oldObj(s,...args);
  };
  medievalEnding=function(){
    if(medievalEndingStarted||!storageSolved)return;
    medievalEndingStarted=true;hero.visible=true;hero.position.set(rx,0,rz+1.12);hero.rotation.set(0,Math.PI,0);resetActing(hero);
    chapterCard('THE FRACTURE RETURNS',2500);
    film([
      pose(-2.1,2.50,rz+3.0,rx,1.55,rz+.55),
      pose(2.1,2.25,rz+2.7,rx,1.55,rz+.38),
      pose(-1.2,2.0,rz+1.8,rx,1.60,rz+.05)
    ],5.6,()=>showDialog([
      {who:'Protagonist',text:'The watch is reacting to this device. I found the part, but it keeps sending me farther away from home.'},
      {who:'Scholar (distant)',text:'Then you must find the first traveler. The watch remembers every fracture.'},
      {who:'Narrator',text:'The castle bells slow to a stop. Pale blue light pours from the reliquary.'},
      {who:'Protagonist',text:'No... not again!'}
    ],jumpToWar),f=>{
      hero.userData.head.rotation.x=.18*Math.min(1,f*2);
      hero.userData.limbs[1].rotation.x=-.65*Math.min(1,f*2);
      aura.scale.setScalar(1+.7*f);
    });
  };
  gate.fn=()=>medievalEnding();
  const oldUpdate=update;
  update=function(dt,t,cinematicDt=dt){
    if(medievalSet.visible){
      const charged=storageSolved&&!medievalFragment.visible;
      coreMat.emissiveIntensity=charged?1.45+.30*Math.sin(t*3):.05;
      light.intensity=charged?(medievalEndingStarted?5.0:1.8+.4*Math.sin(t*3)):0;
      aura.visible=charged;auraMat.opacity=.48+.16*Math.sin(t*2.3);
      if(!medievalEndingStarted)aura.scale.setScalar(1+.06*Math.sin(t*2.5));
      if(charged&&state==='medievalExplore')$('watchstatus').textContent='— CHARGED';
    }
    return oldUpdate(dt,t,cinematicDt);
  };
  window.TIME_FRACTURE_CASTLE=()=>({windows:3,watchTarget:gate.pos.toArray(),charged:storageSolved,grounds:outside.children.length});
})();


// Final playtest fixes: stationary medieval acting and WWII controls.
(function(){
  let stationaryShot=null;
  const arrival=medievalArrival;
  medievalArrival=function(...args){const result=arrival(...args);stationaryShot=cinema;return result;};
  const ending=medievalEnding;
  medievalEnding=function(...args){const previous=cinema;const result=ending(...args);if(cinema&&cinema!==previous)stationaryShot=cinema;return result;};
  const oldHero=tfHeroUpdate;
  tfHeroUpdate=function(dt){
    if(stationaryShot&&cinema===stationaryShot&&state==='film'){
      if(tfImportedHero.ready){tfHeroPlayAction('Idle',.10);tfImportedHero.mixer.update(Math.min(.06,Math.max(0,dt)));}
      return;
    }
    if(stationaryShot&&cinema!==stationaryShot)stationaryShot=null;
    return oldHero(dt);
  };

  // Cursor must be free for the actual puzzle states, not just "warPuzzle".
  const releaseWarCursor=()=>{
    if(!['warRadio','warPatch'].includes(state))return;
    drag=false;
    if(tfFpsLocked()&&document.exitPointerLock)document.exitPointerLock();
  };
  for(const id of ['radio','patch']){
    const target=warTargets.find(t=>t.id===id);
    if(!target)continue;
    const action=target.fn;
    target.fn=function(...args){const result=action(...args);releaseWarCursor();return result;};
  }
  // Covers direct calls and future panels too, without changing normal FPS look.
  const oldUpdate=update;
  const operatorRest=radioOperator.rotation.y;
  const angleDelta=(from,to)=>Math.atan2(Math.sin(to-from),Math.cos(to-from));
  let operatorTurn=null;
  const turnOperator=(goal,done)=>{
    operatorTurn={from:radioOperator.rotation.y,goal,elapsed:0,done};
  };
  const operatorTarget=warTargets.find(t=>t.id==='radioOperator');
  const playerFacing=()=>Math.atan2(player.x-radioOperator.position.x,player.z-radioOperator.position.z);
  const operatorFacing=(x,z)=>Math.atan2(x-radioOperator.position.x,z-radioOperator.position.z);
  const recaptureWarMouse=()=>{
    if(tfFpsDesktop&&!tfFpsLocked()&&tfFpsCanvas.requestPointerLock&&navigator.userActivation?.isActive){
      try{const pending=tfFpsCanvas.requestPointerLock();if(pending?.catch)pending.catch(()=>{});}catch(e){}
    }
  };
  const priorWarExplore=enterWarExplore;
  enterWarExplore=function(...args){
    const result=priorWarExplore(...args);recaptureWarMouse();return result;
  };
  talkOperator=function(){
    if(state!=='warExplore')return;
    state='warOperatorTurn';nearbyId='';$('actions').innerHTML='';document.body.classList.add('cinematic');
    const goal=playerFacing();
    turnOperator(goal,()=>showDialog([{who:'Radio Operator',text:warTuned?'That message is impossible. It spoke about a traveler and an old timepiece. The patchboard in the equipment store has gone dead.':'The radio has a tuning note on the desk. Find the frequency, and see if you can catch the message.'}],()=>{
      state='warOperatorTurn';recaptureWarMouse();turnOperator(operatorRest,()=>enterWarExplore(false));
    }));
  };
  if(operatorTarget)operatorTarget.fn=()=>talkOperator();
  const oldNextDialog=nextDialog;
  nextDialog=function(...args){
    const result=oldNextDialog(...args);
    if(warPreview.visible&&state==='dialog'&&!operatorTurn){
      const speaking=$('speaker').textContent==='Radio Operator';
      const goal=speaking?(hero.visible?operatorFacing(hero.position.x,hero.position.z):playerFacing()):operatorRest;
      // Repeated operator lines retain the same facing; never move the root.
      if(Math.abs(angleDelta(radioOperator.rotation.y,goal))>.03)turnOperator(goal,null);
    }
    return result;
  };
  const oldSetWorld=setWorld;
  setWorld=function(which,...args){operatorTurn=null;radioOperator.rotation.y=operatorRest;return oldSetWorld(which,...args);};
  update=function(dt,t,cinematicDt=dt){
    releaseWarCursor();
    if(warPreview.visible&&operatorTurn){
      const turn=operatorTurn;turn.elapsed+=Math.min(.08,Math.max(0,cinematicDt));
      const f=Math.min(1,turn.elapsed/.55);const k=f*f*(3-2*f);
      radioOperator.rotation.y=turn.from+angleDelta(turn.from,turn.goal)*k;
      if(f>=1){radioOperator.rotation.y=turn.goal;operatorTurn=null;if(turn.done)turn.done();}
    }else if(warPreview.visible&&state==='warExplore'&&Math.abs(angleDelta(radioOperator.rotation.y,operatorRest))>.03){
      turnOperator(operatorRest,null);
    }
    return oldUpdate(dt,t,cinematicDt);
  };
  console.info('TIME FRACTURE: stationary medieval shots, oak gate, WWII cursor and operator turn');
})();


// Chapter 03 exit: visible relay-linked watch activator and cinematic time fracture.
(function(){
  const gate=warTargets.find(t=>t.id==='warExit');
  const gx=0,gz=-13.0,pz=-16.5;
  // Finish the room shells: close the exposed front faces and rear partition gaps.
  // The central passage remains open, with two framed doorways into the rooms.
  for(const side of [-1,1]){
    wBox(11.15,5.9,.38,warConcrete,side*8.68,2.8,-21.27);
    wBox(.30,5.7,1.05,warConcrete,side*3.05,2.8,-22.70);
    wBox(.30,5.7,1.25,warConcrete,side*3.05,2.8,-26.24);
    wBox(.30,5.7,.90,warConcrete,side*3.05,2.8,-34.05);
    for(const z of [-23.27,-25.60])wBox(.42,4.60,.16,warSteel,side*3.05,2.30,z);
    wBox(.42,.20,2.49,warSteel,side*3.05,4.53,-24.435);
  }
  wBox(6.15,5.9,.32,warConcrete,0,2.8,-26.20);
  wBox(5.8,1.25,.36,warConcrete,0,5.10,-21.80);
  wBox(5.8,.20,.40,warSteel,0,4.49,-21.80);
  // Match the canvas to the physical sign aspect ratio; fit type without squeezing.
  function warSignTexture(text,w,h,bg,fg){
    const c=document.createElement('canvas'), ratio=w/h;
    c.width=Math.max(64,Math.min(2048,Math.round(256*ratio)));
    c.height=Math.max(32,Math.round(c.width/ratio));
    const ctx=c.getContext('2d');ctx.fillStyle=bg;ctx.fillRect(0,0,c.width,c.height);
    ctx.fillStyle=fg;ctx.textAlign='center';ctx.textBaseline='middle';
    const lines=text.split('\n'), lineH=c.height/(lines.length+.5);
    let size=Math.floor(lineH*.72);
    do{ctx.font='bold '+size+'px Courier New';if(lines.every(line=>ctx.measureText(line).width<=c.width*.90))break;size--;}while(size>5);
    lines.forEach((line,i)=>ctx.fillText(line,c.width/2,c.height/2+(i-(lines.length-1)/2)*lineH));
    const texture=new THREE.CanvasTexture(c);texture.colorSpace=THREE.SRGBColorSpace;return texture;
  }
  function redoWarSign(x,y,z,text,bg,fg){
    const sign=warPreview.children.find(o=>o.isMesh&&o.geometry.type==='PlaneGeometry'&&Math.abs(o.position.x-x)<.01&&Math.abs(o.position.y-y)<.01&&Math.abs(o.position.z-z)<.01);
    if(!sign)return null;
    const {width,height}=sign.geometry.parameters;
    const old=sign.material.map;sign.material.map=warSignTexture(text,width,height,bg,fg);sign.material.needsUpdate=true;
    if(old)old.dispose();return sign;
  }
  const signalSign=redoWarSign(0,4.30,-5.93,'SIGNAL STATION','#404943','#d8d7be');
  if(signalSign)signalSign.position.y=5.13;
  const directions=redoWarSign(0,4.42,-21.8,'← OPERATIONS     RELAY STORE →','#3b403c','#e3d6b2');
  if(directions){
    directions.geometry.dispose();directions.geometry=new THREE.PlaneGeometry(4.7,.52);
    directions.material.map.dispose();directions.material.map=warSignTexture('← OPERATIONS     RELAY STORE →',4.7,.52,'#3b403c','#e3d6b2');
    directions.position.set(0,5.05,-21.61);
  }
  redoWarSign(-3.39,2.12,-3.59,'??.?? MHz','#444f40','#d4dbae');
  redoWarSign(2.22,1.341,-4.0,'TUNE\n6.24 MHz','#bfb39c','#302e27');
  redoWarSign(-8.8,2.78,-34.32,'SIGNAL MAP\nNORTH RIDGE / 1944','#d3c5a4','#423b30');
  redoWarSign(-5.0,2.65,-34.32,'ROUTING ORDER\nGEN  >  TX\nANT  >  RX\nCLOCK  >  REC','#bcb19b','#383628');
  redoWarSign(8.75,2.54,-33.65,'SIGNAL RELAY / PATCH 07','#455a4d','#c5d4b8');
  const station=new THREE.Group();station.position.set(gx,0,gz);warPreview.add(station);
  const dark=new THREE.MeshStandardMaterial({color:0x303b36,metalness:.65,roughness:.62});
  const olive=new THREE.MeshStandardMaterial({color:0x626957,metalness:.45,roughness:.7});
  const brass=new THREE.MeshStandardMaterial({color:0xa78b57,metalness:.72,roughness:.45});
  const glow=new THREE.MeshStandardMaterial({color:0x75dce8,emissive:0x40dfff,emissiveIntensity:.02,roughness:.35});
  const mesh=(geo,mat,x,y,z,parent=station)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);parent.add(m);return m;};
  const box=(w,h,d,mat,x,y,z)=>mesh(new THREE.BoxGeometry(w,h,d),mat,x,y,z);
  box(.81,.12,.76,dark,0,.06,0);
  box(.50,.91,.49,olive,0,.57,0);
  box(.82,.52,.66,dark,0,1.23,0);
  box(.86,.08,.70,olive,0,1.51,0);
  // Two exposed faces make the station recognizable from either end of the corridor.
  for(const side of [-1,1]){
    const z=side*.342;
    const plate=mesh(new THREE.CylinderGeometry(.207,.207,.045,32),brass,0,1.27,z);plate.rotation.x=Math.PI/2;
    mesh(new THREE.TorusGeometry(.151,.023,8,36),glow,0,1.27,z+side*.027);
    const socket=mesh(new THREE.CylinderGeometry(.122,.122,.033,32),dark,0,1.27,z+side*.039);socket.rotation.x=Math.PI/2;
    for(const x of [-.30,.30]){
      const bolt=mesh(new THREE.CylinderGeometry(.033,.033,.03,10),brass,x,1.09,z);bolt.rotation.x=Math.PI/2;
      const lamp=mesh(new THREE.SphereGeometry(.043,12,8),glow,x,1.39,z+side*.015);lamp.scale.z=.65;
    }
    const tex=warSignTexture('WATCH RELAY',.60,.19,'#27332f','#e1d5b0');
    const sign=mesh(new THREE.PlaneGeometry(.60,.19),new THREE.MeshBasicMaterial({map:tex,side:THREE.DoubleSide}),0,.92,z+side*.012);
    if(side<0)sign.rotation.y=Math.PI;
  }
  // Side socket faces the walkable aisle; attached power conduit reaches the floor.
  const sideRing=mesh(new THREE.TorusGeometry(.18,.027,8,40),glow,-.423,1.27,0);sideRing.rotation.y=Math.PI/2;
  const sidePlate=mesh(new THREE.CylinderGeometry(.14,.14,.04,24),brass,-.428,1.27,0);sidePlate.rotation.z=Math.PI/2;
  mesh(new THREE.CylinderGeometry(.05,.05,1.05,12),dark,.34,.58,.22);
  mesh(new THREE.CylinderGeometry(.09,.09,.09,16),brass,0,1.59,0);
  mesh(new THREE.SphereGeometry(.12,18,12),glow,0,1.70,0);
  const beacon=new THREE.PointLight(0x65e8ff,0,6,2);beacon.position.set(-.3,1.72,0);station.add(beacon);
  station.traverse(o=>{if(o.isMesh){o.userData.action='warExit';clickable.push(o);}});
  gate.pos.set(gx,0,gz);gate.range=2.65;gate.label='Activate pocket watch at the relay';
  gate.enabled=()=>warFragmentTaken&&!warEndingStarted;
  gate.fn=()=>warEnding();
  const oldNav=warNav;
  warNav=function(p){
    if(!oldNav(p)|| (Math.abs(p.x-gx)<.64&&Math.abs(p.z-gz)<.60))return false;
    if(p.z<-21.1&&Math.abs(Math.abs(p.x)-3.05)<.36&&!(p.z>-25.34&&p.z<-23.52))return false;
    if(Math.abs(p.x)>3.35&&p.z>-21.65&&p.z<-21.1)return false;
    return true;
  };
  const portal=new THREE.Group();portal.position.set(0,1.63,pz);portal.visible=false;warPreview.add(portal);
  const ringMat=new THREE.MeshBasicMaterial({color:0x79eaff,transparent:true,opacity:.9,depthWrite:false});
  const rim=mesh(new THREE.TorusGeometry(1.05,.075,12,80),ringMat,0,0,0,portal);rim.scale.y=1.40;
  const rim2=mesh(new THREE.TorusGeometry(1.16,.023,8,80),ringMat,0,0,.015,portal);rim2.scale.y=1.40;
  const cv=document.createElement('canvas');cv.width=cv.height=256;const ctx=cv.getContext('2d');
  const grad=ctx.createRadialGradient(128,128,0,128,128,126);
  grad.addColorStop(0,'rgba(232,250,255,.98)');grad.addColorStop(.35,'rgba(88,191,247,.8)');grad.addColorStop(.77,'rgba(46,138,223,.48)');grad.addColorStop(1,'rgba(50,164,255,0)');
  ctx.fillStyle=grad;ctx.fillRect(0,0,256,256);
  const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;
  const surface=mesh(new THREE.PlaneGeometry(2.24,3.16),new THREE.MeshBasicMaterial({map:tex,transparent:true,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending}),0,0,.025,portal);
  const portalLight=new THREE.PointLight(0x7ce6ff,0,8,2);portalLight.position.z=.35;portal.add(portalLight);
  let exitShot=null,walkShot=null;
  const oldReset=resetWar;resetWar=function(...args){portal.visible=false;exitShot=null;walkShot=null;return oldReset(...args);};
  const oldObj=updateObj;
  updateObj=function(s,...args){
    if(warPreview.visible&&typeof s==='string'&&warFragmentTaken&&!warEndingStarted&&(s.includes('corridor')||s.includes('travel through time')))
      s='The third watch piece powers a glowing watch relay in the access corridor. Approach it and press E while looking at it.';
    return oldObj(s,...args);
  };
  warEnding=function(){
    if(warEndingStarted||!warFragmentTaken)return;
    warEndingStarted=true;hero.visible=true;hero.position.set(-1.16,0,gz);hero.rotation.set(0,Math.PI/2,0);resetActing(hero);
    film([pose(-1.9,2.25,gz+2.7,-.50,1.45,gz),pose(-1.85,2.05,gz-1.7,-.50,1.40,gz),pose(-1.75,2.25,gz+1.85,-.45,1.5,gz)],3.5,()=>showDialog([
      {who:'Protagonist',text:'The relay is reacting to the third piece of my watch.'},
      {who:'Radio Operator (radio)',text:'The emergency transmitter is working. We have one chance to warn the others before the bunker goes dark.'},
      {who:'Your response',text:'Do you stay to send the warning?',options:[
        {text:'Help send the warning first',action:()=>warChoice='warn',next:warOutro},
        {text:'Escape before the bunker is struck',action:()=>warChoice='leave',next:warOutro}
      ]}
    ]),f=>{hero.userData.head.rotation.x=.10*soft(f);});
    exitShot=cinema;
  };
  const oldJump=jumpToFuture;
  jumpToFuture=function(){
    hero.visible=true;hero.position.set(0,0,-13.75);hero.rotation.set(0,Math.PI,0);resetActing(hero);
    portal.visible=true;portal.scale.setScalar(.08);
    chapterCard('THE NEXT FRACTURE',2500);
    film([pose(-1.65,2.4,-11.6,0,1.6,-15.15),pose(1.55,2.25,-13.1,0,1.7,-15.8),pose(.8,2.1,-15.15,0,1.65,pz)],3.7,()=>{walkShot=null;oldJump();},f=>{
      const opening=soft(Math.min(1,f/.32));
      portal.scale.setScalar(.08+.92*opening);portalLight.intensity=opening*8;
      const travel=Math.max(0,Math.min(1,(f-.28)/.72));
      hero.position.z=-13.75-2.92*travel;
    });
    walkShot=cinema;
  };
  const oldHero=tfHeroUpdate;
  tfHeroUpdate=function(dt){
    if(warPreview.visible&&state==='film'&&cinema&&(cinema===exitShot||cinema===walkShot)){
      if(tfImportedHero.ready){
        const walking=cinema===walkShot&&cinema.elapsed/cinema.duration>=.28;
        tfHeroPlayAction(walking?'Walk':'Idle',.12);
        tfImportedHero.mixer.update(Math.min(.06,Math.max(0,dt)));
      }
      return;
    }
    return oldHero(dt);
  };
  const oldUpdate=update;
  update=function(dt,t,cinematicDt=dt){
    if(warPreview.visible){
      glow.emissiveIntensity=warFragmentTaken?2.3+.45*Math.sin(t*3):.02;
      beacon.intensity=warFragmentTaken?2.5+.5*Math.sin(t*3):0;
      if(portal.visible){ringMat.opacity=.78+.17*Math.sin(t*5);surface.material.opacity=.87+.10*Math.sin(t*4);}
    }
    return oldUpdate(dt,t,cinematicDt);
  };
  window.TIME_FRACTURE_WAR_EXIT=()=>({position:gate.pos.toArray(),charged:warFragmentTaken,portalVisible:portal.visible,activated:warEndingStarted});
})();


// Chapter 03: seal entrance shell, remove legacy blank sign, rebuild receiver.
(function(){
  const near=(a,b)=>Math.abs(a-b)<.015;
  const blank=warPreview.children.find(o=>o.isMesh&&o.geometry.type==='PlaneGeometry'&&near(o.position.x,2.7)&&near(o.position.y,3.3)&&near(o.position.z,-5.91));
  if(blank)warPreview.remove(blank);
  // Entrance floor and ceiling extend to z=6. Close this missing end face.
  wBox(13.05,5.9,.40,warConcrete,0,2.8,5.80);
  // Fill the small corridor-to-room seam, keeping the walkable doorway open.
  for(const s of [-1,1]){
    wBox(.40,5.7,.42,warConcrete,s*2.80,2.8,-6.15);
    wBox(.16,4.5,.20,warSteel,s*2.57,2.25,-5.90);
    wBox(.13,.16,11.65,warSteel,s*6.06,.10,0);
  }
  wBox(12.1,.16,.13,warSteel,0,.10,5.57);
  wBox(5.30,.16,.20,warSteel,0,4.65,-5.90);
  // A closed bunker entrance hatch adds depth without opening the playable boundary.
  wBox(2.78,3.88,.15,warSteel,0,1.94,5.51);
  const hatchMat=new THREE.MeshStandardMaterial({color:0x4b514b,metalness:.53,roughness:.79});
  wBox(2.46,3.53,.15,hatchMat,0,1.80,5.40);
  for(const x of [-1.26,1.26])for(const y of [.29,1.05,1.85,2.65,3.50]){
    const bolt=wCylinder(.055,.055,.035,warBrass,x,y,5.30);bolt.rotation.x=Math.PI/2;
  }
  for(const y of [.75,2.85])wBox(.28,.23,.18,warSteel,-1.12,y,5.25);
  const hatchWheel=warPart(new THREE.TorusGeometry(.31,.047,10,40),warSteel,.54,1.73,5.24);
  for(let i=0;i<4;i++){
    const bar=wBox(.51,.041,.045,warSteel,.54,1.73,5.24);bar.rotation.z=i*Math.PI/4;
  }
  const hub=wCylinder(.09,.09,.12,warBrass,.54,1.73,5.22);hub.rotation.x=Math.PI/2;
  // Hide only the original radio chassis and its face details. Preserve desk,
  // frequency note, lights, puzzle target, and all other chapter objects.
  for(const o of [...warPreview.children]){
    if(!o.isMesh)continue;
    const p=o.position;
    if(p.x>=-4.50&&p.x<=-2.60&&p.y>=1.49&&p.y<=2.22&&p.z>=-4.02&&p.z<=-3.55){
      warPreview.remove(o);
      const i=clickable.indexOf(o);if(i>=0)clickable.splice(i,1);
    }
  }
  const radio=new THREE.Group();radio.name='1944 Shortwave Receiver';radio.position.set(-3.55,1.31,-3.96);warPreview.add(radio);
  const metal=new THREE.MeshStandardMaterial({color:0x4c5545,metalness:.48,roughness:.68});
  const face=new THREE.MeshStandardMaterial({color:0x252a26,metalness:.58,roughness:.61});
  const trim=new THREE.MeshStandardMaterial({color:0x73776a,metalness:.75,roughness:.52});
  const rubber=new THREE.MeshStandardMaterial({color:0x141714,roughness:.91});
  const brass=new THREE.MeshStandardMaterial({color:0x9b8353,metalness:.65,roughness:.46});
  const lampMat=new THREE.MeshStandardMaterial({color:0x79aa67,emissive:0x5ea63c,emissiveIntensity:.7,roughness:.30});
  function part(g,m,x,y,z,parent=radio){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;}
  function bx(w,h,d,m,x,y,z,parent=radio){return part(new THREE.BoxGeometry(w,h,d),m,x,y,z,parent);}
  function cyl(r,h,m,x,y,z,parent=radio){const o=part(new THREE.CylinderGeometry(r,r,h,24),m,x,y,z,parent);o.rotation.x=Math.PI/2;return o;}
  function tube(points,r,m,parent=radio){return part(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p))),18,r,8,false),m,0,0,0,parent);}
  function panel(w,h,x,y,z,draw){
    const cv=document.createElement('canvas');cv.width=768;cv.height=Math.round(768*h/w);
    const ctx=cv.getContext('2d');draw(ctx,cv.width,cv.height);
    const map=new THREE.CanvasTexture(cv);map.colorSpace=THREE.SRGBColorSpace;
    return part(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map,roughness:.77,metalness:.12}),x,y,z);
  }
  // Reinforced steel field receiver, raised feet, corner armor and recessed face.
  for(const x of [-.78,.78])for(const z of [-.28,.28])bx(.18,.075,.16,rubber,x,.0375,z);
  bx(1.86,.94,.82,metal,0,.545,0);
  bx(1.79,.84,.045,face,0,.55,.425);
  for(const x of [-.90,.90])bx(.07,.98,.86,trim,x,.545,0);
  for(const y of [.09,1.00])bx(1.90,.055,.86,trim,0,y,0);
  for(const x of [-.80,.80])for(const y of [.17,.92]){
    cyl(.033,.024,trim,x,y,.462);bx(.042,.008,.005,face,x,y,.477);
  }
  // A hand-painted tuning scale, realistic analog meter and speaker grille.
  panel(.87,.24,-.29,.79,.452,(ctx,w,h)=>{
    ctx.fillStyle='#d5c6a0';ctx.fillRect(0,0,w,h);
    ctx.strokeStyle='#4c483a';ctx.lineWidth=3;ctx.strokeRect(7,7,w-14,h-14);
    ctx.fillStyle='#312d25';ctx.font='bold 22px monospace';ctx.textAlign='center';
    ctx.fillText('SHORT WAVE  /  MHz',w/2,30);
    for(let i=0;i<=60;i++){const x=36+i*(w-72)/60;ctx.beginPath();ctx.moveTo(x,h*.41);ctx.lineTo(x,h*(i%10===0?.73:i%5===0?.63:.55));ctx.stroke();}
    ctx.font='22px monospace';for(let i=0;i<7;i++)ctx.fillText(String(3+i),36+i*(w-72)/6,h*.91);
  });
  const needle=bx(.012,.12,.012,brass,-.29,.77,.465);
  panel(.42,.28,.51,.78,.453,(ctx,w,h)=>{
    ctx.fillStyle='#cbbd91';ctx.fillRect(0,0,w,h);
    const cx=w/2,cy=h*.86,r=h*.68;ctx.strokeStyle='#39382d';ctx.lineWidth=5;ctx.beginPath();ctx.arc(cx,cy,r,Math.PI*1.16,Math.PI*1.84);ctx.stroke();
    for(let i=0;i<=10;i++){const a=Math.PI*(1.16+i*.068);ctx.beginPath();ctx.moveTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r);ctx.lineTo(cx+Math.cos(a)*(r-18),cy+Math.sin(a)*(r-18));ctx.stroke();}
    ctx.fillStyle='#343329';ctx.font='bold 34px monospace';ctx.textAlign='center';ctx.fillText('SIGNAL',cx,h*.46);
  });
  const meterNeedle=bx(.012,.13,.014,brass,.51,.72,.469);meterNeedle.rotation.z=.75;
  cyl(.233,.025,trim,-.56,.42,.459);
  cyl(.207,.026,rubber,-.56,.42,.475);
  for(let ix=-4;ix<=4;ix++)for(let iy=-4;iy<=4;iy++){
    const x=ix*.041,y=iy*.041;if(x*x+y*y>.187*.187)continue;
    cyl(.012,.007,trim,-.56+x,.42+y,.491);
  }
  function knob(x,y,r){
    cyl(r+.025,.028,trim,x,y,.464);const o=cyl(r,.095,rubber,x,y,.509);
    for(let i=0;i<12;i++){const a=i*Math.PI/6;const rib=bx(.018,.032,.075,face,x+Math.sin(a)*r,y+Math.cos(a)*r,.51);rib.rotation.z=-a;}
    bx(.012,r*.63,.008,brass,x,y+r*.22,.559);return o;
  }
  knob(-.08,.40,.14);knob(.28,.40,.10);knob(.60,.40,.10);
  for(const x of [-.07,.26,.59]){cyl(.041,.027,trim,x,.20,.468);const sw=bx(.026,.072,.037,brass,x,.22,.495);sw.rotation.z=-.3;}
  const status=cyl(.035,.022,lampMat,.78,.58,.467);
  panel(.71,.09,.30,.13,.455,(ctx,w,h)=>{ctx.fillStyle='#353a30';ctx.fillRect(0,0,w,h);ctx.fillStyle='#d2c6a0';ctx.font='bold '+Math.floor(h*.54)+'px monospace';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('FIELD RECEIVER  •  1944',w/2,h/2);});
  // Raised cooling louvers and attached grab handles on the side panels.
  for(const side of [-1,1]){
    for(let i=0;i<7;i++)bx(.028,.028,.47,face,side*.942,.36+i*.065,-.06);
    tube([[side*.95,.48,-.30],[side*1.05,.48,-.27],[side*1.07,.48,0],[side*1.05,.48,.27],[side*.95,.48,.30]],.031,trim);
  }
  const socket=cyl(.07,.04,brass,-.76,.86,-.43);socket.rotation.x=Math.PI/2;
  // Attached antenna lead coils down the rear of the desk.
  tube([[-.76,.86,-.43],[-.78,.71,-.48],[-.78,.20,-.48],[-.72,.03,-.43],[-.49,.02,-.42]],.025,rubber);
  // Preserve interaction even when aiming at the newly modeled front or side.
  radio.traverse(o=>{if(o.isMesh){o.userData.action='radio';clickable.push(o);}});
  const prev=update;
  update=function(dt,t,cinematicDt=dt){
    if(warPreview.visible){
      const f=Math.max(0,Math.min(1,(warFreq-3)/6));
      needle.position.x=-.29+(f-.5)*.75;
      meterNeedle.rotation.z=.82-1.64*warSignalStrength()/100;
      lampMat.emissiveIntensity=warTuned?1.5:.45+.12*Math.sin(t*3);
    }
    return prev(dt,t,cinematicDt);
  };
  window.TIME_FRACTURE_BUNKER_V12=()=>({blankRemoved:!blank||!blank.parent,receiver:radio.name,entranceClosed:true});
})();


// Chapter 03/04 environmental finish: field case and AEON architecture.
(function finishCaseAndAeon(){
  const mat=(color,roughness=.6,metalness=.35)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
  const olive=mat(0x454b37,.74,.55), edge=mat(0x222920,.65,.68), worn=mat(0x7b8066,.62,.65),
        steel=mat(0x777b72,.42,.8), foam=mat(0x292c25,.98,.03), cloth=mat(0x555344,.97,.02);
  function box(parent,w,h,d,m,x,y,z){
    const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);parent.add(o);o.castShadow=true;o.receiveShadow=true;return o;
  }
  function cylinder(parent,r,h,m,x,y,z,axis='y'){
    const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,12),m);o.position.set(x,y,z);
    if(axis==='x')o.rotation.z=Math.PI/2;if(axis==='z')o.rotation.x=Math.PI/2;
    parent.add(o);o.castShadow=true;return o;
  }
  // Replace the solid cube with a hollow, steel-sided 1940s field case.
  warCaseBase.visible=false;warCaseTop.visible=false;
  const body=new THREE.Group();body.name='Hollow military instrument case';warCache.add(body);
  box(body,1.35,.095,.87,olive,0,.18,0);
  for(const s of [-1,1]){
    box(body,.075,.49,.87,olive,s*.637,.43,0);
    box(body,1.22,.49,.075,olive,0,.43,s*.397);
    box(body,.09,.055,.88,worn,s*.637,.693,0);
    box(body,1.34,.055,.08,worn,0,.693,s*.398);
    box(body,.10,.10,.89,edge,s*.62,.16,0);
    for(const z of [-.397,.397]){
      box(body,.13,.50,.095,edge,s*.61,.43,z);
      for(const y of [.26,.61])cylinder(body,.022,.018,steel,s*.61,y,z+Math.sign(z)*.055,'z');
    }
    for(const x of [-.46,.46])box(body,.055,.34,.024,worn,x,.43,s*.444);
  }
  box(body,1.18,.07,.72,foam,0,.255,0);
  // Raised fitted lining around a central recess. The fragment rests face-up inside it.
  for(const x of [-.46,.46])box(body,.28,.10,.70,cloth,x,.34,0);
  for(const z of [-.30,.30])box(body,.66,.10,.10,cloth,0,.34,z);
  for(const x of [-.45,.45]){
    box(body,.15,.18,.045,steel,x,.56,.455);
    box(body,.085,.12,.055,edge,x,.59,.484);
    cylinder(body,.028,.13,steel,x,.62,.49,'x');
    cylinder(body,.042,.24,steel,x,.70,-.44,'x');
  }
  // Folded metal carry handle with bolted mounts.
  for(const x of [-.18,.18]){box(body,.105,.105,.035,steel,x,.38,.455);box(body,.055,.055,.10,edge,x,.38,.505);}
  const handle=new THREE.Mesh(new THREE.TorusGeometry(.17,.026,8,24,Math.PI),edge);
  handle.position.set(0,.38,.54);handle.rotation.z=Math.PI;body.add(handle);
  const lid=new THREE.Group();lid.name='Reinforced hinged case lid';warCaseLid.add(lid);
  box(lid,1.36,.085,.88,olive,0,.045,.435);
  box(lid,1.18,.025,.72,foam,0,-.009,.435);
  for(const s of [-1,1]){
    box(lid,.075,.085,.89,edge,s*.64,.015,.435);
    box(lid,1.31,.085,.075,edge,0,.015,.435+s*.40);
    box(lid,.06,.018,.73,worn,s*.43,.096,.435);
  }
  for(const x of [-.45,.45])box(lid,.10,.09,.055,steel,x,.01,.88);
  const label=document.createElement('canvas');label.width=512;label.height=160;
  const lc=label.getContext('2d');lc.fillStyle='#454a37';lc.fillRect(0,0,512,160);lc.strokeStyle='#b5ac83';lc.lineWidth=5;lc.strokeRect(12,12,488,136);lc.fillStyle='#ddd1a4';lc.font='bold 41px monospace';lc.textAlign='center';lc.fillText('SIGNAL CORPS',256,66);lc.font='28px monospace';lc.fillText('FIELD CASE / 07',256,118);
  const lt=new THREE.CanvasTexture(label);lt.colorSpace=THREE.SRGBColorSpace;
  const plate=new THREE.Mesh(new THREE.PlaneGeometry(.72,.22),new THREE.MeshStandardMaterial({map:lt,roughness:.8}));
  plate.position.set(0,.101,.435);plate.rotation.x=-Math.PI/2;lid.add(plate);
  for(const g of [body,lid])g.traverse(o=>{if(o.isMesh){o.userData.action='watchCase';clickable.push(o);}});
  // Keep the original interaction and its pointer-lock handling intact.

  // Finished research facility shell. All wall sections stop at the existing walkable route.
  const shell=mat(0x314653,.73,.25), trim=mat(0x172a36,.56,.55), alloy=mat(0x7c929c,.47,.62),
        panel=mat(0x405d6c,.58,.42), rubber=mat(0x1b3039,.85,.12), cyan=new THREE.MeshBasicMaterial({color:0x79cdd5});
  const f=(w,h,d,m,x,y,z)=>box(futurePreview,w,h,d,m,x,y,z);
  // Close the atrium's open rear wings and lab front walls rather than showing voids.
  for(const s of [-1,1]){
    f(3.77,5.75,.28,shell,s*4.79,2.78,-6.22);
    f(10.98,5.75,.28,shell,s*8.44,2.78,-21.25);
    f(.22,5.7,.25,alloy,s*2.77,2.78,-6.15);
    f(.22,5.7,.25,alloy,s*2.77,2.78,-21.25);
    f(.14,.18,12.1,trim,s*6.46,.09,0);
    f(.12,.17,15.2,trim,s*2.75,.09,-13.75);
    f(.13,.18,13.1,trim,s*13.77,.09,-28);
  }
  f(6.05,5.75,.28,shell,0,2.78,-25.75);
  // Door frames on both sides of the cross-passage (clear opening at z -21.4 to -25.75).
  for(const s of [-1,1]){
    for(const z of [-21.45,-25.55])f(.26,4.25,.22,alloy,s*3.19,2.125,z);
    f(.28,.40,4.30,trim,s*3.19,4.28,-23.50);
    f(.13,.07,3.91,cyan,s*3.18,4.05,-23.50);
  }
  // Panel seams, inset metal ribs and lighting on the long hallway.
  for(const z of [-8.5,-11.7,-14.9,-18.1]){
    f(5.50,.22,.24,trim,0,5.58,z);
    f(4.8,.045,.15,cyan,0,5.445,z);
    for(const s of [-1,1]){
      f(.085,4.52,.16,alloy,s*2.74,2.35,z);
      f(.045,.13,2.75,alloy,s*2.75,3.94,z);
      f(.045,.13,2.75,trim,s*2.75,.72,z);
      f(.06,.68,1.65,panel,s*2.75,1.67,z);
    }
  }
  for(const s of [-1,1]){
    for(const z of [-4.5,-1.8,1.0,3.8]){
      f(.09,4.85,.15,trim,s*6.48,2.65,z);
      f(.05,.12,2.35,alloy,s*6.44,4.78,z);
    }
    f(.085,.095,11.7,cyan,s*6.42,4.95,0);
    // Vertical light accents flank the entrance to the main passage.
    f(.16,3.95,.10,trim,s*3.25,2.50,-6.04);
    f(.075,3.55,.05,cyan,s*3.25,2.50,-5.97);
    // Ceiling service channels on the lab perimeter.
    for(const x of [s*5.1,s*9.1,s*12.7]){
      f(.18,.25,12.8,trim,x,5.48,-28);
      f(.095,.04,12.3,cyan,x,5.33,-28);
    }
  }
  // Rear entrance bulkhead, service grille and identity plate.
  f(4.0,3.65,.13,trim,0,1.85,6.06);
  for(const s of [-1,1]){
    f(1.82,3.35,.11,panel,s*.94,1.82,5.97);
    f(.08,3.20,.045,alloy,s*.12,1.82,5.90);
    f(.10,.80,.055,cyan,s*1.72,2.05,5.89);
  }
  for(let i=0;i<9;i++)f(1.55,.035,.035,alloy,-4.55,3.37+i*.10,-6.04);
  futureCaption('AEON  /  ACCESS CONTROL',2.8,.43,-4.75,2.65,-6.03);
  futureCaption('TEMPORAL SYSTEMS',2.75,.42,4.72,3.7,-6.03);
  futureCaption('LAB ACCESS',2.8,.42,0,3.95,-25.58);
  for(const side of [-1,1]){
    // Mount on the solid lintel, not across the open doorway below it.
    f(.07,.34,2.85,panel,side*3.02,4.29,-23.5);
    const sign=futureCaption(side<0?'01 / OPTICS LAB':'02 / REACTOR CORE',2.65,.29,side*2.975,4.29,-23.5);
    sign.rotation.y=-side*Math.PI/2;
  }
  // The old sign panels sat in front of empty space, now mount them inside their rooms.
  for(const o of futurePreview.children){
    if(!o.isMesh||Math.abs(Math.abs(o.position.x)-8.3)>.015)continue;
    if(Math.abs(o.position.z+21.53)<.015||Math.abs(o.position.z+21.63)<.015){
      o.position.z=-21.44+(o.position.z+21.63)*-.5;
      if(o.geometry.type==='PlaneGeometry')o.rotation.y=Math.PI;
    }
  }
  // Add wall-backed data panels to the atrium's blank left side.
  for(const z of [-3.25,.05]){
    // Center each display in the clear bay between full-height atrium pilasters.
    f(.10,1.45,2.8,trim,-6.43,2.48,z);
    const screen=futureCaption(z<0?'AEON / SYSTEM STATUS':'TEMPORAL NETWORK',2.52,1.12,-6.35,2.48,z);
    screen.rotation.y=Math.PI/2;
    f(.08,.055,2.55,cyan,-6.34,1.76,z);
  }
  // ECHO's pedestal receives a grounded enclosed instrument chassis; retain all controls.
  f(2.10,.72,1.20,trim,2.55,.56,-2.5);
  f(1.95,.52,.035,panel,2.55,.60,-1.88);
  for(let i=0;i<8;i++)f(.11,.26,.035,rubber,1.82+i*.205,.60,-1.85);
  f(1.78,.045,.035,cyan,2.55,.90,-1.85);
  // Equipment racks sit against the outside lab walls, outside the puzzle approach.
  for(const s of [-1,1]){
    for(const z of [-24.6,-28.0,-31.4]){
      f(.62,2.50,1.75,trim,s*13.30,1.25,z);
      f(.045,2.25,1.57,panel,s*12.97,1.28,z);
      for(let j=0;j<5;j++){
        f(.045,.22,1.36,rubber,s*12.92,.55+j*.34,z);
        f(.046,.065,.12,cyan,s*12.89,.55+j*.34,z-.48);
      }
    }
  }
  // Floor edge markers are flush and leave a continuous navigation surface.
  for(const z of [-9,-12,-15,-18]){
    for(const s of [-1,1])f(.045,.012,2.6,alloy,s*2.43,.009,z);
  }
  // Prevent walking through the new perimeter equipment and the ECHO console.
  const oldNav=futureNav;
  futureNav=function(p){
    if(!oldNav(p))return false;
    if(Math.abs(p.x-2.55)<1.28&&Math.abs(p.z+2.5)<.88)return false;
    if(Math.abs(p.x)>12.70&&[-24.6,-28,-31.4].some(z=>Math.abs(p.z-z)<1.02))return false;
    return true;
  };
  window.TIME_FRACTURE_CASE_AEON=()=>({case:body.name,lid:lid.name,facilityFinished:true});
})();


// AEON v14 — accessible puzzle UI, correctly oriented archive hardware, finished interiors.
(function aeonFacilityV14(){
  // Release the pointer for every actual puzzle panel, including future puzzles.
  const puzzleIds=['puzzle','medievalPuzzle','warRadioPuzzle','warPatchPuzzle','futureOpticsPuzzle','futureSyncPuzzle'];
  const puzzleStates=new Set(['puzzle','medievalPuzzle','warRadio','warPatch','futureOptics','futureSync']);
  const modalOpen=()=>puzzleStates.has(state)||puzzleIds.some(id=>{
    const el=document.getElementById(id);
    return el&&!el.classList.contains('hidden')&&getComputedStyle(el).display!=='none';
  });
  const cursorStyle=document.createElement('style');
  cursorStyle.textContent='body.tfPuzzleCursor,body.tfPuzzleCursor canvas{cursor:default!important}body.tfPuzzleCursor button,body.tfPuzzleCursor input,body.tfPuzzleCursor #futureMirrorCanvas{cursor:pointer!important}body.tfPuzzleCursor #tfFpsDot{opacity:0!important}';
  document.head.appendChild(cursorStyle);
  let releasing=false;
  function syncCursor(){
    const open=modalOpen();
    document.body.classList.toggle('tfPuzzleCursor',open);
    if(open){
      drag=false;
      if(document.pointerLockElement&&!releasing&&document.exitPointerLock){
        releasing=true;try{document.exitPointerLock();}catch(e){releasing=false;}
      }
    }else releasing=false;
  }
  document.addEventListener('pointerlockchange',()=>{releasing=false;syncCursor();});
  const cursorObserver=new MutationObserver(syncCursor);
  for(const id of puzzleIds){const el=document.getElementById(id);if(el)cursorObserver.observe(el,{attributes:true,attributeFilter:['class']});}
  for(const t of futureTargets){
    if(t.id!=='optics'&&t.id!=='synchronizer')continue;
    const fn=t.fn;t.fn=function(...args){const result=fn(...args);syncCursor();return result;};
  }
  const previousExplore=enterFutureExplore;
  enterFutureExplore=function(...args){
    const result=previousExplore(...args);syncCursor();
    if(tfFpsDesktop&&!tfFpsLocked()&&navigator.userActivation?.isActive){
      try{const p=tfFpsCanvas.requestPointerLock();if(p?.catch)p.catch(()=>{});}catch(e){}
    }
    return result;
  };
  const previousUpdate=update;
  update=function(dt,t,cinematicDt=dt){const result=previousUpdate(dt,t,cinematicDt);syncCursor();return result;};
  syncCursor();

  const metal=(color,roughness=.5,metalness=.45)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
  const ivory=metal(0x9caeb6,.48,.45), graphite=metal(0x192a34,.48,.62), silver=metal(0x687e88,.42,.7),
        slate=metal(0x3b515e,.62,.4), black=metal(0x0b151d,.7,.2),
        light=new THREE.MeshBasicMaterial({color:0x6bdfdf}), amber=new THREE.MeshBasicMaterial({color:0xe9b568});
  const original=futurePreview.children.slice();
  const near=(a,b,e=.025)=>Math.abs(a-b)<e;
  const box=(w,h,d,m,x,y,z,parent=futurePreview)=>{
    const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);
    o.position.set(x,y,z);o.castShadow=false;o.receiveShadow=true;parent.add(o);return o;
  };
  const ring=(r,t,m,x,y,z,parent=futurePreview)=>{
    const o=new THREE.Mesh(new THREE.TorusGeometry(r,t,8,32),m);o.position.set(x,y,z);parent.add(o);return o;
  };
  function panelTexture(w,h,paint){
    const c=document.createElement('canvas');c.width=w;c.height=h;
    paint(c.getContext('2d'),w,h);
    const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;
  }
  function face(w,h,texture,x,y,z,rot=0,parent=futurePreview){
    const o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:texture}));
    o.position.set(x,y,z);o.rotation.y=rot;parent.add(o);return o;
  }
  function label(text,sub){
    return panelTexture(768,160,(c,w,h)=>{
      c.fillStyle='#101f29';c.fillRect(0,0,w,h);
      c.fillStyle='#6ad9db';c.fillRect(0,0,12,h);c.fillRect(20,h-6,w-40,2);
      c.font='bold 42px Arial';c.fillStyle='#e0f4f5';c.fillText(text,35,65);
      c.font='24px monospace';c.fillStyle='#8fb8c1';c.fillText(sub,36,113);
    });
  }
  // North wall of optics lab is at z=-21.25. Walkable space is on its negative-z side.
  // Hide the old backward-facing signs, screens and disconnected legs.
  for(let i=0;i<3;i++){
    const x=-11.05+i*2.57;
    for(const o of original){
      if(!o.isMesh||!near(o.position.x,x))continue;
      const p=o.position;
      if(p.y<3.6&&p.y>.1&&p.z>-22.62&&p.z<-21.68)o.visible=false;
    }
    futureArchives[i].visible=false;
  }
  const archivePanels=[];
  const names=['CAVE ERA','KINGDOM ERA','YEAR 1944'];
  function archiveImage(i,powered,read){
    return panelTexture(768,512,(c,w,h)=>{
      const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'#102c3a');g.addColorStop(1,'#07121e');
      c.fillStyle=g;c.fillRect(0,0,w,h);
      c.strokeStyle='#284856';c.lineWidth=1;
      for(let x=24;x<w;x+=32){c.beginPath();c.moveTo(x,96);c.lineTo(x,h-36);c.stroke();}
      for(let y=96;y<h-32;y+=32){c.beginPath();c.moveTo(24,y);c.lineTo(w-24,y);c.stroke();}
      c.fillStyle='#173b4b';c.fillRect(0,0,w,86);c.fillStyle='#d6f4f2';c.font='bold 30px monospace';c.fillText('AEON // ARCHIVE 00'+(i+1),24,38);
      c.font='19px monospace';c.fillStyle=powered?'#77e0b9':'#e7b475';c.fillText(powered?(read?'RECORD REVIEWED':'RECORD AVAILABLE'):'OPTICAL LINK OFFLINE',25,68);
      c.strokeStyle=powered?'#65c9d4':'#426170';c.lineWidth=3;
      c.strokeRect(30,112,440,318);c.strokeRect(490,112,248,318);
      c.save();c.translate(250,270);
      for(let r=50;r<145;r+=29){c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.stroke();}
      c.beginPath();c.moveTo(-135,0);c.lineTo(135,0);c.moveTo(0,-135);c.lineTo(0,135);c.stroke();
      c.lineWidth=5;c.strokeStyle=powered?'#b7f4ed':'#577884';
      if(i===0){for(let k=0;k<5;k++){c.beginPath();c.moveTo(-100+k*38,35);c.lineTo(-78+k*38,-35);c.lineTo(-58+k*38,35);c.stroke();}}
      if(i===1){c.strokeRect(-62,-88,124,176);for(let k=0;k<5;k++){c.beginPath();c.moveTo(-40,-60+k*28);c.lineTo(40,-60+k*28);c.stroke();}}
      if(i===2){c.strokeRect(-100,-50,200,100);for(let k=0;k<4;k++){c.beginPath();c.moveTo(-85,-30+k*20);c.lineTo(20,-30+k*20);c.stroke();}c.beginPath();c.arc(61,0,25,0,Math.PI*2);c.stroke();}
      c.restore();c.font='21px monospace';c.fillStyle='#b5e1e4';c.fillText(powered?names[i]:'NO SIGNAL',507,148);
      for(let k=0;k<7;k++){c.fillStyle='#274955';c.fillRect(510,176+k*30,195,7);c.fillStyle=powered?'#70bfca':'#3b606b';c.fillRect(510,176+k*30,45+(k*37+i*19)%143,7);}
      c.font='17px monospace';c.fillStyle='#a2bfc7';c.fillText('TEMPORAL MEMORY NODE / '+(i+1),30,470);
    });
  }
  for(let i=0;i<3;i++){
    const x=-11.05+i*2.57,g=new THREE.Group();g.name='Archive terminal '+(i+1);g.position.set(x,0,-22.38);futurePreview.add(g);
    const b=(w,h,d,m,a,y,z)=>box(w,h,d,m,a,y,z,g);
    b(1.93,.12,.94,graphite,0,.06,-.24);b(1.64,.95,.57,ivory,0,.56,-.18);
    b(1.48,.74,.06,graphite,0,.57,-.49);
    for(let k=0;k<7;k++)b(1.19,.027,.035,slate,0,.32+k*.07,-.53);
    b(1.82,.15,.96,silver,0,1.08,-.26);
    b(1.67,.06,.66,graphite,0,1.185,-.39);
    const keys=b(1.24,.025,.42,black,0,1.23,-.39);
    for(let k=0;k<8;k++)b(.105,.018,.075,slate,-.50+k*.142,1.252,-.40);
    b(.16,.018,.095,light,.63,1.25,-.4);
    // Monitor cabinet attaches to the wall via two sturdy rear struts.
    for(const s of [-1,1])b(.15,2.42,.22,silver,s*.70,1.75,.28);
    b(1.94,1.42,.23,ivory,0,2.42,.07);
    b(1.80,1.29,.07,graphite,0,2.42,-.073);
    const screen=face(1.68,1.12,archiveImage(i,false,false),0,2.42,-.12,Math.PI,g);
    archivePanels.push(screen);
    const tag=face(1.80,.35,label('ARCHIVE / 00'+(i+1),'TEMPORAL RECORDS'),0,3.35,-.10,Math.PI,g);
    b(1.92,.43,.20,graphite,0,3.35,.025);
    b(1.73,.045,.06,light,0,1.66,-.13);
    for(const o of [screen,keys]){o.userData.action='archive'+i;clickable.push(o);}
  }
  let lastArchiveState='';
  function refreshArchives(){
    const key=String(futureOpticsSolved)+':'+[...futureReadArchives].sort().join(',');
    if(key===lastArchiveState)return;lastArchiveState=key;
    archivePanels.forEach((o,i)=>{o.material.map.dispose();o.material.map=archiveImage(i,futureOpticsSolved,futureReadArchives.has(i));o.material.needsUpdate=true;});
  }
  const oldStatus=futureStatus;
  futureStatus=function(...args){const r=oldStatus(...args);refreshArchives();return r;};
  const oldSolve=solveFutureOptics;
  solveFutureOptics=function(...args){const r=oldSolve(...args);refreshArchives();return r;};
  // Existing archive cutscene was filmed from behind the newly enclosed north wall.
  // Keep the exact narrative, but place both shots inside the optics laboratory.
  inspectFutureArchive=function(i){
    futureReadArchives.add(i);futureStatus();const x=-11.05+i*2.57;
    film([pose(x+1.25,2.35,-25.6,x,2.42,-22.38),pose(x,2.25,-25.15,x,2.42,-22.38)],2.6,
      ()=>showDialog(futureArchiveLines[i],()=>{
        enterFutureExplore(false);
        if(futureReadArchives.size===3&&!futureCoreEnabled&&!futureCoreSolved){
          futureCoreEnabled=true;
          showDialog([
            {who:'ECHO',text:'All three records recovered. The watch is not merely broken; it is linked to the AEON phase reactor.'},
            {who:'ECHO',text:'The final step is to synchronize three pulses in the eastern core. Then the watch can return you to your point of origin.'},
            {who:'Protagonist',text:'My bedroom... I can finally go back.'}
          ],()=>enterFutureExplore(false));
        }
      }));
  };
  for(let i=0;i<3;i++){
    const t=futureTargets.find(t=>t.id==='archive'+i);
    if(t)t.fn=()=>inspectFutureArchive(i);
  }

  // Replace the unfinished thin support strips with full-height structural wall pilasters.
  for(const o of original){
    if(!o.isMesh||o.geometry.type!=='BoxGeometry')continue;
    const p=o.position,g=o.geometry.parameters;
    if(near(g.width,.09)&&near(g.height,4.4)&&near(g.depth,.16))o.visible=false;
    if(near(g.width,.045)&&near(g.height,3.9)&&near(g.depth,.035))o.visible=false;
    // Remove the detached hangers on both old laboratory signs.
    if(near(g.width,.10)&&near(g.height,.70)&&near(p.z,-21.63))o.visible=false;
  }
  for(const s of [-1,1]){
    for(const z of [-4.9,-1.6,1.7,4.9]){
      box(.27,5.67,.32,ivory,s*6.40,2.835,z);
      box(.13,.15,.58,graphite,s*6.35,.075,z);
      box(.13,.15,.58,graphite,s*6.35,5.58,z);
    }
    for(const z of [-9.0,-12.6,-16.2,-19.8]){
      box(.20,5.67,.24,ivory,s*2.70,2.835,z);
      box(.035,3.40,.08,light,s*2.585,2.7,z);
    }
    for(const z of [-23.0,-26.9,-30.5,-33.8]){
      box(.25,5.67,.30,ivory,s*13.72,2.835,z);
      if(z<-26)box(.22,5.67,.30,ivory,s*3.39,2.835,z);
    }
  }
  // Move the atrium header to a continuous overhead bulkhead rather than thin floating struts.
  for(const o of original){
    if(!o.isMesh)continue;
    const p=o.position;
    if(near(p.z,-6.23)&&((near(p.y,3.73)&&near(p.x,0))||near(p.y,4.65)))o.visible=false;
    if(near(p.z,-6.14)&&near(p.y,3.75)&&near(p.x,0))o.visible=false;
    if(near(Math.abs(p.x),8.3)&&p.y>4.3&&p.y<4.8&&p.z<-21.35&&p.z>-21.8)o.visible=false;
  }
  box(5.45,1.37,.45,graphite,0,4.99,-6.18);
  box(5.35,.10,.48,silver,0,4.35,-6.18);
  face(4.9,.85,label('AEON INSTITUTE','TEMPORAL RESEARCH / AUTHORIZED ACCESS'),0,4.99,-5.94);
  box(4.90,.055,.035,light,0,4.48,-5.93);
  for(const s of [-1,1]){
    box(3.65,.78,.18,graphite,s*8.3,4.50,-21.49);
    face(3.40,.62,label(s<0?'OPTICS LAB':'REACTOR CORE',s<0?'SECTOR 01 / ARCHIVES':'SECTOR 02 / PHASE SYSTEMS'),s*8.3,4.50,-21.59,Math.PI);
    for(const x of [s*8.3-1.55,s*8.3+1.55])box(.13,.83,.14,silver,x,5.28,-21.49);
  }

  // Wall cladding, inset technical panels, conduits and floor/ceiling junctions.
  const cladding=panelTexture(512,512,(c,w,h)=>{
    c.fillStyle='#526773';c.fillRect(0,0,w,h);c.fillStyle='#657b86';c.fillRect(7,7,w-14,h-14);
    c.strokeStyle='#354a56';c.lineWidth=4;c.strokeRect(15,15,w-30,h-30);
    c.fillStyle='#526772';c.fillRect(24,24,w-48,24);c.fillRect(24,h-48,w-48,24);
    for(const x of [28,w-28])for(const y of [28,h-28]){c.fillStyle='#263d48';c.beginPath();c.arc(x,y,6,0,Math.PI*2);c.fill();}
    for(let y=55;y<h-55;y+=5){c.fillStyle='rgba(255,255,255,.018)';c.fillRect(24,y,w-48,1);}
  });
  const clad=new THREE.MeshStandardMaterial({map:cladding,roughness:.72,metalness:.32});
  for(const s of [-1,1]){
    for(const z of [-10.4,-13.9,-17.4]){
      box(.035,2.95,2.50,clad,s*2.74,2.36,z);
      box(.065,.10,2.56,graphite,s*2.71,.82,z);
      box(.065,.10,2.56,graphite,s*2.71,3.89,z);
    }
    for(const z of [-3.2,.1,3.4])if(s<0){
      box(.04,2.0,2.43,clad,s*6.49,3.77,z);
    }
    for(const x of [s*5.3,s*9.0,s*12.3]){
      box(2.15,2.3,.035,clad,x,3.8,-34.57);
      box(2.18,.08,.07,silver,x,2.60,-34.53);
    }
    box(.12,.12,12.1,graphite,s*6.43,5.53,0);
    box(.11,.10,12.4,light,s*13.65,5.54,-28);
  }
  // Remove the outdated duplicate OFFLINE label and mount the reactor wall sign
  // forward of the new cladding, in the clear bay beyond the gantry post.
  for(const o of original){
    if(!o.isMesh||o.geometry.type!=='PlaneGeometry')continue;
    const p=o.position;
    if(near(p.x,-8.5)&&near(p.y,2.63)&&near(p.z,-34.54))o.visible=false;
    if(near(p.x,10.4)&&near(p.y,3.85)&&near(p.z,-34.56)){
      o.position.set(12.10,3.85,-34.445);
      o.scale.x=2.55/2.95;
      box(2.67,.62,.10,graphite,12.10,3.85,-34.505);
    }
  }
  // Optical bench: instrument housings, cable channels, glass surrounds and status display.
  for(const x of [-10.10,-9.05,-8.0,-6.95]){
    box(.65,.20,.67,graphite,x,1.24,-30.62);
    box(.56,.055,.54,silver,x,1.365,-30.62);
    box(.085,.05,.08,light,x+.21,1.40,-30.38);
  }
  for(const x of [-10.12,-6.88]){
    box(.66,.80,1.15,graphite,x,.51,-30.6);
    box(.54,.65,.045,ivory,x,.54,-29.99);
    for(let j=0;j<5;j++)box(.40,.028,.04,black,x,.36+j*.074,-29.955);
  }
  const opticGraphic=panelTexture(768,256,(c,w,h)=>{
    c.fillStyle='#0c202c';c.fillRect(0,0,w,h);c.strokeStyle='#64d4d5';c.lineWidth=3;c.strokeRect(10,10,w-20,h-20);
    c.fillStyle='#d5f4ef';c.font='bold 37px monospace';c.fillText('PHOTON ROUTER',30,58);
    c.font='20px monospace';c.fillStyle='#8dc2cc';c.fillText('OPTICAL NETWORK / MANUAL CONTROL',30,91);
    for(let i=0;i<8;i++){c.fillStyle='#234a58';c.fillRect(30+i*88,132,68,78);c.strokeRect(30+i*88,132,68,78);}
    c.beginPath();c.moveTo(45,171);c.lineTo(340,171);c.lineTo(340,146);c.lineTo(670,146);c.stroke();
  });
  box(3.84,.86,.15,graphite,-8.5,3.31,-34.53);
  face(3.65,.70,opticGraphic,-8.5,3.31,-34.43);
  // Reactor gantry: anchored machinery and cable trays, no collision in the approach.
  for(const s of [-1,1]){
    box(.40,5.67,.44,graphite,8.3+s*2.34,2.835,-32.40);
    box(.29,3.2,.045,ivory,8.3+s*2.34,2.75,-32.16);
    box(.07,2.70,.035,light,8.3+s*2.34,2.75,-32.13);
  }
  box(5.08,.46,.58,silver,8.3,5.43,-32.40);
  box(4.66,.12,.16,graphite,8.3,5.16,-32.35);
  for(const y of [.26,2.35]){
    const o=ring(1.82,.08,silver,8.3,y,-30.7);o.rotation.x=Math.PI/2;
  }
  for(const a of [0,Math.PI/2,Math.PI,Math.PI*1.5]){
    const x=8.3+Math.cos(a)*1.67,z=-30.7+Math.sin(a)*1.67;
    const o=box(.16,2.0,.19,graphite,x,1.3,z);o.rotation.y=-a;
  }
  box(1.8,.56,.63,graphite,10.9,.30,-27.05);
  box(1.75,.07,.70,silver,10.9,1.68,-27.05);
  const syncGraphic=panelTexture(640,256,(c,w,h)=>{
    c.fillStyle='#081c29';c.fillRect(0,0,w,h);c.fillStyle='#a6e6e3';c.font='bold 26px monospace';c.fillText('PHASE SYNCHRONIZER',24,40);
    c.strokeStyle='#294f61';for(let y=62;y<240;y+=24){c.beginPath();c.moveTo(24,y);c.lineTo(616,y);c.stroke();}
    c.strokeStyle='#b0a2ed';c.lineWidth=4;c.beginPath();
    for(let x=24;x<616;x++){let y=155+45*Math.sin(x*.044)*Math.sin(x*.009);if(x===24)c.moveTo(x,y);else c.lineTo(x,y);}c.stroke();
  });
  face(1.63,.61,syncGraphic,10.9,1.18,-26.67);
  // Protect the new terminal bases without narrowing the open walkable routes.
  const oldNav=futureNav;
  futureNav=function(p){
    if(!oldNav(p))return false;
    if([-11.05,-8.48,-5.91].some(x=>Math.abs(p.x-x)<1.04&&Math.abs(p.z+22.62)<.56))return false;
    if(Math.abs(p.x-8.3)<1.82&&Math.abs(p.z+30.7)<1.82)return false;
    return true;
  };
  refreshArchives();
  window.TIME_FRACTURE_AEON_V14=()=>({archiveScreens:archivePanels.length,faces:'south / negative z',cursorFree:!document.pointerLockElement,puzzleState:state,facility:'full-height structural supports and instrument consoles'});
})();


// V17 — remove surf-like ambient beds; keep distinct era music and discrete environmental cues.
(function phaseRevealAndSoundV15(){
  window.tfPhaseRevealActive=false;
  const center=new THREE.Vector3(7.6,0,-27.3);
  const receiver=new THREE.Group();receiver.name='AEON fragment recovery terminal';receiver.position.copy(center);futurePreview.add(receiver);
  const dark=new THREE.MeshStandardMaterial({color:0x213640,metalness:.7,roughness:.34});
  const alloy=new THREE.MeshStandardMaterial({color:0x879da8,metalness:.76,roughness:.3});
  const lit=new THREE.MeshStandardMaterial({color:0x4fa5b0,emissive:0x36cfe5,emissiveIntensity:.35,metalness:.35,roughness:.35});
  function mesh(geo,mat,y){const m=new THREE.Mesh(geo,mat);m.position.y=y;receiver.add(m);return m}
  mesh(new THREE.CylinderGeometry(.62,.72,.16,32),dark,.08);
  mesh(new THREE.CylinderGeometry(.38,.48,1.10,32),alloy,.69);
  mesh(new THREE.CylinderGeometry(.57,.48,.16,32),dark,1.24);
  mesh(new THREE.CylinderGeometry(.48,.48,.045,32),alloy,1.34);
  const ring=mesh(new THREE.TorusGeometry(.39,.035,10,40),lit,1.38);ring.rotation.x=Math.PI/2;
  const lamp=new THREE.PointLight(0x9eefff,0,4,2);lamp.position.y=2.15;receiver.add(lamp);
  const beam=mesh(new THREE.CylinderGeometry(.11,.33,.75,24,1,true),new THREE.MeshBasicMaterial({color:0x82eaff,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide}),1.72);
  const oldNav=futureNav;futureNav=function(p){return oldNav(p)&&Math.hypot(p.x-center.x,p.z-center.z)>.77;};
  const originalCapture=captureFuturePulse;
  captureFuturePulse=function(){
    if(state!=='futureSync')return;
    const before=futureSyncStep, oldFilm=film;
    // Intercept only the successful third-pulse film, retaining its original story callback.
    film=function(shots,duration,done,motion){
      window.tfPhaseRevealActive=true;
      chapterCard('FINAL WATCH FRAGMENT',2900);
      return oldFilm([
        pose(5.35,2.85,-24.45,8.1,2.05,-29.0),
        pose(6.2,2.40,-24.85,7.6,1.91,-27.3),
        pose(7.30,2.24,-25.42,7.6,2.10,-27.3)
      ],5.6,done,f=>{if(motion)motion(f);lamp.intensity=3.6*soft(Math.min(1,f*2.5));lit.emissiveIntensity=.35+2.7*soft(f);beam.material.opacity=.10*soft(f);});
    };
    try{originalCapture();}finally{film=oldFilm;}
    if(futureSyncStep===before)effect('error');
    else if(!futureCoreSolved)effect('pulse');
  };
  $('futureSyncHit').onclick=captureFuturePulse;

  // All sounds share the existing Sound toggle and browser-unlocked AudioContext.
  // Filtered noise, resonant layers and envelopes are synthesized, not fetched.
  let ctx=null,bus=null,compressor=null,master=null,musicBus=null,noise=null,layers=null,area='',stepDistance=0,lastStep=0,lastMotion=0,lastPos=null,lastHero=null,progress=null,nextDetail=0,lastInput=0,lastUI=0,lastMode='',lastPortal=0;
  let volume=ch1AudioEnabled?100:0;
  try{const stored=localStorage.getItem('timefracture_volume');if(stored!==null&&Number.isFinite(Number(stored)))volume=Math.round(Math.min(100,Math.max(0,Number(stored))));}catch(e){}
  ch1AudioEnabled=volume>0;
  let legacyAmbientOn=false,musicEra='',musicIndex=0,nextMusic=0;
  const musicVoices=new Set();
  const explorations=new Set(['explore','bedroomExplore','homeExplore','medievalExplore','warExplore','futureExplore']);
  const puzzles=new Set(['puzzle','medievalPuzzle','warRadio','warPatch','futureOptics','futureSync']);
  const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
  const rand=(a,b)=>a+Math.random()*(b-a);
  function init(){
    if(!ch1AudioEnabled)return false;
    if(ctx)return ctx.state==='running';
    try{
      ctx=ch1InitAudio();if(!ctx)return false;
      compressor=ctx.createDynamicsCompressor();compressor.threshold.value=-13;compressor.knee.value=18;compressor.ratio.value=5;compressor.attack.value=.004;compressor.release.value=.22;
      bus=ctx.createGain();bus.gain.value=.88;bus.connect(compressor);
      master=ctx.createGain();master.gain.value=document.hidden?0:volume/100;compressor.connect(master);master.connect(ctx.destination);
      musicBus=ctx.createGain();musicBus.gain.value=0;musicBus.connect(bus);
      noise=ctx.createBuffer(1,Math.floor(ctx.sampleRate*4),ctx.sampleRate);
      const a=noise.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
      function bed(type,f,q){
        const source=ctx.createBufferSource();source.buffer=noise;source.loop=true;
        const filter=ctx.createBiquadFilter();filter.type=type;filter.frequency.value=f;filter.Q.value=q;
        const gain=ctx.createGain();gain.gain.value=0;source.connect(filter);filter.connect(gain);gain.connect(bus);source.start(rand(0,.1),rand(0,3));return {filter,gain};
      }
      function hum(f,type){const osc=ctx.createOscillator(),gain=ctx.createGain();osc.type=type;osc.frequency.value=f;gain.gain.value=0;osc.connect(gain);gain.connect(bus);osc.start();return {osc,gain}}
      layers={air:bed('lowpass',420,.65),texture:bed('bandpass',1800,.75),machine:bed('bandpass',350,2),radio:bed('bandpass',1700,.7),bass:hum(57,'sine'),motor:hum(112,'triangle')};
      return ctx.state==='running';
    }catch(e){console.warn('Optional soundscape unavailable',e);return false}
  }
  function unlock(){if(ch1AudioEnabled){ch1InitAudio();init();}}
  window.addEventListener('pointerdown',unlock,{capture:true,passive:true});
  window.addEventListener('keydown',unlock,{capture:true});
  // Keep the original UI position but replace binary sound control with a persistent master slider.
  const volumeControl=document.createElement('label');
  volumeControl.id='tfVolumeControl';
  volumeControl.style.cssText='display:flex;align-items:center;gap:7px;padding:7px 9px;border-radius:9px;background:#10242cf0;border:1px solid #95bac277;color:#e3eff1;font:12px Arial,sans-serif;pointer-events:auto;white-space:nowrap';
  const volumeText=document.createElement('span');volumeText.textContent='Volume';
  const volumeSlider=document.createElement('input');volumeSlider.type='range';volumeSlider.min='0';volumeSlider.max='100';volumeSlider.step='1';volumeSlider.value=String(volume);volumeSlider.setAttribute('aria-label','Master volume');volumeSlider.style.cssText='width:clamp(64px,10vw,118px);margin:0;accent-color:#82d6de;cursor:pointer;touch-action:none';
  const volumeReadout=document.createElement('span');volumeReadout.style.cssText='min-width:32px;text-align:right;font-variant-numeric:tabular-nums';
  volumeControl.append(volumeText,volumeSlider,volumeReadout);ch1AudioBtn.replaceWith(volumeControl);
  function applyVolume(){
    volumeReadout.textContent=volume+'%';volumeSlider.setAttribute('aria-valuetext',volume+' percent');
    if(master&&ctx)master.gain.setTargetAtTime(document.hidden?0:volume/100,ctx.currentTime,.055);
    if(ch1AmbientGain&&ch1Audio)ch1AmbientGain.gain.setTargetAtTime(legacyAmbientOn&&!document.hidden?.008*volume/100:0,ch1Audio.currentTime,.15);
  }
  volumeSlider.addEventListener('input',()=>{
    volume=Number(volumeSlider.value);ch1AudioEnabled=volume>0;
    try{localStorage.setItem('timefracture_volume',String(volume));localStorage.setItem('timefracture_sound_off',volume===0?'true':'false');}catch(e){}
    if(ch1AudioEnabled)unlock();applyVolume();
  });
  volumeSlider.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End','PageUp','PageDown'].includes(e.key))e.stopPropagation();});
  document.addEventListener('visibilitychange',applyVolume);
  applyVolume();
  // Route legacy watch, latch and travel cues through the same controlled sound bus.
  ch1Ambient=function(on){legacyAmbientOn=!!on;applyVolume();};
  ch1Tone=function(f=0,d=.1,v=.02,kind='triangle',slide=0,delay=0){return tone(f,d,Math.min(.14,v*2.5),kind,Math.max(12,f+slide),delay);};
  function tone(f,d,v,type='sine',end=f,delay=0){
    if(!ch1AudioEnabled||!init())return;
    const t=ctx.currentTime+delay,o=ctx.createOscillator(),g=ctx.createGain();o.type=type;
    o.frequency.setValueAtTime(Math.max(12,f),t);o.frequency.exponentialRampToValueAtTime(Math.max(12,end),t+d);
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,v),t+Math.min(.025,d*.2));g.gain.exponentialRampToValueAtTime(.0001,t+d);
    o.connect(g);g.connect(bus);o.start(t);o.stop(t+d+.025);o.onended=()=>{o.disconnect();g.disconnect()};
  }
  function burst(d,v,f=900,q=.8,delay=0,end=f,type='bandpass'){
    if(!ch1AudioEnabled||!init())return;
    const t=ctx.currentTime+delay,s=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=noise;filter.type=type;filter.Q.value=q;
    filter.frequency.setValueAtTime(f,t);filter.frequency.exponentialRampToValueAtTime(Math.max(40,end),t+d);
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,v),t+Math.min(.018,d*.2));g.gain.exponentialRampToValueAtTime(.0001,t+d);
    s.connect(filter);filter.connect(g);g.connect(bus);s.start(t,rand(0,Math.max(.01,3.8-d)));s.stop(t+d+.02);s.onended=()=>{s.disconnect();filter.disconnect();g.disconnect()};
  }
  function effect(id){
    if(!ch1AudioEnabled||!init())return;
    if(id==='success'){tone(392,.40,.15,'triangle',392);tone(523,.45,.15,'triangle',523,.13);tone(659,.62,.15,'triangle',659,.26);tone(784,.85,.14,'sine',784,.39);burst(.55,.18,1600,.8,.13,350);}
    else if(id==='fragment'){tone(110,.65,.17,'sine',55);tone(440,.65,.15,'triangle',880,.10);tone(660,.9,.13,'sine',990,.22);tone(1320,.7,.09,'sine',1320,.40);burst(.65,.20,2500,1,.05,750);}
    else if(id==='portal'){tone(65,1.4,.18,'sine',110);tone(110,1.25,.12,'triangle',740,.1);burst(1.4,.30,380,.6,0,2500);tone(740,.7,.10,'triangle',180,.55);}
    else if(id==='pulse'){tone(620,.18,.13,'triangle',880);tone(1120,.25,.07,'sine',790,.05);}
    else if(id==='error'){tone(190,.16,.12,'triangle',110);burst(.15,.08,450,1);}
    else if(id==='radio'){burst(.55,.25,1500,.7,0,700);tone(740,.22,.06,'sine',540,.07);}
    else if(id==='machine'){burst(.34,.24,720,1.4,0,200);tone(95,.33,.12,'triangle',60);tone(410,.09,.07,'triangle',160,.16);}
    else if(id==='wood'){burst(.20,.20,380,.8,0,160);tone(140,.17,.12,'sine',62);burst(.10,.08,1900,1,.06,700);}
    else if(id==='paper'){burst(.28,.18,3300,.7,0,900);burst(.12,.09,2100,.7,.15,1200);}
    else if(id==='fire'){burst(.4,.15,850,.7,0,380);tone(170,.08,.06,'sine',80,.06);}
    else {tone(390,.075,.065,'triangle',215);burst(.065,.08,1400,1.0,0,500);}
  }
  function foot(era){
    const n=rand(.87,1.13);
    if(era==='home'){burst(.14,.27,440*n,.65,0,160);tone(105*n,.12,.18,'sine',49);}
    else if(era==='cave'){burst(.19,.36,1100*n,.8,0,370);burst(.08,.15,3400*n,1,.035,1200);tone(91*n,.14,.15,'sine',48);}
    else if(era==='medieval'){burst(.12,.24,760*n,1,0,280);tone(155*n,.16,.17,'triangle',74);burst(.11,.10,2500,1,.055,950);}
    else if(era==='war'){burst(.15,.30,640*n,.8,0,240);tone(115*n,.16,.20,'sine',55);burst(.10,.12,2200,1,.04,800);}
    else if(era==='future'){burst(.13,.27,1700*n,1,0,480);tone(205*n,.13,.15,'triangle',90);tone(540*n,.09,.065,'sine',240,.03);}
  }
  function world(){
    if(document.body.classList.contains('tfLostVoid'))return 'void';
    if(document.body.classList.contains('in-cave'))return 'cave';
    if(document.body.classList.contains('in-medieval'))return 'medieval';
    if(document.body.classList.contains('in-war'))return 'war';
    if(document.body.classList.contains('in-future'))return 'future';
    if(photoRoom.visible||bedroom.visible)return 'home';
    return '';
  }
  function level(node,val){node.gain.gain.setTargetAtTime(val,ctx.currentTime,.20)}
  function filter(node,f){node.filter.frequency.setTargetAtTime(f,ctx.currentTime,.28)}
  function mix(era,t){
    if(!ctx||!layers)return;
    const active=started&&state!=='title'&&state!=='completed'&&ch1AudioEnabled;
    const scale=active?(state==='paused'?.14:1):0;
    const pos=explorations.has(state)?player:camera.position;
    const near=(x,z,r)=>clamp(1-Math.hypot(pos.x-x,pos.z-z)/r,0,1);
    const a=layers;let air=0,texture=0,machine=0,radio=0,bass=0,motor=0,af=400,tf=1500,mf=300,bf=55,of=110;
    if(era==='home'){bass=.022;motor=.009;bf=58;of=116;}
    if(era==='cave'){/* Music and individual campfire crackles only; no looping wind or water. */}
    if(era==='medieval'){/* Lute score and sparse room sounds, no continuous noise. */}
    if(era==='war'){bass=.024;bf=48;motor=.025;of=96;radio=state==='warRadio'?.16*clamp(1-warSignalStrength()/115,0,1):0;}
    if(era==='future'){bass=.018;bf=61;motor=.012+near(8.3,-30.7,8)*.023;of=122;if(state==='futureSync')motor=.045;}
    if(era==='void'){bass=.035;bf=37;motor=.008;of=73;}
    level(a.air,air*scale);level(a.texture,texture*scale);level(a.machine,machine*scale);level(a.radio,radio*scale);level(a.bass,bass*scale);level(a.motor,motor*scale);
    filter(a.air,af);filter(a.texture,tf);filter(a.machine,mf);a.bass.osc.frequency.setTargetAtTime(bf,ctx.currentTime,.35);a.motor.osc.frequency.setTargetAtTime(of,ctx.currentTime,.35);
    updateMusic(era,active&&state!=='paused'&&!document.hidden);
    if(!active||state==='paused'||document.hidden||t<nextDetail)return;
    nextDetail=t+rand(.8,2.3);
    if(era==='cave'){const fire=near(-6,0,6);if(fire>.10){burst(.035,.13*fire,rand(2200,4400),1.8,0,900);if(Math.random()<.6)burst(.025,.07*fire,rand(1600,3800),1.5,.10,1100);}else if(near(0,13,5)>.15&&Math.random()<.35){tone(rand(1350,1700),.12,.025,'sine',rand(1900,2400));}}
    if(era==='medieval'&&Math.random()<.30){tone(220,.13,.025,'triangle',195);tone(331,.40,.018,'sine',329,.08);}
    if(era==='war'&&Math.random()<.36){burst(.23,.31,210,1.3,0,95);tone(66,.48,.19,'sine',32);if(Math.random()<.45){for(let k=0;k<3;k++)burst(.045,.15,1200,1.6,.18+k*.11,380);}nextDetail=t+rand(3.5,7.5);}
    if(era==='future'&&Math.random()<.55){tone(rand(460,760),.13,.055,'sine',rand(620,920));tone(880,.07,.028,'triangle',660,.16);}
    if(era==='home'&&Math.random()<.3)tone(115,.5,.035,'sine',109);
  }
  // Original generative scores: pentatonic hide-drum/flute, modal lute, and synth arpeggios.
  // War has no musical score: its radio, machinery and distant explosions remain environmental.
  const hz=n=>440*Math.pow(2,(n-69)/12);
  function musicNote(midi,duration,volume,type='sine',attack=.025,delay=0,down=0){
    if(!ctx||!musicBus||!ch1AudioEnabled)return;
    const t=ctx.currentTime+delay,o=ctx.createOscillator(),g=ctx.createGain(),f=hz(midi);
    o.type=type;o.frequency.setValueAtTime(f,t);
    if(down)o.frequency.exponentialRampToValueAtTime(hz(midi-down),t+duration);
    const a=Math.min(attack,duration*.45);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(volume,t+a);
    g.gain.exponentialRampToValueAtTime(.0001,t+duration);o.connect(g);g.connect(musicBus);
    const voice={o,g};musicVoices.add(voice);
    o.start(t);o.stop(t+duration+.03);o.onended=()=>{musicVoices.delete(voice);o.disconnect();g.disconnect();};
  }
  function resetMusic(){
    for(const v of musicVoices){try{v.g.gain.cancelScheduledValues(ctx.currentTime);v.g.gain.setTargetAtTime(.0001,ctx.currentTime,.018);v.o.stop(ctx.currentTime+.10);}catch(e){}}
    musicIndex=0;nextMusic=ctx.currentTime+.16;
  }
  const caveMelody=[62,null,65,67,null,69,67,null,62,60,null,65,67,null,60,null,62,null,69,72,null,69,67,65,62,null,60,62,null,57,60,null];
  const castleMelody=[62,65,69,67,65,64,62,null,60,64,67,65,64,62,60,null,65,69,72,70,69,67,65,null,64,67,69,65,64,62,60,62];
  const castleBass=[50,48,53,50];
  const futureChords=[[45,52,57,60],[41,48,53,57],[48,55,60,64],[43,50,55,59]];
  const arp=[0,2,1,3,2,1,3,2];
  function updateMusic(era,active){
    const target=active&&['cave','medieval','future'].includes(era)?era:'';
    if(target!==musicEra){resetMusic();musicEra=target;musicBus.gain.setTargetAtTime(target?1:0,ctx.currentTime,.12);}
    if(!target||ctx.state!=='running'||ctx.currentTime<nextMusic)return;
    const i=musicIndex++;
    if(target==='cave'){
      // Sparse bone-flute melody, low skin drums and woody syncopation.
      nextMusic=ctx.currentTime+.48;
      const n=caveMelody[i%caveMelody.length];
      if(i%4===0){musicNote(34,.31,.23,'sine',.012,0,9);musicNote(46,.10,.06,'triangle',.008,0,6);}
      if(i%8===3||i%8===6)musicNote(49,.12,.115,'triangle',.009,0,7);
      if(n!==null){musicNote(n+12,.72,.105,'sine',.09);musicNote(n+24,.52,.018,'sine',.09);}
      if(i%8===0)musicNote(38,2.65,.055,'sine',.28);
    }else if(target==='medieval'){
      // Dorian-style plucked lute with a repeating lower-string accompaniment.
      nextMusic=ctx.currentTime+.37;
      const n=castleMelody[i%castleMelody.length],b=castleBass[Math.floor(i/8)%4];
      if(n!==null){musicNote(n,.50,.13,'triangle',.008);musicNote(n+12,.18,.038,'sine',.006);}
      if(i%4===0||i%4===2)musicNote(b+(i%4===2?7:0),.79,.11,'triangle',.009);
      if(i%8===0){musicNote(b,.28,.035,'sine',.015);musicNote(b+12,2.5,.025,'sine',.30);}
    }else{
      // Futuristic minor-key synth pads, glassy arpeggio and slow electronic pulse.
      nextMusic=ctx.currentTime+.31;
      const chord=futureChords[Math.floor(i/8)%4];
      if(i%8===0){for(const n of chord)musicNote(n,2.7,.043,'triangle',.42);musicNote(chord[0]-12,2.6,.092,'sine',.24);}
      const n=chord[arp[i%8]]+24;
      musicNote(n,.47,.069,'sine',.012);musicNote(n,.30,.025,'triangle',.02,.13);
      if(i%4===0)musicNote(33,.25,.12,'sine',.009,0,6);
    }
  }
  const snapshot=()=>[hasLooked,hasCamp,metHunter,solved,haveWatch,libraryRead,librarySolved,storageRead,storageSolved,warNoteRead,warMapRead,warTuned,warWired,warFragmentTaken,futureOpticsSolved,futureReadArchives.size,futureCoreSolved];
  function interact(id){
    if(!id)return;
    if(/exit|gate|portal|rift|watch/i.test(id)&&!/case|piece/i.test(id)){if(performance.now()-lastPortal>750){lastPortal=performance.now();effect('portal');}}
    else if(/radio/i.test(id))effect('radio');
    else if(/camp|fire/i.test(id))effect('fire');
    else if(/archive|scroll|map|note|paint|storage|frequency/i.test(id))effect('paper');
    else if(/box|case|chest|door|bed/i.test(id))effect('wood');
    else if(/sync|patch|optic|cipher|puzzle|seal|machine|dial/i.test(id))effect('machine');
    else effect('click');
  }
  window.addEventListener('keydown',e=>{if(e.repeat)return;if(e.key.toLowerCase()==='e'&&explorations.has(state)&&nearbyAction){lastInput=performance.now();interact(nearbyAction.id);}},true);
  document.addEventListener('click',e=>{
    const el=e.target.closest?.('button,input,canvas');if(!el||el===ch1AudioBtn||el.closest('#tfVolumeControl'))return;
    if(explorations.has(state)&&nearbyAction&&(el.closest('#actions')||el===renderer.domElement)&&performance.now()-lastInput>150){lastInput=performance.now();interact(nearbyAction.id);}
    else if(puzzles.has(state)&&el.id!=='futureSyncHit'&&performance.now()-lastUI>65){lastUI=performance.now();effect(state==='warPatch'||state==='puzzle'?'machine':'click');}
    else if(el.closest('#choices'))effect('click');
  },true);
  const oldUpdate=update;
  let lastMix=0;
  update=function(dt,t,cinematicDt=dt){
    const result=oldUpdate(dt,t,cinematicDt);
    if(window.tfPhaseRevealActive&&(!futurePreview.visible||!futureCoreSolved||state==='futureExplore'||futureEndingStarted)){window.tfPhaseRevealActive=false;lamp.intensity=0;beam.material.opacity=0;}
    if(!futureCoreSolved)lit.emissiveIntensity=.35;
    const era=world(),now=performance.now(),explore=explorations.has(state),actor=state==='film'&&hero.visible;
    if(era!==area){if(area&&era&&started&&now-lastPortal>900){lastPortal=now;effect('portal');}area=era;stepDistance=0;lastStep=now;lastMotion=0;lastPos=null;lastHero=null;nextDetail=t+.6;progress=null;}
    if(ch1AudioEnabled&&started&&ch1Audio)init();
    if(ctx&&layers&&now-lastMix>90){lastMix=now;applyVolume();mix(era,t);}
    let dist=0;
    if(explore){if(lastPos&&lastMode===state)dist=Math.hypot(player.x-lastPos.x,player.z-lastPos.z);lastPos={x:player.x,z:player.z};lastHero=null;}
    else if(actor){if(lastHero&&lastMode==='film')dist=Math.hypot(hero.position.x-lastHero.x,hero.position.z-lastHero.z);lastHero={x:hero.position.x,z:hero.position.z};lastPos=null;}
    else{lastPos=null;lastHero=null;stepDistance=0;}
    if(lastMode!==state||dist>=.45){stepDistance=0;lastStep=now;lastMotion=0;}
    else if(dist>.002&&dist<.45){
      if(now-lastMotion>230)stepDistance=0;
      lastMotion=now;stepDistance+=dist;
      const stride=explore?1.95:.78;
      if(stepDistance>=stride&&now-lastStep>=580){stepDistance=0;lastStep=now;foot(era);}
    }else if(now-lastMotion>230)stepDistance=0;
    lastMode=state;
    const p=snapshot();
    if(progress&&started){let kind='';for(let i=0;i<p.length;i++){if(Number(p[i])>Number(progress[i])){if([3,4,8,13,16].includes(i))kind='fragment';else if(kind!=='fragment'&&[6,11,12,14,15].includes(i))kind='success';else if(!kind)kind='click';}}if(kind)effect(kind);}
    progress=p;
    return result;
  };
  window.TIME_FRACTURE_AUDIO_V15=window.TIME_FRACTURE_AUDIO_V16=window.TIME_FRACTURE_AUDIO_V17=()=>({area,volume,enabled:ch1AudioEnabled,score:musicEra||'environment only',context:ctx?.state||'not started',phaseReveal:!!window.tfPhaseRevealActive});
})();


// V17 — continuous Stone Age shell and grounded architectural finishing.
(function finishEnvironmentV17(){
  const roofGroup=new THREE.Group();roofGroup.name='Continuous limestone cavern';caveWorld.add(roofGroup);
  const roofHeight=(x,z)=>{
    const r=Math.min(1,Math.hypot(x,z)/19.3);
    return 6.30+2.15*(1-r*r)+.36*Math.sin(x*.58+z*.26)+.23*Math.cos(z*.91-x*.22)+.14*Math.sin(x*1.7-z*1.1);
  };
  const texture=paintedTexture('stone','#928271','#39332a',512);
  texture.repeat.set(9,9);
  const roofMat=new THREE.MeshStandardMaterial({color:0xa69580,map:texture,bumpMap:texture,bumpScale:.21,roughness:.98,vertexColors:true,emissive:0x554437,emissiveIntensity:.19,side:THREE.DoubleSide});
  const geo=new THREE.PlaneGeometry(40,40,64,64);geo.rotateX(Math.PI/2);
  const positions=geo.attributes.position,colors=[];
  for(let i=0;i<positions.count;i++){
    const x=positions.getX(i),z=positions.getZ(i);
    positions.setY(i,roofHeight(x,z));
    const shade=.81+.12*Math.sin(x*.91+z*.37)*Math.cos(z*.72)+.055*Math.sin(x*3.3+z*1.7);
    colors.push(shade,shade*.96,shade*.89);
  }
  geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geo.computeVertexNormals();
  const roof=new THREE.Mesh(geo,roofMat);roof.name='Irregular continuous cave ceiling';roof.receiveShadow=true;roof.castShadow=false;roofGroup.add(roof);
  const wallTexture=texture.clone();wallTexture.repeat.set(16,3);wallTexture.needsUpdate=true;
  const wallMat=new THREE.MeshStandardMaterial({color:0x887666,map:wallTexture,bumpMap:wallTexture,bumpScale:.17,roughness:1,side:THREE.BackSide,emissive:0x32291f,emissiveIntensity:.16});
  const wallGeo=new THREE.CylinderGeometry(19.2,19.7,9.5,96,10,true);
  const wp=wallGeo.attributes.position;
  for(let i=0;i<wp.count;i++){
    const x=wp.getX(i),y=wp.getY(i),z=wp.getZ(i),a=Math.atan2(z,x),r=1+.022*Math.sin(a*11+y*.7)+.014*Math.cos(a*19-y);
    wp.setXYZ(i,x*r,y,z*r);
  }
  wallGeo.computeVertexNormals();
  const wall=new THREE.Mesh(wallGeo,wallMat);wall.position.y=3.65;wall.receiveShadow=true;roofGroup.add(wall);
  // Connect the existing stalactites to their roof with irregular tapered stone masses.
  const oldSpikes=caveSet.filter(o=>o.isMesh&&o.geometry?.type==='ConeGeometry'&&Math.abs(o.position.y-5.2)<.025);
  for(const spike of oldSpikes){
    const {x,z}=spike.position,top=5.2+spike.geometry.parameters.height/2;
    const h=roofHeight(x,z)-top+.30;
    if(h>.16){
      const mass=caveStone(x,top+h*.43,z,.52+h*.12,h*.58,.48+h*.10,0,x*.2);
      mass.castShadow=false;
    }
  }
  // Broad, irregular rock ribs keep the ceiling from reading as a smooth flat plane.
  for(let i=0;i<13;i++){
    const a=i*2.39996,r=2.2+(i%5)*2.0,x=Math.cos(a)*r,z=Math.sin(a)*r;
    const m=caveStone(x,roofHeight(x,z)-.13,z,1.25+(i%3)*.42,.55+(i%3)*.18,.86+(i%4)*.23,i%3,a);
    m.castShadow=false;
  }
  for(const [x,z,color,intensity] of [[-5.2,0,0xffbf82,21],[3.5,4,0xc8d9e5,14],[2,-9.3,0xd4bfa1,12]]){
    const l=new THREE.PointLight(color,intensity,15,2);l.position.set(x,4.7,z);roofGroup.add(l);
  }
  // Close the open-looking support rack with lashings and diagonal braces.
  const cord=material(0x99815f,.97);
  for(const x of [-10.1,-8.3]){
    caveBeam(new THREE.Vector3(x,.12,-2.2),new THREE.Vector3(x,1.97,-1.1),.047,campWood);
    for(const z of [-2.2,-1.1])for(let k=0;k<3;k++){
      const binding=caveMesh(new THREE.TorusGeometry(.115,.012,6,12),cord,x,1.93+k*.045,z);
      binding.rotation.x=Math.PI/2;
    }
  }
  // Replace solid clay cylinders with hollow, irregular pottery; each sits on the shelf.
  for(let i=0;i<5;i++){
    const x=-9.85+i*.33;
    const old=caveWorld.children.find(o=>o.isMesh&&o.geometry?.type==='CylinderGeometry'&&Math.abs(o.position.x-x)<.01&&Math.abs(o.position.y-1.24)<.01&&Math.abs(o.position.z+1.56)<.01);
    if(old)caveWorld.remove(old);
    const profile=[[.105,0],[.152,.027],[.156,.095],[.141,.20],[.108,.266],[.128,.278],[.131,.297],[.105,.302],[.082,.269],[.100,.18],[.118,.087],[.096,.034],[0,.034]].map(p=>new THREE.Vector2(...p));
    const clay=surface(material(i%2?0x97714d:0xaa8055),'stone','#ad8b64','#75563c');
    const pot=caveMesh(new THREE.LatheGeometry(profile,22),clay,x,1.10,-1.56);
    pot.rotation.y=i*1.43;
    const rim=caveMesh(new THREE.TorusGeometry(.115,.012,6,22),clay,x,1.395,-1.56);rim.rotation.x=Math.PI/2;
  }
  // Tie overhead roots to the new continuous rock shell.
  for(let i=0;i<21;i++){
    const a=i*2.33,r=10.4+(i%3),x=Math.cos(a)*r,z=Math.sin(a)*r,y=roofHeight(x,z);
    if(y>6.48)caveBeam(new THREE.Vector3(x,y+.07,z),new THREE.Vector3(x,6.41,z),.048,rootMat);
  }
  // Medieval timber-to-masonry connections: fitted corbels under existing beams.
  for(const [cx,cz,sx,sz] of [[0,0,13.8,14.2],[0,-15.5,7.2,17.4],[-9,-27.7,12,13.5],[9,-27.7,12,13.5]]){
    for(let z=cz-sz/2+1.4;z<cz+sz/2;z+=3.4){
      for(const side of [-1,1]){
        const x=cx+side*(sx/2-.39);
        mBox(.36,.32,.51,castleDark,x,5.33,z);
        mBox(.23,.16,.39,castleWood,x-side*.10,5.10,z);
      }
    }
  }
  // Bunker utility conduits are mounted to the corridor wall, not floating in the hall.
  for(const side of [-1,1]){
    const x=side*2.58;
    const pipe=wCylinder(.047,.047,13.65,warSteel,x,5.04,-13.4);pipe.rotation.x=Math.PI/2;
    for(let z=-7.1;z>-20;z-=2.25){
      wBox(.22,.14,.075,warSteel,side*2.66,5.04,z);
      const clamp=wCylinder(.068,.068,.055,warBrass,x,5.04,z);clamp.rotation.x=Math.PI/2;
    }
  }
  // Recessed future facility air returns mounted flush to the existing ceiling.
  const frameMat=new THREE.MeshStandardMaterial({color:0x526975,metalness:.62,roughness:.48});
  const recessMat=new THREE.MeshStandardMaterial({color:0x18272f,metalness:.38,roughness:.77});
  for(const [x,z] of [[-4.85,0],[4.85,0],[-11.8,-28.5],[11.8,-28.5]]){
    futureMesh(1.10,.105,.76,frameMat,x,5.64,z);
    futureMesh(.94,.035,.60,recessMat,x,5.57,z);
    for(let i=0;i<6;i++)futureMesh(.88,.035,.025,frameMat,x,5.545,z-.25+i*.10);
  }
  window.TIME_FRACTURE_ENVIRONMENT_V17={ceiling:true,continuousNoise:false,eraDetails:true};
  console.info('TIME FRACTURE V17: finished cave shell, grounded era details, no shared noise beds');
})();


// Future finale: stand on the center of the hallway teleport platform.
(function(){
  const oldEnding=futureEnding;
  const oldHeroUpdate=tfHeroUpdate;
  const gate=futureTargets.find(target=>target.id==='futureExit');
  function standOnPlatform(){
    // The pad is .14m tall; anchor feet to its actual upper surface.
    futureExit.updateWorldMatrix(true,true);
    hero.position.copy(futureExit.localToWorld(new THREE.Vector3(0,.14,0)));
    hero.rotation.set(0,Math.PI,0);
  }
  function portalIdle(dt){
    standOnPlatform();
    if(tfImportedHero.ready){
      tfHeroPlayAction('Idle',.10);
      tfImportedHero.mixer.update(Math.min(.06,Math.max(0,dt)));
    }
  }
  futureEnding=function(...args){
    const previous=cinema;
    const result=oldEnding(...args);
    if(futureEndingStarted&&cinema&&cinema!==previous){
      portalIdle(0);
      const p=hero.position;
      cinema.shots=[
        pose(p.x-1.65,p.y+2.15,p.z+3.4,p.x,p.y+.95,p.z),
        pose(p.x+1.65,p.y+2.05,p.z-3.1,p.x,p.y+.95,p.z),
        pose(p.x,p.y+2.25,p.z+3.6,p.x,p.y+.95,p.z)
      ];
    }
    return result;
  };
  if(gate)gate.fn=()=>futureEnding();
  tfHeroUpdate=function(dt){
    if(futurePreview.visible&&futureEndingStarted&&hero.visible&&
       (state==='film'||state==='dialog')){
      portalIdle(dt);
      return;
    }
    return oldHeroUpdate(dt);
  };
})();
