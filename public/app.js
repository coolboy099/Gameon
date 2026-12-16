const pairBtn=document.getElementById("pairBtn");
pairBtn.addEventListener("click",()=>location.href="/game.html");
document.getElementById("submitBtn").addEventListener("click",()=>document.getElementById("submitModal").classList.add("open"));
document.querySelectorAll("[data-close]").forEach(b=>b.addEventListener("click",()=>document.getElementById(b.dataset.close).classList.remove("open")));
document.getElementById("submitForm").addEventListener("submit",async e=>{
  e.preventDefault(); const note=document.getElementById("formNote");
  const data=Object.fromEntries(new FormData(e.currentTarget).entries()); note.textContent="Sending…";
  try{const response=await fetch("/api/submissions",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)});
  const result=await response.json(); if(!response.ok)throw new Error(result.error||"Could not submit.");
  note.textContent="✓ "+result.message;e.currentTarget.reset();}catch(err){note.textContent=err.message}
});