// One continuous theme across all chapters. Muting preserves the playhead.
const theme=new Audio('assets/letter.wav');
theme.loop=true;
theme.volume=.34;
let context,master,room;
function tone(time,hz,length,volume,voice='keys'){
  const pad=voice==='pad',bass=voice==='bass';
  const partials=pad?[1,.19]:bass?[1,.32,.08]:voice==='felt'?[1,.24,.07]:voice==='bell'?[1,.31,0,.12]:[1,.36,.15,.036];
  const out=context.createGain();
  out.connect(master);
  if(!bass)out.connect(room);
  const attack=pad?.36:bass?.05:.012;
  out.gain.setValueAtTime(0,time);
  out.gain.linearRampToValueAtTime(volume,time+attack);
  out.gain.exponentialRampToValueAtTime(.00005,time+length+(pad?.85:.38));
  partials.forEach((amount,i)=>{
    if(!amount)return;
    const osc=context.createOscillator(),level=context.createGain();
    osc.frequency.value=hz*(i+1)*(1+i*.0006);
    level.gain.setValueAtTime(amount,time);
    if(i&&!pad)level.gain.exponentialRampToValueAtTime(.001,time+.42+length*.36);
    osc.connect(level).connect(out);
    osc.start(time);osc.stop(time+length+1);
  });
}
function music(name){
  if(!name||muted)theme.pause();
  if(!name)theme.currentTime=0;
  if(name&&!muted)theme.play().catch(()=>{});
  if(master){
    const now=context.currentTime,previous=master;
    previous.gain.setTargetAtTime(0,now,.045);
    setTimeout(()=>previous.disconnect(),350);
    master=null;
  }
  if(!name||muted)return;
  try{
    context??=new (window.AudioContext||window.webkitAudioContext)();
    context.resume().catch(()=>{});
    master=context.createGain();master.gain.value=.53;
    master.connect(context.destination);
    room=context.createDelay();room.delayTime.value=.235;
    const echo=context.createGain();echo.gain.value=.145;
    room.connect(echo).connect(master);

  }catch{ /* Keep the game playable without Web Audio. */ }
}
function buzz(hz){
  if(master&&!muted)tone(context.currentTime,hz*.75,.14,.066,'felt');
}
function chime(){
  if(!master||muted)return;
  [71,74,79].forEach((n,i)=>tone(context.currentTime+i*.095,440*2**((n-69)/12),.75,.07,'bell'));
}
$('sound').onclick=()=>{
  muted=!muted;
  $('sound').textContent='♫ ЗВУК: '+(muted?'ВЫКЛ':'ВКЛ');
  if(mode!=='title')music('play');
};
