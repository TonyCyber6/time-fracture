// TIME FRACTURE — three original story endings, isolated from the main build.
(function(){
 const originalInspect=inspectHome, originalHomeStatus=homeStatus, originalEnter=enterHomeExplore;
 let endingStarted=false, preview=false, modeOverride=null, activeEnding=null;
 const outcomes={
  good:{title:'Back Where You Belong',subtitle:'The original timeline is restored.',line:'It is finally still. I am home. And that little token... it really happened.',epilogue:'You restored your timeline and returned to the life you knew. A carved token from the Stone Age is the only reminder of a journey that should have been impossible.'},
  wrong:{title:'The Wrong Timeline',subtitle:'You came home. Just not to your home.',line:'This is my room, but these things are not mine. I came back to the wrong timeline.',epilogue:'The watch brought you to an alternate version of your life. The room is familiar, but history has changed. Somewhere, another version of you may be wondering where you went.'},
  lost:{title:'Lost in Time',subtitle:'There is no way home.',line:'No... please. Just take me home.',epilogue:'The watch could no longer find your original timeline. You remain caught between the worlds you visited, with no stable future and no path back home.'}
 };
 // Single grounded pocket watch on the real console surface.
 homeWatch.clear();homeWatch.position.set(5.94,1.195,-5.19);homeWatch.rotation.set(-Math.PI/2,0,0);homeWatch.scale.setScalar(.82);
 const caseMetal=new THREE.MeshStandardMaterial({color:0xb49b61,metalness:.62,roughness:.35});
 const body=new THREE.Mesh(new THREE.CylinderGeometry(.15,.15,.046,48),caseMetal);body.rotation.x=Math.PI/2;homeWatch.add(body);
 const rim=new THREE.Mesh(new THREE.TorusGeometry(.139,.011,8,48),caseMetal);rim.position.z=.025;homeWatch.add(rim);
 const crown=new THREE.Mesh(new THREE.CylinderGeometry(.029,.029,.044,12),caseMetal);crown.position.y=.163;homeWatch.add(crown);
 const loop=new THREE.Mesh(new THREE.TorusGeometry(.029,.007,8,20),caseMetal);loop.position.y=.197;homeWatch.add(loop);
 homeWatchGlow.position.set(5.94,1.3,-5.19);
 const dial=new THREE.Mesh(new THREE.CircleGeometry(.126,40),new THREE.MeshStandardMaterial({color:0xe4d4a8,roughness:.66,metalness:.1}));
 dial.position.z=.024;homeWatch.add(dial);
 const center=new THREE.Mesh(new THREE.CircleGeometry(.017,16),new THREE.MeshStandardMaterial({color:0x503b23}));center.position.z=.037;homeWatch.add(center);
 const ticks=new THREE.Group();ticks.position.z=.029;
 const ink=new THREE.MeshStandardMaterial({color:0x4a3925,roughness:.7});
 for(let i=0;i<12;i++){const a=i*Math.PI/6,m=new THREE.Mesh(new THREE.BoxGeometry(.008,.020,.004),ink);m.position.set(Math.sin(a)*.105,Math.cos(a)*.105,0);m.rotation.z=-a;ticks.add(m);}
 homeWatch.add(ticks);
 function hand(length,width){const g=new THREE.Group();g.position.z=.033;const m=new THREE.Mesh(new THREE.BoxGeometry(width,length,.004),ink);m.position.y=length*.5;g.add(m);homeWatch.add(g);return g;}
 const minute=hand(.095,.008),hour=hand(.064,.012);

 // The original room is untouched until the final chapter. Alternate details stay local to it.
 const changedPosters=[upgradedPosterMob,grandForksPoster,upgradedPosterGojo];
 const originalPosters=changedPosters.map(p=>p.material);
 const originalMonitor=screenPanel.material, originalTV=homeTvScreen.material;
 const originalGuitars=guitarBay.visible;
 function alternateArt(title,sub,c1,c2){
  const c=document.createElement('canvas');c.width=512;c.height=768;const g=c.getContext('2d');
  const grad=g.createLinearGradient(0,0,512,768);grad.addColorStop(0,c1);grad.addColorStop(1,c2);g.fillStyle=grad;g.fillRect(0,0,512,768);
  g.strokeStyle='#e6e2d1';g.lineWidth=4;for(let i=0;i<5;i++){g.beginPath();g.arc(256,335,45+i*34,0,Math.PI*2);g.stroke();}
  g.beginPath();g.moveTo(256,145);g.lineTo(425,540);g.lineTo(87,540);g.closePath();g.stroke();
  g.textAlign='center';g.fillStyle='#f3eee0';g.font='bold 42px Arial';g.fillText(title,256,635);g.font='22px Arial';g.fillText(sub,256,678);
  const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;
  return new THREE.MeshBasicMaterial({map:tx,side:THREE.DoubleSide});
 }
 const alternatePosters=[alternateArt('AFTERLIGHT','A world without yesterday','#222c44','#805565'),alternateArt('THE SILENT SKY','LIVE TOUR • 1998','#151c21','#53706b'),alternateArt('OTHERSELF','Chapter Zero','#4d1627','#86684c')];
 function screenArt(title,sub){
  const c=document.createElement('canvas');c.width=768;c.height=432;const g=c.getContext('2d');
  g.fillStyle='#101b27';g.fillRect(0,0,768,432);g.fillStyle='#83a3ad';g.fillRect(0,0,768,4);
  g.fillStyle='#dce9ed';g.textAlign='center';g.font='bold 38px Arial';g.fillText(title,384,180);
  g.font='22px Arial';g.fillText(sub,384,235);g.font='16px Arial';g.fillText('LOCAL TIMELINE • UNRECOGNIZED',384,340);
  const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;return new THREE.MeshBasicMaterial({map:tx,side:THREE.DoubleSide});
 }
 const alternateMonitor=screenArt('WELCOME, STRANGER','This user profile does not exist.');
 const alternateTV=screenArt('NO SIGNAL','The date cannot be verified.');
 const token=new THREE.Group();token.name='Carved Stone Age token';token.position.set(4.00,1.183,-5.18);
 const stone=new THREE.MeshStandardMaterial({color:0x92734e,roughness:.96});
 const carving=new THREE.MeshStandardMaterial({color:0x493826,roughness:1});
 const tokenBody=new THREE.Mesh(new THREE.CylinderGeometry(.085,.095,.025,7),stone);token.add(tokenBody);
 for(let i=0;i<3;i++){const a=i*Math.PI*2/3;const mark=new THREE.Mesh(new THREE.BoxGeometry(.009,.003,.07),carving);mark.position.set(Math.sin(a)*.024,.015,Math.cos(a)*.024);mark.rotation.y=a;token.add(mark);}
 token.visible=false;photoRoom.add(token);
 // A compassionate choice and a protected archive restore the original anchor.
 // One disrupted anchor leads to a parallel timeline; two leave no stable destination.
 function resolveChoice(){
  if(modeOverride)return modeOverride;
  const damaged=(choice==='leave'?1:0)+(futureChoice==='preserve'?1:0);
  return damaged===2?'lost':damaged===1?'wrong':'good';
 }
 function setWatch(mode){
  minute.rotation.z=mode==='good'?-.8:.4;hour.rotation.z=mode==='good'?1.1:1.8;
  homeWatchGlow.intensity=mode==='good'?0:.55;
 }
 // A dedicated alternate basement: same footprint, entirely different occupant.
 const originalRoomChildren=photoRoom.children.map(o=>({o,visible:o.visible}));
 const alternateRoom=new THREE.Group();alternateRoom.name='Alternate timeline basement';alternateRoom.visible=false;photoRoom.add(alternateRoom);
 const am=(color,roughness=.75,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
 const concrete=surface(am(0x52646b),'plaster','#6c7d82','#34454c');
 const walnut=surface(am(0x665044),'wood','#876e59','#30291e');
 const tile=am(0x37434a,.52),ivory=am(0xb2b6ae),dark=am(0x16262b),green=am(0x426a63),steel=am(0x62747a,.35,.55),linen=am(0xc2c4b8),black=am(0x101a20);
 const ab=(w,h,d,m,x,y,z)=>hb(w,h,d,m,x,y,z,alternateRoom);
 const sa=(w,h,d,m,x,y,z)=>hsoft(w,h,d,m,x,y,z,alternateRoom);
 ab(13.35,.18,12.4,tile,0,-.1,.13);ab(13.35,.21,12.4,concrete,0,4.37,.13);
 ab(13.35,4.35,.13,concrete,0,2.17,-6.08);ab(.15,4.35,12.4,concrete,-6.65,2.17,.13);ab(.15,4.35,12.4,concrete,6.65,2.17,.13);ab(13.35,4.35,.13,concrete,0,2.17,6.32);
 for(let x=-6;x<6.4;x+=1.2)ab(.018,.009,12.1,dark,x,-.005,.1);
 for(let z=-5.7;z<6.2;z+=1.2)ab(13.1,.009,.018,dark,0,-.004,z);
 for(const z of [-4.1,0,4.1]){ab(13.1,.27,.25,dark,0,4.05,z);ab(4.4,.065,.24,new THREE.MeshBasicMaterial({color:0xd4f5ff}),0,3.89,z);}
 for(const x of [-6.47,6.47])ab(.08,.17,12.15,dark,x,.1,.12);
 for(const z of [-5.91,6.18])ab(13.1,.17,.08,dark,0,.1,z);
 for(const [x,w] of [[-4.64,1.86],[2.82,1.14]]){
  ab(w+.16,2.24,.13,steel,x,2.62,-5.96);ab(w,2.05,.05,new THREE.MeshBasicMaterial({color:0x7b99ad}),x,2.62,-5.86);
  for(let j=0;j<12;j++)ab(w,.105,.11,dark,x,1.68+j*.17,-5.78);
 }
 sa(4.8,.36,1.74,green,-3.82,.53,-3.62);sa(4.8,.84,.27,green,-3.82,1.06,-4.34);
 for(let i=0;i<3;i++){sa(1.47,.17,1.27,green,-5.36+i*1.54,.79,-3.55);sa(1.45,.65,.22,green,-5.36+i*1.54,1.16,-4.13);}
 for(const x of [-6.04,-1.60]){sa(.24,.42,1.72,dark,x,.86,-3.61);for(const z of [-4.15,-3.0])ab(.13,.35,.13,steel,x,.18,z);}
 ab(2.25,.14,3.30,walnut,-5.04,.83,3.54);
 for(const x of [-5.98,-4.12])for(const z of [2.05,5.03])ab(.12,.83,.12,steel,x,.41,z);
 for(let j=0;j<3;j++){ab(1.72,.25,.55,dark,-5.04,.27+j*.23,4.72);ab(.45,.025,.045,steel,-5.04,.27+j*.23,4.40);}
 ab(3.54,.12,1.16,walnut,.94,1.27,-4.21);
 for(const x of [-.65,2.53])for(const z of [-4.66,-3.78])ab(.10,1.21,.10,steel,x,.61,z);
 ab(.96,.66,.62,dark,.55,1.66,-4.45);ab(.79,.50,.035,alternateMonitor,.55,1.68,-4.12);
 ab(.87,.06,.31,ivory,.55,1.36,-3.85);
 for(let j=0;j<5;j++)ab(.24,.29+(j%3)*.09,.31,[ivory,dark,green][j%3],1.26+j*.25,1.48+(j%3)*.045,-4.59);
 sa(.72,.13,.68,dark,1.2,.55,-2.73);ab(.10,.48,.10,steel,1.2,.27,-2.73);sa(.72,.63,.12,dark,1.2,.88,-2.40);
 for(const x of [.86,1.54])ab(.12,.08,.70,steel,x,.07,-2.73);
 ab(2.74,.13,4.28,steel,4.58,.45,3.54);
 for(const x of [3.3,5.86])for(const z of [1.55,5.49])ab(.11,.48,.11,steel,x,.24,z);
 sa(2.62,.26,4.12,linen,4.58,.67,3.54);sa(2.60,.10,3.12,green,4.58,.86,3.06);
 sa(.98,.22,.65,ivory,4.58,.92,5.06);ab(2.74,.82,.08,dark,4.58,.90,5.68);
 ab(2.30,.10,.65,walnut,4.94,1.12,-5.20);
 for(const x of [3.90,5.98])for(const z of [-5.44,-4.96])ab(.10,1.06,.10,steel,x,.53,z);
 ab(2.13,.06,.61,walnut,4.94,.50,-5.20);ab(1.98,1.05,.45,dark,5.04,1.75,-5.62);ab(1.72,.84,.04,alternateTV,5.04,1.77,-5.375);
 for(const z of [-3.53,-1.55]){ab(.70,2.55,1.48,dark,6.03,1.28,z);for(let j=0;j<5;j++){ab(.035,.42,1.36,steel,5.655,.30+j*.49,z);ab(.06,.05,.34,black,5.61,.30+j*.49,z);}}
 for(const [x,y,w,h,m] of [[-2.65,2.65,.93,1.66,alternatePosters[0]],[-1.2,2.65,1.42,1.83,alternatePosters[1]],[.38,2.65,1.14,1.67,alternatePosters[2]]]){
  ab(w+.08,h+.08,.07,dark,x,y,-5.94);const art=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);art.position.set(x,y,-5.895);alternateRoom.add(art);
 }
 ab(1.65,3.12,.10,dark,-1,1.57,6.23);ab(.07,.12,.09,steel,-.32,1.14,6.13);
 const coolFill=new THREE.HemisphereLight(0xd8efff,0x3d5058,2.0);alternateRoom.add(coolFill);
 const coolKey=new THREE.DirectionalLight(0xd0ecff,2.0);coolKey.position.set(-3,7,4);alternateRoom.add(coolKey);
 function cleanReturnProps(){
  tfChestScene='';tfWatchInspectActive=false;tfChestHideInserts();tfCh1BoxFill.visible=false;
  woodenBox.visible=false;bedroomWatch.visible=false;watchGroup.visible=false;
  if(heldWatch){if(heldWatch.parent)heldWatch.parent.remove(heldWatch);heldWatch=null;}
  $('watchCloseup').classList.remove('active');$('watchCloseup').classList.add('hidden');$('watch').classList.add('hidden');
 }
 function applyRoom(mode){
  const alternate=mode==='wrong';
  originalRoomChildren.forEach(({o,visible})=>{if(alternate)o.visible=false;});
  alternateRoom.visible=alternate;
  homeWatch.visible=true;homeWatchGlow.visible=alternate;token.visible=mode==='good';
  // Original console soundbar occupies x=4.09..5.79. Leave its clear right end free for the watch.
  homeWatch.position.set(alternate?4.46:5.94,1.195,alternate?-5.21:-5.19);
  homeWatch.scale.setScalar(alternate?1:.82);
  homeWatchGlow.position.set(homeWatch.position.x,1.3,homeWatch.position.z);
  if(watchTarget)watchTarget.pos.set(160+homeWatch.position.x,0,homeWatch.position.z);
  cleanReturnProps();
  if(alternate){scene.background.set(0x52646b);scene.fog.color.set(0x52646b);renderer.toneMappingExposure=1.0;}
  setWatch(mode);
 }
 function releaseControls(){
  if(document.pointerLockElement&&document.exitPointerLock)document.exitPointerLock();
  tfMotionVelocity.set(0,0,0);tfMotionKeys.forEach(k=>keys[k]=false);
  ch1HidePanel();ch1Ambient(false);$('topbtn').classList.add('hidden');$('actions').innerHTML='';
 }
 function refreshFinalObjective(){
  if(homePhase!=='final')return;
  updateObj(activeEnding==='wrong'?'Something is different. Explore the room, then examine the pocket watch on the TV console.':'You made it home. Explore the room or examine the pocket watch on the TV console to finish the story.');
  $('caveProgress').innerHTML='<span>RETURN HOME</span><div>'+homeVisitCount.size+' / 6 details inspected (optional)</div><div>Examine the pocket watch to finish</div>';
 }
 homeStatus=function(){if(homePhase!=='final'||!activeEnding)return originalHomeStatus();refreshFinalObjective();};
 enterHomeExplore=function(atStart=false){
  if(atStart&&homePhase==='final'){endingStarted=false;activeEnding=resolveChoice();applyRoom(activeEnding);$('watch').classList.add('hidden');}
  const result=originalEnter(atStart);if(homePhase==='final'&&activeEnding)refreshFinalObjective();return result;
 };
 const watchTarget=homeTargets.find(t=>t.id==='homeWatch');
 if(watchTarget){watchTarget.label='Examine the pocket watch · finish story';watchTarget.range=2.9;watchTarget.pos.set(165.94,0,-5.19);watchTarget.fn=()=>inspectHome('watch');}
 function complete(mode){
  const data=outcomes[mode];state='completed';cinema=null;hero.visible=mode==='lost';
  releaseControls();document.body.classList.remove('tfFpsExplore');if(mode!=='lost')document.body.classList.remove('cinematic');
  $('dialog').classList.add('hidden');$('fade').style.opacity='0';$('watch').classList.add('hidden');
  if(!preview){try{localStorage.setItem('timefracture_completed',JSON.stringify({ending:mode,title:data.title,archive:futureChoice,hunter:choice,completed:new Date().toISOString()}));}catch(e){}}
  const cover=$('cover');if(mode==='lost')document.body.classList.add('tfLostComplete');cover.innerHTML='<div class="eyebrow">'+(preview?'ENDING PREVIEW':'STORY COMPLETE')+'</div><div class="symbol" style="font-size:64px;margin:8px 0">◷</div><h1>'+data.title+'</h1><p style="color:#c2e2e5">'+data.subtitle+'</p><p style="max-width:560px;margin:20px auto;color:#d6deda">'+data.epilogue+'</p><div style="border-top:1px solid #8fb3bd40;margin:24px auto 18px;padding-top:18px"><div class="eyebrow">TIME FRACTURE</div><p style="font-size:14px">An interactive 3D adventure<br>AI-assisted vibe coding project</p><p style="font-size:12px;color:#a4b9bb">Thank you for playing.</p></div><button id="tfEndMenu">RETURN TO MAIN MENU</button>';
  $('overlay').classList.remove('hidden');$('tfEndMenu').onclick=()=>location.reload();
 }
 function finishWithFade(mode){
  if(ch1AudioEnabled){const notes=mode==='good'?[261.63,329.63,392,523.25]:mode==='wrong'?[261.63,311.13,369.99,277.18]:[220,207.65,164.81,110];notes.forEach((n,i)=>ch1Tone(n,1.1,.025,'sine',0,i*.25));}
  if(mode==='lost'){state='film';setTimeout(()=>complete(mode),750);return;}
  $('fade').style.background='#05070b';$('fade').style.opacity='1';state='film';setTimeout(()=>complete(mode),1100);
 }
 function startEnding(){
  if(endingStarted)return;endingStarted=true;
  const mode=activeEnding||resolveChoice();if(mode==='lost')return lostSequence();
  const data=outcomes[mode];homeVisitCount.add('watch');setWatch(mode);releaseControls();hero.visible=false;
  const shots=mode==='good'?
   [pose(164.0,2.28,-4.58,164.0,1.18,-5.18),pose(165.74,2.08,-4.73,165.94,1.21,-5.19),pose(165.87,1.83,-5.00,165.94,1.21,-5.19)]:
   [pose(162.15,2.1,-2.8,164.94,1.92,-5.0),pose(163.1,2.1,-3.7,164.94,1.92,-5.0),pose(164.2,1.70,-4.56,164.46,1.20,-5.21)];
  let ticked=false;
  film(shots,5.2,()=>showDialog([{who:'Protagonist',text:mode==='good'?'The hunter’s token. I still have it.':'The walls, the furniture, even the things I own... everything has changed.'},{who:'Protagonist',text:data.line}],()=>finishWithFade(mode)),f=>{
   if(mode==='wrong'){minute.rotation.z=.4+f*10.3;hour.rotation.z=1.8+f*2;homeWatchGlow.intensity=.5+.35*Math.sin(f*34);if(f>.65&&!ticked){ticked=true;ch1Tick();}}
  });
 }
 inspectHome=function(item){
  if(homePhase==='final'&&item==='watch')return startEnding();
  if(homePhase==='final'&&activeEnding==='wrong'){
   const words={couch:'There used to be a black leather couch here. This one is not mine.',desk:'The computer does not recognize my account. Who lives here?',posters:'Those are not my posters. And where are my guitars?',bed:'Even the bed is different. This room belongs to someone else.',tv:'The television says the date cannot be verified.'};
   if(words[item]){homeVisitCount.add(item);homeStatus();return showDialog([{who:'Protagonist',text:words[item]}],()=>enterHomeExplore(false));}
  }
  return originalInspect(item);
 };
 function arriveRoom(mode){
  activeEnding=mode;homePhase='final';woodenBox.visible=false;setWorld('home');applyRoom(mode);
  hero.visible=false;document.body.classList.remove('in-future');$('fade').style.opacity='0';
  chapterCard('FINAL CHAPTER · HOME...?',2600);
  film([pose(155.3,2.4,5.5,160,1.6,1.1),pose(159,2.9,4.55,160,1.64,2.1),pose(157,2.3,3.6,160.5,1.6,-3.3)],5,()=>showDialog([
   {who:'Narrator',text:mode==='good'?'The hum of the basement lights. The carpet beneath your feet. After all those centuries, you have found a familiar room.':'Cold lights. An unfamiliar tiled floor. The shape of the basement is the same, but nothing feels like home.'},
   {who:'Protagonist',text:mode==='good'?'I made it. I am really home.':'I made it home... wait. Something is not right.'}
  ],()=>enterHomeExplore(true)));
 }
 // Real empty white 3D space, plus a persistent screen-glass fracture.
 const voidStyle=document.createElement('style');voidStyle.textContent=
 'body.tfLostVoid #cinematicGrade,body.tfLostVoid #grain,body.tfLostVoid #vignette,body.tfLostVoid #bars,body.tfLostVoid #progress,body.tfLostVoid #performanceControls,body.tfLostVoid #cinematicNote,body.tfLostVoid #controls,body.tfLostVoid #sceneLabel,body.tfLostVoid #hud,body.tfLostVoid #caveProgress{display:none!important}'+
 '#tfTimeCracks{position:fixed;inset:0;width:100%;height:100%;z-index:12;pointer-events:none;opacity:0;transition:opacity 1.5s ease}body.tfLostVoid #tfTimeCracks{opacity:1}'+
 'body.tfLostComplete #overlay{background:linear-gradient(90deg,transparent 20%,#ffffffe0 55%,#fffffff2 100%);justify-content:flex-end;padding-right:5vw;box-sizing:border-box}body.tfLostComplete #cover{background:#ffffffdf;color:#17252e;box-shadow:0 12px 45px #22334225;border:1px solid #64778355;max-width:min(440px,85vw)}body.tfLostComplete #cover p,body.tfLostComplete #cover .eyebrow{color:#30434e!important}body.tfLostComplete #cover .symbol{color:#42515b}';
 document.head.appendChild(voidStyle);
 const crack=document.createElementNS('http://www.w3.org/2000/svg','svg');crack.id='tfTimeCracks';crack.setAttribute('viewBox','0 0 1000 700');crack.setAttribute('preserveAspectRatio','none');
 const crackPaths=[
 'M 610 310 L 580 270 552 259 519 211 480 194 425 132 404 58 370 0 M 519 211 L 544 155 540 101 575 56 580 0 M 480 194 L 398 188 354 160 286 165 229 136 131 144 0 88',
 'M 610 310 L 645 260 674 253 720 206 774 182 811 123 886 103 1000 19 M 720 206 L 706 139 741 88 728 0 M 774 182 L 850 198 911 171 1000 189',
 'M 610 310 L 693 326 725 365 807 382 851 413 915 407 1000 460 M 725 365 L 745 434 796 473 811 532 867 570 875 700 M 807 382 L 864 344 920 352 1000 320',
 'M 610 310 L 636 371 610 421 635 483 609 547 634 613 622 700 M 610 421 L 568 465 523 479 470 551 412 566 361 700 M 635 483 L 695 500 723 552 776 584 800 700',
 'M 610 310 L 550 341 505 330 452 367 395 355 335 399 270 405 189 462 95 475 0 529 M 452 367 L 443 438 382 478 364 526 298 575 244 700 M 335 399 L 303 350 247 332 214 279 137 249 0 258',
 'M 580 270 L 645 260 693 326 636 371 550 341 580 270 M 552 259 L 505 330 M 674 253 L 725 365 M 610 421 L 550 341'];
 for(const d of crackPaths){for(const [color,width,opacity] of [['#ffffff',4,.86],['#293c48',1.35,.85]]){const p=document.createElementNS(crack.namespaceURI,'path');p.setAttribute('d',d);p.setAttribute('fill','none');p.setAttribute('stroke',color);p.setAttribute('stroke-width',width);p.setAttribute('stroke-opacity',opacity);p.setAttribute('stroke-linejoin','round');crack.appendChild(p);}}
 document.body.appendChild(crack);
 function enterLostVoid(){
  setWorld('void');cleanReturnProps();document.body.classList.add('tfLostVoid','cinematic');document.body.classList.remove('in-cave','in-medieval','in-war','in-future','in-home','tfFpsExplore');
  for(const o of scene.children)o.visible=o===hero;
  const voidLight=new THREE.HemisphereLight(0xffffff,0xbfc6cc,2.8);scene.add(voidLight);
  const keyLight=new THREE.DirectionalLight(0xffffff,2.5);keyLight.position.set(3,7,5);scene.add(keyLight);
  scene.background.set(0xffffff);scene.fog.color.set(0xffffff);scene.fog.density=0;renderer.toneMappingExposure=1.15;
  hero.visible=true;hero.position.set(0,0,0);hero.rotation.set(0,0,0);hero.scale.setScalar(1);resetActing(hero);
  if(tfImportedHero.ready){tfImportedHero.mixer.stopAllAction();tfImportedHero.current='';tfHeroPlayAction('Idle',.01);}
  $('fade').style.opacity='0';
  film([pose(3.5,2.1,6.1,0,1.05,0),pose(2.65,1.75,5.25,0,1.1,0),pose(1.7,1.65,4.8,0,1.15,0)],5.5,()=>showDialog([
   {who:'Protagonist',text:'Where... am I? There is nothing here.'},
   {who:'Protagonist',text:'No. Time is broken. I cannot get back.'},
   {who:'Narrator',text:'The last connection to your timeline shatters. You are lost in time.'}
  ],()=>finishWithFade('lost')));
 }
 function lostSequence(){
  activeEnding='lost';endingStarted=true;releaseControls();$('watch').classList.add('hidden');
  if(tfCaveArrival)tfCaveClearArrival();
  hero.visible=false;
  const eras=[
   {world:'future',label:'THE FUTURE',shots:[pose(-3.8,3.2,4,0,1.7,2.6),pose(3.8,2.6,1.8,2.55,1.9,-2.45)]},
   {world:'war',label:'1944',shots:[pose(3.9,2.7,4.3,.1,1.5,2.8),pose(-4.5,2.35,.5,-3.6,1.8,-3.8)]},
   {world:'medieval',label:'THE FORGOTTEN KINGDOM',shots:[pose(3.1,2.8,5.3,.2,1.3,2.1),pose(-1.8,1.9,4.2,.2,1.4,2.1)]},
   {world:'cave',label:'THE STONE AGE',shots:[pose(7,4.5,13,0,2,0),pose(1,2.8,8,0,1.3,5)]}
  ];
  function segment(i){
   if(i>=eras.length){state='film';$('fade').style.background='#ffffff';$('fade').style.opacity='1';return setTimeout(enterLostVoid,550);}
   const e=eras[i];state='film';$('fade').style.background='#d4e9fa';$('fade').style.opacity='1';
   setTimeout(()=>{
    setWorld(e.world);hero.visible=false;hunter.visible=false;
    $('fade').style.opacity='0';chapterCard(e.label,1400);
    if(ch1AudioEnabled)ch1Tone(140+i*23,.7,.025,'sine',0,0);
    film(e.shots,2.2,()=>segment(i+1));
   },440);
  }
  segment(0);
 }
 // Route the actual story (not just the preview menu) through the same three finale paths.
 jumpHomePreview=function(){
  const mode=resolveChoice();activeEnding=mode;releaseControls();
  try{localStorage.setItem('timefracture_ch4_choice',JSON.stringify({archive:futureChoice,readings:[...futureReadArchives],stabilized:futureCoreSolved,ending:mode,completed:new Date().toISOString()}));}catch(e){}
  const jump=()=>{state='film';$('fade').style.background='#97e4f2';$('fade').style.opacity='1';setTimeout(()=>mode==='lost'?lostSequence():arriveRoom(mode),650);};
  if(mode==='lost')return showDialog([{who:'ECHO',text:'Temporal anchor lost. The archive is amplifying a fracture left in the past. I cannot lock onto your home timeline.'},{who:'Protagonist',text:'Wait! Can you stop it?'}],jump);
  if(mode==='wrong')return showDialog([{who:'ECHO',text:'A temporal anchor is unstable. I can find a nearby reality, but I cannot guarantee it is yours.'}],jump);
  return jump();
 };
 const test=$('testHome');test.textContent='TEST ALL THREE ENDINGS / FINAL ROOM';
 test.onclick=()=>{
  const cover=$('cover');cover.innerHTML='<div class="eyebrow">DIRECTOR TEST</div><h1>THREE ENDINGS</h1><p>Preview each final chapter without replaying the whole adventure.</p><button id="tfTestGood">BACK WHERE YOU BELONG</button><button id="tfTestWrong" style="display:block;margin:12px auto">THE WRONG TIMELINE</button><button id="tfTestLost" style="display:block;margin:12px auto">LOST IN TIME</button><button id="tfTestBack">BACK TO MENU</button><p style="font-size:12px;color:#a4b9bb">The first two endings include exploration. Examine the watch by the TV to finish.</p>';
  function launch(mode){preview=true;modeOverride=mode;activeEnding=mode;started=true;haveWatch=true;endingStarted=false;homePhase='final';woodenBox.visible=false;$('overlay').classList.add('hidden');if(mode==='lost')lostSequence();else arriveRoom(mode);}
  $('tfTestGood').onclick=()=>launch('good');$('tfTestWrong').onclick=()=>launch('wrong');$('tfTestLost').onclick=()=>launch('lost');$('tfTestBack').onclick=()=>location.reload();
 };
 document.title='TIME FRACTURE — Complete Adventure';
})();
