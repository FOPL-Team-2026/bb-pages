(async function () {
  'use strict';
  const P=window.FOPLPreferences,form=document.getElementById('fp-form');
  if(!P||!form)return;
  const state=await P.ready,el=id=>document.getElementById(id),status=message=>{el('fp-status').textContent=message;};
  el('fp-account').textContent=state.message;
  el('fp-save').disabled=false;el('fp-reset').disabled=false;
  let draft={...P.defaults,...state.preferences};
  function read(){const p={};for(const k of Object.keys(P.defaults)){const field=form.elements.namedItem(k);p[k]=field.type==='checkbox'?field.checked:field.type==='range'?Number(field.value):field.value;}return P.normalize(p);}
  function fill(p){draft={...P.defaults,...p};for(const [k,v] of Object.entries(draft)){const field=form.elements.namedItem(k);if(field.type==='checkbox')field.checked=v;else field.value=v;}preview();}
  function preview(){
    draft=read();el('fp-size').textContent=draft.size+' px';
    const box=el('fp-preview');box.style.backgroundColor=draft.bg;box.style.fontSize=draft.size+'px';
    box.style.setProperty('--preview-text',draft.text);box.style.setProperty('--preview-font',draft.font);box.style.setProperty('--preview-accent',draft.accent);
    box.style.setProperty('--preview-on-accent',P.contrast(draft.accent,'#ffffff')>=P.contrast(draft.accent,'#000000')?'#ffffff':'#000000');
    box.querySelector('button').style.borderRadius=draft.buttonStyle==='pill'?'9999px':draft.buttonStyle==='square'?'0':'.5rem';
    const ratio=P.contrast(draft.bg,draft.text),link=P.contrast(draft.bg,draft.accent);
    el('fp-contrast').textContent='Text contrast '+ratio.toFixed(2)+':1. '+(ratio>=4.5?'Meets the 4.5:1 normal-text target.':'Choose colors with at least 4.5:1 contrast.')+' Link contrast '+link.toFixed(2)+':1.';
  }
  for(const [name,preset] of Object.entries(P.presets)){const b=document.createElement('button');b.type='button';b.textContent=name;b.addEventListener('click',()=>fill({...read(),...preset,selectionColor:preset.accent}));el('fp-presets').appendChild(b);}
  for(const [code,language] of Object.entries(window.SitePreferences.LANGUAGES)){const option=new Option(language.name,code);el('fp-language').add(option);}
  function voices(){const selected=el('fp-voices').value||draft.ttsVoice;el('fp-voices').replaceChildren(new Option('Device default',''));if(!('speechSynthesis'in window))return;for(const voice of speechSynthesis.getVoices())el('fp-voices').add(new Option(voice.name+' ('+voice.lang+')',voice.name));if(selected&&!Array.from(el('fp-voices').options).some(o=>o.value===selected))el('fp-voices').add(new Option(selected+' (unavailable on this device)',selected));el('fp-voices').value=selected;}
  voices();if('speechSynthesis'in window)speechSynthesis.addEventListener('voiceschanged',voices);
  fill(draft);form.addEventListener('input',preview);
  const tabs=Array.from(document.querySelectorAll('[role=tab]'));
  function activate(tab){for(const t of tabs){const chosen=t===tab;t.setAttribute('aria-selected',String(chosen));t.tabIndex=chosen?0:-1;el(t.getAttribute('aria-controls')).hidden=!chosen;}}
  tabs.forEach((tab,i)=>{tab.addEventListener('click',()=>activate(tab));tab.addEventListener('keydown',e=>{let j=i;if(e.key==='ArrowRight')j=(i+1)%tabs.length;else if(e.key==='ArrowLeft')j=(i+tabs.length-1)%tabs.length;else if(e.key==='Home')j=0;else if(e.key==='End')j=tabs.length-1;else return;e.preventDefault();activate(tabs[j]);tabs[j].focus();});});
  async function action(fn){el('fp-save').disabled=true;el('fp-reset').disabled=true;try{status(await fn());}catch(e){status(e.message);}finally{el('fp-save').disabled=false;el('fp-reset').disabled=false;}}
  form.addEventListener('submit',e=>{e.preventDefault();action(()=>P.save(read()));});
  el('fp-reset').addEventListener('click',()=>action(async()=>{const message=await P.reset();fill(P.defaults);return message;}));
  el('fp-test-voice').addEventListener('click',()=>{if(!('speechSynthesis'in window)){status('Text-to-speech is unavailable in this browser.');return;}const p=read();window.SitePreferences.speak('Welcome to Friends of the Poway Library.',{voice:p.ttsVoice,rate:p.ttsRate,pitch:p.ttsPitch,volume:p.ttsVolume});});
  el('fp-stop-voice').addEventListener('click',()=>window.SitePreferences.stopSpeaking());
  // OCS uses MediaPipe's face landmarks for head cursor and blink interaction.
  // This FOPL adaptation only starts the camera after an explicit button click.
  let stream=null,video=null,tracker=null,cursor=null,raf=null,starting=false,generation=0,center={x:.5,y:.5},point=null,raw=null,closed=false,lastClick=0,lastVideoTime=-1;
  function stop(){generation++;if(raf)cancelAnimationFrame(raf);raf=null;stream?.getTracks().forEach(t=>t.stop());stream=null;video?.remove();video=null;tracker?.close();tracker=null;cursor?.remove();cursor=null;point=null;starting=false;el('fp-camera-start').disabled=false;el('fp-camera-status').textContent='Camera is off.';}
  const eye=(l,a,b,c,d)=>Math.abs(l[a].y-l[b].y)/Math.max(.0001,Math.abs(l[c].x-l[d].x));
  function tick(){
    if(!stream||!video||!tracker)return;
    try {
      if(video.readyState>=2&&video.currentTime!==lastVideoTime){lastVideoTime=video.currentTime;const l=tracker.detectForVideo(video,performance.now()).faceLandmarks?.[0];
        if(l){raw={x:1-l[1].x,y:l[1].y};const target={x:Math.max(0,Math.min(innerWidth-1,(.5+(raw.x-center.x)*3)*innerWidth)),y:Math.max(0,Math.min(innerHeight-1,(.5+(raw.y-center.y)*3)*innerHeight))};const alpha=read().headSensitivity;point=point?{x:point.x+(target.x-point.x)*alpha,y:point.y+(target.y-point.y)*alpha}:target;cursor.style.left=point.x+'px';cursor.style.top=point.y+'px';
          const shut=(eye(l,159,145,33,133)+eye(l,386,374,362,263))/2<.18,now=performance.now();
          if(shut&&!closed&&now-lastClick>900){const targetEl=document.elementFromPoint(point.x,point.y)?.closest('button,a[href],input,select');if(targetEl&&!targetEl.disabled){targetEl.focus();targetEl.click();}lastClick=now;}closed=shut;
        }
      }
      if(stream)raf=requestAnimationFrame(tick);
    } catch(error){stop();el('fp-camera-status').textContent='Tracking stopped: '+error.message;}
  }
  el('fp-camera-start').addEventListener('click',async()=>{
    if(starting||stream)return;starting=true;const turn=++generation;el('fp-camera-start').disabled=true;el('fp-camera-status').textContent='Loading tracker and requesting camera access…';
    try {
      if(!navigator.mediaDevices?.getUserMedia)throw new Error('Use HTTPS or localhost in a browser with camera support.');
      const vision=await import('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/+esm');
      const files=await vision.FilesetResolver.forVisionTasks('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm');
      const created=await vision.FaceLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task'},runningMode:'VIDEO',numFaces:1});
      if(turn!==generation){created.close();return;}tracker=created;
      const acquired=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:640},height:{ideal:480}},audio:false});
      if(turn!==generation){acquired.getTracks().forEach(t=>t.stop());return;}stream=acquired;
      video=document.createElement('video');video.muted=true;video.playsInline=true;video.style.cssText='position:fixed;left:-9999px;width:1px;height:1px';video.srcObject=stream;document.body.appendChild(video);await video.play();
      if(turn!==generation)return;cursor=document.createElement('div');cursor.className='fp-cursor';cursor.setAttribute('aria-hidden','true');document.body.appendChild(cursor);center={x:.5,y:.5};point=null;closed=false;lastVideoTime=-1;lastClick=performance.now();tick();el('fp-camera-status').textContent='Tracking active. Look straight ahead and choose Center cursor.';
    }catch(error){if(turn===generation){stop();el('fp-camera-status').textContent='Could not start tracking: '+error.message;}}
    finally{if(turn===generation){starting=false;el('fp-camera-start').disabled=!!stream;}}
  });
  el('fp-camera-center').addEventListener('click',()=>{if(raw&&stream){center={...raw};point=null;el('fp-camera-status').textContent='Cursor centered. Move your head to steer; blink to activate controls.';}else el('fp-camera-status').textContent='Start the camera and keep your face visible first.';});
  el('fp-camera-stop').addEventListener('click',stop);document.addEventListener('keydown',e=>{if(e.key==='Escape')stop();});window.addEventListener('pagehide',stop);document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
})();
