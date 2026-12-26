import { MODES, MODE_INFO } from '../config/index.js';
import { LETTERS } from '../config/letters.js';
import { LANGUAGES, TRANSLATIONS, normalizeLanguage } from '../config/i18n.js';
import { ORNAMENT_ANCHORS, projectOrnament } from '../scene/ornaments.js';
const icons={
  tree:'<path d="M12 2 6 10h3l-5 7h6v4h4v-4h6l-5-7h3L12 2Z"/>',
  burst:'<path d="M12 2v5m0 10v5M2 12h5m10 0h5M4.9 4.9l3.5 3.5m7.2 7.2 3.5 3.5m0-14.2-3.5 3.5m-7.2 7.2-3.5 3.5"/><circle cx="12" cy="12" r="2"/>',
  nebula:'<path d="M12 12c-1-2 2-4 4-2 3 3-2 7-6 6-7-2-8-10-1-13 8-3 15 3 14 10"/><path d="M12 12c1 2-2 4-4 2-3-3 2-7 6-6 7 2 8 10 1 13-8 3-15-3-14-10"/>',
  heart:'<path d="M12 20 4.6 12.7C-1 7 6.5 1.1 12 7c5.5-5.9 13 0 7.4 5.7L12 20Z"/>'
};
export class UI{
  constructor({onMode,onCamera,onRotate,onZoom,getScale,onInteraction,onLetterInteraction}){
    this.o={onMode,onCamera,onRotate,onZoom,getScale,onInteraction,onLetterInteraction};
    this.mode='tree';this.lastState='off';this.lastStatusKey='statusManual';this.openIndex=null;
    this.lang='en';try{this.lang=normalizeLanguage(localStorage.getItem('golden-noel-language'));}catch{}
    this.buttons=new Map();const list=document.querySelector('#mode-buttons');
    for(const m of MODES){
      const data=MODE_INFO[m],b=document.createElement('button');b.type='button';b.className='mode-button';b.dataset.mode=m;
      b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">'+icons[data.icon]+'</svg><span class="mode-text"><strong></strong><small></small></span><kbd>'+data.key+'</kbd>';
      b.addEventListener('click',()=>onMode(m));this.buttons.set(m,b);list.append(b);
    }
    this.cameraBtn=document.querySelector('#camera-toggle');this.cameraBtn.addEventListener('click',onCamera);
    this.languageBtn=document.querySelector('#language-toggle');
    this.languageBtn.addEventListener('click',()=>this.setLanguage(this.lang==='en'?'de':'en'));
    const help=document.querySelector('#help-toggle'),body=document.querySelector('#help-body');
    help.addEventListener('click',()=>{body.hidden=!body.hidden;help.setAttribute('aria-expanded',String(!body.hidden));help.lastElementChild.textContent=body.hidden?'＋':'−';});
    document.addEventListener('keydown',e=>{if(e.altKey||e.ctrlKey||e.metaKey||e.repeat||document.querySelector('#letter-dialog').open)return;const m=MODES[Number(e.key)-1];if(m&&/^[1-4]$/.test(e.key)){e.preventDefault();onMode(m);}});
    this.setupLetters();this.setupPointer();this.setLanguage(this.lang);this.setMode('tree');this.status('off','statusManual',true);
  }
  get t(){return TRANSLATIONS[this.lang];}
  setLanguage(lang){
    if(!LANGUAGES.includes(lang))return;
    this.lang=lang;
    try{localStorage.setItem('golden-noel-language',lang);}catch{}
    document.documentElement.lang=lang;document.title=this.t.title;
    document.querySelector('meta[name=description]').content=this.t.description;
    this.languageBtn.setAttribute('aria-checked',String(lang==='de'));
    this.languageBtn.setAttribute('aria-label',this.t.languageSwitch);
    this.languageBtn.title=this.t.languageSwitch;
    document.querySelectorAll('[data-i18n]').forEach(el=>{el.textContent=this.t[el.dataset.i18n];});
    document.querySelectorAll('[data-i18n-label]').forEach(el=>{el.setAttribute('aria-label',this.t[el.dataset.i18nLabel]);});
    for(const [m,b] of this.buttons){
      b.querySelector('strong').textContent=this.t.modes[m].label;
      b.querySelector('small').textContent=this.t.modes[m].hand;
    }
    this.setMode(this.mode);this.status(this.lastState,this.lastStatusKey,true);
    this.letterButtons.forEach((b,i)=>this.labelLetter(b,i));if(this.openIndex!==null)this.renderLetter(this.openIndex);
  }
  setMode(mode){
    this.mode=mode;document.querySelector('#mode-label').textContent=this.t.modes[mode].label;
    document.querySelector('#letter-hint').classList.toggle('inactive',mode!=='tree');
    for(const [m,b] of this.buttons){b.classList.toggle('active',mode===m);b.setAttribute('aria-pressed',String(mode===m));}
    if(mode!=='tree'){this.hovered=null;this.focused=null;this.syncLetterPause();}
  }
  status(state,key,force=false){
    if(!force&&this.lastState===state&&this.lastStatusKey===key)return;
    this.lastState=state;this.lastStatusKey=key;
    const active=['loading','ready','tracking'].includes(state);
    this.cameraBtn.setAttribute('aria-pressed',String(active));this.cameraBtn.querySelector('span').textContent=state==='loading'?this.t.cameraCancel:active?this.t.cameraOff:this.t.cameraOn;
    document.querySelector('#gesture-status').textContent=this.t[key]??this.t.statusManual;
    document.querySelector('#status-dot').classList.toggle('live',state==='tracking');
    document.querySelector('#tracking-dot').classList.toggle('live',state==='tracking');
    document.querySelector('#camera-state').textContent=({tracking:this.t.stateLive,ready:this.t.stateOn,loading:'…',error:this.t.stateOff,off:this.t.stateOff})[state];
    const panel=document.querySelector('#camera-panel');panel.classList.toggle('live',state==='ready'||state==='tracking');
    document.querySelector('#camera-placeholder').hidden=state==='ready'||state==='tracking';
    document.querySelector('#camera-placeholder small').textContent=state==='loading'?this.t.cameraLoading:state==='error'?this.t.cameraUnavailable:this.t.cameraIdle;
  }
  labelLetter(b,i){
    const label=this.t.openLetter+' '+LETTERS[i][this.lang].name;
    b.setAttribute('aria-label',label);b.title=label;
  }
  renderLetter(i){
    const letter=LETTERS[i][this.lang];
    document.querySelector('#letter-recipient').textContent=this.t.to+': '+letter.name;
    document.querySelector('#letter-title').textContent=letter.title;
    document.querySelector('#letter-message').textContent=letter.message;
    document.querySelector('#letter-signature').textContent=letter.signature;
  }
  syncLetterPause(){
    this.o.onLetterInteraction(Boolean(this.openIndex!==null||this.hovered!==null&&this.hovered!==undefined||this.focused!==null&&this.focused!==undefined));
  }
  setupLetters(){
    const layer=document.querySelector('#tree-ornaments'),dialog=document.querySelector('#letter-dialog');
    const close=()=>dialog.close();
    this.letterButtons=[];this.hovered=null;this.focused=null;
    document.querySelector('#close-letter').addEventListener('click',close);
    document.querySelector('#fold-letter').addEventListener('click',close);
    dialog.addEventListener('click',e=>{if(e.target===dialog)close();});
    dialog.addEventListener('close',()=>{
      const i=this.openIndex;this.openIndex=null;this.letterButtons.forEach(b=>b.setAttribute('aria-expanded','false'));
      if(i!==null&&this.letterButtons[i].tabIndex===0)this.letterButtons[i].focus({preventScroll:true});
      this.syncLetterPause();
    });
    LETTERS.forEach((letter,i)=>{
      const b=document.createElement('button');b.type='button';b.className='tree-envelope';b.dataset.letter=String(i);
      b.setAttribute('aria-haspopup','dialog');b.setAttribute('aria-expanded','false');b.setAttribute('aria-hidden','true');b.tabIndex=-1;
      b.innerHTML='<span class="ornament-hanger" aria-hidden="true"></span><span class="envelope" aria-hidden="true"><span class="env-flap"></span><span class="env-seal">✦</span><span class="env-shine"></span></span>';
      b.style.visibility='hidden';
      b.addEventListener('pointerdown',e=>e.stopPropagation());
      b.addEventListener('pointerenter',()=>{if(b.tabIndex===0){this.hovered=i;this.syncLetterPause();}});
      b.addEventListener('pointerleave',()=>{if(this.hovered===i)this.hovered=null;this.syncLetterPause();});
      b.addEventListener('focus',()=>{this.focused=i;this.syncLetterPause();});
      b.addEventListener('blur',()=>{if(this.focused===i)this.focused=null;this.syncLetterPause();});
      b.addEventListener('click',e=>{
        e.stopPropagation();if(b.tabIndex!==0||this.mode!=='tree')return;
        if(dialog.open){close();return;}
        this.openIndex=i;this.renderLetter(i);b.setAttribute('aria-expanded','true');dialog.showModal();this.syncLetterPause();
      });
      layer.append(b);this.letterButtons.push(b);
    });
  }
  updateOrnaments(frame){
    this.letterButtons.forEach((b,i)=>{
      const p=projectOrnament(ORNAMENT_ANCHORS[i],frame);
      b.style.visibility=p.visible?'visible':'hidden';
      b.style.opacity=p.opacity;
      b.style.setProperty('--envelope-width',p.width+'px');
      b.style.setProperty('--yaw',p.side+'deg');
      b.style.setProperty('--tilt',p.tilt+'deg');
      b.style.transform='translate3d('+p.x+'px,'+p.y+'px,0) translate(-50%,-50%)';
      b.style.zIndex=String(100+Math.round(p.depth*10));
      b.style.pointerEvents=p.interactive?'auto':'none';
      if(b.tabIndex!==(p.interactive?0:-1)){
        b.tabIndex=p.interactive?0:-1;b.setAttribute('aria-hidden',String(!p.interactive));
        if(!p.interactive){if(this.hovered===i)this.hovered=null;if(this.focused===i){this.focused=null;b.blur();}this.syncLetterPause();}
      }
    });
  }
  setupPointer(){
    const el=document.querySelector('#scene'),pointers=new Map();let pinchDist=null;
    const o=this.o;
    el.addEventListener('pointerdown',e=>{if(e.target.closest?.('.tree-envelope')||(e.button!==0&&e.pointerType==='mouse'))return;el.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});o.onInteraction(true);if(pointers.size===2)pinchDist=null;});
    el.addEventListener('pointermove',e=>{
      const prev=pointers.get(e.pointerId);if(!prev)return;
      pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
      if(pointers.size===2){const [a,b]=pointers.values(),d=Math.hypot(a.x-b.x,a.y-b.y);if(pinchDist!==null)o.onZoom(o.getScale()*d/Math.max(1,pinchDist));pinchDist=d;}
      else if(pointers.size===1){o.onRotate((e.clientX-prev.x)*.0085);}
    });
    const up=e=>{pointers.delete(e.pointerId);pinchDist=null;if(!pointers.size)o.onInteraction(false);};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);el.addEventListener('lostpointercapture',up);
    el.addEventListener('wheel',e=>{e.preventDefault();o.onZoom(o.getScale()*Math.exp(-e.deltaY*.0012));},{passive:false});
  }
}
