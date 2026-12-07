/* OCS preference fields adapted to FOPL's own authenticated Flask API. */
(function () {
  'use strict';
  const defaults = {bg:'#ffffff',text:'#263a2d',accent:'#24583e',selectionColor:'#c2dec9',font:'system-ui, sans-serif',size:16,buttonStyle:'rounded',language:'',ttsVoice:'',ttsRate:1,ttsPitch:1,ttsVolume:1,reducedMotion:false,headSensitivity:0.4};
  const presets = {
    'Library':{bg:'#ffffff',text:'#263a2d',accent:'#24583e'},
    'Midnight':{bg:'#0b1220',text:'#e6eef8',accent:'#79b8ff'},
    'Green':{bg:'#154734',text:'#e6f6ef',accent:'#7de2af'},
    'Sepia':{bg:'#f4ecd8',text:'#3b2f2f',accent:'#8c4108',font:'Georgia, serif'},
    'Ocean':{bg:'#0c1929',text:'#e0f2fe',accent:'#67d8f0'}
  };
  const api = (window.FOPL_BACKEND || (location.hostname==='localhost'||location.hostname==='127.0.0.1'?'http://localhost:8321':'https://fopl-flask.opencodingsociety.com')) + '/api/fopl';
  let user=null, accountKnown=false, current=null, saved=null;
  const key = () => 'foplPreferences:'+(user ? user.id : 'guest');
  const cacheRead=()=>{try{return JSON.parse(localStorage.getItem(key())||'null');}catch(_){return null;}};
  const cacheWrite=p=>{try{if(p)localStorage.setItem(key(),JSON.stringify(p));else localStorage.removeItem(key());}catch(_){/* Account save may still succeed when storage is disabled. */}};
  async function request(path, options={}) {
    const controller=new AbortController(); const timer=setTimeout(()=>controller.abort(),10000);
    try { return await fetch(api+path,{credentials:'include',...options,signal:controller.signal}); }
    finally {clearTimeout(timer);}
  }
  function normalize(p) {
    if(!p||typeof p!=='object'||Array.isArray(p))return null;
    const result={...defaults};
    for(const k of ['bg','text','accent','selectionColor'])if(/^#[0-9a-f]{6}$/i.test(p[k]||''))result[k]=p[k];
    if(['system-ui, sans-serif','Georgia, serif','Arial, sans-serif','monospace'].includes(p.font))result.font=p.font;
    if(['rounded','square','pill'].includes(p.buttonStyle))result.buttonStyle=p.buttonStyle;
    if(Object.prototype.hasOwnProperty.call(window.SitePreferences.LANGUAGES,p.language))result.language=p.language;
    if(typeof p.ttsVoice==='string')result.ttsVoice=p.ttsVoice.slice(0,200);
    for(const [k,lo,hi] of [['size',12,28],['ttsRate',.5,2],['ttsPitch',0,2],['ttsVolume',0,1],['headSensitivity',.1,.9]])if(typeof p[k]==='number'&&Number.isFinite(p[k]))result[k]=Math.max(lo,Math.min(hi,p[k]));
    result.reducedMotion=p.reducedMotion===true;return result;
  }
  function luminance(color){return color.slice(1).match(/../g).map(v=>parseInt(v,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0);}
  function contrast(a,b){const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);}
  function apply(p) {
    current=normalize(p);
    window.SitePreferences.resetPreferences();
    const root=document.documentElement;
    root.classList.toggle('fp-reduce-motion',!!current?.reducedMotion);
    root.style.removeProperty('--fp-radius');root.style.removeProperty('--fp-on-accent');
    if(current){
      window.SitePreferences.applyPreferences(current);
      root.style.setProperty('--fp-radius',current.buttonStyle==='pill'?'9999px':current.buttonStyle==='square'?'0':'.5rem');
      root.style.setProperty('--fp-on-accent',contrast(current.accent,'#ffffff')>=contrast(current.accent,'#000000')?'#ffffff':'#000000');
    } else {window.SitePreferences.applyLanguage('');}
    document.dispatchEvent(new CustomEvent('fopl:preferences-applied',{detail:current}));
  }
  async function load() {
    let message='';
    try {
      const res=await request('/me');
      if(res.status===401){user=null;accountKnown=true;saved=normalize(cacheRead());message='Guest: preferences save on this browser only. Sign in to sync devices.';}
      else if(!res.ok)throw new Error('Account service unavailable');
      else {
        user=await res.json();if(!user||!Number.isInteger(user.id))throw new Error('Invalid account response');
        accountKnown=true;
        try {const r=await request('/preferences');if(!r.ok)throw new Error('Preferences API returned '+r.status);saved=normalize((await r.json()).preferences);cacheWrite(saved);message='Signed in as '+user.name+'. Save to sync preferences across devices.';}
        catch(error){saved=normalize(cacheRead());message='Signed in, but preferences could not load. Showing cached settings if available. Check the Flask preferences setup.';}
      }
    } catch(error){saved=null;accountKnown=false;message='Could not check your account. Check the backend connection before saving.';}
    apply(saved);return {user,message,preferences:saved};
  }
  async function save(p) {
    if(!accountKnown)throw new Error('Account connection unavailable. Reload after starting the backend.');
    const clean=normalize(p);
    if(!clean)throw new Error('Invalid preferences');
    if(user){const res=await request('/preferences',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(clean)});if(!res.ok)throw new Error(res.status===401?'Your session expired. Sign in again.':'Account save failed ('+res.status+'). Your changes have not synced.');}
    saved=clean;cacheWrite(saved);apply(saved);return user?'Saved to your account.':'Saved on this browser only.';
  }
  async function reset() {
    if(!accountKnown)throw new Error('Account connection unavailable. Try again after reconnecting.');
    if(user){const res=await request('/preferences',{method:'DELETE'});if(!res.ok)throw new Error('Could not reset your account preferences ('+res.status+').');}
    saved=null;cacheWrite(null);apply(null);return user?'Account preferences reset.':'Browser preferences reset.';
  }
  window.FOPLPreferences={defaults,presets,normalize,contrast,apply,save,reset,get current(){return current;},get saved(){return saved;}};
  const ready=new Promise(resolve=>{const start=()=>load().then(resolve);if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();});
  window.FOPLPreferences.ready=ready;
})();
