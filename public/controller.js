const socket=io();
const params=new URLSearchParams(location.search);
const codeInput=document.getElementById("codeInput");
const joinPanel=document.getElementById("joinPanel");
const padPanel=document.getElementById("padPanel");
const status=document.getElementById("phoneStatus");
const note=document.getElementById("joinNote");
let roomCode="";
if(params.get("code"))codeInput.value=params.get("code").toUpperCase();
document.getElementById("joinForm").addEventListener("submit",e=>{
  e.preventDefault();
  roomCode=codeInput.value.trim().toUpperCase();
  socket.emit("phone:join",{code:roomCode},result=>{
    if(!result.ok){note.textContent=result.error;return}
    joinPanel.hidden=true;padPanel.hidden=false;status.textContent="CONNECTED";
  });
});
function send(button,pressed){socket.emit("controller:input",{code:roomCode,button,pressed})}
document.querySelectorAll("[data-button]").forEach(button=>{
  const name=button.dataset.button;
  button.addEventListener("pointerdown",e=>{e.preventDefault();button.setPointerCapture(e.pointerId);send(name,true)});
  const release=e=>{e.preventDefault();send(name,false)};
  button.addEventListener("pointerup",release);
  button.addEventListener("pointercancel",release);
  button.addEventListener("lostpointercapture",()=>send(name,false));
});
document.getElementById("disconnectBtn").addEventListener("click",()=>location.href="/controller.html");
socket.on("room:closed",()=>{status.textContent="TV DISCONNECTED";padPanel.hidden=true;joinPanel.hidden=false;note.textContent="The TV room closed. Enter a new code."});
socket.on("disconnect",()=>{status.textContent="RECONNECTING…"});
