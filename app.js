const KEY="ukrainischkurs_v5";
const defaults={language:"de",level:"A0",path:"mix",points:0,done:0,words:0,streak:0,lastDay:null,lessonDone:false};
let data={...defaults,...JSON.parse(localStorage.getItem(KEY)||"{}")};
const $=id=>document.getElementById(id);
function save(){localStorage.setItem(KEY,JSON.stringify(data));}
function showApp(){ $("welcome").hidden=true;$("app").hidden=false;render();}
function render(){
 $("points").textContent=data.points;$("streak").textContent=data.streak;$("done").textContent=data.done;
 $("levelTag").textContent=data.level;$("levelText").textContent="Level "+(Math.floor(data.points/100)+1);
 const p=data.points%100;$("progressBar").style.width=p+"%";$("progressText").textContent=`${p} von 100 Punkten bis zum nächsten Level`;
 $("greeting").textContent=({de:"Sprachentdecker",en:"Language explorer",es:"Explorador de idiomas",it:"Esploratore linguistico",pl:"Odkrywca języka",tr:"Dil kaşifi",hu:"Nyelvfelfedező",ro:"Explorator de limbi"})[data.language]||"Sprachentdecker";
 $("badgeFirst").classList.toggle("locked",!data.lessonDone);$("badgeWords").classList.toggle("locked",data.words<10);$("badgeStreak").classList.toggle("locked",data.streak<3);
}
$("startBtn").onclick=()=>{data.language=$("language").value;data.level=$("level").value;data.path=$("path").value;save();showApp();};
$("editBtn").onclick=()=>openProfile();$("profileBtn").onclick=()=>openProfile();
function openProfile(){$("editLanguage").value=data.language;$("editLevel").value=data.level;$("editPath").value=data.path;$("profileDialog").showModal();}
$("closeProfile").onclick=()=>$("profileDialog").close();
$("saveProfile").onclick=()=>{data.language=$("editLanguage").value;data.level=$("editLevel").value;data.path=$("editPath").value;save();$("profileDialog").close();render();};
$("resetData").onclick=()=>{if(confirm("Möchtest du wirklich alle lokal gespeicherten Lerndaten auf diesem Gerät löschen?")){localStorage.removeItem(KEY);data={...defaults};$("profileDialog").close();$("app").hidden=true;$("welcome").hidden=false;}};
$("lessonBtn").onclick=()=>$("lessonDialog").showModal();$("closeLesson").onclick=()=>$("lessonDialog").close();
document.querySelectorAll(".listen").forEach(b=>b.onclick=()=>{if("speechSynthesis"in window){speechSynthesis.cancel();let u=new SpeechSynthesisUtterance(b.dataset.say);u.lang="uk-UA";speechSynthesis.speak(u);}else alert("Sprachausgabe wird von diesem Browser nicht unterstützt.");});
document.querySelectorAll("[data-answer]").forEach(b=>b.onclick=()=>{document.querySelectorAll("[data-answer]").forEach(x=>x.classList.remove("correct","wrong"));let good=b.dataset.answer==="true";b.classList.add(good?"correct":"wrong");$("quizFeedback").textContent=good?"Richtig! Молодець!":"Noch nicht ganz. Привіт bedeutet Hallo.";});
$("completeLesson").onclick=()=>{if(!data.lessonDone){data.lessonDone=true;data.done+=1;data.points+=50;data.words+=3;let today=new Date().toISOString().slice(0,10);if(data.lastDay!==today){let yesterday=new Date(Date.now()-86400000).toISOString().slice(0,10);data.streak=data.lastDay===yesterday?data.streak+1:1;data.lastDay=today;}save();render();$("celebration").classList.add("show");setTimeout(()=>$("celebration").classList.remove("show"),3200);} $("lessonDialog").close();};
if("serviceWorker"in navigator && location.protocol.startsWith("http"))navigator.serviceWorker.register("sw.js").catch(()=>{});
if(localStorage.getItem(KEY)){showApp();}else{$("welcome").hidden=false;}
