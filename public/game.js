const canvas=document.getElementById("gameCanvas"),ctx=canvas.getContext("2d");
const scoreEl=document.getElementById("score"),message=document.getElementById("gameMessage");
const roomCodeEl=document.getElementById("tvRoomCode"),tvConnection=document.getElementById("tvConnection");
const socket=io();let player={x:450,y:455,w:48,h:22},obstacles=[],score=0,running=false,last=0,spawn=0,keys={};
socket.emit("tv:create-room",({code})=>{roomCodeEl.textContent=code;tvConnection.textContent="Waiting for phone controller…"});
socket.on("controller:connected",()=>{tvConnection.textContent="✓ PHONE CONNECTED — READY TO PLAY";message.textContent="PRESS A ON YOUR PHONE OR START GAME"});
socket.on("controller:disconnected",()=>{tvConnection.textContent="Phone disconnected — reconnect using the code above."});
socket.on("game:input",data=>{if(!data.pressed)return;if(data.button==="left")player.x-=42;if(data.button==="right")player.x+=42;if(data.button==="a"&&!running)start()});
function start(){player.x=450;obstacles=[];score=0;spawn=0;running=true;last=performance.now();message.textContent="DODGE THE BLOCKS!";requestAnimationFrame(loop)}
document.getElementById("startBtn").addEventListener("click",start);
window.addEventListener("keydown",e=>{keys[e.key]=true;if((e.code==="Space"||e.key==="Enter")&&!running)start()});
window.addEventListener("keyup",e=>keys[e.key]=false);
function draw(){ctx.fillStyle="#080d1e";ctx.fillRect(0,0,900,520);ctx.strokeStyle="#1c3450";ctx.lineWidth=1;
for(let x=0;x<900;x+=45){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,520);ctx.stroke()}for(let y=0;y<520;y+=45){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(900,y);ctx.stroke()}
ctx.fillStyle="#4cf0d1";ctx.shadowColor="#4cf0d1";ctx.shadowBlur=22;ctx.fillRect(player.x-player.w/2,player.y,player.w,player.h);ctx.shadowBlur=0;
for(const o of obstacles){ctx.fillStyle="#a17aff";ctx.shadowColor="#a17aff";ctx.shadowBlur=15;ctx.fillRect(o.x,o.y,o.w,o.h)}ctx.shadowBlur=0}
function loop(now){if(!running)return;const dt=Math.min((now-last)/16,2);last=now;
if(keys.ArrowLeft||keys.a)player.x-=6*dt;if(keys.ArrowRight||keys.d)player.x+=6*dt;player.x=Math.max(28,Math.min(872,player.x));
spawn+=dt;if(spawn>34){spawn=0;const w=24+Math.random()*42;obstacles.push({x:Math.random()*(900-w),y:-35,w,h:20+Math.random()*18,s:3+Math.min(score/250,5)})}
for(const o of obstacles)o.y+=o.s*dt;obstacles=obstacles.filter(o=>o.y<540);score+=Math.floor(dt);scoreEl.textContent=String(score).padStart(4,"0");
if(obstacles.some(o=>o.x<player.x+player.w/2&&o.x+o.w>player.x-player.w/2&&o.y<player.y+player.h&&o.y+o.h>player.y)){running=false;message.textContent="GAME OVER — SCORE "+score+" · PRESS A TO RETRY"}
draw();if(running)requestAnimationFrame(loop)}draw();