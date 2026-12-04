// TIME FRACTURE — three original story endings, isolated from the main build.
(function(){
 const originalInspect=inspectHome, originalHomeStatus=homeStatus, originalEnter=enterHomeExplore;
 let endingStarted=false, preview=false, modeOverride=null, activeEnding=null;
 const outcomes={
  good:{title:'Back Where You Belong',subtitle:'The original timeline is restored.',line:'It is finally still. I am home. And that little token... it really happened.',epilogue:'You restored your timeline and returned to the life you knew. A carved token from the Stone Age is the only reminder of a journey that should have been impossible.'},
  wrong:{title:'The Wrong Timeline',subtitle:'You came home. Just not to your home.',line:'This is my room, but these things are not mine. I came back to the wrong timeline.',epilogue:'The watch brought you to an alternate version of your life. The room is familiar, but history has changed. Somewhere, another version of you may be wondering where you went.'},
  lost:{title:'Lost in Time',subtitle:'There is no way home.',line:'No... please. Just take me home.',epilogue:'The watch could no longer find your original timeline. You remain caught between the worlds you visited, with no stable future and no path back home.'}
 };
 const dial=new THREE.Mesh(new THREE.CircleGeometry(.126,40),new THREE.MeshStandardMaterial({color:0xe4d4a8,roughness:.66,metalness:.1}));
 dial.position.z=.006;homeWatch.add(dial);
 const center=new THREE.Mesh(new THREE.CircleGeometry(.017,16),new THREE.MeshStandardMaterial({color:0x503b23}));center.position.z=.024;homeWatch.add(center);
 const ticks=new THREE.Group();ticks.position.z=.018;
 const ink=new THREE.MeshStandardMaterial({color:0x4a3925,roughness:.7});
 for(let i=0;i<12;i++){const a=i*Math.PI/6,m=new THREE.Mesh(new THREE.BoxGeometry(.008,.020,.004),ink);m.position.set(Math.sin(a)*.105,Math.cos(a)*.105,0);m.rotation.z=-a;ticks.add(m);}
 homeWatch.add(ticks);
 function hand(length,width){const g=new THREE.Group();g.position.z=.022;const m=new THREE.Mesh(new THREE.BoxGeometry(width,length,.004),ink);m.position.y=length*.5;g.add(m);homeWatch.add(g);return g;}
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
 const token=new THREE.Group();token.name='Carved Stone Age token';token.position.set(3.65,1.245,-5.04);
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
 function applyRoom(mode){
  const alternate=mode==='wrong';
  changedPosters.forEach((p,i)=>p.material=alternate?alternatePosters[i]:originalPosters[i]);
  screenPanel.material=alternate?alternateMonitor:originalMonitor;
  homeTvScreen.material=alternate?alternateTV:originalTV;
  guitarBay.visible=alternate?false:originalGuitars;
  token.visible=mode==='good';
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
 if(watchTarget){watchTarget.label='Examine the pocket watch · finish story';watchTarget.range=2.9;watchTarget.fn=()=>inspectHome('watch');}
 function complete(mode){
  const data=outcomes[mode];state='completed';cinema=null;hero.visible=false;
  releaseControls();document.body.classList.remove('cinematic','tfFpsExplore');
  $('dialog').classList.add('hidden');$('fade').style.opacity='0';$('watch').classList.add('hidden');
  if(!preview){try{localStorage.setItem('timefracture_completed',JSON.stringify({ending:mode,title:data.title,archive:futureChoice,hunter:choice,completed:new Date().toISOString()}));}catch(e){}}
  const cover=$('cover');cover.innerHTML='<div class="eyebrow">'+(preview?'ENDING PREVIEW':'STORY COMPLETE')+'</div><div class="symbol" style="font-size:64px;margin:8px 0">◷</div><h1>'+data.title+'</h1><p style="color:#c2e2e5">'+data.subtitle+'</p><p style="max-width:560px;margin:20px auto;color:#d6deda">'+data.epilogue+'</p><div style="border-top:1px solid #8fb3bd40;margin:24px auto 18px;padding-top:18px"><div class="eyebrow">TIME FRACTURE</div><p style="font-size:14px">An interactive 3D adventure<br>AI-assisted vibe coding project</p><p style="font-size:12px;color:#a4b9bb">Thank you for playing.</p></div><button id="tfEndMenu">RETURN TO MAIN MENU</button>';
  $('overlay').classList.remove('hidden');$('tfEndMenu').onclick=()=>location.reload();
 }
 function finishWithFade(mode){
  if(ch1AudioEnabled){const notes=mode==='good'?[261.63,329.63,392,523.25]:mode==='wrong'?[261.63,311.13,369.99,277.18]:[220,207.65,164.81,110];notes.forEach((n,i)=>ch1Tone(n,1.1,.025,'sine',0,i*.25));}
  $('fade').style.background='#05070b';$('fade').style.opacity='1';state='film';setTimeout(()=>complete(mode),1100);
 }
 function startEnding(){
  if(endingStarted)return;endingStarted=true;
  const mode=activeEnding||resolveChoice();if(mode==='lost')return lostSequence();
  const data=outcomes[mode];homeVisitCount.add('watch');setWatch(mode);releaseControls();hero.visible=false;
  const shots=mode==='good'?
   [pose(162.35,2.3,-3.72,163.75,1.24,-5.05),pose(163.1,1.89,-4.18,163.75,1.24,-5.05),pose(163.55,1.65,-4.44,163.75,1.24,-5.05)]:
   [pose(162.15,2.1,-2.8,164.94,1.92,-5.0),pose(163.1,2.1,-3.7,164.94,1.92,-5.0),pose(163.55,1.65,-4.44,163.93,1.24,-5.05)];
  let ticked=false;
  film(shots,5.2,()=>showDialog([{who:'Protagonist',text:mode==='good'?'The hunter’s token. I still have it.':'The posters, the computer, even my guitars... these things have changed.'},{who:'Protagonist',text:data.line}],()=>finishWithFade(mode)),f=>{
   if(mode==='wrong'){minute.rotation.z=.4+f*10.3;hour.rotation.z=1.8+f*2;homeWatchGlow.intensity=.5+.35*Math.sin(f*34);if(f>.65&&!ticked){ticked=true;ch1Tick();}}
  });
 }
 inspectHome=function(item){
  if(homePhase==='final'&&item==='watch')return startEnding();
  if(homePhase==='final'&&activeEnding==='wrong'){
   const words={couch:'The same couch... at least that is familiar.',desk:'The computer does not recognize my account. Who lives here?',posters:'Those are not my posters. And where are my guitars?',bed:'The bed is in the right place. Why does nothing feel right?',tv:'The television says the date cannot be verified.'};
   if(words[item]){homeVisitCount.add(item);homeStatus();return showDialog([{who:'Protagonist',text:words[item]}],()=>enterHomeExplore(false));}
  }
  return originalInspect(item);
 };
 function arriveRoom(mode){
  activeEnding=mode;homePhase='final';woodenBox.visible=false;setWorld('home');applyRoom(mode);
  hero.visible=false;document.body.classList.remove('in-future');$('fade').style.opacity='0';
  chapterCard('FINAL CHAPTER · HOME...?',2600);
  film([pose(155.3,2.4,5.5,160,1.6,1.1),pose(159,2.9,4.55,160,1.64,2.1),pose(157,2.3,3.6,160.5,1.6,-3.3)],5,()=>showDialog([
   {who:'Narrator',text:'The hum of the basement lights. The carpet beneath your feet. After all those centuries, you have found a familiar room.'},
   {who:'Protagonist',text:mode==='good'?'I made it. I am really home.':'I made it home... wait. Something is not right.'}
  ],()=>enterHomeExplore(true)));
 }
 function lostSequence(){
  activeEnding='lost';endingStarted=true;releaseControls();$('watch').classList.add('hidden');
  const eras=[
   {world:'future',label:'THE FUTURE',shots:[pose(-3.8,3.2,4,0,1.7,2.6),pose(3.8,2.6,1.8,2.55,1.9,-2.45)]},
   {world:'war',label:'1944',shots:[pose(3.9,2.7,4.3,.1,1.5,2.8),pose(-4.5,2.35,.5,-3.6,1.8,-3.8)]},
   {world:'medieval',label:'THE FORGOTTEN KINGDOM',shots:[pose(3.1,2.8,5.3,.2,1.3,2.1),pose(-1.8,1.9,4.2,.2,1.4,2.1)]},
   {world:'cave',label:'THE STONE AGE',shots:[pose(7,4.5,13,0,2,0),pose(1,2.8,8,0,1.3,5)]},
   {world:'future',label:'NO STABLE TIMELINE',shots:[pose(3.8,2.6,4.1,0,1.5,2.6),pose(1.5,1.95,4.8,0,1.5,2.6)]}
  ];
  function segment(i){
   if(i>=eras.length){return showDialog([{who:'Protagonist',text:'No matter where I go, I keep getting pulled somewhere else.'},{who:'Protagonist',text:outcomes.lost.line},{who:'Narrator',text:'The watch stops. The fracture closes. But home never returns.'}],()=>finishWithFade('lost'));}
   const e=eras[i],last=i===eras.length-1;state='film';$('fade').style.background='#d4e9fa';$('fade').style.opacity='1';
   setTimeout(()=>{
    setWorld(e.world);hero.visible=last;hunter.visible=false;
    if(last){hero.position.set(0,0,2.6);hero.rotation.y=0;resetActing(hero);}
    $('fade').style.opacity='0';chapterCard(e.label,last?2400:1400);
    if(ch1AudioEnabled)ch1Tone(140+i*23,.7,.025,'sine',0,0);
    film(e.shots,last?3.2:2.2,()=>segment(i+1));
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
