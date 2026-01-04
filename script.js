const digits = document.querySelectorAll(".digit");
const dot = document.querySelector(".dot");
const btnMain = document.getElementById("btnMain");
const btnReset = document.getElementById("btnReset");

let running = false;
let start = 0;
let raf = 0;

const MAP = {
  0:["a","b","c","d","e","f"],
  1:["b","c"],
  2:["a","b","g","e","d"],
  3:["a","b","g","c","d"],
  4:["f","g","b","c"],
  5:["a","f","g","c","d"],
  6:["a","f","g","c","d","e"],
  7:["a","b","c"],
  8:["a","b","c","d","e","f","g"],
  9:["a","b","c","d","f","g"]
};

/* =========================
   ✅ timer.mp3 音樂
   ========================= */
const bgm = new Audio("./timer.mp3");
bgm.loop = true;
bgm.preload = "auto";
bgm.volume = 0; // 用淡入淡出控制

let fadeTimer = null;

function clearFade(){
  if (fadeTimer) {
    clearInterval(fadeTimer);
    fadeTimer = null;
  }
}

function fadeTo(targetVol, ms = 350){
  clearFade();
  const from = bgm.volume;
  const steps = Math.max(1, Math.floor(ms / 16));
  const step = (targetVol - from) / steps;
  let n = 0;

  fadeTimer = setInterval(() => {
    n++;
    let v = bgm.volume + step;
    v = Math.min(1, Math.max(0, v));
    bgm.volume = v;

    if (n >= steps) {
      bgm.volume = targetVol;
      clearFade();

      // 淡出到 0 後就真正暫停，避免殘音
      if (targetVol === 0) {
        bgm.pause();
      }
    }
  }, 16);
}

async function playBgm(){
  try{
    // 某些瀏覽器需要互動後才允許播放，這裡直接嘗試
    await bgm.play();
    fadeTo(0.75, 450); // 淡入到 0.75（你要更大就改這裡）
  }catch(e){
    // 若被瀏覽器擋下，使用者再點一次 START 就會正常
  }
}

function stopBgm(){
  // 先淡出，再 pause（fadeTo 內會 pause）
  fadeTo(0, 250);
}

function resetBgm(){
  stopBgm();
  // 歸零時間點
  try{ bgm.currentTime = 0; }catch(e){}
}

/* =========================
   七段顯示
   ========================= */
function setDigit(el, n){
  el.querySelectorAll(".seg").forEach(s=>s.classList.remove("on"));
  (MAP[n]||[]).forEach(k=>{
    const seg = el.querySelector(".seg."+k);
    if(seg) seg.classList.add("on");
  });
}

function show(sec){
  const s = Math.min(sec,99.999);
  const i = Math.floor(s);
  const m = Math.floor((s-i)*1000);
  const str = String(i).padStart(2,"0")+String(m).padStart(3,"0");
  [...str].forEach((c,idx)=>setDigit(digits[idx], c));
  dot.classList.add("on");
}

function loop(){
  if(!running) return;
  show((performance.now()-start)/1000);
  raf=requestAnimationFrame(loop);
}

/* =========================
   操作：START / STOP / RESET
   ========================= */
btnMain.onclick=()=>{
  if(!running){
    running=true;
    start=performance.now();
    btnMain.textContent="STOP";

    playBgm();       // ✅ START 播音樂（淡入）
    loop();
  }else{
    running=false;
    cancelAnimationFrame(raf);
    btnMain.textContent="START";

    stopBgm();       // ✅ STOP 停音樂（淡出）
  }
};

btnReset.onclick=()=>{
  running=false;
  cancelAnimationFrame(raf);
  show(0);
  btnMain.textContent="START";

  resetBgm();        // ✅ RESET 音樂歸零
};

window.onkeydown=e=>{
  if(e.code==="Space"){
    e.preventDefault();
    btnMain.click();
  }
};

show(0);
