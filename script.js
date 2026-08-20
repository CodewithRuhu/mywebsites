document.getElementById('trackTitle').textContent = "छठ गीत";
document.getElementById('trackLabel').textContent = "chhath-geet.mp3";

const starsEl = document.getElementById('stars');
for(let i=0;i<50;i++){
  const s = document.createElement('div');
  s.className='star';
  s.style.left = Math.random()*100+'%';
  s.style.top = Math.random()*100+'%';
  s.style.animationDelay = (Math.random()*3)+'s';
  starsEl.appendChild(s);
}

const diyaSVG = `<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
  <ellipse cx="20" cy="30" rx="15" ry="4" fill="#e8632c"/>
  <path d="M8 30 Q20 12 32 30 Z" fill="#f4a93b"/>
  <ellipse cx="20" cy="30" rx="6" ry="2" fill="#b23a2e"/>
  <path d="M20 12 Q18 6 20 2 Q22 6 20 12" fill="#e8632c"/>
</svg>`;
const row = document.getElementById('diyaRow');
for(let i=0;i<9;i++){
  const d = document.createElement('div');
  d.className='diya';
  d.innerHTML = diyaSVG;
  row.appendChild(d);
}

const barsEl = document.getElementById('bars');
const barCount = 28;
for(let i=0;i<barCount;i++){
  const b = document.createElement('div');
  b.className='bar';
  barsEl.appendChild(b);
}
const barEls = barsEl.querySelectorAll('.bar');

const audioEl = document.getElementById('audioEl');
const playBtn = document.getElementById('playBtn');
const playIcon = document.getElementById('playIcon');
const fileInput = document.getElementById('fileInput');
const uploadBtn = document.getElementById('uploadBtn');
const trackTitle = document.getElementById('trackTitle');
const trackLabel = document.getElementById('trackLabel');

let audioCtx, analyser, source, dataArray, rafId;
let hasTrack = true;

uploadBtn.addEventListener('click', ()=> fileInput.click());

fileInput.addEventListener('change', (e)=>{
  const file = e.target.files[0];
  if(!file) return;
  const url = URL.createObjectURL(file);
  audioEl.src = url;
  hasTrack = true;
  trackTitle.textContent = file.name.replace(/\.[^/.]+$/, "");
  trackLabel.textContent = file.name;
  setupAnalyser();
});

function setupAnalyser(){
  if(!audioCtx){
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    source = audioCtx.createMediaElementSource(audioEl);
    analyser = audioCtx.createAnalyser();
    analyser.fftSize = 64;
    source.connect(analyser);
    analyser.connect(audioCtx.destination);
    dataArray = new Uint8Array(analyser.frequencyBinCount);
  }
}

function drawBars(){
  if(analyser){
    analyser.getByteFrequencyData(dataArray);
    barEls.forEach((bar, i)=>{
      const v = dataArray[i % dataArray.length] || 0;
      bar.style.height = Math.max(6, (v/255)*26) + 'px';
    });
  }
  rafId = requestAnimationFrame(drawBars);
}

function stopBars(){
  cancelAnimationFrame(rafId);
  barEls.forEach(bar=> bar.style.height = '6px');
}

playBtn.addEventListener('click', ()=>{
  if(!hasTrack){
    trackTitle.textContent = "पहले अपना गीत चुनें ऊपर से";
    return;
  }
  if(audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
  if(audioEl.paused){
    audioEl.play();
    playIcon.innerHTML = '<rect x="6" y="5" width="4" height="14"/><rect x="14" y="5" width="4" height="14"/>';
    drawBars();
  } else {
    audioEl.pause();
    playIcon.innerHTML = '<path d="M8 5v14l11-7z"/>';
    stopBars();
  }
});

audioEl.addEventListener('ended', ()=>{
  playIcon.innerHTML = '<path d="M8 5v14l11-7z"/>';
  stopBars();
});