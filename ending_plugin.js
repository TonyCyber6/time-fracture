
// TIME FRACTURE — complete Return Home finale, separate from the large base.
(function(){
 const originalInspect=inspectHome, originalHomeStatus=homeStatus, originalEnter=enterHomeExplore;
 let endingStarted=false, preview=false, archiveChoice=null;
 const outcomes={
  erase:{title:'A Quiet Tomorrow',subtitle:'The timeline is safe.',line:'The watch is still. No more fractures. I can finally move forward.',epilogue:'The AEON archive was erased. The knowledge that fractured time is gone, and the future belongs to those who live it.'},
  preserve:{title:'The Echo Remains',subtitle:'Some mysteries survive time.',line:'It is ticking backward again. I made it home... but the story may not be over.',epilogue:'The AEON archive survived. The truth is still out there, and somewhere in the future, another fracture may begin.'}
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
 function resolveChoice(){return archiveChoice|| (futureChoice==='preserve'?'preserve':'erase');}
 function setWatch(mode){minute.rotation.z=mode==='preserve'?.4:-.8;hour.rotation.z=mode==='preserve'?1.8:1.1;homeWatchGlow.intensity=mode==='preserve'?.45:0;}
 function refreshFinalObjective(){
  if(homePhase!=='final')return;
  updateObj('You made it home. Explore the room or examine the pocket watch on the TV console to finish the story.');
  $('caveProgress').innerHTML='<span>RETURN HOME</span><div>'+homeVisitCount.size+' / 6 familiar details inspected (optional)</div><div>Examine the pocket watch to finish</div>';
 }
 homeStatus=function(){if(homePhase!=='final')return originalHomeStatus();refreshFinalObjective();};
 enterHomeExplore=function(atStart=false){if(atStart&&homePhase==='final'){endingStarted=false;if(!preview)archiveChoice=null;setWatch(resolveChoice());$('watch').classList.add('hidden');}
  const result=originalEnter(atStart);if(homePhase==='final')refreshFinalObjective();return result;
 };
 const watchTarget=homeTargets.find(t=>t.id==='homeWatch');
 if(watchTarget){watchTarget.label='Examine the pocket watch · finish story';watchTarget.range=2.9;watchTarget.fn=()=>inspectHome('watch');}
 function complete(mode){
  const data=outcomes[mode];state='completed';cinema=null;hero.visible=false;
  if(document.pointerLockElement&&document.exitPointerLock)document.exitPointerLock();
  document.body.classList.remove('cinematic','tfFpsExplore');
  $('dialog').classList.add('hidden');$('actions').innerHTML='';$('topbtn').classList.add('hidden');
  $('fade').style.opacity='0';$('watch').classList.add('hidden');
  if(!preview){try{localStorage.setItem('timefracture_completed',JSON.stringify({ending:mode,archive:mode,completed:new Date().toISOString()}))}catch(e){}}
  const cover=$('cover');cover.innerHTML='<div class="eyebrow">'+(preview?'ENDING PREVIEW':'STORY COMPLETE')+'</div><div class="symbol" style="font-size:64px;margin:8px 0">◷</div><h1>'+data.title+'</h1><p style="color:#c2e2e5">'+data.subtitle+'</p><p style="max-width:560px;margin:20px auto;color:#d6deda">'+data.epilogue+'</p><div style="border-top:1px solid #8fb3bd40;margin:24px auto 18px;padding-top:18px"><div class="eyebrow">TIME FRACTURE</div><p style="font-size:14px">An interactive 3D adventure<br>AI-assisted vibe coding project</p><p style="font-size:12px;color:#a4b9bb">Thank you for playing.</p></div><button id="tfEndMenu">RETURN TO MAIN MENU</button>';
  $('overlay').classList.remove('hidden');$('tfEndMenu').onclick=()=>location.reload();
 }
 function startEnding(){
  if(endingStarted)return;endingStarted=true;
  const mode=resolveChoice(),data=outcomes[mode];homeVisitCount.add('watch');setWatch(mode);
  if(document.pointerLockElement&&document.exitPointerLock)document.exitPointerLock();
  tfMotionVelocity.set(0,0,0);tfMotionKeys.forEach(k=>keys[k]=false);
  hero.visible=false;ch1HidePanel();ch1Ambient(false);$('topbtn').classList.add('hidden');
  film([pose(162.35,2.3,-3.72,163.93,1.24,-5.05),pose(163.36,1.89,-4.22,163.93,1.24,-5.05),pose(163.55,1.80,-4.46,163.93,1.24,-5.05)],4.8,()=>{
   showDialog([{who:'Protagonist',text:'After everything I have seen, this little watch is all that remains.'},{who:'Protagonist',text:data.line}],()=>{
    if(ch1AudioEnabled){const notes=mode==='erase'?[261.63,329.63,392,523.25]:[261.63,311.13,369.99,277.18];notes.forEach((n,i)=>ch1Tone(n,1.1,.025,'sine',0,i*.25));}
    $('fade').style.background='#05070b';$('fade').style.opacity='1';state='film';setTimeout(()=>complete(mode),950);
   });
  },f=>{
   if(mode==='preserve'){minute.rotation.z=.4+f*6.3;hour.rotation.z=1.8+f*.6;homeWatchGlow.intensity=.35+.22*Math.sin(f*24);if(f>.7&&!startEnding.ticked){startEnding.ticked=true;ch1Tick();}}
  });
 }
 inspectHome=function(item){if(homePhase==='final'&&item==='watch')return startEnding();return originalInspect(item);};
 // Quick QA: test each ending without replaying the previous four chapters.
 const test=$('testHome');test.textContent='TEST BOTH ENDINGS / FINAL ROOM';
 test.onclick=()=>{
  const cover=$('cover');cover.innerHTML='<div class="eyebrow">DIRECTOR TEST</div><h1>RETURN HOME</h1><p>Choose the decision from the future chapter to preview its ending.</p><button id="tfTestErase">ERASE ARCHIVE · A QUIET TOMORROW</button><button id="tfTestPreserve" style="display:block;margin:12px auto">PRESERVE ARCHIVE · THE ECHO REMAINS</button><button id="tfTestBack">BACK TO MENU</button>';
  function launch(mode){preview=true;archiveChoice=mode;started=true;haveWatch=true;homePhase='final';woodenBox.visible=false;$('overlay').classList.add('hidden');setWorld('home');enterHomeExplore(true);player.set(163.5,0,-3.7);yaw=-.30;pitch=-.20;playerCamera();startEnding();}
  $('tfTestErase').onclick=()=>launch('erase');$('tfTestPreserve').onclick=()=>launch('preserve');$('tfTestBack').onclick=()=>location.reload();
 };
 document.title='TIME FRACTURE — Complete Adventure';
})();
