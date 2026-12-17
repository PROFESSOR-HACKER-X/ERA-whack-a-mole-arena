"use strict";
const SPEEDS={chill:{show:1150,gap:520},normal:{show:850,gap:380},turbo:{show:560,gap:240}};
function hitPoints(golden,combo){return (golden?30:10)+(combo>0&&combo%5===0?15:0);}
if(typeof document!=="undefined"){
let duration=30,speed="normal",playing=false,score=0,combo=0,hits=0,misses=0,timeLeft=30;
let active=-1,golden=false,spawnTimer=null,hideTimer=null,clockTimer=null;
const gridEl=document.getElementById("grid"),msg=document.getElementById("msg");
const holes=[];
for(let i=0;i<9;i++){const b=document.createElement("button");b.className="hole";
 b.setAttribute("aria-label","Hole "+(i+1));
 b.innerHTML='<span class="mole"><span class="eye l"></span><span class="eye r"></span><span class="nose"></span></span>';
 b.onclick=()=>tap(i);gridEl.appendChild(b);holes.push(b);}
function bestKey(){return "era-mole-best-"+duration+"-"+speed;}
function showBest(){const b=localStorage.getItem(bestKey());
 document.getElementById("best").textContent="Best: "+(b?b:"—");}
function sync(){document.getElementById("score").textContent=score;
 document.getElementById("timeLeft").textContent=timeLeft;
 document.getElementById("combo").textContent="×"+combo;}
function clearTimers(){clearTimeout(spawnTimer);clearTimeout(hideTimer);clearInterval(clockTimer);}
function hideMole(){if(active>=0)holes[active].classList.remove("up");active=-1;}
function spawn(){if(!playing)return;hideMole();
 let next;do{next=Math.floor(Math.random()*9);}while(next===active);
 active=next;golden=Math.random()<0.12;
 const mole=holes[active].querySelector(".mole");
 mole.classList.toggle("golden",golden);
 holes[active].classList.remove("hit");holes[active].classList.add("up");
 hideTimer=setTimeout(()=>{if(!playing)return;
  if(active>=0){combo=0;sync();hideMole();}
  spawnTimer=setTimeout(spawn,SPEEDS[speed].gap);},SPEEDS[speed].show);}
function tap(i){if(!playing)return;
 if(i===active){combo++;hits++;const pts=hitPoints(golden,combo);score+=pts;
  msg.textContent=(golden?"Golden mole! ":"Whack! ")+"+"+pts+" points"+(combo%5===0?" (combo bonus)":"")+".";
  holes[i].classList.add("hit");clearTimeout(hideTimer);hideMole();sync();
  spawnTimer=setTimeout(spawn,SPEEDS[speed].gap*0.6);}
 else{misses++;combo=0;
  if(document.getElementById("penalty").checked){score=Math.max(0,score-5);
   msg.textContent="Miss — 5 points deducted.";}
  else msg.textContent="Miss! Combo reset.";
  sync();}}
function endGame(reason){playing=false;clearTimers();hideMole();
 document.getElementById("startBtn").disabled=false;
 document.getElementById("stopBtn").disabled=true;
 const prev=localStorage.getItem(bestKey());
 if(!prev||score>+prev)localStorage.setItem(bestKey(),score);
 showBest();sync();
 const total=hits+misses,acc=total?Math.round(hits/total*100):0;
 msg.textContent=reason+" Final score "+score+" · "+hits+" hits · "+acc+"% accuracy.";}
function startGame(){clearTimers();hideMole();
 score=0;combo=0;hits=0;misses=0;timeLeft=duration;playing=true;sync();
 document.getElementById("startBtn").disabled=true;
 document.getElementById("stopBtn").disabled=false;
 msg.textContent="Go! Tap the moles before they dive.";
 clockTimer=setInterval(()=>{timeLeft--;sync();
  if(timeLeft<=0)endGame("Time up!");},1000);
 spawn();}
function segWire(id,apply){document.querySelectorAll("#"+id+" button").forEach(b=>b.onclick=()=>{
 if(playing)return;apply(b);
 document.querySelectorAll("#"+id+" button").forEach(x=>{
  x.classList.toggle("on",x===b);x.classList.toggle("ghost",x!==b);});
 showBest();timeLeft=duration;sync();});}
segWire("durSeg",b=>duration=+b.dataset.dur);
segWire("speedSeg",b=>speed=b.dataset.speed);
document.getElementById("startBtn").onclick=startGame;
document.getElementById("stopBtn").onclick=()=>endGame("Game stopped.");
showBest();sync();}
if(typeof module!=="undefined")module.exports={hitPoints,SPEEDS};
