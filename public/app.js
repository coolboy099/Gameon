const socket = io();
const pairModal = document.getElementById("pairModal");
const submitModal = document.getElementById("submitModal");
const roomCode = document.getElementById("roomCode");
const connectionState = document.getElementById("connectionState");
let activeCode = "";
function openModal(el){el.classList.add("open")}
function closeModal(el){el.classList.remove("open")}
document.getElementById("pairBtn").addEventListener("click", startPairing);
document.querySelectorAll("[data-close]").forEach(b=>b.addEventListener("click",()=>closeModal(document.getElementById(b.dataset.close))));
document.getElementById("submitBtn").addEventListener("click",()=>openModal(submitModal));
function startPairing(){
  openModal(pairModal);
  roomCode.textContent="•••••";
  connectionState.textContent="Creating a secure room…";
  socket.emit("tv:create-room",({code})=>{
    activeCode=code;
    roomCode.textContent=code;
    document.getElementById("phoneLink").href="/controller.html?code="+encodeURIComponent(code);
    connectionState.textContent="Waiting for your phone to connect…";
  });
}
socket.on("controller:connected",()=>connectionState.textContent="✓ PHONE CONNECTED — YOU'RE READY TO PLAY");
socket.on("controller:disconnected",()=>connectionState.textContent="Phone disconnected. Reconnect using the same code.");
socket.on("room:closed",()=>connectionState.textContent="Room closed. Create a new room.");
document.getElementById("submitForm").addEventListener("submit",async e=>{
  e.preventDefault();
  const note=document.getElementById("formNote");
  const data=Object.fromEntries(new FormData(e.currentTarget).entries());
  note.textContent="Sending…";
  try{
    const response=await fetch("/api/submissions",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)});
    const result=await response.json();
    if(!response.ok) throw new Error(result.error||"Could not submit.");
    note.textContent="✓ "+result.message;
    e.currentTarget.reset();
  }catch(err){note.textContent=err.message}
});
