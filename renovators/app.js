/* ---- Settings: paste your form endpoint once (see README). Empty = falls back to email. ---- */
const FORM_ENDPOINT = "https://formspree.io/f/xqpbpkry";            // e.g. "https://formspree.io/f/abcdwxyz"
const FALLBACK_EMAIL = "info@hirokidigital.com";

/* ---- ROI calculator ---- */
const $ = id => document.getElementById(id);
const aud = n => "$" + Math.round(n).toLocaleString("en-AU");
function calc(){
  const q=+$("q").value, w=+$("w").value/100, v=+$("v").value, m=+$("m").value/100, a=+$("a").value;
  $("qo").textContent=q; $("wo").textContent=Math.round(w*100)+"%"; $("vo").textContent=aud(v); $("mo").textContent=Math.round(m*100)+"%"; $("ao").textContent=aud(a);
  const ppj=v*m, jobs=q*w, gp=jobs*ppj, fees=Math.min(q*150,9000), ads=a*3, inv=2500+fees+ads; /* offer.md s11 method over 90 days */
  $("ppj").textContent=aud(ppj);
  $("jobs").textContent=jobs.toLocaleString("en-AU",{maximumFractionDigits:1});
  $("gp").textContent=aud(gp); $("fees").textContent=aud(fees); $("ads").textContent=aud(ads); $("cost").textContent=aud(inv);
  $("net").textContent=(gp-inv<0?"\u2212":"")+aud(Math.abs(gp-inv));
  $("be").textContent=(inv/ppj).toLocaleString("en-AU",{maximumFractionDigits:1})+" jobs";
  $("ratio").textContent=(gp/inv).toFixed(1)+"\u00d7";
}
["q","w","v","m","a"].forEach(id=>$(id).addEventListener("input",calc)); calc();

/* ---- Audit form ---- */
$("auditForm").addEventListener("submit", async e=>{
  e.preventDefault();
  const f=e.target, msg=$("formMsg");
  msg.className="msg";
  if(!f.checkValidity()){ msg.textContent="Please fill in every field and tick the box."; msg.className="msg err"; return; }
  if(f._gotcha.value) return;
  const data=Object.fromEntries(new FormData(f)); delete data._gotcha;
  data.source="renovators-page"; data.submitted=new Date().toISOString();
  if(!FORM_ENDPOINT){
    const body=Object.entries(data).map(([k,v])=>k+": "+v).join("\n");
    location.href="mailto:"+FALLBACK_EMAIL+"?subject="+encodeURIComponent("Lead-Leak Audit request: "+data.business)+"&body="+encodeURIComponent(body);
    msg.textContent="Your email app should open with your details filled in. Just press send."; msg.className="msg ok"; return;
  }
  try{
    const r=await fetch(FORM_ENDPOINT,{method:"POST",headers:{"Content-Type":"application/json","Accept":"application/json"},body:JSON.stringify(data)});
    if(!r.ok) throw new Error(r.status);
    f.reset(); msg.textContent="Thanks! Your audit request is in. You'll hear from Cameron within 2 business days."; msg.className="msg ok";
  }catch(err){
    msg.innerHTML='That didn\'t send. Please email <a href="mailto:'+FALLBACK_EMAIL+'">'+FALLBACK_EMAIL+'</a> instead.'; msg.className="msg err";
  }
});
