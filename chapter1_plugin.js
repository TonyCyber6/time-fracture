
// TIME FRACTURE: Chapter One cinematic polish; runs INSIDE the original game closure.
const ch1Marks=new Set(),ch1Descriptions={
 couch:['The leather couches','Everything sits where you remember it, but the basement is almost unnaturally quiet.'],
 desk:['The computer clock','Your purple desktop flashes 00:00:00 — CLOCK NOT SYNCHRONIZED — then returns to normal.'],
 posters:['Posters and collectibles','The posters are familiar. One of the little figures seems to be watching the bed.'],
 bed:['A sound under the bed','The pillows are still warm. There is a faint scraping sound somewhere underneath.'],
 tv:['The silent television','A blue shimmer briefly appears across the switched-off screen.'],
 guitars:['The guitar rack','One guitar string resonates softly even though you never touched it.'],
 figures:['Your miniature collection','Painted faces, carefully sculpted hair, different outfits and poses. One figure faces the bed.'],
 window:['The basement window','The curtains barely move. Outside, the night seems strangely still.']
};
const ch1Style=document.createElement('style');
ch1Style.textContent=[
 '#ch1Observation{position:fixed;bottom:100px;left:24px;z-index:12;max-width:min(450px,calc(100vw - 46px));padding:17px 21px;background:linear-gradient(125deg,#08151df1,#181d24f2);border:1px solid #c8b68a80;border-left:3px solid #e5ba84;border-radius:9px;box-shadow:0 18px 50px #000a;opacity:0;transform:translateY(9px);transition:opacity .22s,transform .22s;pointer-events:none}',
 '#ch1Observation.visible{opacity:1;transform:none;pointer-events:auto}',
 '#ch1Observation .eyebrow{color:#d7be95;font-size:9px;letter-spacing:.2em}',
 '#ch1Observation strong{display:block;font:600 19px Georgia,serif;color:#f6e8d2;margin:7px 0}',
 '#ch1Observation p{color:#d0d8d9;line-height:1.5;font-size:13px;margin:0}',
 '#ch1Observation button{position:absolute;top:4px;right:6px;background:transparent;border:0;padding:5px 8px;font-size:19px}',
 'body.cinematic #ch1Observation,body:not(.in-home) #ch1Observation{opacity:0;pointer-events:none}',
 '#ch1TimeWarp{position:fixed;inset:-9%;z-index:6;opacity:0;display:none;pointer-events:none;background:radial-gradient(ellipse at 50% 48%,transparent 22%,#5db5d51d 51%,#02071983 88%);overflow:hidden}',
 '#ch1TimeWarp:before{position:absolute;inset:-25%;content:"";background:repeating-conic-gradient(from 8deg,#5bd7e720 0deg 2deg,transparent 3deg 15deg);animation:ch1Reverse 4s linear infinite}',
 '#ch1TimeWarp:after{position:absolute;inset:0;content:"";background:repeating-linear-gradient(96deg,transparent 0 38px,#c6f6fc12 42px,transparent 46px);animation:ch1Rattle .25s ease-in-out infinite alternate}',
 '@keyframes ch1Reverse{to{transform:rotate(-360deg)}}@keyframes ch1Rattle{to{transform:translateX(1.2%)}}',
 '@media(max-width:600px){#ch1Observation{left:12px;bottom:85px;padding:12px 16px;max-width:calc(100vw - 24px)}}'
].join('');
document.head.appendChild(ch1Style);
const ch1Panel=document.createElement('section');ch1Panel.id='ch1Observation';ch1Panel.setAttribute('aria-live','polite');
ch1Panel.innerHTML='<button type="button" aria-label="Close observation">×</button><div class="eyebrow">AN ORDINARY EVENING · OBSERVATION</div><strong></strong><p></p>';document.body.appendChild(ch1Panel);
const ch1Warp=document.createElement('div');ch1Warp.id='ch1TimeWarp';ch1Warp.setAttribute('aria-hidden','true');document.body.appendChild(ch1Warp);
let ch1PanelTimeout=0,ch1Audio=null,ch1AmbientGain=null,ch1AudioEnabled=true,ch1WatchSequence=false,ch1TickStep=-1,ch1TravelPlayed=false,ch1OldExposure=null;
try{ch1AudioEnabled=localStorage.getItem('timefracture_sound_off')!=='true'}catch(e){}
const ch1AudioBtn=document.createElement('button');
ch1AudioBtn.type='button';ch1AudioBtn.style.cssText='font-size:12px;padding:8px 10px;border-radius:9px;background:#10242cf0;border:1px solid #95bac277';
ch1AudioBtn.textContent=ch1AudioEnabled?'Sound: On':'Sound: Off';ch1AudioBtn.title='Toggle bedroom ambience and cinematic sound';
$('performanceControls').insertBefore(ch1AudioBtn,$('fpsCounter'));
function ch1InitAudio(){
 if(!ch1AudioEnabled)return null;
 if(!ch1Audio){
  try{
   const Ctx=window.AudioContext||window.webkitAudioContext;if(!Ctx)return null;
   ch1Audio=new Ctx();ch1AmbientGain=ch1Audio.createGain();ch1AmbientGain.gain.value=0;ch1AmbientGain.connect(ch1Audio.destination);
   const hum=ch1Audio.createOscillator();hum.type='sine';hum.frequency.value=58;hum.connect(ch1AmbientGain);hum.start();
  }catch(error){console.warn('Time Fracture optional sound:',error);return null}
 }
 if(ch1Audio.state==='suspended')ch1Audio.resume().catch(()=>{});
 return ch1Audio;
}
function ch1Ambient(on){if(ch1AmbientGain&&ch1Audio)ch1AmbientGain.gain.setTargetAtTime(on&&ch1AudioEnabled?.008:0,ch1Audio.currentTime,.3)}
function ch1Tone(f=.0,d=.1,v=.02,kind='triangle',slide=0,delay=0){
 const ctx=ch1InitAudio();if(!ctx)return;
 const t=ctx.currentTime+delay,osc=ctx.createOscillator(),g=ctx.createGain();osc.type=kind;
 osc.frequency.setValueAtTime(Math.max(1,f),t);
 if(slide)osc.frequency.exponentialRampToValueAtTime(Math.max(1,f+slide),t+d);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,v),t+.008);
 g.gain.exponentialRampToValueAtTime(.0001,t+d);
 osc.connect(g);g.connect(ctx.destination);osc.start(t);osc.stop(t+d+.02);
 osc.onended=()=>{osc.disconnect();g.disconnect()};
}
function ch1Tick(fast=false){ch1Tone(fast?1600:1050,.035,fast?.043:.025,'triangle',-400);ch1Tone(470,.046,.011,'sine',-150,.014)}
function ch1Wood(){ch1Tone(145,.20,.025,'sawtooth',-75);ch1Tone(440,.08,.012,'triangle',-180,.06)}
function ch1TravelSound(){if(ch1TravelPlayed)return;ch1TravelPlayed=true;ch1Tone(115,1.25,.052,'sawtooth',720);ch1Tone(440,1.14,.035,'triangle',1190,.09);ch1Tone(78,.8,.035,'sine',-33,.45)}
function ch1WarpTo(v){ch1Warp.style.opacity=String(Math.max(0,Math.min(1,v))*.85);ch1Warp.style.display=v>.005?'block':'none'}
ch1AudioBtn.onclick=()=>{ch1AudioEnabled=!ch1AudioEnabled;ch1AudioBtn.textContent=ch1AudioEnabled?'Sound: On':'Sound: Off';try{localStorage.setItem('timefracture_sound_off',ch1AudioEnabled?'false':'true')}catch(e){}if(ch1AudioEnabled)ch1InitAudio();ch1Ambient(homePhase==='opening')};
function ch1HidePanel(){clearTimeout(ch1PanelTimeout);ch1Panel.classList.remove('visible')}
ch1Panel.querySelector('button').onclick=ch1HidePanel;
function ch1Observe(which){
 const entry=ch1Descriptions[which];if(!entry)return;
 ch1Marks.add(which);try{localStorage.setItem('timefracture_prologue_observations',JSON.stringify([...ch1Marks]))}catch(e){}
 ch1HidePanel();ch1Panel.querySelector('strong').textContent=entry[0];ch1Panel.querySelector('p').textContent=entry[1];
 ch1Panel.classList.add('visible');ch1PanelTimeout=setTimeout(ch1HidePanel,8500);
 if(which==='guitars'){[164.8,220,329.6].forEach((f,i)=>ch1Tone(f,.40,.015,'triangle',-f*.15,i*.12))}
 if(which==='couch'||which==='bed')ch1Wood();
 if(which==='tv'){const c=homeTvScreen.material.color.clone();homeTvScreen.material.color.set(0x264257);ch1Tone(100,.12,.012,'sawtooth',-35);setTimeout(()=>homeTvScreen.material.color.copy(c),540)}
 if(which==='desk'){
  try{
   const mat=screenPanel.material,old=mat.map,light=screenLight.intensity;
   const c=document.createElement('canvas');c.width=640;c.height=360;const g=c.getContext('2d');
   if(old?.image)g.drawImage(old.image,0,0,640,360);else{g.fillStyle='#202044';g.fillRect(0,0,640,360)}
   g.fillStyle='#07121de0';g.fillRect(116,118,408,130);g.strokeStyle='#a0dae0';g.strokeRect(116,118,408,130);
   g.fillStyle='#e7f6f5';g.textAlign='center';g.font='bold 27px monospace';g.fillText('00 : 00 : 00',320,175);
   g.font='16px monospace';g.fillText('CLOCK NOT SYNCHRONIZED',320,218);
   const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;mat.map=tex;mat.needsUpdate=true;screenLight.intensity=light+.2;
   ch1Tone(680,.10,.016,'triangle',-310);
   setTimeout(()=>{mat.map=old;mat.needsUpdate=true;screenLight.intensity=light;tex.dispose()},1850);
  }catch(error){console.warn('Optional monitor clue skipped',error)}
 }
}
const ch1InspectOriginal=inspectHome;
inspectHome=function(which){
 if(homePhase==='opening')return ch1Observe(which);
 return ch1InspectOriginal(({guitars:'posters',figures:'posters',window:'tv'})[which]||which);
};
homeTargets.push(
 {id:'ch1Guitars',label:'Inspect three guitars',pos:new THREE.Vector3(165,0,-1.34),range:2.1,fn:()=>inspectHome('guitars')},
 {id:'ch1Figures',label:'Examine the miniature figures',pos:new THREE.Vector3(164.85,0,-3.50),range:1.85,fn:()=>inspectHome('figures')},
 {id:'ch1Window',label:'Look through the window',pos:new THREE.Vector3(156.95,0,-4.95),range:2.5,fn:()=>inspectHome('window')}
);
const ch1OriginalIntro=intro;
intro=function(...args){
 ch1InitAudio();ch1Ambient(true);ch1HidePanel();ch1Marks.clear();ch1WatchSequence=false;ch1TickStep=-1;ch1TravelPlayed=false;ch1WarpTo(0);
 const result=ch1OriginalIntro(...args);
 if(cinema){const previous=cinema.motion;cinema.motion=f=>{if(previous)previous(f);hero.userData.head.rotation.x=.014*Math.sin(f*23)}}
 return result;
};
$('start').onclick=intro;
const ch1OriginalDiscover=discoverHomeBox;
discoverHomeBox=function(...args){
 ch1HidePanel();const result=ch1OriginalDiscover(...args);
 if(cinema){const previous=cinema.motion;let soundPlayed=false;
  cinema.motion=f=>{if(previous)previous(f);hero.userData.spine.rotation.x=-.085*Math.sin(Math.PI*f);if(f>.68&&!soundPlayed){soundPlayed=true;ch1Wood()}}
 }return result;
};
homeBoxTarget.fn=discoverHomeBox;
const ch1OriginalOpen=openHomeBox;
openHomeBox=function(...args){
 const result=ch1OriginalOpen(...args);
 if(cinema){const previous=cinema.motion;let latch=false;
  cinema.motion=f=>{if(previous)previous(f);if(f>.23&&!latch){latch=true;ch1Wood();ch1Tick()}}
 }return result;
};
const ch1OriginalTake=takeHomeWatch;
takeHomeWatch=function(...args){
 if(state!=='homePickup')return ch1OriginalTake(...args);
 ch1InitAudio();ch1Tick();ch1TickStep=-1;ch1WatchSequence=true;ch1TravelPlayed=false;ch1OldExposure=renderer.toneMappingExposure;
 const result=ch1OriginalTake(...args);
 if(cinema){const previous=cinema.motion,finish=cinema.done;
  cinema.done=()=>{ch1WarpTo(.18);if(finish)finish()};
  cinema.motion=f=>{
    if(previous)previous(f);
    const force=Math.max(0,Math.min(1,(f-.48)/.51));
    ch1WarpTo(force*.73);
    const step=Math.floor(f*(3+force*19));
    if(f>.35&&step>ch1TickStep){ch1TickStep=step;ch1Tick(force>.6)}
    if(f>.77)renderer.toneMappingExposure=ch1OldExposure+.06*Math.sin(f*64)+force*.08;
    if(f>.83)ch1TravelSound();
  };
 }return result;
};
const ch1OriginalCamera=updateCamera;
updateCamera=function(dt){
 const result=ch1OriginalCamera(dt);
 if(ch1WatchSequence&&cinema){
  const f=Math.min(1,cinema.elapsed/cinema.duration),force=Math.max(0,Math.min(1,(f-.73)/.27)),time=performance.now()*.001;
  camera.position.x+=force*.016*Math.sin(time*42);camera.position.y+=force*.011*Math.sin(time*36);
 }
 return result;
};
const ch1OriginalTravel=travelToCave;
travelToCave=function(...args){
 ch1TravelSound();ch1WarpTo(1);ch1WatchSequence=false;ch1Ambient(false);
 if(ch1OldExposure!==null){renderer.toneMappingExposure=ch1OldExposure;ch1OldExposure=null}
 const result=ch1OriginalTravel(...args);setTimeout(()=>ch1WarpTo(0),730);return result;
};
console.info('TIME FRACTURE Chapter 1 overhaul installed: added interactive clues, sounds, character motion and watch distortion');


// TIME FRACTURE: centered FPS dot, pointer-lock mouse-look and simplified bedding.
// Hide only the imported decorative throw/colored sheet/pillow. Keep one grey duvet.
const tfBeddingToRemove=/^(?:deep magenta foot throw|exposed golden hem|yellow bedsheet|red headrest pillow)(?:-|$)/i;
let tfBedRemoved=0;
photoRoom.traverse(o=>{
 if(o.isMesh&&tfBeddingToRemove.test(o.name||'')){o.visible=false;tfBedRemoved++;}
});
// Matching fallback primitives (frame 0, legs 1–4, mattress 5, duvet 6,
// decorative magenta 7, yellow 8, white pillows 9–10, red pillow 11).
for(const n of [7,8,11])if(homeBed.children[n])homeBed.children[n].visible=false;
ch1Descriptions.bed[1]='The bed has one familiar grey blanket and two pillows. A faint scraping sound comes from underneath.';

const tfFpsCanvas=renderer.domElement;
const tfFpsStates=new Set(['explore','bedroomExplore','medievalExplore','warExplore','futureExplore','homeExplore']);
const tfFpsDot=document.createElement('div');tfFpsDot.id='tfFpsDot';
tfFpsDot.setAttribute('aria-hidden','true');document.body.appendChild(tfFpsDot);
const tfFpsStyle=document.createElement('style');
tfFpsStyle.textContent=[
 '#tfFpsDot{position:fixed;left:50%;top:50%;z-index:11;width:5px;height:5px;border-radius:50%;',
 'background:#f4fdff;border:1px solid #fff;box-shadow:0 0 0 2px #08111bc9,0 0 7px #d4f9ff6b;',
 'transform:translate(-50%,-50%);opacity:0;pointer-events:none;transition:opacity .13s}',
 'body.tfFpsExplore #tfFpsDot{opacity:1}',
 'body.cinematic #tfFpsDot{opacity:0!important}',
 '@media(pointer:coarse){#tfFpsDot{display:none!important}}'
].join('');
document.head.appendChild(tfFpsStyle);
const tfFpsExploring=()=>tfFpsStates.has(state);
const tfFpsLocked=()=>document.pointerLockElement===tfFpsCanvas;
const tfFpsDesktop=window.matchMedia('(pointer:fine)').matches;
const tfFpsVisibleObject=o=>{
 for(let p=o;p;p=p.parent)if(p.visible===false)return false;
 return true;
};
function tfFpsInteract(){
 if(!tfFpsExploring())return;
 // A left click hits the visible object directly under the center dot.
 ray.setFromCamera(new THREE.Vector2(0,0),camera);
 const hits=ray.intersectObjects(clickable.filter(tfFpsVisibleObject),false);
 for(const hit of hits){
  if(hit.distance>4.5)break;
  const action=hit.object.userData.action;
  if(action){clickAction(action);return;}
 }
 // Fallback for interactive objects represented by proximity markers.
 const direction=new THREE.Vector3();camera.getWorldDirection(direction);
 let best=null,bestScore=.86;
 for(const target of activeTargets()){
  if(player.distanceTo(target.pos)>target.range)continue;
  const toward=new THREE.Vector3(target.pos.x,camera.position.y,target.pos.z).sub(camera.position);
  if(toward.lengthSq()<.001)continue;
  const score=toward.normalize().dot(direction);
  if(score>bestScore){bestScore=score;best=target;}
 }
 if(best)best.fn();
}
// Capture mouse clicks before the old drag-to-look controls. Touch stays unchanged.
tfFpsCanvas.addEventListener('pointerdown',event=>{
 if(!tfFpsDesktop||event.pointerType!=='mouse'||!tfFpsExploring()||event.button!==0)return;
 event.preventDefault();event.stopImmediatePropagation();drag=false;
 if(tfFpsLocked())tfFpsInteract();
 else if(tfFpsCanvas.requestPointerLock){
  try{
   const result=tfFpsCanvas.requestPointerLock();
   if(result&&typeof result.catch==='function')result.catch(err=>{
    console.warn('Pointer lock blocked:',err);
    toast('Click the game to enable mouse-look.');
   });
  }catch(err){console.warn('Pointer lock unavailable:',err);}
 }
},true);
tfFpsCanvas.addEventListener('pointermove',event=>{
 if(tfFpsLocked()&&event.pointerType==='mouse'){
  drag=false;event.stopImmediatePropagation();
 }
},true);
document.addEventListener('mousemove',event=>{
 if(!tfFpsLocked()||!tfFpsExploring())return;
 const dx=Math.max(-150,Math.min(150,event.movementX||0));
 const dy=Math.max(-150,Math.min(150,event.movementY||0));
 yaw-=dx*.0025;
 pitch=Math.max(-1.38,Math.min(1.38,pitch-dy*.0025));
 // Existing game loop updates the first-person camera every frame.
},true);
document.addEventListener('pointerlockchange',()=>{
 drag=false;document.body.classList.toggle('tfFpsLocked',tfFpsLocked());
});
document.addEventListener('pointerlockerror',()=>toast('Mouse capture was blocked. Click the game again.'));
function tfFpsRefreshUI(){
 const playing=tfFpsExploring()&&$('overlay').classList.contains('hidden')&&
   !document.body.classList.contains('cinematic');
 document.body.classList.toggle('tfFpsExplore',playing&&tfFpsDesktop);
 // Release the cursor for dialogs, puzzles, or menus. Cinematics alone keep lock.
 if(tfFpsLocked()&&(state==='dialog'||state==='paused'||state==='puzzle'||
   state==='medievalPuzzle'||state==='warPuzzle'||state==='futurePuzzle'||
   !$('overlay').classList.contains('hidden')))document.exitPointerLock();
 const guidance=$('controls');
 if(guidance&&guidance.textContent.includes('Drag mouse'))
  guidance.innerHTML='WASD / arrows — move · Mouse — look around · E / left click — interact · Esc — free cursor<br>Click game to capture mouse · R — level camera';
 const hint=$('hint');
 if(playing&&hint&&hint.textContent.includes('Drag to look'))
  hint.textContent=hint.textContent.replace(/Drag to look/g,'move mouse to look (click game first)');
}
tfFpsRefreshUI();
setInterval(tfFpsRefreshUI,160);
console.info('TIME FRACTURE: FPS controls active, extra bedding hidden:',tfBedRemoved);


// TIME FRACTURE Chapter One: corrected under-bed pickup (December 3).
const tfPickupHeroStand=new THREE.Vector3(162.09,0,2.54);
const tfPickupHeroKneel=new THREE.Vector3(162.34,0,2.54);
const tfPickupBoxHold=new THREE.Vector3(2.86,1.02,2.54);
function tfPickupHoldHands(){
 const at=woodenBox.position;
 aimHand(hero,-1,new THREE.Vector3(160+at.x-.02,at.y+.24,at.z+.22));
 aimHand(hero,1,new THREE.Vector3(160+at.x-.02,at.y+.24,at.z-.22));
}
function tfPickupReadyPose(){
 resetActing(hero);hero.position.copy(tfPickupHeroStand);
 hero.rotation.set(0,Math.PI/2,0);
 hero.userData.spine.rotation.x=.10;tfPickupHoldHands();
}
discoverHomeBox=function(){
 if(homePhase!=='opening'||boxFound)return;
 boxFound=true;homeStatus();
 if(typeof ch1HidePanel==='function')ch1HidePanel();
 hero.visible=true;hero.scale.setScalar(.92);resetActing(hero);
 hero.position.copy(tfPickupHeroStand);hero.rotation.set(0,Math.PI/2,0);
 woodenBox.scale.setScalar(.72);woodenBox.rotation.set(0,0,0);
 woodenBox.position.copy(openingBoxPos);woodenBox.visible=true;
 lidPivot.rotation.x=0;bedroomWatch.visible=false;
 chapterCard('SOMETHING UNDER THE BED',3100);
 let dragged=false,lifted=false;
 film([
  pose(160.55,2.25,4.52,162.65,.92,2.55),
  pose(160.80,1.44,4.18,163.20,.37,2.55),
  pose(160.98,1.32,4.07,163.10,.42,2.54),
  pose(160.74,1.93,4.21,162.73,1.01,2.54)
 ],8.8,()=>{
  woodenBox.position.copy(tfPickupBoxHold);tfPickupReadyPose();
  showDialog([
   {who:'Protagonist',text:'Huh? There is something underneath my bed.'},
   {who:'Protagonist',text:'A wooden box? How did this get here?'}
  ],openHomeBox);
 },f=>{
  const kneel=soft((f-.055)/.24),drag=soft((f-.37)/.29),
        lift=soft((f-.68)/.17),stand=soft((f-.82)/.17),squat=kneel*(1-stand);
  hero.position.copy(tfPickupHeroStand).lerp(tfPickupHeroKneel,squat);
  blendPose(hero,'stand','crouch',squat);
  hero.userData.spine.position.y=1.13-.45*squat;
  hero.userData.spine.rotation.x=.62*squat+.10*stand;
  hero.userData.head.rotation.x=-.12*squat+.06*stand;
  const enter=soft((f-.18)/.25);
  const underX=openingBoxPos.x+(3.55-openingBoxPos.x)*enter;
  woodenBox.position.x=underX+(tfPickupBoxHold.x-3.55)*drag;
  woodenBox.position.z=openingBoxPos.z+(tfPickupBoxHold.z-openingBoxPos.z)*drag;
  woodenBox.position.y=openingBoxPos.y+(tfPickupBoxHold.y-openingBoxPos.y)*lift;
  const gripX=160+woodenBox.position.x-.02;
  const handX=163.31+(gripX-163.31)*drag;
  const handY=.28+((woodenBox.position.y+.23)-.28)*lift;
  aimHand(hero,-1,new THREE.Vector3(handX,handY,2.76));
  aimHand(hero,1,new THREE.Vector3(handX,handY,2.33));
  if(f>.40&&!dragged){dragged=true;if(typeof ch1Wood==='function')ch1Wood()}
  if(f>.73&&!lifted){lifted=true;if(typeof ch1Wood==='function')ch1Wood()}
 });
};
homeBoxTarget.fn=discoverHomeBox;
openHomeBox=function(){
 woodenBox.position.copy(tfPickupBoxHold);tfPickupReadyPose();let opened=false;
 film([
  pose(160.77,2.02,4.16,162.75,1.13,2.54),
  pose(161.00,1.71,3.94,162.88,1.23,2.54),
  pose(161.12,1.66,3.90,162.86,1.26,2.54)
 ],3.8,()=>{
  tfPickupReadyPose();
  showDialog([
   {who:'Narrator',text:'The old brass latch clicks open. Inside the velvet lies a cracked antique pocket watch.'},
   {who:'Protagonist',text:'A pocket watch? It looks broken.'}
  ],()=>{
   state='homePickup';document.body.classList.remove('cinematic');
   bedroomAction('Take the pocket watch  ·  E or click',takeHomeWatch);
   updateObj('Take the broken watch from the box.');
  });
 },f=>{
  tfPickupReadyPose();lidPivot.rotation.x=-1.22*soft((f-.16)/.61);
  bedroomWatch.visible=f>.45;hero.userData.head.rotation.x=.08*soft(f);
  if(f>.27&&!opened){opened=true;if(typeof ch1Wood==='function')ch1Wood();if(typeof ch1Tick==='function')ch1Tick()}
 });
};
const tfPickupOriginalTakeWatch=takeHomeWatch;
takeHomeWatch=function(...args){
 const result=tfPickupOriginalTakeWatch(...args);
 if(haveWatch&&cinema){
  hero.position.copy(tfPickupHeroStand);hero.rotation.set(0,Math.PI/2,0);
  cinema.shots=[
   pose(160.60,2.26,4.14,162.72,1.35,2.54),
   pose(160.88,2.08,3.86,162.73,1.89,2.54),
   pose(161.13,2.08,3.64,162.75,2.04,2.54)
  ];
  const oldMotion=cinema.motion;
  cinema.motion=f=>{
   if(oldMotion)oldMotion(f);
   const rise=soft((f-.14)/.58);
   aimHand(hero,1,new THREE.Vector3(162.79,1.21+.53*rise,2.48));
  };
 }
 return result;
};
console.info('TIME FRACTURE: corrected crouch, reach, pull and box lift');


// TIME FRACTURE · Chapter 1 · anatomically staged box retrieval and watch reveal.
// Fixes the crouch by moving the ENTIRE actor root, never pushing the torso down into hips.
const tfCh1BoxCarry = new THREE.Vector3(2.94,1.04,2.54);
const tfCh1ActorHome = new THREE.Vector3(162.10,0,2.54);
const tfCh1BoxFill = new THREE.PointLight(0xffd6a5,1.65,3.5,2);
tfCh1BoxFill.position.set(2.88,2.38,3.04);
photoRoom.add(tfCh1BoxFill);tfCh1BoxFill.visible=false;
// Lay the watch FACE UP in the velvet: its original disk was inexplicably vertical.
bedroomWatch.rotation.x = -Math.PI/2;
bedroomWatch.position.set(0,.45,0);
bedroomWatch.scale.setScalar(1.06);

function tfCh1CarryPose(){
 resetActing(hero);
 hero.visible=true;hero.position.copy(tfCh1ActorHome);
 hero.rotation.set(0,Math.PI/2,0);
 hero.userData.spine.position.y=1.13;
 hero.userData.spine.rotation.x=.09;
 const bx=160+woodenBox.position.x;
 aimHand(hero,-1,new THREE.Vector3(bx-.16,woodenBox.position.y+.25,2.76));
 aimHand(hero, 1,new THREE.Vector3(bx-.16,woodenBox.position.y+.25,2.30));
}

// The previous pickup lowered spine.position.y while folding the hips, putting
// the torso into the thighs. Fold at the hip and knee, lower the CHARACTER root
// only 13 cm, and keep the upper-body pivot attached above the pelvis.
discoverHomeBox=function(){
 if(homePhase!=='opening'||boxFound)return;
 boxFound=true;homeStatus();
 if(typeof ch1HidePanel==='function')ch1HidePanel();
 hero.visible=true;hero.scale.setScalar(.92);
 hero.position.copy(tfCh1ActorHome);hero.rotation.set(0,Math.PI/2,0);
 resetActing(hero);
 woodenBox.scale.setScalar(.72);woodenBox.rotation.set(0,0,0);
 woodenBox.position.copy(openingBoxPos);woodenBox.visible=true;
 lidPivot.rotation.x=0;bedroomWatch.visible=false;
 tfCh1BoxFill.visible=true;
 chapterCard('SOMETHING UNDER THE BED',2600);
 let pullSound=false,liftSound=false;
 film([
  pose(160.49,2.18,4.53,162.55,.87,2.54),
  pose(160.65,1.78,4.22,162.99,.56,2.54),
  pose(160.79,1.67,4.05,162.92,.65,2.54),
  pose(160.61,2.03,4.27,162.73,1.21,2.54)
 ],8.5,()=>{
  woodenBox.position.copy(tfCh1BoxCarry);
  tfCh1CarryPose();
  showDialog([
   {who:'Protagonist',text:'Huh? There is something underneath my bed.'},
   {who:'Protagonist',text:'A wooden box? How did this get here?'}
  ],openHomeBox);
 },f=>{
  const down=soft((f-.09)/.24),up=soft((f-.76)/.19),crouch=down*(1-up);
  const reveal=soft((f-.30)/.22),pull=soft((f-.53)/.16),lift=soft((f-.72)/.15);
  // Pelvis, spine and legs remain connected throughout the kneel.
  blendPose(hero,'stand','crouch',crouch*.82);
  hero.position.set(162.10+.26*crouch,-.13*crouch,2.54);
  hero.rotation.y=Math.PI/2;
  hero.userData.spine.position.y=1.13;
  hero.userData.spine.rotation.x=.07+.29*crouch;
  hero.userData.head.rotation.x=-.08*crouch;
  // Slide from underneath the bed, then lift once it has cleared the rail.
  woodenBox.position.set(
   openingBoxPos.x+(3.48-openingBoxPos.x)*reveal+(tfCh1BoxCarry.x-3.48)*pull,
   openingBoxPos.y+(tfCh1BoxCarry.y-openingBoxPos.y)*lift,
   openingBoxPos.z+(tfCh1BoxCarry.z-openingBoxPos.z)*pull
  );
  const gripX=162.99+(160+woodenBox.position.x-.12-162.99)*pull;
  const gripY=.74+(woodenBox.position.y+.25-.74)*lift;
  const armReach=soft((f-.17)/.19);
  const handX=162.68+(gripX-162.68)*armReach;
  const handY=1.18+(gripY-1.18)*armReach;
  aimHand(hero,-1,new THREE.Vector3(handX,handY,2.77));
  aimHand(hero, 1,new THREE.Vector3(handX,handY,2.31));
  if(f>.54&&!pullSound){pullSound=true;if(typeof ch1Wood==='function')ch1Wood()}
  if(f>.75&&!liftSound){liftSound=true;if(typeof ch1Wood==='function')ch1Wood()}
 });
};
homeBoxTarget.fn=discoverHomeBox;

// A readable two-shot reveal: hold the box in a medium shot, then CUT to a
// high, front-facing INSERT looking down into the opening box. The actual 3D
// lid opens only in the insert; the watch lies flat and is fully visible.
openHomeBox=function(){
 woodenBox.position.copy(tfCh1BoxCarry);woodenBox.visible=true;
 lidPivot.rotation.x=0;bedroomWatch.visible=false;
 tfCh1CarryPose();tfCh1BoxFill.visible=true;
 let latchSound=false,tickSound=false;
 film([
  pose(160.78,2.08,4.40,162.68,1.22,2.54),
  pose(161.18,2.02,4.00,162.79,1.34,2.54)
 ],1.70,()=>{
  // Distinct close-up so the viewer sees BOTH the opening and the watch.
  film([
   pose(162.88,2.27,3.43,162.90,1.33,2.54),
   pose(162.89,2.16,3.31,162.90,1.37,2.54)
  ],4.75,()=>{
   lidPivot.rotation.x=-1.20;bedroomWatch.visible=true;
   showDialog([
    {who:'Narrator',text:'The old brass latch opens. Nestled in the velvet is a cracked pocket watch.'},
    {who:'Protagonist',text:'A pocket watch? It looks broken.'}
   ],()=>{
    state='homePickup';document.body.classList.remove('cinematic');
    bedroomAction('Take the pocket watch  ·  E or click',takeHomeWatch);
    updateObj('Take the broken watch from the box.');
   });
  },f=>{
   const open=soft((f-.13)/.49);
   lidPivot.rotation.x=-1.20*open;
   bedroomWatch.visible=f>.40;
   tfCh1CarryPose();
   // Support the base with the left hand; the right hand tips the lid upward.
   const bx=160+woodenBox.position.x;
   aimHand(hero,-1,new THREE.Vector3(bx-.12,1.27,2.77));
   aimHand(hero, 1,new THREE.Vector3(bx-.08,1.33+.48*open,2.77-.26*open));
   hero.userData.head.rotation.x=.06+.12*open;
   if(f>.23&&!latchSound){latchSound=true;if(typeof ch1Wood==='function')ch1Wood()}
   if(f>.57&&!tickSound){tickSound=true;if(typeof ch1Tick==='function')ch1Tick()}
  });
 },f=>{
  tfCh1CarryPose();hero.userData.head.rotation.x=.10*soft(f);
  const bx=160+woodenBox.position.x;
  aimHand(hero,1,new THREE.Vector3(bx-.04,1.36+.10*soft(f),2.80));
 });
};
const tfCh1PreviousTakeWatch=takeHomeWatch;
takeHomeWatch=function(...args){
 tfCh1BoxFill.visible=false;
 return tfCh1PreviousTakeWatch(...args);
};
console.info('TIME FRACTURE: Chapter 1 anatomy and face-up pocket watch close-up enabled');

// TIME FRACTURE Chapter 1: box follows an actual hand contact point.
// The reach is a stationary interaction; the box does not translate before both hands arrive.
function tfGrabAimWorld(side,target){
 const idx=side===-1?0:1,u=hero.userData,upper=u.limbs[idx],elbow=u.elbows[idx];
 const down=new THREE.Vector3(0,-1,0),sh=new THREE.Vector3(),sw=new THREE.Quaternion();
 upper.quaternion.identity();elbow.quaternion.identity();hero.updateMatrixWorld(true);
 upper.getWorldPosition(sh);
 const dir=target.clone().sub(sh),dist=dir.length();
 if(dist<.001)return;
 dir.normalize();
 const a=.65,b=.51,d=Math.min(dist,a+b-.014),along=(d*d+a*a-b*b)/(2*d);
 const rise=Math.sqrt(Math.max(.0001,a*a-along*along));
 const pole=new THREE.Vector3(-.20,-.08,side===-1?.95:-.95);
 pole.addScaledVector(dir,-pole.dot(dir)).normalize();
 const elbowWorld=sh.clone().addScaledVector(dir,along).addScaledVector(pole,rise);
 upper.parent.getWorldQuaternion(sw);
 upper.quaternion.setFromUnitVectors(down,elbowWorld.sub(sh).normalize().applyQuaternion(sw.invert()));
 hero.updateMatrixWorld(true);upper.getWorldQuaternion(sw);
 elbow.quaternion.setFromUnitVectors(down,target.clone().sub(elbow.getWorldPosition(new THREE.Vector3())).normalize().applyQuaternion(sw.invert()));
 hero.updateMatrixWorld(true);
}
function tfGrabBoxWorld(){const p=new THREE.Vector3();woodenBox.getWorldPosition(p);return p;}
function tfGrabFramePose(f){
 const bend=soft((f-.06)/.24)*(1-soft((f-.78)/.20));
 resetActing(hero);
 hero.position.set(162.67+.12*bend,-.46*bend,2.54);
 hero.rotation.set(0,Math.PI/2,0);
 hero.userData.spine.position.y=1.13;
 hero.userData.spine.rotation.x=.06+.62*bend;
 for(let j=0;j<2;j++){
  hero.userData.limbs[j+2].rotation.x=-1.04*bend;
  hero.userData.knees[j].rotation.x=1.70*bend;
 }
 hero.userData.head.rotation.x=-.16*bend;
}
const tfGrabRestBox=new THREE.Vector3(3.42,.025,2.54);
const tfGrabCarryBox=new THREE.Vector3(2.92,1.045,2.54);
const tfGrabRGrip=new THREE.Vector3(-.25,.34,-.24);
const tfGrabLGrip=new THREE.Vector3(-.25,.34,.24);
let tfGrabOffset=new THREE.Vector3(),tfGrabContact=false;
function tfGrabHandPoint(boxLocal,offset){
 return new THREE.Vector3(160+boxLocal.x+offset.x,boxLocal.y+offset.y,boxLocal.z+offset.z);
}
function tfGrabHands(boxLocal,mix){
 const right=tfGrabHandPoint(boxLocal,tfGrabRGrip);
 const left=tfGrabHandPoint(boxLocal,tfGrabLGrip);
 if(mix<1){
  hero.updateMatrixWorld(true);
  const r=hero.userData.hands[1].getWorldPosition(new THREE.Vector3());
  const l=hero.userData.hands[0].getWorldPosition(new THREE.Vector3());
  right.lerpVectors(r,right,mix);left.lerpVectors(l,left,mix);
 }
 tfGrabAimWorld(1,right);tfGrabAimWorld(-1,left);
}
tfCh1CarryPose=function(){
 tfGrabFramePose(1);
 hero.position.set(162.67,0,2.54);
 tfGrabHands(tfGrabCarryBox,1);
};
discoverHomeBox=function(){
 if(homePhase!=='opening'||boxFound)return;
 boxFound=true;homeStatus();
 if(typeof ch1HidePanel==='function')ch1HidePanel();
 hero.visible=true;hero.scale.setScalar(.92);tfGrabContact=false;
 woodenBox.scale.setScalar(.72);woodenBox.rotation.set(0,0,0);
 woodenBox.position.copy(tfGrabRestBox);woodenBox.visible=true;
 lidPivot.rotation.x=0;bedroomWatch.visible=false;tfCh1BoxFill.visible=true;
 chapterCard('SOMETHING UNDER THE BED',2700);
 let scrape=false,liftSound=false;
 film([
  pose(161.10,2.30,4.76,163.17,1.00,2.54),
  pose(161.43,1.41,4.42,163.23,.41,2.54),
  pose(161.55,1.28,4.29,163.17,.43,2.54),
  pose(161.22,2.00,4.40,162.99,1.16,2.54)
 ],8.8,()=>{
  woodenBox.position.copy(tfGrabCarryBox);
  tfCh1CarryPose();
  showDialog([
   {who:'Protagonist',text:'There is a box underneath the bed.'},
   {who:'Protagonist',text:'I do not remember putting this here.'}
  ],openHomeBox);
 },f=>{
  tfGrabFramePose(f);
  const reach=soft((f-.23)/.17);
  if(f<.40){
   woodenBox.position.copy(tfGrabRestBox);
   tfGrabHands(tfGrabRestBox,reach);
  }else{
   if(!tfGrabContact){
    tfGrabHands(tfGrabRestBox,1);
    const wrist=hero.userData.hands[1].getWorldPosition(new THREE.Vector3());
    const boxWorld=tfGrabBoxWorld();tfGrabOffset.copy(boxWorld).sub(wrist);
    tfGrabContact=true;
   }
   const pull=soft((f-.40)/.29),lift=soft((f-.70)/.25);
   const desired=tfGrabRestBox.clone().lerp(tfGrabCarryBox,pull);
   desired.y=tfGrabRestBox.y+(tfGrabCarryBox.y-tfGrabRestBox.y)*lift;
   const wristGoal=new THREE.Vector3(160+desired.x,desired.y,desired.z).sub(tfGrabOffset);
   tfGrabAimWorld(1,wristGoal);
   const wrist=hero.userData.hands[1].getWorldPosition(new THREE.Vector3());
   const boxWorld=wrist.add(tfGrabOffset);
   woodenBox.position.set(boxWorld.x-160,boxWorld.y,boxWorld.z);
   const left=tfGrabHandPoint(woodenBox.position,tfGrabLGrip);
   tfGrabAimWorld(-1,left);
   if(pull>.05&&!scrape){scrape=true;if(typeof ch1Wood==='function')ch1Wood()}
   if(lift>.10&&!liftSound){liftSound=true;if(typeof ch1Wood==='function')ch1Wood()}
  }
 });
};
homeBoxTarget.fn=discoverHomeBox;
console.info('TIME FRACTURE Chapter 1: wrist-anchored grab and stationary reach enabled');


// TIME FRACTURE · visual-QA reconstruction — staged contact, clear cameras.
// All positions are PHOTO ROOM locals (world X = local X + 160).
const tfStageBoxStart=new THREE.Vector3(4.04,.026,2.55);
const tfStageBoxPull=new THREE.Vector3(3.37,.026,2.55);
const tfStageBoxCarry=new THREE.Vector3(3.43,1.03,2.55);
const tfStageRightHand=hero.userData.hands[1].clone(true);
const tfStageLeftHand=hero.userData.hands[0].clone(true);
photoRoom.add(tfStageRightHand,tfStageLeftHand);
tfStageRightHand.visible=false;tfStageLeftHand.visible=false;
let tfStagePOV=false;
function tfStagePrepare(){
 hero.visible=true;hero.scale.setScalar(.92);resetActing(hero);
 hero.position.set(162.78,0,2.54);hero.rotation.set(0,Math.PI/2,0);
 woodenBox.scale.setScalar(.46);woodenBox.visible=true;
 woodenBox.rotation.set(0,0,0);
 lidPivot.rotation.x=0;bedroomWatch.visible=false;
 tfStageRightHand.visible=false;tfStageLeftHand.visible=false;tfStagePOV=false;
}
function tfStageHumanPose(f){
 const bend=soft((f-.055)/.25)*(1-soft((f-.72)/.27));
 const pull=soft((f-.43)/.23);
 resetActing(hero);
 hero.rotation.set(0,Math.PI/2,0);
 hero.position.set(162.81-.41*pull+.02*bend,-.32*bend,2.54);
 const u=hero.userData;
 u.spine.position.y=1.13;
 u.spine.rotation.x=.07+.17*bend; // avoid torso intersecting the thighs
 u.head.rotation.x=-.11*bend;
 u.limbs[2].rotation.x=-.94*bend;
 u.limbs[3].rotation.x=-.73*bend;
 u.knees[0].rotation.x=1.48*bend;
 u.knees[1].rotation.x=1.08*bend;
 u.ankles[0].rotation.x=-.38*bend;
 u.ankles[1].rotation.x=-.24*bend;
}
function tfStageReachBox(boxAt,anticipate=1){
 const front=new THREE.Vector3(160+boxAt.x-.30,boxAt.y+.34,boxAt.z);
 const L=front.clone().add(new THREE.Vector3(.01,.01,.27));
 const R=front.clone().add(new THREE.Vector3(.01,.01,-.27));
 if(anticipate<1){
  hero.updateMatrixWorld(true);
  const l=hero.userData.hands[0].getWorldPosition(new THREE.Vector3());
  const r=hero.userData.hands[1].getWorldPosition(new THREE.Vector3());
  L.lerpVectors(l,L,anticipate);R.lerpVectors(r,R,anticipate);
 }
 tfGrabAimWorld(-1,L);
 tfGrabAimWorld(1,R);
}
function tfStageHold(){
 tfStageHumanPose(1);
 hero.position.set(162.40,0,2.54);
 tfStageReachBox(tfStageBoxCarry,1);
}
function tfStagePovHands(f){
 const open=soft((f-.10)/.49);
 const baseY=1.03;
 tfStageLeftHand.position.set(3.12,baseY+.36,2.78);
 tfStageLeftHand.rotation.set(-.25,0,-.15);
 tfStageRightHand.position.set(3.40,baseY+.38+.52*open,2.89-.48*open);
 tfStageRightHand.rotation.set(-.36-.48*open,.12,0);
 tfStageLeftHand.visible=true;tfStageRightHand.visible=true;
}
discoverHomeBox=function(){
 if(homePhase!=='opening'||boxFound)return;
 boxFound=true;homeStatus();if(typeof ch1HidePanel==='function')ch1HidePanel();
 tfStagePrepare();woodenBox.position.copy(tfStageBoxStart);
 tfCh1BoxFill.visible=true;chapterCard('SOMETHING UNDER THE BED',2450);
 let scraped=false,gripped=false,lifted=false;
 film([
  pose(163.16,.29,3.74,164.00,.24,2.55),
  pose(163.14,.32,3.41,164.00,.25,2.55),
  pose(163.03,2.04,4.74,163.43,.65,2.55),
  pose(163.07,2.22,4.75,163.41,1.18,2.55)
 ],8.4,()=>{
  woodenBox.position.copy(tfStageBoxCarry);tfStageHold();
  showDialog([
   {who:'Protagonist',text:'Wait... there is a box under my bed.'},
   {who:'Protagonist',text:'How did this get here?'}
  ],openHomeBox);
 },f=>{
  const reach=soft((f-.17)/.24),grab=soft((f-.37)/.085),
        pull=soft((f-.45)/.22),lift=soft((f-.70)/.20);
  tfStageHumanPose(f);
  woodenBox.position.copy(tfStageBoxStart).lerp(tfStageBoxPull,pull);
  // Flat on the carpet until it has completely cleared the bed frame.
  woodenBox.position.x+=(tfStageBoxCarry.x-tfStageBoxPull.x)*lift;
  woodenBox.position.y=tfStageBoxStart.y+(tfStageBoxCarry.y-tfStageBoxStart.y)*lift;
  tfStageReachBox(woodenBox.position,Math.max(0,Math.min(1,reach)));
  tfStageUnderbedPOV(f);
  if(grab>.5&&!gripped){gripped=true;if(typeof ch1Wood==='function')ch1Wood()}
  if(pull>.08&&!scraped){scraped=true;if(typeof ch1Wood==='function')ch1Wood()}
  if(lift>.1&&!lifted){lifted=true;if(typeof ch1Wood==='function')ch1Wood()}
 });
};
homeBoxTarget.fn=discoverHomeBox;
openHomeBox=function(){
 tfStageHold();woodenBox.position.copy(tfStageBoxCarry);
 lidPivot.rotation.x=0;bedroomWatch.visible=false;
 tfStageRightHand.visible=false;tfStageLeftHand.visible=false;
 tfCh1BoxFill.visible=true;let clicked=false,ticked=false;
 film([
  pose(163.72,2.13,3.96,163.23,1.23,2.55),
  pose(163.77,2.10,3.83,163.28,1.37,2.55)
 ],2.4,()=>{
  // Hard cut to the character's over-the-box view.
  // Hide the third-person body only during this insert: prevents shoulder occlusion.
  hero.visible=false;tfStagePOV=true;
  film([
   pose(163.84,2.40,3.56,163.04,1.36,2.55),
   pose(163.78,2.35,3.40,163.05,1.41,2.55)
  ],4.4,()=>{
   lidPivot.rotation.x=-1.22;bedroomWatch.visible=true;
   tfStagePovHands(1);
   showDialog([
    {who:'Narrator',text:'The wooden lid opens. Inside the faded velvet is a cracked pocket watch.'},
    {who:'Protagonist',text:'What? A pocket watch?'}
   ],()=>{
    tfStageRightHand.visible=false;tfStageLeftHand.visible=false;tfStagePOV=false;
    hero.visible=true;tfStageHold();
    state='homePickup';document.body.classList.remove('cinematic');
    bedroomAction('Take the pocket watch · E or click',takeHomeWatch);
    updateObj('Take the broken watch from the box.');
   });
  },f=>{
   hero.visible=false;
   const opened=soft((f-.10)/.49);
   lidPivot.rotation.x=-1.22*opened;
   bedroomWatch.visible=f>.31;
   tfStagePovHands(f);
   if(f>.19&&!clicked){clicked=true;if(typeof ch1Wood==='function')ch1Wood()}
   if(f>.46&&!ticked){ticked=true;if(typeof ch1Tick==='function')ch1Tick()}
  });
 },f=>{
  tfStageHold();
  // The wide view never passes through the character's back.
 });
};
const tfStageOldTake=takeHomeWatch;
takeHomeWatch=function(...args){
 tfStageRightHand.visible=false;tfStageLeftHand.visible=false;tfStagePOV=false;
 hero.visible=true;tfCh1BoxFill.visible=false;
 return tfStageOldTake(...args);
};
console.info('TIME FRACTURE visual QA: newly staged pickup and clear watch insert loaded');


// QA revised blocking: first-person under-bed insert before third-person lift.
// A foreground arm now extends all the way to each gripping hand, rather than
// leaving the wrist floating above the box in the floor-level camera.
const tfStageSleeveMaterial=new THREE.MeshStandardMaterial({color:0x293d49,roughness:.95,metalness:0});
const tfStageUnderSleeves=[new THREE.Mesh(new THREE.CylinderGeometry(.065,.075,1,12),tfStageSleeveMaterial),new THREE.Mesh(new THREE.CylinderGeometry(.065,.075,1,12),tfStageSleeveMaterial)];
for(const sleeve of tfStageUnderSleeves){photoRoom.add(sleeve);sleeve.visible=false;sleeve.castShadow=true}
function tfStageConnectSleeve(sleeve,wrist,origin){
 const vec=wrist.clone().sub(origin),length=vec.length();
 sleeve.position.copy(origin).addScaledVector(vec,.5);
 sleeve.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),vec.normalize());
 sleeve.scale.set(1,length,1);
 sleeve.visible=true;
}
function tfStageUnderbedPOV(f){
 const under=f<.80,reach=soft((f-.20)/.18);
 hero.visible=!under;tfStageRightHand.visible=under&&f>.17;
 tfStageLeftHand.visible=under&&f>.17;
 tfStageUnderSleeves.forEach(s=>s.visible=under&&f>.17);
 if(!under||f<=.17)return;
 const box=woodenBox.position;
 const frontX=box.x-.24-.32*(1-reach);
 const left=new THREE.Vector3(frontX,box.y+.13,box.z+.18);
 const right=new THREE.Vector3(frontX,box.y+.13,box.z-.18);
 tfStageLeftHand.position.copy(left);tfStageLeftHand.rotation.set(-.24,.15,-.15);
 tfStageRightHand.position.copy(right);tfStageRightHand.rotation.set(-.24,-.15,.15);
 tfStageConnectSleeve(tfStageUnderSleeves[0],left,new THREE.Vector3(box.x-1.02,.52,box.z+.63));
 tfStageConnectSleeve(tfStageUnderSleeves[1],right,new THREE.Vector3(box.x-1.02,.49,box.z-.63));
}
const tfStageCameraOriginal=updateCamera;
updateCamera=function(dt){
 const active=cinema;
 const output=tfStageCameraOriginal(dt);
 if(active&&active.duration===8.4&&active.shots?.length===4){
  const f=Math.min(1,active.elapsed/active.duration);
  if(f<.80){
   camera.position.set(164.02,.39,3.65);
   const p=woodenBox.position;
   camera.lookAt(160+p.x-.02,p.y+.21,p.z);
  }else{
   camera.position.set(163.05,2.23,4.72);
   camera.lookAt(163.42,1.07,2.55);
  }
  camera.updateMatrixWorld(true);
 }
 return output;
};
console.info('TIME FRACTURE QA: first-person physical under-bed grab insert and hard cut enabled');


// TIME FRACTURE 2026-12-03: photographed prop styling + coherent close-up.
// Director's rule: don't frame the stylized character rig at 30 cm from the lens.
const tfWatchWoodCanvas=document.createElement('canvas');
tfWatchWoodCanvas.width=512;tfWatchWoodCanvas.height=512;
const tfWood2D=tfWatchWoodCanvas.getContext('2d');
tfWood2D.fillStyle='#60402a';tfWood2D.fillRect(0,0,512,512);
let tfSeed=23123;
function tfRand(){tfSeed=(1664525*tfSeed+1013904223)>>>0;return tfSeed/4294967296}
for(let n=0;n<1450;n++){
 const y=tfRand()*512;
 tfWood2D.strokeStyle=tfRand()>.45?'rgba(190,137,78,.045)':'rgba(19,10,6,.058)';
 tfWood2D.lineWidth=.35+tfRand()*2.0;tfWood2D.beginPath();
 const x=tfRand()*512;tfWood2D.moveTo(x,y);tfWood2D.bezierCurveTo(x+70,y+3*tfRand(),x+180,y-3*tfRand(),512,y+2*tfRand());tfWood2D.stroke();
}
const tfWoodTexture=new THREE.CanvasTexture(tfWatchWoodCanvas);
tfWoodTexture.colorSpace=THREE.SRGBColorSpace;tfWoodTexture.anisotropy=4;
const tfWoodMat=new THREE.MeshStandardMaterial({map:tfWoodTexture,color:0xf3e0c7,metalness:0,roughness:.79});
bottom.material=tfWoodMat;lid.material=tfWoodMat;
velvet.material=new THREE.MeshStandardMaterial({color:0x302035,roughness:1});
const tfWatchDialCanvas=document.createElement('canvas');
tfWatchDialCanvas.width=1024;tfWatchDialCanvas.height=1024;
const c=tfWatchDialCanvas.getContext('2d'),C=512;
c.clearRect(0,0,1024,1024);
let gradient=c.createRadialGradient(C-120,C-120,48,C,C,490);
gradient.addColorStop(0,'#fcf6df');gradient.addColorStop(.52,'#ece1be');gradient.addColorStop(.85,'#d4bd89');gradient.addColorStop(1,'#6a512e');
c.fillStyle=gradient;c.beginPath();c.arc(C,C,495,0,Math.PI*2);c.fill();
for(let r of [475,455,425,390,338]){
 c.strokeStyle=r>455?'#7b602e':r>400?'#9e8655':'#b9a577';
 c.lineWidth=r===455?15:4;c.beginPath();c.arc(C,C,r,0,Math.PI*2);c.stroke();
}
c.save();c.translate(C,C);
for(let n=0;n<60;n++){
 const a=n*Math.PI/30-Math.PI/2;
 const r1=n%5===0?376:404,r2=420;
 c.strokeStyle=n%5===0?'#413322':'#736045';c.lineWidth=n%5===0?6:2.2;
 c.beginPath();c.moveTo(Math.cos(a)*r1,Math.sin(a)*r1);
 c.lineTo(Math.cos(a)*r2,Math.sin(a)*r2);c.stroke();
}
const roman=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'];
c.fillStyle='#382c20';c.font='bold 71px Georgia, serif';c.textAlign='center';c.textBaseline='middle';
for(let n=0;n<12;n++){
 let a=n*Math.PI/6-Math.PI/2;
 c.fillText(roman[n],Math.cos(a)*290,Math.sin(a)*290+7);
}
c.font='29px Georgia,serif';c.fillStyle='#65543d';c.fillText('FRACTURE',0,-118);
c.font='19px Georgia,serif';c.fillText('MECHANICAL • 1887',0,105);
c.strokeStyle='rgba(97,76,48,.55)';c.lineWidth=2;
c.beginPath();c.arc(0,174,60,0,Math.PI*2);c.stroke();
for(let j=0;j<12;j++){
 const a=j*Math.PI/6;c.beginPath();c.moveTo(Math.sin(a)*51,174-Math.cos(a)*51);
 c.lineTo(Math.sin(a)*58,174-Math.cos(a)*58);c.stroke();
}
c.restore();
const tfWatchDialTexture=new THREE.CanvasTexture(tfWatchDialCanvas);
tfWatchDialTexture.colorSpace=THREE.SRGBColorSpace;
watchDial.material=new THREE.MeshStandardMaterial({color:0xe4d0a2,metalness:.15,roughness:.38});
bedroomWatch.rotation.set(-Math.PI/2,0,0);
bedroomWatch.position.set(0,.455,0);
bedroomWatch.scale.setScalar(.81);
const tfDialPlane=new THREE.Mesh(new THREE.PlaneGeometry(.43,.43),new THREE.MeshStandardMaterial({
 map:tfWatchDialTexture,transparent:true,roughness:.34,metalness:.08,side:THREE.DoubleSide,
 polygonOffset:true,polygonOffsetFactor:-1
}));
tfDialPlane.position.z=.115;bedroomWatch.add(tfDialPlane);
watchHand.position.z=.137;
watchHand.material=new THREE.MeshStandardMaterial({color:0x25211d,metalness:.43,roughness:.3});
const tfFaceRing=new THREE.Mesh(new THREE.TorusGeometry(.259,.017,10,64),
 new THREE.MeshStandardMaterial({color:0xc4a062,metalness:.82,roughness:.22}));
tfFaceRing.position.z=.128;bedroomWatch.add(tfFaceRing);
const tfGlass=new THREE.Mesh(new THREE.CircleGeometry(.241,64),
 new THREE.MeshPhysicalMaterial({color:0xffffff,metalness:0,roughness:.06,transparent:true,opacity:.10,
 clearcoat:1,clearcoatRoughness:.06,side:THREE.DoubleSide,depthWrite:false}));
tfGlass.position.z=.143;bedroomWatch.add(tfGlass);
const tfTopLoop=new THREE.Mesh(new THREE.TorusGeometry(.067,.018,10,20),
 new THREE.MeshStandardMaterial({color:0xb28d4c,metalness:.8,roughness:.28}));
tfTopLoop.position.set(0,.37,.025);bedroomWatch.add(tfTopLoop);
// Minimize the overscaled prop without changing unrelated historical chapters.
const tfMacroBoxScale=.46;
let tfMacroActive=false;
const tfMacroHandMat=new THREE.MeshStandardMaterial({color:0xa57b64,roughness:.88,metalness:0});
const tfMacroCloth=new THREE.MeshStandardMaterial({color:0x2b3d47,roughness:.94});
const tfMacroHand=new THREE.Group();photoRoom.add(tfMacroHand);tfMacroHand.visible=false;
const tfMacroPalm=new THREE.Mesh(new THREE.SphereGeometry(1,16,12),tfMacroHandMat);
tfMacroPalm.scale.set(.095,.042,.12);tfMacroHand.add(tfMacroPalm);
for(let i=0;i<4;i++){
 const finger=new THREE.Mesh(new THREE.CapsuleGeometry(.014,.077,5,10),tfMacroHandMat);
 finger.rotation.x=Math.PI/2;finger.position.set((i-1.5)*.042,-.004,-.115);
 tfMacroHand.add(finger);
}
const tfMacroThumb=new THREE.Mesh(new THREE.CapsuleGeometry(.024,.054,5,10),tfMacroHandMat);
tfMacroThumb.position.set(-.11,-.01,-.014);tfMacroThumb.rotation.z=-.8;tfMacroHand.add(tfMacroThumb);
const tfMacroSleeve=new THREE.Mesh(new THREE.CylinderGeometry(.08,.095,1,18),tfMacroCloth);
photoRoom.add(tfMacroSleeve);tfMacroSleeve.visible=false;
function tfMacroArm(f){
 const raise=soft((f-.22)/.46),retreat=soft((f-.34)/.18);
 // The lid itself supplies the contact point; avoid a free-floating grip.
 lidPivot.updateWorldMatrix(true,false);
 const pos=lidPivot.localToWorld(new THREE.Vector3(.25,.08,.82));
 photoRoom.worldToLocal(pos);
 const wrist=pos.add(new THREE.Vector3(.02,.045+.03*raise+.64*retreat,.03-.27*retreat));
 const elbow=new THREE.Vector3(wrist.x+.18,wrist.y+.86,wrist.z+.17);
 tfMacroHand.position.copy(wrist);tfMacroHand.rotation.set(-.22-.3*raise,0,-.35);
 tfMacroHand.visible=f>.09&&f<.53;
 const d=wrist.clone().sub(elbow);
 tfMacroSleeve.position.copy(elbow).addScaledVector(d,.45);
 tfMacroSleeve.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.clone().normalize());
 tfMacroSleeve.scale.set(1,d.length()*.85,1);
 tfMacroSleeve.visible=tfMacroHand.visible; // Forearm recedes BEHIND the lid instead of crossing the watch.
}
function tfMacroClean(){
 tfMacroActive=false;tfMacroHand.visible=false;tfMacroSleeve.visible=false;
 tfStageRightHand.visible=false;tfStageLeftHand.visible=false;
}
const tfMacroFormerTake=takeHomeWatch;
takeHomeWatch=function(...args){tfMacroClean();hero.visible=true;return tfMacroFormerTake(...args)};
openHomeBox=function(){
 tfMacroActive=true;hero.visible=false; // no chest tubes, unrigged elbows, or torso over the watch
 tfStageRightHand.visible=false;tfStageLeftHand.visible=false;
 tfStageUnderSleeves.forEach(o=>o.visible=false);
 woodenBox.position.set(3.50,1.00,2.55);
 woodenBox.scale.setScalar(tfMacroBoxScale);
 woodenBox.rotation.set(0,0,0);woodenBox.visible=true;
 lidPivot.rotation.x=0;bedroomWatch.visible=false;
 tfCh1BoxFill.intensity=.70;tfCh1BoxFill.visible=true;
 let latch=false,tick=false;
 film([
  pose(163.08,2.06,3.85,163.50,1.15,2.55),
  pose(163.23,1.91,3.49,163.50,1.25,2.55)
 ],2.0,()=>{
  film([
   pose(163.26,1.84,3.35,163.50,1.27,2.56),
   pose(163.30,1.80,3.29,163.50,1.30,2.56)
  ],5.0,()=>{
   tfMacroClean();lidPivot.rotation.x=-1.18;bedroomWatch.visible=true;
   showDialog([
    {who:'Narrator',text:'The brass clasp releases. Beneath the lid, an antique pocket watch rests in worn velvet.'},
    {who:'Protagonist',text:'A pocket watch? Who left this here?'}
   ],()=>{
    state='homePickup';document.body.classList.remove('cinematic');
    bedroomAction('Take the pocket watch  ·  E or click',takeHomeWatch);
    updateObj('Take the pocket watch from the wooden box.');
   });
  },f=>{
   hero.visible=false;
   lidPivot.rotation.x=-1.18*soft((f-.21)/.43);
   bedroomWatch.visible=f>.34;
   tfMacroArm(f);
   if(f>.24&&!latch){latch=true;if(typeof ch1Wood==='function')ch1Wood()}
   if(f>.53&&!tick){tick=true;if(typeof ch1Tick==='function')ch1Tick()}
  });
 },f=>{hero.visible=false;tfMacroHand.visible=false;tfMacroSleeve.visible=false});
};
console.info('TIME FRACTURE: realistic antique watch and camera-safe box opening');

// Film-prop continuity: the two decorative strips were incorrectly attached to
// the stationary box instead of its lid, creating floating rails across the clock.
for(const piece of [...woodenBox.children]){
 if(piece.isMesh && piece.geometry?.type==='BoxGeometry'
   && Math.abs(piece.position.y-.526)<.012
   && Math.abs(Math.abs(piece.position.z)-.33)<.012){
   const oldZ=piece.position.z;
   lidPivot.add(piece);
   piece.position.set(0,.106,oldZ+.43);
 }
}
tfMacroSleeve.geometry.dispose();
tfMacroSleeve.geometry=new THREE.CylinderGeometry(.055,.07,1,14);
latch.scale.set(.70,.65,.85);
watchHand.geometry.dispose();
watchHand.geometry=new THREE.BoxGeometry(.009,.14,.01);
console.info('TIME FRACTURE: lid trim follows hinge; pocket-watch hand refined');


// TIME FRACTURE — QUATERNIUS CC0 SKELETAL PROTAGONIST.
// The old THREE primitive-based hero remains an invisible logic rig for historic
// cinematic timing, while real skin-weighted meshes and clips provide the visuals.
const tfImportedHero={
 ready:false, loading:true, failed:false, visual:null, model:null, mixer:null,
 actions:{}, current:null, bones:{}, bounds:null, unitsPerMeter:1, materialCount:0
};
window.TIME_FRACTURE_CHARACTER=()=>({
 ready:tfImportedHero.ready,loading:tfImportedHero.loading,failed:tfImportedHero.failed,
 model:'Quaternius Casual Hoodie (CC0)',height:tfImportedHero.bounds?.height||null,
 animations:Object.keys(tfImportedHero.actions),current:tfImportedHero.current,
 skinnedMeshes:tfImportedHero.model?tfImportedHero.model.getObjectsByProperty('isSkinnedMesh',true).length:0,jeansReady:!!tfImportedHero.jeansReady
});
function tfBeginHeroLoad(){
 const launch=()=>{
  if(typeof TFGLTF==='undefined'||!TFGLTF.GLTFLoader){
   tfImportedHero.loading=false;tfImportedHero.failed=true;
   console.warn('TIME FRACTURE: skeletal model loader unavailable');return;
  }
  const loader=new TFGLTF.GLTFLoader();
  const onLoad=gltf=>{
   const model=gltf.scene;
   model.name='TIME_FRACTURE_Rigged_Casual_Hoodie';
   const bounds=new THREE.Box3().setFromObject(model);
   const dimensions=bounds.getSize(new THREE.Vector3());
   const naturalH=Math.max(.1,dimensions.y);
   const scale=2.47/naturalH;
   model.scale.multiplyScalar(scale);
   model.position.set(-bounds.min.x*scale-(dimensions.x*scale)*.5,-bounds.min.y*scale,
     -bounds.min.z*scale-(dimensions.z*scale)*.5);
   // Quaternius faces the model's -Z. The old rig's forward is +Z.
   model.rotation.y=0; // Face the bed with the original protagonist forward direction.
   model.traverse(o=>{
    if(!o.isMesh)return;
    o.frustumCulled=false;o.castShadow=true;o.receiveShadow=false;
    if(Array.isArray(o.material)) o.material=o.material.map(m=>m.clone());
    else o.material=o.material.clone();
    const ms=Array.isArray(o.material)?o.material:[o.material];
    for(const mat of ms){
     tfImportedHero.materialCount++;
     const n=(mat.name||'').toLowerCase();
     const desired=n==='purple'?0x334853:
       n==='lightblue'?0x4c667d:
       n==='skin'?0xc69b7c:
       n==='hair'?0x241b19:
       n==='eyebrows'?0x342924:
       n==='white'?0xdce0dc:null;
     if(desired!==null)mat.color.setHex(desired);
     mat.roughness=n==='skin'?.76:n==='hair'?.93:.90;
     mat.metalness=0;
    }
   });
   // Hide the procedural torso, floating hands, elbow and knee shapes while
   // preserving their joint groups for original film script compatibility.
   const oldMeshes=[];
   hero.traverse(o=>{if(o.isMesh)oldMeshes.push(o)});
   oldMeshes.forEach(o=>o.visible=false);
   hero.add(model);
   const mixer=new THREE.AnimationMixer(model);
   const actions={};
   for(const clip of gltf.animations){
    const action=mixer.clipAction(clip);
    action.enabled=true;action.setEffectiveWeight(1);
    if(['Interact','Wave'].includes(clip.name)){
      action.setLoop(THREE.LoopOnce,1);action.clampWhenFinished=true;
    }
    actions[clip.name]=action;
   }
   
   // Mix jeans and shoes from the same Quaternius CC0 rig, retaining its
   // skinned hoodie + head. This uses shared named bones, not floating props.
   const applyJeans=alt=>{
    try {
     const arm=model.getObjectByName('CharacterArmature');
     const altArm=alt.scene.getObjectByName('CharacterArmature');
     if(!arm||!altArm)throw Error('CharacterArmature missing');
     const originalSkinned=[];
     arm.traverse(o=>{if(o.isSkinnedMesh)originalSkinned.push(o)});
     const skin=originalSkinned.find(o=>o.skeleton?.bones?.length>40)?.skeleton;
     if(!skin)throw Error('Shared humanoid skeleton not found');
     const bonesByName=new Map(skin.bones.map(b=>[b.name,b]));
     let swapped=0;
     const replacements=[];
     for(const source of altArm.children){
      if(!/_(Legs|Feet)$/.test(source.name))continue;
      const item=source.clone(true);
      item.traverse(mesh=>{
       if(!mesh.isSkinnedMesh)return;
       const srcSkin=mesh.skeleton;
       const matches=srcSkin.bones.map(b=>bonesByName.get(b.name));
       if(matches.some(x=>!x))throw Error('Skeleton bone mismatch');
       mesh.bind(new THREE.Skeleton(matches,srcSkin.boneInverses.map(m=>m.clone())),mesh.bindMatrix);
       mesh.frustumCulled=false;mesh.castShadow=true;
       mesh.material=mesh.material.clone();
       if(mesh.material.name==='LightBlue')mesh.material.color.setHex(0x40576c);
       if(mesh.material.name==='White')mesh.material.color.setHex(0xe0dfd9);
       if(mesh.material.name==='Red_Dark')mesh.material.color.setHex(0x26313e);
       mesh.material.roughness=.9;mesh.material.metalness=0;
      });
      replacements.push(item);
     }
     if(replacements.length!==2)throw Error('Expected legs and footwear from casual outfit');
     for(const child of arm.children){
      if(/_(Legs|Feet)$/.test(child.name))child.visible=false;
     }
     for(const item of replacements){arm.add(item);swapped++}
     tfImportedHero.jeansReady=swapped===2;
     console.info('TIME FRACTURE: fitted denim jeans + sneakers on shared rig',swapped);
    }catch(err){console.warn('TIME FRACTURE: unable to change lower-body outfit',err)}
   };
   const loadJeansFailed=err=>console.warn('TIME FRACTURE: retaining bundled footwear',err);
   if(window.__TF_JEANS_GLB_B64){
    try{
     const raw=atob(window.__TF_JEANS_GLB_B64);
     const buffer=new Uint8Array(raw.length);
     for(let i=0;i<raw.length;i++)buffer[i]=raw.charCodeAt(i);
     loader.parse(buffer.buffer,'',applyJeans,loadJeansFailed);
    }catch(e){loadJeansFailed(e)}
   }else loader.load('./assets/characters/casual_2.glb',applyJeans,undefined,loadJeansFailed);
tfImportedHero.model=model;
   tfImportedHero.visual=model;
   tfImportedHero.mixer=mixer;
   tfImportedHero.actions=actions;
   tfImportedHero.bones={};
   model.traverse(o=>{if(o.isBone)tfImportedHero.bones[o.name]=o});
   tfImportedHero.bounds={height:dimensions.y*scale,width:dimensions.x*scale,depth:dimensions.z*scale};
   tfImportedHero.ready=true;tfImportedHero.loading=false;
   tfHeroPlayAction('Idle',.0);
   document.body.dataset.tfRiggedHero='loaded';
   console.info('TIME FRACTURE: genuine skinned hoodie protagonist ready',JSON.stringify(tfImportedHero.bounds),
     gltf.animations.map(x=>x.name).join(','));
  };
  const onError=e=>{
   tfImportedHero.failed=true;tfImportedHero.loading=false;
   console.warn('TIME FRACTURE: unable to load skeletal avatar',e);
  };
  if(window.__TF_HERO_GLB_B64){
   try {
    const bytes=atob(window.__TF_HERO_GLB_B64);
    const array=new Uint8Array(bytes.length);
    for(let i=0;i<bytes.length;i++)array[i]=bytes.charCodeAt(i);
    loader.parse(array.buffer,'',onLoad,onError);
   }catch(e){onError(e)}
  }else{
   loader.load('./assets/characters/casual_hoodie.glb',onLoad,undefined,onError);
  }
 };
 if(typeof TFGLTF!=='undefined'&&TFGLTF.GLTFLoader){launch();return}
 const element=document.createElement('script');
 element.src='./assets/characters/gltf_loader.js';
 element.async=true;element.onload=launch;
 element.onerror=()=>{tfImportedHero.failed=true;tfImportedHero.loading=false;console.warn('TIME FRACTURE: hero loader failed to download')};
 document.head.appendChild(element);
}
function tfHeroPlayAction(name,crossfade=.25){
 if(!tfImportedHero.ready||!tfImportedHero.actions[name])return;
 if(name===tfImportedHero.current)return;
 const next=tfImportedHero.actions[name];
 if(tfImportedHero.current&&tfImportedHero.actions[tfImportedHero.current]){
  const prev=tfImportedHero.actions[tfImportedHero.current];
  prev.fadeOut(crossfade||.02);
 }
 next.reset();next.setEffectiveTimeScale(1);next.setEffectiveWeight(1);
 next.fadeIn(Math.max(.01,crossfade)).play();
 tfImportedHero.current=name;
}
let tfHeroLastMode='';
function tfHeroUpdate(dt){
 if(!tfImportedHero.ready)return;
 const f=cinema?Math.min(1,cinema.elapsed/Math.max(.01,cinema.duration)):0;
 let next='Idle';
 // Natural idle/walk on historical transitions, and rigged interaction
 // during the final part of pulling the wooden box out.
 if((cinema&&cinema.duration===8.4 && f>.78 && f<.99)||
   (state==='dialog'&&boxFound&&homePhase==='opening'&&!haveWatch&&hero.visible))next='Interact';
 else if(cinema&&cinema.duration>3 && /cave|medieval|war|future/.test(
    document.body.className)&&f>.24&&f<.68)next='Walk';
 tfHeroPlayAction(next,.30);
 tfImportedHero.mixer.update(Math.min(.060,Math.max(0,dt)));
}
const tfHeroOriginalUpdate=update;
update=function(dt,t,cinematicDt=dt){
 tfHeroUpdate(cinematicDt);
 return tfHeroOriginalUpdate(dt,t,cinematicDt);
};
tfBeginHeroLoad();
console.info('TIME FRACTURE: 3D rigged-model integration initialized');


// Rigged protagonist finishing: pose the actual skeletal arms at the box corners.
// The previous mixer made the new human stand idle while the prop floated.
tfStageBoxCarry.set(2.82,1.22,2.55);
let tfHumanModelRestOffset=null;
const tfRiggyUp=new THREE.Vector3(0,1,0);
function tfBoneDelta(bone,from,to){
 if(!bone||from.lengthSq()<.00001||to.lengthSq()<.00001)return;
 from.normalize();to.normalize();
 const change=new THREE.Quaternion().setFromUnitVectors(from,to);
 const parentQ=bone.parent.getWorldQuaternion(new THREE.Quaternion());
 const adjusted=parentQ.clone().invert().multiply(change).multiply(parentQ);
 bone.quaternion.premultiply(adjusted);
}
function tfRigArmToTarget(upper,lower,wrist,target,side){
 if(!upper||!lower||!wrist)return;
 hero.updateMatrixWorld(true);
 const shoulder=upper.getWorldPosition(new THREE.Vector3());
 const e=lower.getWorldPosition(new THREE.Vector3());
 const w=wrist.getWorldPosition(new THREE.Vector3());
 const a=shoulder.distanceTo(e),b=e.distanceTo(w);
 const to=target.clone().sub(shoulder),distance=to.length();
 if(a<.045||b<.045||distance<.05)return;
 const d=Math.max(.08,Math.min(distance,a+b-.018));
 const dir=to.normalize();
 const project=(d*d+a*a-b*b)/(2*d);
 const height=Math.sqrt(Math.max(0,a*a-project*project));
 const pole=new THREE.Vector3(-.25,-.9,side*.65);
 pole.addScaledVector(dir,-pole.dot(dir)).normalize();
 const elbowGoal=shoulder.clone().addScaledVector(dir,project).addScaledVector(pole,height);
 tfBoneDelta(upper,e.clone().sub(shoulder),elbowGoal.clone().sub(shoulder));
 hero.updateMatrixWorld(true);
 const curE=lower.getWorldPosition(new THREE.Vector3());
 const curW=wrist.getWorldPosition(new THREE.Vector3());
 tfBoneDelta(lower,curW.sub(curE),target.clone().sub(curE));
 hero.updateMatrixWorld(true);
}
function tfGetImportedBone(name){
 const exact=tfImportedHero.bones[name];
 if(exact)return exact;
 const target=name.replace(/[^a-z0-9]/gi,'').toLowerCase();
 for(const [key,node] of Object.entries(tfImportedHero.bones)){
  if(key.replace(/[^a-z0-9]/gi,'').toLowerCase()===target)return node;
 }
 return null;
}
function tfRigOnRender(){
 if(!tfImportedHero.ready)return;
 if(tfHumanModelRestOffset===null)tfHumanModelRestOffset=tfImportedHero.visual.position.y;
 tfImportedHero.visual.position.y=tfHumanModelRestOffset+Math.max(0,-hero.position.y);
 const holdForDialog=state==='dialog'&&boxFound&&homePhase==='opening'&&!haveWatch;
 if(!hero.visible||(!holdForDialog&&(!cinema||cinema.duration!==8.4)))return;
 const f=holdForDialog?1:Math.min(1,cinema.elapsed/cinema.duration);
 if(f<.79)return;
 const progress=soft((f-.79)/.13);
 if(progress<=0)return;
 const b=woodenBox.position;
 const L=new THREE.Vector3(160+b.x-.21,b.y+.17,b.z+.19);
 const R=new THREE.Vector3(160+b.x-.21,b.y+.17,b.z-.19);
 // Use the loaded armature (not the obsolete capsule shoulder joints).
 const originalLeft=tfGetImportedBone('Wrist.L');
 const originalRight=tfGetImportedBone('Wrist.R');
 if(!originalLeft||!originalRight)return;
 tfRigArmToTarget(tfGetImportedBone('UpperArm.L'),
   tfGetImportedBone('LowerArm.L'),originalLeft,L,-1);
 tfRigArmToTarget(tfGetImportedBone('UpperArm.R'),
   tfGetImportedBone('LowerArm.R'),originalRight,R,1);
 // Translate the prop to the ACTUAL wrist midpoint, never hover below both hands.
 // Only attach during the final raise (after it clears the bed frame).
 const pL=originalLeft.getWorldPosition(new THREE.Vector3());
 const pR=originalRight.getWorldPosition(new THREE.Vector3());
 const mid=pL.add(pR).multiplyScalar(.5);
 const carry=photoRoom.worldToLocal(mid);
 const desired=new THREE.Vector3(
   Math.max(3.04,Math.min(3.53,carry.x+.19)),
   Math.max(1.03,Math.min(1.51,carry.y-.21)),
   Math.max(2.34,Math.min(2.75,carry.z))
 );
 const stick=holdForDialog?1:soft((f-.82)/.15);
 woodenBox.position.lerp(desired,stick);
}
const tfRigOriginalRenderer=renderer.render.bind(renderer);
renderer.render=function(sceneObject,viewCamera){
 tfRigOnRender();
 return tfRigOriginalRenderer(sceneObject,viewCamera);
};
console.info('TIME FRACTURE: true armature reach for wooden box enabled');



// December 4: fixed Detailed quality, sliding navigation, and pose-driven skeletal cinematics.
applyGraphicsLevel(2);
const tfDetailButton=$('qualityToggle');
tfDetailButton.onclick=null;
tfDetailButton.disabled=true;
tfDetailButton.title='Detailed graphics are always enabled';
tfDetailButton.style.opacity='1';
tfDetailButton.textContent='Graphics: Detailed';

// Small movement steps plus independent axis resolution preserve the tangent
// when walking into a wall. No changes to chapter layouts or interact targets.
const tfMotionKeys=['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'];
const tfMotionVelocity=new THREE.Vector3();
let tfMotionLastState='';
function tfMotionValid(p,s){
 if(s==='homeExplore')return homeNav(p);
 if(s==='medievalExplore')return castleNav(p);
 if(s==='warExplore')return warNav(p);
 if(s==='futureExplore')return futureNav(p);
 if(s==='bedroomExplore')return p.x>=74.7&&p.x<=85.3&&p.z>=-4.9&&p.z<=4.9;
 return p.x>=-12&&p.x<=12&&p.z>=-11&&p.z<=11;
}
function tfSlideStep(p,dx,dz,valid){
 const q=p.clone();
 if(valid(q.set(p.x+dx,p.y,p.z+dz))){p.copy(q);return;}
 // Check each axis from the latest accepted location. When an axis hits a
 // boundary, retain the safe part of that step, rather than snapping back.
 const axis=(k,delta)=>{
  if(Math.abs(delta)<1e-8)return;
  q.copy(p);q[k]+=delta;
  if(valid(q)){p.copy(q);return;}
  let lo=0,hi=1;
  for(let i=0;i<9;i++){const mid=(lo+hi)/2;q.copy(p);q[k]+=delta*mid;if(valid(q))lo=mid;else hi=mid;}
  if(lo>0){p[k]+=delta*lo;}
 };
 if(Math.abs(dx)>=Math.abs(dz)){axis('x',dx);axis('z',dz);}
 else{axis('z',dz);axis('x',dx);}
}
function tfSmoothNavigation(dt){
 if(!tfFpsStates.has(state)){tfMotionVelocity.set(0,0,0);tfMotionLastState='';return;}
 if(tfMotionLastState!==state){tfMotionVelocity.set(0,0,0);tfMotionLastState=state;}
 const h=Math.max(0,Math.min(.08,dt));
 const f=Number(!!(keys.w||keys.arrowup))-Number(!!(keys.s||keys.arrowdown));
 const r=Number(!!(keys.d||keys.arrowright))-Number(!!(keys.a||keys.arrowleft));
 const desired=new THREE.Vector3(-Math.sin(yaw)*f+Math.cos(yaw)*r,0,-Math.cos(yaw)*f-Math.sin(yaw)*r);
 if(desired.lengthSq()>0)desired.normalize().multiplyScalar(4.2);
 const blend=1-Math.exp(-h*(desired.lengthSq()>0?22:32));
 tfMotionVelocity.lerp(desired,blend);
 if(tfMotionVelocity.lengthSq()<.0004)tfMotionVelocity.set(0,0,0);
 const dx=tfMotionVelocity.x*h,dz=tfMotionVelocity.z*h;
 const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.035));
 const start=player.clone();
 for(let i=0;i<n;i++)tfSlideStep(player,dx/n,dz/n,p=>tfMotionValid(p,state));
 // Remove blocked velocity so reversing direction is immediate.
 if(Math.abs(player.x-start.x)<Math.abs(dx)*.1)tfMotionVelocity.x=0;
 if(Math.abs(player.z-start.z)<Math.abs(dz)*.1)tfMotionVelocity.z=0;
}
const tfBeforeSmoothUpdate=update;
update=function(dt,t,cinematicDt=dt){
 if(!tfFpsStates.has(state)){tfSmoothNavigation(dt);return tfBeforeSmoothUpdate(dt,t,cinematicDt);}
 tfSmoothNavigation(dt);
 const saved=tfMotionKeys.map(k=>keys[k]);
 tfMotionKeys.forEach(k=>keys[k]=false);
 try{return tfBeforeSmoothUpdate(dt,t,cinematicDt);}
 finally{tfMotionKeys.forEach((k,i)=>{if(saved[i]===undefined)delete keys[k];else keys[k]=saved[i];});}
};
window.addEventListener('blur',()=>tfMotionVelocity.set(0,0,0));

// The old animation mixer played standing Idle even when the entire root
// was lying on a bed. Sample the neutral skeletal clip for custom acting,
// then solve joints in character-relative coordinates after the film motion.
function tfActMode(){
 if(!hero.visible||homePhase!=='opening'||!photoRoom.visible)return '';
 if(cinema&&Math.abs(cinema.duration-6.1)<.01&&!boxFound)return 'rest';
 if(cinema&&Math.abs(cinema.duration-4.5)<.01&&!boxFound)return 'rise';
 if(cinema&&Math.abs(cinema.duration-8.4)<.01&&boxFound)return 'pickup';
 if(state==='dialog'&&!boxFound&&!haveWatch)return 'rest';
 if(state==='dialog'&&boxFound&&!haveWatch)return 'carry';
 return '';
}
const tfOldHeroMotion=tfHeroUpdate;
let tfActLast='';
tfHeroUpdate=function(dt){
 if(!tfImportedHero.ready)return;
 const mode=tfActMode();
 const action=tfImportedHero.actions.Idle_Neutral||tfImportedHero.actions.Idle;
 if(!mode||!action){tfActLast='';return tfOldHeroMotion(dt);}
 if(mode!==tfActLast||tfImportedHero.current!==action.getClip().name){
  tfImportedHero.mixer.stopAllAction();
  action.reset().setEffectiveWeight(1).setEffectiveTimeScale(1).play();
  tfImportedHero.current=action.getClip().name;
 }
 action.time=Math.min(.15,action.getClip().duration*.25);
 tfImportedHero.mixer.update(0);
 tfActLast=mode;
};
const tfActorV=(x,y,z)=>new THREE.Vector3(x,y,z);
const tfActorQ=()=>hero.getWorldQuaternion(new THREE.Quaternion());
function tfActDir(x,y,z){return tfActorV(x,y,z).normalize().applyQuaternion(tfActorQ());}
function tfActAim(name,child,dir){
 const a=tfGetImportedBone(name),b=tfGetImportedBone(child);
 if(!a||!b)return;
 hero.updateMatrixWorld(true);
 const from=b.getWorldPosition(tfActorV(0,0,0)).sub(a.getWorldPosition(tfActorV(0,0,0)));
 tfBoneDelta(a,from,dir.clone());
 hero.updateMatrixWorld(true);
}
function tfActShin(side,dir){
 const b=tfGetImportedBone('LowerLeg.'+side);
 if(!b)return;
 hero.updateMatrixWorld(true);
 const axis=tfActorV(0,1,0).applyQuaternion(b.getWorldQuaternion(new THREE.Quaternion()));
 tfBoneDelta(b,axis,dir.clone());
 hero.updateMatrixWorld(true);
 // The exported feet are independent control bones, not children of shins.
 const foot=tfGetImportedBone('Foot.'+side);
 if(foot){
  const legLength=.432979*b.getWorldScale(tfActorV(0,0,0)).y;
  const goal=b.getWorldPosition(tfActorV(0,0,0)).addScaledVector(dir,legLength);
  foot.position.copy(foot.parent.worldToLocal(goal));hero.updateMatrixWorld(true);
 }
}
function tfActLegs(bend,asym=0){
 for(const side of ['L','R']){
  const sign=side==='L'?1:-1;
  const angle=Math.max(0,Math.min(1.35,bend+sign*asym));
  tfActAim('UpperLeg.'+side,'LowerLeg.'+side,tfActDir(sign*.07,-Math.cos(angle),Math.sin(angle)));
  tfActShin(side,tfActDir(sign*.025,-Math.cos(angle*.58),-Math.sin(angle*.58)));
 }
}
function tfActArms(relax=0){
 for(const side of ['L','R']){
  const sign=side==='L'?1:-1;
  tfActAim('UpperArm.'+side,'LowerArm.'+side,tfActDir(sign*(.10+.08*relax),-1,.06+.08*relax));
  tfActAim('LowerArm.'+side,'Wrist.'+side,tfActDir(sign*.035,-1,.10+.12*relax));
 }
}
function tfActGround(){
 hero.updateMatrixWorld(true);
 const feet=['L','R'].map(s=>tfGetImportedBone('Foot.'+s)).filter(Boolean);
 if(feet.length===2){
  const low=Math.min(...feet.map(b=>b.getWorldPosition(tfActorV(0,0,0)).y));
  hero.position.y+=Math.max(-.35,Math.min(.35,.10-low));
  hero.updateMatrixWorld(true);
 }
}
const tfOldRigRender=tfRigOnRender;
tfRigOnRender=function(){
 if(!tfImportedHero.ready)return;
 const mode=tfActMode();
 if(!mode)return tfOldRigRender();
 if(tfHumanModelRestOffset===null)tfHumanModelRestOffset=tfImportedHero.visual.position.y;
 tfImportedHero.visual.position.y=tfHumanModelRestOffset;
 const f=cinema?Math.max(0,Math.min(1,cinema.elapsed/cinema.duration)):1;
 if(mode==='rest'){
  tfActLegs(.035,0);
  tfActArms(.35);
 }else if(mode==='rise'){
  const sit=soft((f-.04)/.43),stand=soft((f-.57)/.39);
  tfActLegs(1.25*sit*(1-stand),.025*sit*(1-stand));
  tfActArms(.5*sit*(1-stand));
  tfActAim('Torso','Chest',tfActDir(0,1,.20*sit*(1-stand)));
  // Feet settle on carpet only after the legs have swung past the bed.
  if(f>.80){
   const originalY=hero.position.y;
   tfActGround();
   hero.position.y=originalY+(hero.position.y-originalY)*soft((f-.80)/.18);
  }
 }else{
  const carry=mode==='carry';
  const crouch=carry?0:soft((f-.05)/.25)*(1-soft((f-.70)/.28));
  tfActLegs(1.03*crouch,.10*crouch);
  tfActAim('Abdomen','Torso',tfActDir(0,1,.50*crouch));
  tfActAim('Torso','Chest',tfActDir(0,1,.80*crouch));
  tfActArms(.3);
  tfActGround();
  const reach=carry?1:soft((f-.16)/.22);
  if(reach>0){
   hero.updateMatrixWorld(true);woodenBox.updateWorldMatrix(true,true);
   const b=woodenBox.position;
   for(const [side,sign] of [['L',1],['R',-1]]){
    const wrist=tfGetImportedBone('Wrist.'+side);
    if(!wrist)continue;
    const grip=photoRoom.localToWorld(tfActorV(b.x-.20,b.y+.16,b.z+sign*.19));
    const goal=wrist.getWorldPosition(tfActorV(0,0,0)).lerp(grip,reach);
    tfRigArmToTarget(tfGetImportedBone('UpperArm.'+side),tfGetImportedBone('LowerArm.'+side),wrist,goal,-sign);
   }
  }
 }
 hero.updateMatrixWorld(true);
};
console.info('TIME FRACTURE: Detailed graphics, wall sliding, neutral rest and articulated rise/reach installed');


// December 4, second revision: stable seated bed exit and compact two-handed chest.
function tfExitNeutral(){
 const idle=tfImportedHero.actions.Idle_Neutral||tfImportedHero.actions.Idle;
 if(!idle)return;
 if(tfImportedHero.current!==idle.getClip().name){
  tfImportedHero.mixer.stopAllAction();
  idle.reset().setEffectiveWeight(1).play();
  tfImportedHero.current=idle.getClip().name;
 }
 idle.time=Math.min(.15,idle.getClip().duration*.25);
 tfImportedHero.mixer.update(0);
}
function tfExitHipAt(target){
 const hip=tfGetImportedBone('Hips');
 if(!hip)return;
 hero.updateMatrixWorld(true);
 const actual=hip.getWorldPosition(new THREE.Vector3());
 hero.position.add(target.clone().sub(actual));
 hero.updateMatrixWorld(true);
}
// Solve the two actual leg segments to a stationary ankle target. The GLTF
// uses separate root-parented foot controls, so update them explicitly.
function tfExitPlant(side,goal,forward){
 const upper=tfGetImportedBone('UpperLeg.'+side);
 const lower=tfGetImportedBone('LowerLeg.'+side);
 const foot=tfGetImportedBone('Foot.'+side);
 if(!upper||!lower||!foot)return;
 hero.updateMatrixWorld(true);
 const hip=upper.getWorldPosition(new THREE.Vector3());
 const knee=lower.getWorldPosition(new THREE.Vector3());
 const a=hip.distanceTo(knee),b=.432979*lower.getWorldScale(new THREE.Vector3()).y;
 if(a<.05||b<.05)return;
 const toward=goal.clone().sub(hip);
 const dist=Math.max(Math.abs(a-b)+.003,Math.min(a+b-.008,toward.length()));
 if(toward.lengthSq()<1e-8)return;
 const dir=toward.normalize();
 const pole=forward.clone().addScaledVector(dir,-forward.dot(dir));
 if(pole.lengthSq()<1e-6)pole.set(0,0,1).addScaledVector(dir,-dir.z);
 pole.normalize();
 const along=(a*a-b*b+dist*dist)/(2*dist);
 const bend=Math.sqrt(Math.max(0,a*a-along*along));
 const kneeGoal=hip.clone().addScaledVector(dir,along).addScaledVector(pole,bend);
 const ankle=hip.clone().addScaledVector(dir,dist);
 tfBoneDelta(upper,knee.clone().sub(hip),kneeGoal.clone().sub(hip));
 hero.updateMatrixWorld(true);
 const k=lower.getWorldPosition(new THREE.Vector3());
 const axis=new THREE.Vector3(0,1,0).applyQuaternion(lower.getWorldQuaternion(new THREE.Quaternion()));
 tfBoneDelta(lower,axis,ankle.clone().sub(k));
 hero.updateMatrixWorld(true);
 foot.position.copy(foot.parent.worldToLocal(ankle));
 hero.updateMatrixWorld(true);
}
const tfExitPriorFilm=film;
film=function(shots,duration,done,motion){
 if(homePhase==='opening'&&!boxFound&&photoRoom.visible&&Math.abs(duration-4.5)<.01){
  // Wide, level side view: the audience sees the mattress, both feet and carpet.
  const replacement=[
   pose(160.28,2.83,5.32,163.77,1.48,3.65),
   pose(160.42,2.53,5.04,163.35,1.26,3.60),
   pose(160.12,2.64,4.80,162.77,1.12,3.57)
  ];
  return tfExitPriorFilm(replacement,5.6,done,motion);
 }
 return tfExitPriorFilm(shots,duration,done,motion);
};
const tfExitOldRender=tfRigOnRender;
tfRigOnRender=function(){
 if(!tfImportedHero.ready)return;
 const opening=homePhase==='opening'&&photoRoom.visible&&hero.visible;
 const exit=opening&&!boxFound&&cinema&&Math.abs(cinema.duration-5.6)<.01;
 if(exit){
  tfExitNeutral();
  if(tfHumanModelRestOffset===null)tfHumanModelRestOffset=tfImportedHero.visual.position.y;
  tfImportedHero.visual.position.y=tfHumanModelRestOffset;
  const f=Math.min(1,cinema.elapsed/cinema.duration);
  const sit=soft((f-.035)/.32);
  const swing=soft((f-.33)/.31);
  const stand=soft((f-.70)/.28);
  const asleep=new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI/2,Math.PI,0,'YXZ'));
  const seated=new THREE.Quaternion().setFromEuler(new THREE.Euler(0,Math.PI,0,'YXZ'));
  const edge=new THREE.Quaternion().setFromEuler(new THREE.Euler(0,-Math.PI/2,0,'YXZ'));
  hero.quaternion.copy(asleep).slerp(seated,sit).slerp(edge,swing);
  // Capture the neutral standing hip height rather than guessing from mesh height.
  const hip=tfGetImportedBone('Hips');
  const saved=hero.quaternion.clone();
  hero.quaternion.copy(edge);hero.position.set(0,0,0);hero.updateMatrixWorld(true);
  const hipHeight=hip?hip.getWorldPosition(new THREE.Vector3()).y:1.08;
  hero.quaternion.copy(saved);hero.position.set(164.05,1.22,2.66);hero.updateMatrixWorld(true);
  const lyingHip=new THREE.Vector3(164.05,1.22,2.66+hipHeight);
  const seatedHip=new THREE.Vector3(164.05,1.04,3.57);
  const edgeHip=new THREE.Vector3(163.19,1.04,3.57);
  const standingHip=new THREE.Vector3(162.61,hipHeight,3.57);
  tfExitHipAt(lyingHip.lerp(seatedHip,sit).lerp(edgeHip,swing).lerp(standingHip,stand));
  tfActLegs(.98*sit*(1-stand),.02*sit*(1-stand));
  tfActArms(.1+.4*sit*(1-stand));
  // Shift the ankles to the floor only after swinging over the bed edge.
  if(swing>0){
   const forward=new THREE.Vector3(-1,0,0);
   for(const [side,sign] of [['L',1],['R',-1]]){
    const foot=tfGetImportedBone('Foot.'+side);
    if(!foot)continue;
    const cur=foot.getWorldPosition(new THREE.Vector3());
    const planted=new THREE.Vector3(162.61,.085,3.57+sign*.17);
    tfExitPlant(side,cur.lerp(planted,swing),forward);
   }
  }
  // A slight forward lean over planted feet, then straighten the upper body.
  const lean=.22*Math.sin(Math.PI*stand);
  tfActAim('Abdomen','Torso',tfActDir(0,1,lean));
  hero.updateMatrixWorld(true);
  return;
 }
 const holding=opening&&boxFound&&!haveWatch&&
  ((cinema&&Math.abs(cinema.duration-8.4)<.01&&cinema.elapsed/cinema.duration>=.80)||state==='dialog');
 if(holding){
  tfExitNeutral();
  if(tfHumanModelRestOffset===null)tfHumanModelRestOffset=tfImportedHero.visual.position.y;
  tfImportedHero.visual.position.y=tfHumanModelRestOffset;
  const f=cinema?Math.min(1,cinema.elapsed/cinema.duration):1;
  const lift=soft((f-.80)/.19);
  hero.position.set(162.40,0,2.54);hero.rotation.set(0,Math.PI/2,0);
  woodenBox.scale.setScalar(.46);
  woodenBox.position.set(3.10+(2.82-3.10)*lift,.85+(1.22-.85)*lift,2.55);
  tfActArms(.1);
  hero.updateMatrixWorld(true);woodenBox.updateWorldMatrix(true,true);
  // Support the lower side panels instead of resting hands on the lid.
  for(const [side,sign] of [['L',1],['R',-1]]){
   const wrist=tfGetImportedBone('Wrist.'+side);
   if(!wrist)continue;
   const grip=woodenBox.localToWorld(new THREE.Vector3(-.29,.13,sign*.46));
   tfRigArmToTarget(tfGetImportedBone('UpperArm.'+side),tfGetImportedBone('LowerArm.'+side),wrist,grip,-sign);
   // Turn fingers along the side toward the far edge, with a slight inward curl.
   tfActAim('Wrist.'+side,'Middle1.'+side,new THREE.Vector3(1,.12,-sign*.28).normalize());
  }
  // Keep the prop below the actual hand contacts if the reach is at its limit.
  const wrists=['L','R'].map(side=>tfGetImportedBone('Wrist.'+side)).filter(Boolean);
  if(wrists.length===2){
   const mid=wrists[0].getWorldPosition(new THREE.Vector3()).add(wrists[1].getWorldPosition(new THREE.Vector3())).multiplyScalar(.5);
   photoRoom.worldToLocal(mid);
   woodenBox.position.set(mid.x+.29*.46,mid.y-.13*.46,mid.z);
  }
  return;
 }
 return tfExitOldRender();
};
console.info('TIME FRACTURE: compact chest grip and staged hip-anchored bed exit installed');


// 2026-12-04: single coherent third-person retrieval and opening sequence.
const tfChestV=(x,y,z)=>new THREE.Vector3(x,y,z);
const tfChestStart=tfChestV(3.17,.004,2.55);
const tfChestClear=tfChestV(2.75,.004,2.55);
const tfChestCarry=tfChestV(2.34,1.29,2.55);
const tfChestScale=.46;
let tfChestScene='',tfChestF=0;
function tfChestHideInserts(){
 tfStageRightHand.visible=false;tfStageLeftHand.visible=false;
 tfStageUnderSleeves.forEach(o=>o.visible=false);
 tfMacroClean();tfStagePOV=false;
}
// A genuine hollow chest, not the previous solid block beneath a velvet plane.
// Leave the existing brass trim, hinges, lid, latch and watch intact.
bottom.visible=false;
const tfChestWall=(w,h,d,x,y,z)=>{
 const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),bottom.material);
 m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;woodenBox.add(m);
};
tfChestWall(1.22,.065,.85,0,.0325,0);
tfChestWall(1.22,.35,.065,0,.2075,.3925);
tfChestWall(1.22,.35,.065,0,.2075,-.3925);
tfChestWall(.065,.35,.72,.5775,.2075,0);
tfChestWall(.065,.35,.72,-.5775,.2075,0);
velvet.position.y=.083;
function tfChestWatchFlat(){
 bedroomWatch.rotation.set(-Math.PI/2,0,0);
 bedroomWatch.position.set(0,.15,0);
 bedroomWatch.scale.setScalar(.75);
}
tfChestWatchFlat();
function tfChestProp(at){
 woodenBox.visible=true;woodenBox.scale.setScalar(tfChestScale);
 // Hinge faces away from the character, latch faces him.
 woodenBox.rotation.set(0,-Math.PI/2,0);woodenBox.position.copy(at);
}
// Solve the palm, not the wrist, against the actual side wall of the chest.
function tfChestSideSign(side){
 const shoulder=tfGetImportedBone('UpperArm.'+side);
 return shoulder?(Math.sign(shoulder.getWorldPosition(tfChestV(0,0,0)).z-2.55)||1):(side==='L'?1:-1);
}
function tfChestPalm(side,point,dir,mix=1){
 const wrist=tfGetImportedBone('Wrist.'+side);
 const finger=tfGetImportedBone('Middle1.'+side);
 const shoulder=tfGetImportedBone('UpperArm.'+side);
 dir=dir.clone().normalize();
 if(!wrist||!finger||!shoulder){
  const index=side==='L'?0:1;
  const hand=hero.userData.hands[index].getWorldPosition(tfChestV(0,0,0));
  aimHand(hero,index===0?-1:1,hand.lerp(point,mix));
  return;
 }
 hero.updateMatrixWorld(true);
 const current=wrist.getWorldPosition(tfChestV(0,0,0));
 const length=current.distanceTo(finger.getWorldPosition(tfChestV(0,0,0)));
 const wristGoal=point.clone().addScaledVector(dir,-length*.83);
 tfRigArmToTarget(shoulder,tfGetImportedBone('LowerArm.'+side),wrist,current.lerp(wristGoal,mix),tfChestSideSign(side));
 const oldDir=finger.getWorldPosition(tfChestV(0,0,0)).sub(wrist.getWorldPosition(tfChestV(0,0,0))).normalize();
 tfActAim('Wrist.'+side,'Middle1.'+side,oldDir.lerp(dir,mix).normalize());
}
function tfChestGrip(side,mix=1,lid=0){
 hero.updateMatrixWorld(true);woodenBox.updateWorldMatrix(true,true);
 const sign=tfChestSideSign(side);
 // Side wall outer face is x = +/- .61, y = .0325..3825.
 // Keep the palm halfway down the OUTSIDE wall, not above the velvet or on the lid.
 const point=woodenBox.localToWorld(tfChestV(sign*.655,.19,.12));
 const dir=tfChestV(0,-.66,-.75).transformDirection(woodenBox.matrixWorld);
 if(lid>0){
  point.lerp(lidPivot.localToWorld(tfChestV(sign*.35,-.045,.87)),lid);
  dir.lerp(tfChestV(0,0,-1).transformDirection(lidPivot.matrixWorld),lid);
 }
 tfChestPalm(side,point,dir,mix);
}
function tfChestActor(crouch,lean,stance){
 hero.visible=true;hero.scale.setScalar(.92);hero.rotation.set(0,Math.PI/2,0);
 hero.position.set(161.96,0,2.55);
 if(!tfImportedHero.ready){
  blendPose(hero,'stand','crouch',crouch);
  return;
 }
 tfExitNeutral();
 if(tfHumanModelRestOffset===null)tfHumanModelRestOffset=tfImportedHero.visual.position.y;
 tfImportedHero.visual.position.y=tfHumanModelRestOffset;
 hero.updateMatrixWorld(true);
 const hip=tfGetImportedBone('Hips');
 const hipY=hip.getWorldPosition(tfChestV(0,0,0)).y;
 const feet=['L','R'].map(side=>[side,tfGetImportedBone('Foot.'+side)?.getWorldPosition(tfChestV(0,0,0))]);
 // Lower the pelvis between the feet and keep the knees outside the torso's reach.
 tfExitHipAt(tfChestV(161.96+.255*crouch,(hipY-.075)*(1-crouch)+.43*crouch,2.55));
 tfActAim('Abdomen','Torso',tfActDir(0,1-.92*lean,.94*lean));
 tfActAim('Torso','Chest',tfActDir(0,1-.90*lean,.91*lean));
 tfActAim('Neck','Head',tfActDir(0,1,.31+.26*lean));
 for(const [side,current] of feet){
  const thigh=tfGetImportedBone('UpperLeg.'+side);
  if(!current||!thigh)continue;
  const sign=Math.sign(thigh.getWorldPosition(tfChestV(0,0,0)).z-2.55);
  const planted=tfChestV(162.10,.095,2.55+sign*.40);
  const step=stance;
  current.y=.095;
  tfExitPlant(side,current.lerp(planted,step),tfChestV(1,0,sign*.65));
 }
 tfActArms(.08);
}
function tfChestSetPickup(f){
 const down=soft((f-.06)/.27);
 const pull=soft((f-.38)/.24);
 const lift=soft((f-.62)/.34);
 const at=tfChestStart.clone().lerp(tfChestClear,pull).lerp(tfChestCarry,lift);
 tfChestProp(at);
 tfChestActor(down*(1-lift),down*(1-lift),down);
 const reach=soft((f-.23)/.15);
 tfChestGrip('L',reach);tfChestGrip('R',reach);
}
const tfChestPreviousRender=tfRigOnRender;
tfRigOnRender=function(){
 if(!tfChestScene||homePhase!=='opening'||haveWatch||!photoRoom.visible)return tfChestPreviousRender();
 tfChestHideInserts();
 if(tfChestScene==='pickup'){
  tfChestSetPickup(tfChestF);
 }else{
  tfChestProp(tfChestCarry);tfChestActor(0,0,1);
  tfChestGrip('L',1);
  const lidGrip=tfChestScene==='opening'
   ? soft(tfChestF/.18)*(1-soft((tfChestF-.70)/.23)):0;
  tfChestGrip('R',1,lidGrip);
 }
};
discoverHomeBox=function(){
 if(homePhase!=='opening'||boxFound)return;
 boxFound=true;homeStatus();ch1HidePanel();tfChestHideInserts();
 tfChestScene='pickup';tfChestF=0;hero.visible=true;
 tfChestProp(tfChestStart);lidPivot.rotation.x=0;bedroomWatch.visible=false;tfChestWatchFlat();
 tfCh1BoxFill.visible=true;chapterCard('SOMETHING UNDER THE BED',2450);
 let touched=false,slid=false;
 film([
  pose(160.77,1.82,4.39,162.53,1.02,2.55),
  pose(162.57,1.24,4.16,162.65,.54,2.55),
  pose(161.15,1.90,4.43,162.29,1.14,2.55)
 ],7.4,()=>{
  tfChestScene='carry';tfChestF=1;
  showDialog([{who:'Protagonist',text:'Wait... there is a box under my bed.'},
   {who:'Protagonist',text:'How did this get here?'}],openHomeBox);
 },f=>{
  tfChestF=f;
  if(f>=.38&&!touched){touched=true;ch1Wood();}
  if(f>=.44&&!slid){slid=true;ch1Wood();}
 });
};
homeBoxTarget.fn=discoverHomeBox;
openHomeBox=function(){
 tfChestScene='opening';tfChestF=0;tfChestHideInserts();hero.visible=true;
 tfChestProp(tfChestCarry);tfChestWatchFlat();lidPivot.rotation.x=0;
 bedroomWatch.visible=true;tfCh1BoxFill.visible=true;
 let sound=false;
 // Move higher on the aisle side for a clear sightline into the open box.
 film([
  pose(161.15,1.90,4.43,162.29,1.14,2.55),
  pose(161.98,2.35,3.94,162.30,1.38,2.55),
  pose(162.19,2.55,3.55,162.34,1.40,2.55)
 ],5.4,()=>{
  tfChestScene='open';tfChestF=1;lidPivot.rotation.x=-1.30;
  showDialog([{who:'Narrator',text:'Inside the faded velvet is an antique pocket watch.'},
   {who:'Protagonist',text:'What? A pocket watch?'}],()=>{
    state='homePickup';document.body.classList.remove('cinematic');
    bedroomAction('Take the pocket watch · E or click',takeHomeWatch);
    updateObj('Take the broken watch from the box.');
   });
 },f=>{
  tfChestF=f;
  lidPivot.rotation.x=-1.30*soft((f-.18)/.51);
  tfChestWatchFlat();
  if(f>.23&&!sound){sound=true;ch1Wood();ch1Tick();}
 });
};
const tfChestPriorTake=takeHomeWatch;
takeHomeWatch=function(...args){
 if(state==='homePickup'){tfChestScene='';tfChestHideInserts();woodenBox.visible=false;}
 return tfChestPriorTake(...args);
};
const tfChestPriorIntro=intro;
intro=function(...args){tfChestScene='';tfChestHideInserts();return tfChestPriorIntro(...args);};
$('start').onclick=intro;
console.info('TIME FRACTURE: unified third-person kneel, carry, open, flat watch');


// Bed exit: use the real visible mattress's bounds, not guessed coordinates.
function tfBedExitBounds(){
 let result=new THREE.Box3();
 photoRoom.updateMatrixWorld(true);
 if(homeImportedFurniture){
  homeImportedFurniture.traverse(o=>{
   if(o.isMesh&&o.visible&&/^(full foam mattress|grey duvet)/i.test(o.name||'')){
    result.union(new THREE.Box3().setFromObject(o));
   }
  });
 }
 if(result.isEmpty()){
  const mattress=homeBed.children[5];
  if(mattress)result.setFromObject(mattress);
 }
 if(result.isEmpty())result.set(tfChestV(163.20,.55,1.38),tfChestV(166.06,.96,5.78));
 return result;
}
const tfClearExitRender=tfRigOnRender;
tfRigOnRender=function(){
 const active=homePhase==='opening'&&!boxFound&&photoRoom.visible&&hero.visible&&
  cinema&&Math.abs(cinema.duration-5.6)<.02;
 if(!active)return tfClearExitRender();
 if(!tfImportedHero.ready)return;
 tfExitNeutral();
 if(tfHumanModelRestOffset===null)tfHumanModelRestOffset=tfImportedHero.visual.position.y;
 tfImportedHero.visual.position.y=tfHumanModelRestOffset;
 const f=Math.max(0,Math.min(1,cinema.elapsed/cinema.duration));
 const bed=tfBedExitBounds(),edge=bed.min.x,top=bed.max.y;
 const sit=soft((f-.02)/.28),turn=soft((f-.30)/.26),
       drop=soft((f-.56)/.14),rise=soft((f-.71)/.27);
 const sleepQ=new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI/2,Math.PI,0,'YXZ'));
 const sitQ=new THREE.Quaternion().setFromEuler(new THREE.Euler(0,Math.PI,0,'YXZ'));
 const outQ=new THREE.Quaternion().setFromEuler(new THREE.Euler(0,-Math.PI/2,0,'YXZ'));
 const hip=tfGetImportedBone('Hips')||tfGetImportedBone('Pelvis');
 hero.position.set(0,0,0);hero.quaternion.copy(outQ);hero.updateMatrixWorld(true);
 const hipH=hip?hip.getWorldPosition(tfChestV(0,0,0)).y:1.04;
 hero.position.set(164.05,1.22,2.66);hero.quaternion.copy(sleepQ);hero.updateMatrixWorld(true);
 const lying=hip?hip.getWorldPosition(tfChestV(0,0,0)):tfChestV(164.05,top+.16,3.6);
 const z=Math.max(bed.min.z+.7,Math.min(bed.max.z-.7,lying.z));
 // Sitting hips stay ABOVE the mattress, then shift to its actual aisle edge.
 const seated=tfChestV(lying.x,top+.17,z);
 const onEdge=tfChestV(edge+.07,top+.17,z);
 const standing=tfChestV(edge-.62,hipH,z);
 const hipGoal=lying.clone().lerp(seated,sit).lerp(onEdge,turn).lerp(standing,rise);
 hero.quaternion.copy(sleepQ).slerp(sitQ,sit).slerp(outQ,turn);
 hero.updateMatrixWorld(true);
 if(hip){
  hero.position.add(hipGoal.clone().sub(hip.getWorldPosition(tfChestV(0,0,0))));
 }else{hero.position.copy(hipGoal).y-=hipH;}
 hero.updateMatrixWorld(true);
 const forward=tfChestV(0,0,1).applyQuaternion(hero.quaternion);forward.y=0;
 if(forward.lengthSq()<.01)forward.set(0,0,-1);else forward.normalize();
 for(const [side,sign] of [['L',1],['R',-1]]){
  const foot=tfGetImportedBone('Foot.'+side);
  if(!foot)continue;
  const current=foot.getWorldPosition(tfChestV(0,0,0));
  const across=tfChestV(-forward.z,0,forward.x);
  // During sit-up the feet remain supported on the bed surface. Only once
  // they've swung into the aisle may they descend to the carpet.
  const onMattress=hipGoal.clone().addScaledVector(forward,.70).addScaledVector(across,sign*.16);
  onMattress.y=top+.095;
  const overAisle=tfChestV(edge-.64,top+.095,z+sign*.16);
  const floor=tfChestV(edge-.64,.085,z+sign*.16);
  const ankle=onMattress.lerp(overAisle,turn).lerp(floor,drop);
  const target=current.lerp(ankle,sit);
  if(target.x>edge-.09)target.y=Math.max(target.y,top+.075*sit);
  tfExitPlant(side,target,forward);
 }
 tfActArms(.15+.22*sit*(1-rise));
 tfActAim('Abdomen','Torso',tfActDir(0,1,.20*Math.sin(Math.PI*rise)));
 hero.updateMatrixWorld(true);
};
console.info('TIME FRACTURE: continuous chest pickup and mattress-bound bed exit');

// Chapter 1 contact pass: the visible imported skeleton actually takes the
// detailed watch from the chest. Keep the other hand supporting the box.
let tfWatchInspectActive=false,tfWatchInspectF=0,tfWatchInspectStart=0,tfWatchDetailedHand=null;
const tfWatchPickupPrevious=takeHomeWatch;
takeHomeWatch=function(...args){
 if(state!=='homePickup')return tfWatchPickupPrevious(...args);
 const result=tfWatchPickupPrevious(...args);
 if(!haveWatch||!cinema)return result;
 // The original cutscene created a duplicate on an invisible procedural hand.
 // Remove it, then reuse the detailed watch model already inside the box.
 if(heldWatch&&heldWatch.parent)heldWatch.parent.remove(heldWatch);
 heldWatch=bedroomWatch.clone(true);
 heldWatch.name='PocketWatch_VisibleRigGrip';
 heldWatch.visible=false;
 tfWatchDetailedHand=heldWatch.children[bedroomWatch.children.indexOf(watchHand)];
 tfWatchInspectActive=true;tfWatchInspectF=0;tfWatchInspectStart=performance.now();
 tfChestScene='';tfChestProp(tfChestCarry);lidPivot.rotation.x=-1.30;
 tfChestWatchFlat();bedroomWatch.visible=true;tfCh1BoxFill.visible=true;
 // Frame from the watch-hand side, not through the raised lid.
 tfChestActor(0,0,1);
 const viewSide=tfChestSideSign('R');
 cinema.shots=[
  pose(162.19,2.55,3.55,162.34,1.40,2.55),
  pose(161.96,2.55,2.55+viewSide*1.88,162.26,1.55,2.55+viewSide*.12),
  pose(162.12,2.42,2.55+viewSide*1.42,162.28,1.72,2.55+viewSide*.22)
 ];
 const motion=cinema.motion,done=cinema.done;
 cinema.motion=f=>{if(motion)motion(f);tfWatchInspectF=f;};
 cinema.done=()=>{tfWatchInspectF=1;if(done)done();};
 return result;
};
const tfWatchContactOldRender=tfRigOnRender;
tfRigOnRender=function(){
 if(!tfWatchInspectActive||!photoRoom.visible||homePhase!=='opening'||!haveWatch||!heldWatch){
  if(!photoRoom.visible||!haveWatch||!heldWatch)tfWatchInspectActive=false;
  return tfWatchContactOldRender();
 }
 tfChestHideInserts();
 const f=tfWatchInspectF;
 const reach=soft(f/.29),raise=soft((f-.29)/.52);
 // Lower the box as the watch rises, preserving the supporting hand.
 tfChestProp(tfChestCarry.clone().add(tfChestV(-.10*raise,-.24*raise,0)));
 lidPivot.rotation.x=-1.30;
 tfChestActor(0,0,1);
 tfChestGrip('L',1);
 hero.updateMatrixWorld(true);woodenBox.updateWorldMatrix(true,true);
 const sign=tfChestSideSign('R');
 const takeDir=tfChestV(.80,0,-sign*.60).normalize();
 const raisedDir=tfChestV(.94,.12,sign*.30).normalize();
 const dir=takeDir.clone().lerp(raisedDir,raise).normalize();
 const normal=tfChestV(0,1,0).lerp(tfChestV(-.10,.80,sign*.59).normalize(),raise);
 normal.addScaledVector(dir,-normal.dot(dir)).normalize();
 const flatCenter=bedroomWatch.getWorldPosition(tfChestV(0,0,0));
 const raisedCenter=tfChestV(162.29,1.77,2.55+sign*.37);
 const center=flatCenter.clone().lerp(raisedCenter,raise);
 const palm=center.clone().addScaledVector(normal,-.061);
 const sidePalm=woodenBox.localToWorld(tfChestV(sign*.655,.19,.12));
 const sideDir=tfChestV(0,-.66,-.75).transformDirection(woodenBox.matrixWorld);
 tfChestPalm('R',sidePalm.lerp(palm,reach),sideDir.lerp(dir,reach).normalize(),1);
 // Keep the neck upright rather than folding the head into the chest.
 tfActAim('Neck','Head',tfChestV(.17,1,sign*.075).normalize());
 hero.updateMatrixWorld(true);
 // Roll the actual wrist into a palm-up pose.
 const rightWrist=tfGetImportedBone('Wrist.R');
 const rightMiddle=tfGetImportedBone('Middle1.R');
 const rightThumb=tfGetImportedBone('Thumb1.R')||tfGetImportedBone('Thumb2.R');
 if(rightWrist&&rightMiddle&&rightThumb&&reach>.01){
  const wp=rightWrist.getWorldPosition(tfChestV(0,0,0));
  const axis=rightMiddle.getWorldPosition(tfChestV(0,0,0)).sub(wp).normalize();
  const thumb=rightThumb.getWorldPosition(tfChestV(0,0,0)).sub(wp);
  const up=thumb.cross(axis).normalize();
  const desired=normal.clone().addScaledVector(axis,-normal.dot(axis)).normalize();
  if(up.lengthSq()>.01&&desired.lengthSq()>.01){
   const angle=Math.atan2(axis.dot(up.clone().cross(desired)),up.dot(desired))*reach;
   const localAxis=axis.clone().applyQuaternion(rightWrist.getWorldQuaternion(new THREE.Quaternion()).invert());
   rightWrist.rotateOnAxis(localAxis,angle);
   hero.updateMatrixWorld(true);
  }
 }
 if(f<.29){
  bedroomWatch.visible=true;heldWatch.visible=false;
  return;
 }
 bedroomWatch.visible=false;heldWatch.visible=true;
 const wrist=tfGetImportedBone('Wrist.R')||hero.userData.hands[1];
 const middle=tfGetImportedBone('Middle1.R');
 if(!wrist)return;
 // Support the watch over the palm rather than beyond the fingertips.
 const wristWorld=wrist.getWorldPosition(tfChestV(0,0,0));
 const anchor=middle?middle.getWorldPosition(tfChestV(0,0,0)):wristWorld.clone().addScaledVector(dir,.09);
 const actualDir=anchor.clone().sub(wristWorld).normalize();
 normal.addScaledVector(actualDir,-normal.dot(actualDir)).normalize();
 const watchCenter=wristWorld.clone().lerp(anchor,.76).addScaledVector(normal,.061);
 const x=actualDir.clone().cross(normal).normalize();
 const rotation=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,actualDir,normal));
 if(heldWatch.parent!==wrist)wrist.add(heldWatch);
 wrist.updateWorldMatrix(true,false);
 heldWatch.position.copy(wrist.worldToLocal(watchCenter));
 heldWatch.quaternion.copy(wrist.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(rotation));
 const scale=wrist.getWorldScale(tfChestV(0,0,0));
 const size=tfChestScale*.66;
 heldWatch.scale.set(size/Math.abs(scale.x),size/Math.abs(scale.y),size/Math.abs(scale.z));
 // Rotate the visible hand around the dial center, counterclockwise.
 if(tfWatchDetailedHand){
  const elapsed=(performance.now()-tfWatchInspectStart)*.001;
  const angle=-elapsed*(.85+3.2*raise);
  tfWatchDetailedHand.rotation.z=angle;
  tfWatchDetailedHand.position.x=-Math.sin(angle)*.07;
  tfWatchDetailedHand.position.y=Math.cos(angle)*.07;
 }
};
const tfWatchContactIntro=intro;
intro=function(...args){
 tfWatchInspectActive=false;
 if(heldWatch&&heldWatch.parent)heldWatch.parent.remove(heldWatch);
 heldWatch=null;tfWatchDetailedHand=null;
 return tfWatchContactIntro(...args);
};
$('start').onclick=intro;
console.info('TIME FRACTURE: side-wall palm contact and skeletal pocket-watch grip');


// Stone Age arrival: grounded pocket watch and stationary dazed recovery.
// Keep the original watch group and interaction target so the puzzle still works.
const tfCaveWatchSize=.20;
function tfCaveGroundWatch(){
 watchGroup.scale.setScalar(tfCaveWatchSize);
 // The cave floor is at y=-.10; the cylinder's rear face is .075 deep.
 watchGroup.position.set(1,-.10+.075*tfCaveWatchSize+.006,4);
 watchGroup.rotation.set(-Math.PI/2,0,0);
}
tfCaveGroundWatch();
// Add a small brass winding crown and ring to the existing watch.
const tfCaveCrown=new THREE.Mesh(new THREE.CylinderGeometry(.078,.078,.10,16),antique);
tfCaveCrown.position.set(0,.51,0);watchGroup.add(tfCaveCrown);
const tfCaveLoop=new THREE.Mesh(new THREE.TorusGeometry(.085,.025,8,24),antique);
tfCaveLoop.position.set(0,.65,0);watchGroup.add(tfCaveLoop);
for(const o of [tfCaveCrown,tfCaveLoop]){
 o.castShadow=true;o.userData.action='watch';clickable.push(o);
}
let tfCaveArrival=null;
let tfCaveIdleAction=null;
let tfCaveNeutralBones=null;
const tfCaveSpawn=new THREE.Vector3(0,0,8);
const tfCaveFacing=Math.PI;
const tfCaveForward=new THREE.Vector3(0,0,-1);

function tfCaveSampleNeutral(){
 if(!tfImportedHero.ready)return;
 const actions=tfImportedHero.actions;
 const idle=actions.Idle_Neutral||actions.Idle||Object.entries(actions).find(([n])=>/idle/i.test(n))?.[1];
 if(!idle)return;
 if(tfCaveIdleAction!==idle||!tfCaveNeutralBones){
  tfImportedHero.mixer.stopAllAction();
  idle.reset().setEffectiveWeight(1).setEffectiveTimeScale(1).play();
  idle.time=Math.min(.15,idle.getClip().duration*.25);
  idle.paused=true;
  tfImportedHero.current=idle.getClip().name;
  tfImportedHero.mixer.update(0);
  tfCaveIdleAction=idle;
  tfCaveNeutralBones=Object.values(tfImportedHero.bones).map(b=>({
   b,p:b.position.clone(),q:b.quaternion.clone(),s:b.scale.clone()
  }));
 }
 // Restore every bone, including the independently parented ankle controls.
 for(const {b,p,q,s} of tfCaveNeutralBones){b.position.copy(p);b.quaternion.copy(q);b.scale.copy(s);}
 hero.updateMatrixWorld(true);
}
function tfCaveClearArrival(){
 if(tfCaveIdleAction){tfCaveIdleAction.paused=false;tfImportedHero.mixer.stopAllAction();tfImportedHero.current='';}
 tfCaveIdleAction=null;tfCaveNeutralBones=null;tfCaveArrival=null;
}
// Cave recovery is authored from a clean neutral skeleton each frame.
// The cave floor is -0.10; pelvis and both ankle targets are world-space.
function tfCaveSeatedPose(f){
 const gather=soft((f-.43)/.20),rise=soft((f-.64)/.31);
 const down=1-rise;
 const lean=down*(.12+.60*gather);
 const floorY=-.10;
 hero.position.copy(tfCaveSpawn);
 hero.rotation.set(0,tfCaveFacing,0);
 resetActing(hero);
 if(!tfImportedHero.ready){
  blendPose(hero,'sit','brace',gather);
  if(f>.64)blendPose(hero,'brace','stand',rise);
  hero.position.y=-.92*down+floorY;
  hero.userData.head.rotation.x=.12*down;
  hero.userData.head.rotation.y=.18*Math.sin(f*8)*down;
  return;
 }
 tfCaveSampleNeutral();
 if(tfHumanModelRestOffset===null)tfHumanModelRestOffset=tfImportedHero.visual.position.y;
 tfImportedHero.visual.position.y=tfHumanModelRestOffset;
 hero.updateMatrixWorld(true);
 const hip=tfGetImportedBone('Hips')||tfGetImportedBone('Pelvis');
 if(!hip)return;
 const standing=hip.getWorldPosition(new THREE.Vector3());
 const feet=['L','R'].map(side=>({side,b:tfGetImportedBone('Foot.'+side)})).filter(o=>o.b).map(o=>({side:o.side,p:o.b.getWorldPosition(new THREE.Vector3()),q:o.b.getWorldQuaternion(new THREE.Quaternion())}));
 // Start with the pelvis just above the floor rather than a chair-height pose.
 // Pull the feet inward, then transfer weight forward before standing.
 const seated=standing.clone().addScaledVector(tfCaveForward,-.22*(1-gather)+.02*gather);
 seated.y=floorY+.135+.09*gather;
 standing.y+=floorY;
 const hipGoal=seated.lerp(standing,rise);
 hero.position.add(hipGoal.clone().sub(hip.getWorldPosition(new THREE.Vector3())));
 hero.updateMatrixWorld(true);
 if(down>.001){
  for(const {side,p,q} of feet){
   const sign=side==='L'?1:-1;
   const goal=p.clone().addScaledVector(tfCaveForward,(.49+.055*sign)*(1-gather)+.09*gather);
   goal.lerp(p,rise);
   goal.y=p.y+floorY;
   // An upward/forward knee pole prevents the knees from folding below the floor.
   const pole=tfCaveForward.clone().multiplyScalar(.45).add(new THREE.Vector3(0,1,0)).normalize();
   tfExitPlant(side,goal,pole);
   const foot=tfGetImportedBone('Foot.'+side);
   if(foot){
    const parentQ=foot.parent.getWorldQuaternion(new THREE.Quaternion());
    foot.quaternion.copy(parentQ.invert().multiply(q));
   }
  }
  tfActAim('Abdomen','Torso',tfActDir(0,1,lean));
  tfActAim('Torso','Chest',tfActDir(0,1,lean*.55));
  const scan=Math.sin(f*8)*.18*down;
  tfActAim('Neck','Head',tfActDir(scan,1,.13*down));
  tfActArms(.10);
  // Relax both arms forward over the knees, never hanging through the ground.
  for(const [side,sign] of [['L',1],['R',-1]]){
   tfActAim('UpperArm.'+side,'LowerArm.'+side,tfActDir(sign*.16,-1,.65*down));
   tfActAim('LowerArm.'+side,'Wrist.'+side,tfActDir(sign*.035,-1+.68*down,.10+.84*down));
  }
  // Blend between two fixed joint poses. No wrist IK, no changing elbow pole,
  // and no forced wrist rotation near the face (the source of the twisting).
  const handUp=soft((f-.07)/.14)*(1-soft((f-.32)/.13));
  const upper=tfGetImportedBone('UpperArm.R'),lower=tfGetImportedBone('LowerArm.R');
  if(upper&&lower&&handUp>.001){
   const upperRest=upper.quaternion.clone(),lowerRest=lower.quaternion.clone();
   tfActAim('UpperArm.R','LowerArm.R',tfActDir(-.70,.15,.58));
   tfActAim('LowerArm.R','Wrist.R',tfActDir(.48,.87,-.10));
   const upperRaised=upper.quaternion.clone(),lowerRaised=lower.quaternion.clone();
   upper.quaternion.copy(upperRest).slerp(upperRaised,handUp);
   lower.quaternion.copy(lowerRest).slerp(lowerRaised,handUp);
   hero.updateMatrixWorld(true);
  }
 }
 hero.updateMatrixWorld(true);
}
// Own the time-jump entry point rather than guessing which film is playing.
const tfCaveArrivalFilm=film;
let tfCaveTravelPending=false;
travelToCave=function(){
 if(tfCaveTravelPending||tfCaveArrival)return;
 tfCaveTravelPending=true;
 tfCaveClearArrival();
 ch1TravelSound();ch1WarpTo(1);ch1WatchSequence=false;ch1Ambient(false);
 if(ch1OldExposure!==null){renderer.toneMappingExposure=ch1OldExposure;ch1OldExposure=null;}
 $('watchCloseup').classList.remove('active');
 $('watchCloseup').classList.add('hidden');
 $('dialog').classList.add('hidden');
 cinema=null;state='film';document.body.classList.add('cinematic');
 $('fade').style.opacity='1';
 tfMotionVelocity.set(0,0,0);
 tfMotionKeys.forEach(k=>keys[k]=false);
 setTimeout(()=>{
  if(!tfCaveTravelPending)return;
  tfCaveTravelPending=false;
  setWorld('cave');
  roomFill.intensity=2.7;bedroomLamp.intensity=5;centralLight.intensity=2.3;
  if(heldWatch){if(heldWatch.parent)heldWatch.parent.remove(heldWatch);heldWatch=null;}
  tfWatchInspectActive=false;
  hunter.position.set(-12,0,-4);
  $('watch').classList.remove('hidden');$('watchstatus').textContent='— inactive';
  $('hint').textContent='Only nearby objects can be inspected. Follow the firelight and cave symbols.';
  chapterCard('CHAPTER ONE · THE STONE AGE',2200);
  tfCaveGroundWatch();
  hero.visible=true;
  tfCaveArrival={progress:0};
  tfCaveSeatedPose(0);
  $('fade').style.opacity='0';ch1WarpTo(0);
  tfCaveArrivalFilm([
  pose(3.65,2.60,5.05,0,.72,8),
  pose(2.65,1.78,5.95,0,.80,8),
  pose(3.20,2.18,6.00,0,1.12,8)
 ],7.2,()=>{
  tfCaveSeatedPose(1);
  // First-person control begins at the same spot, never at the watch.
  enterExplore();
 },f=>{
  if(tfCaveArrival){
   tfCaveArrival.progress=f;
   tfCaveSeatedPose(f);
  }
 });
 },670);
};
const tfCavePreviousHeroUpdate=tfHeroUpdate;
tfHeroUpdate=function(dt){
 if(tfCaveArrival){
  if(tfImportedHero.ready)tfCaveSampleNeutral();
  return;
 }
 return tfCavePreviousHeroUpdate(dt);
};
const tfCavePreviousRender=tfRigOnRender;
tfRigOnRender=function(){
 const cave=document.body.classList.contains('in-cave');
 if(cave)tfCaveGroundWatch();
 if(cave&&tfCaveArrival){
  hero.visible=true;
  tfCaveSeatedPose(tfCaveArrival.progress);
  return;
 }
 return tfCavePreviousRender();
};
const tfCavePreviousExplore=enterExplore;
enterExplore=function(...args){
 if(tfCaveArrival){
  tfCaveClearArrival();
  tfMotionVelocity.set(0,0,0);
  tfMotionKeys.forEach(k=>keys[k]=false);
 }
 return tfCavePreviousExplore(...args);
};
const tfCavePreviousIntro=intro;
intro=function(...args){tfCaveTravelPending=false;tfCaveClearArrival();return tfCavePreviousIntro(...args);};
$('start').onclick=intro;
console.info('TIME FRACTURE: explicit seated Stone Age arrival v2; walking disabled throughout recovery');
