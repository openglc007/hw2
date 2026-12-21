/* Fictional home experience. Everything stays in this browser; no device connections. */
(() => {
 document.body.dataset.interactionVersion='lighting-5';
 const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 document.body.classList.add('js-ready');
 const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');observer.unobserve(e.target)}}),{threshold:.06});
 $$('.reveal').forEach(el=>observer.observe(el));
 const menu=$('.menu-toggle'),nav=$('.navlinks');
 menu?.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(open));nav.classList.toggle('open',open);menu.innerHTML=open?'Close <span>−</span>':'Menu <span>+</span>'});
 nav?.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.innerHTML='Menu <span>+</span>'}));
 if(!reduced&&$('.hero-photo')){let scheduled=false;const hero=$('.hero'),photo=$('.hero-photo');addEventListener('scroll',()=>{if(scheduled)return;scheduled=true;requestAnimationFrame(()=>{const box=hero.getBoundingClientRect();if(box.bottom>0&&box.top<innerHeight)photo.style.setProperty('--hero-shift',Math.min(100,Math.max(-80,-box.top*.12))+'px');scheduled=false})},{passive:true})}
 if(!$('.room'))return;
 const concept=document.body.dataset.concept;
 const scenes={
  Morning:{brightness:0,warmth:4300,temperature:70,lights:false,shades:false,security:false,night:false,media:false,time:'7:00 AM',story:'Curtains open. Morning light arrives. Your day begins gently.'},
  Evening:{brightness:70,warmth:2700,temperature:72,lights:true,shades:false,security:false,night:true,media:false,time:'8:15 PM',story:'Warm light. Open views. The evening is yours.'},
  'Movie Night':{brightness:12,warmth:2400,temperature:71,lights:true,shades:true,security:true,night:true,media:true,time:'9:00 PM',story:'Curtains close. The lights fall. Your private cinema comes to life.'},
  Relax:{brightness:40,warmth:2400,temperature:73,lights:true,shades:false,security:false,night:true,media:false,time:'7:30 PM',story:'A softer glow. A little more warmth. Nothing else to do.'},
  Away:{brightness:0,warmth:3500,temperature:78,climateEco:true,lights:false,shades:true,security:true,night:false,media:false,time:'11:00 AM',story:'Lights and cinema off. Curtains closed. Eco climate and security take over.'},
  Sleep:{brightness:0,warmth:2200,temperature:67,lights:false,shades:true,security:true,night:true,media:false,time:'11:00 PM',story:'Lights and cinema off. Curtains close. A cooler, quieter night begins.'}
 };
 const equipment={
  lighting:{image:`${concept}-living-evening`,kicker:'LIGHTING / A MORE PERSONAL ATMOSPHERE',title:'A single touch.\nAn entirely different feeling.',description:'Architectural lighting, decorative fixtures, and discreet touch controls work together, from the first morning light to the last quiet moment of the day.',features:['Architectural & decorative lighting','Discreet, human-scaled touch controls','Dimming & tunable color temperature'],action:'Compose your lighting scene',scene:'Evening',alt:'Layered lighting and a normal-sized wall touch panel integrated into a premium living room'},
  climate:{image:'vesper-bedroom',kicker:'CLIMATE / COMFORT WITHOUT A THOUGHT',title:'The right temperature.\nThe right kind of quiet.',description:'Smart thermostats coordinate room temperature, ventilation, and motorized curtains. The equipment stays discreet. The difference is something you feel.',features:['Room-by-room temperature in Fahrenheit','Integrated ventilation','Motorized curtains & shades'],action:'Try a gentler morning',scene:'Morning',alt:'A luxurious bedroom with integrated climate control, motorized curtains and panoramic glazing'},
  security:{image:'entry-context',kicker:'SECURITY / CONFIDENCE, BUILT IN',title:'An effortless welcome.\nA watchful home.',description:'Biometric and electronic access, cameras, video intercoms, and motion and opening sensors form one considered system. Integrated at a scale that belongs in your home.',features:['Biometric & electronic access','Discreet cameras & video intercom','Motion, door & window sensors'],action:'Experience Away mode',scene:'Away',alt:'A beautifully proportioned entry hall with a normal-sized electronic lock, intercom and discreet sensors'},
  media:{image:'vesper-cinema',kicker:'CINEMA / A MORE IMMERSIVE EVENING',title:'Let the room disappear.\nLet the story begin.',description:'A private theater, architectural speakers, and intuitive multimedia control, designed as part of your home. One scene coordinates the screen, light, and privacy.',features:['Dedicated private cinemas','Built-in architectural speakers','Unified media & room scenes'],action:'Set Movie Night',scene:'Movie Night',alt:'A complete private theater with integrated speakers, large screen and subtle step lighting'},
  control:{image:'vesper-control',kicker:'CONTROL / INTELLIGENCE THAT BELONGS',title:'Every system.\nOne familiar language.',description:'A discreet wall touchscreen, your phone, your tablet, or your voice. Individual controls and personal scenes give you a clear, coherent way to live with your home.',features:['Wall, phone & tablet interfaces','Personalized scenes & voice integration','Lighting, climate, security & media together'],action:'Explore your living experience',scene:'Evening',alt:'A discreet wall touchscreen and bronze keypad integrated at human scale into the VESPER limestone and oak residence'}
 };
 let state={...scenes.Evening},active='Evening',selectedEquipment='lighting',previousSecurity=false,noticeTimer;
 const room=$('.room'),panel=$('.control-panel'),adjust=$('.adjust-button');
 function engage(){ $('.live-hero')?.classList.add('is-engaged') }
 function drawer(open){panel.hidden=!open;adjust.setAttribute('aria-expanded',String(open));if(open){engage();panel.querySelector('button').focus({preventScroll:true})}}
 adjust.addEventListener('click',()=>drawer(panel.hidden));
 $('.close-controls').addEventListener('click',()=>{drawer(false);adjust.focus()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!panel.hidden){drawer(false);adjust.focus()}else if(nav.classList.contains('open')){menu.click();menu.focus()}}});
 function notify(text){const el=$('.scene-notice');clearTimeout(noticeTimer);el.textContent=text;el.classList.add('is-visible');noticeTimer=setTimeout(()=>el.classList.remove('is-visible'),6000)}
 function render(announce=true){
  const frame=state.media?'movie':state.night?(!state.lights||state.brightness<5?'sleep':'evening'):state.shades?'away':'morning';
  room.dataset.frame=frame;room.dataset.activeScene=active;room.dataset.media=String(state.media);room.dataset.curtains=state.shades?'closed':'open';
  $('.open-window-photo').src=state.night?`assets/v3/${concept}-light-dark.jpg`:`assets/v2/${concept}-living-morning.jpg`;
  $('.curtain-photo').src=`assets/v2/${concept}-living-${state.night?'sleep':'away'}.jpg`;
  room.style.setProperty('--shade-progress',Number(state.shades));
  const lightLevel=state.lights?state.brightness/100:0;
  room.style.setProperty('--lighting-level',lightLevel);
  room.style.setProperty('--cool-level',(state.warmth-2200)/4300);
  room.style.setProperty('--night-state',Number(state.night));
  room.style.setProperty('--cinema-state',Number(state.media));
  room.dataset.lighting=String(Math.round(lightLevel*100));room.dataset.kelvin=String(state.warmth);
  $('#warmth').disabled=!state.lights;
  $('.lighting-help').hidden=state.lights;
  const roomTemperature=72,delta=state.temperature-roomTemperature;
  const hvac=state.climateEco&&delta>=0?'eco':delta<-.5?'cooling':delta>.5?'heating':'holding';
  const hvacLabels={cooling:'Cooling',heating:'Heating',holding:'At setpoint',eco:'Eco · Standby'};
  room.dataset.hvac=hvac;room.dataset.roomTemperature=String(roomTemperature);
  room.style.setProperty('--airflow-strength',hvac==='cooling'||hvac==='heating'?Math.min(1,.35+Math.abs(delta)/15):0);
  room.style.setProperty('--temperature-position',(state.temperature-60)/22*100+'%');
  $('.climate-mode').textContent=hvacLabels[hvac];$('.climate-mode-caption').textContent=hvacLabels[hvac];
  $('.climate-symbol').textContent={cooling:'❄',heating:'♨',holding:'○',eco:'◇'}[hvac];
  $('.thermostat-reading').textContent=`Room ${roomTemperature}°F · ${hvac==='eco'?'Cool above':'Set'} ${state.temperature}°F`;
  room.classList.toggle('armed',state.security);
  $('.device-monitor').classList.remove('alert');
  for(const key of ['brightness','warmth','temperature']){ const value=key==='brightness'?Math.round(lightLevel*100):state[key];$('#'+key).value=value;$('#'+key+'-value').value=value+{brightness:'%',warmth:' K',temperature:'°F'}[key] }
  $$('[data-toggle]').forEach(button=>{const key=button.dataset.toggle;button.setAttribute('aria-pressed',String(state[key]));button.querySelector('b').textContent={lights:['Off','On'],shades:['Open','Closed'],night:['Day','Night'],security:['Standby','Armed'],media:['Off','Playing']}[key][Number(state[key])]});
  $$('[data-pin]').forEach(button=>button.setAttribute('aria-pressed',String(state[button.dataset.pin])));
  $$('[data-scene]').forEach(button=>button.setAttribute('aria-pressed',String(active===button.dataset.scene)));
  $('.current-scene').textContent=active;$('.room-temperature').textContent=state.temperature+'°F';
  $('.room-time').textContent=active==='Custom'?(state.night?'NIGHT':'DAY'):state.time;
  $('.scene-story').textContent=active==='Custom'?'Your room. Your preferences. Your own kind of perfect.':state.story;
  $('.security-chip').setAttribute('aria-pressed',String(state.security));$('.security-chip span').textContent=state.security?'Home secure':'Home mode';
  $('[data-device="lock"]').textContent=state.security?'Locked':'Unlocked';
  $('[data-device="cameras"]').textContent=state.security?'Recording':'Standby';
  $('[data-device="motion"]').textContent=state.security?'Armed · clear':'Standby';
  $('[data-device="contacts"]').textContent=state.security?'Closed · monitored':'Closed · monitoring off';
  $('.simulate-alert').disabled=!state.security;
  $('.security-log p').textContent=state.security?'Simulation: entry locked. Four cameras recording. Motion and opening sensors armed.':'Simulation: home mode. Entry unlocked. Cameras and sensors on standby.';
  if(announce&&previousSecurity!==state.security)notify(state.security?'SIMULATION / Entry locked. Cameras recording. Sensors armed.':'SIMULATION / Home mode restored. Security on standby.');
  previousSecurity=state.security;
  room.setAttribute('aria-label',`${active} living room. ${state.night?'Night':'Day'}, curtains ${state.shades?'closed':'open'}, cinema ${state.media?'playing':'off'}, artificial lighting ${Math.round(lightLevel*100)} percent at ${state.warmth} Kelvin. Climate ${hvacLabels[hvac]}, room 72 degrees Fahrenheit, setpoint ${state.temperature} degrees Fahrenheit. All devices simulated.`);
 }
 function choose(name){active=name;state={...scenes[name]};engage();render()}
 function toggle(key){state[key]=!state[key];if(key==='lights'&&state.lights&&state.brightness===0)state.brightness=70;if(key==='media'&&state.media){state.night=true;state.lights=true;if(state.brightness<5)state.brightness=12}active='Custom';engage();render()}
 $$('[data-scene]').forEach(button=>button.addEventListener('click',()=>choose(button.dataset.scene)));
 $$('[data-toggle]').forEach(button=>button.addEventListener('click',()=>toggle(button.dataset.toggle)));
 $$('[data-pin]').forEach(button=>button.addEventListener('click',()=>toggle(button.dataset.pin)));
 $('.security-chip').addEventListener('click',()=>toggle('security'));
 for(const key of ['brightness','warmth','temperature'])$('#'+key).addEventListener('input',e=>{state[key]=Number(e.target.value);if(key==='brightness')state.lights=state.brightness>0;if(key==='temperature')state.climateEco=false;active='Custom';engage();render()});
 $$('[data-temp-step]').forEach(button=>button.addEventListener('click',()=>{state.temperature=Math.min(82,Math.max(60,state.temperature+Number(button.dataset.tempStep)));state.climateEco=false;active='Custom';engage();render()}));
 $('.simulate-alert').addEventListener('click',()=>{if(!state.security)return;$('.device-monitor').classList.add('alert');$('[data-device="motion"]').textContent='Demo activity detected';$('[data-device="cameras"]').textContent='Recording demo event';const message='SIMULATED EVENT / Entry motion detected. Camera event recorded. Lock remains secured. No real alert sent.';$('.security-log p').textContent=message;notify(message)});
 function goToExperience(name){choose(name);$('#experience').scrollIntoView({behavior:reduced?'instant':'smooth'})}
 $$('[data-launch]').forEach(button=>button.addEventListener('click',()=>goToExperience(button.dataset.launch)));
 $$('[data-equipment]').forEach(button=>button.addEventListener('click',()=>{
  selectedEquipment=button.dataset.equipment;const e=equipment[selectedEquipment];
  $$('[data-equipment]').forEach(tab=>tab.setAttribute('aria-pressed',String(tab===button)));
  const image=$('.hardware-image');image.src=`assets/v2/${e.image}.jpg`;image.alt=e.alt;
  if(!reduced)image.animate([{opacity:.25,transform:'scale(1.02)'},{opacity:1,transform:'scale(1)'}],{duration:700,easing:'ease-out'});
  $('.equipment-kicker').textContent=e.kicker;$('.equipment-title').textContent=e.title;$('.equipment-description').textContent=e.description;
  $$('.equipment-features li').forEach((li,i)=>li.textContent=e.features[i]);$('.equipment-action').firstChild.textContent=e.action+' ';
  $('.image-label').textContent=selectedEquipment.toUpperCase()+' / IN CONTEXT';
 }));
 $('.equipment-action').addEventListener('click',()=>goToExperience(equipment[selectedEquipment].scene));
 $('form button[type=submit]').disabled=false;
 $('form').addEventListener('submit',e=>{e.preventDefault();const form=e.target;for(const el of form.querySelectorAll('input'))el.setCustomValidity(el.value.trim().length<2?'Please enter at least two characters.':'');if(!form.reportValidity())return;$('.form-feedback').textContent='Demo complete. Your sample request passes validation. Nothing has been sent or saved.'});
 $$('form input').forEach(el=>el.addEventListener('input',()=>{el.setCustomValidity('');$('.form-feedback').textContent=''}));
 render(false);
})();
