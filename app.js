"use strict";
const root=document.querySelector("#app"), modal=document.querySelector("#modal");
const esc=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const paths={
 arrow:'<path d="M4 12h16m-7-7 7 7-7 7"/>',
 sample:'<path d="M6 3h9l4 4v14H5V3Zm8 1v5h5M9 13h6m-6 4h4"/>',
 paw:'<g fill="currentColor" stroke="none"><ellipse cx="4" cy="10.4" rx="2.4" ry="3.4" transform="rotate(-25 4 10)"/><ellipse cx="9.2" cy="5.7" rx="2.45" ry="3.45"/><ellipse cx="15.3" cy="5.7" rx="2.45" ry="3.45"/><ellipse cx="20" cy="10.4" rx="2.4" ry="3.4" transform="rotate(25 20 10)"/><path d="M6 15c2-2 3-5 6-5s4 3 6 5q5 8-4 6c-1.5-.6-2.5-.6-4 0q-9 2-4-6"/></g>',
 upload:'<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="8.5" cy="9" r="1.6"/><path d="m3 17 5-4 3 2 5-5 5 5"/>',
 guide:'<path d="M21 11a9 8 0 0 1-9 8q-2 0-4-.8L3 20l1.6-4A9 8 0 1 1 21 11Z"/><path d="M12 6.8q.6 3.6 4 4.2-3.5.6-4 4.2-.6-3.6-4-4.2 3.4-.6 4-4.2Z"/>',
 pencil:'<path d="M12 4H5a2 2 0 0 0-2 2v13q0 2 2 2h13q2 0 2-2v-7"/><path d="m9 12 9-9q1-1 2 0l1 1q1 1 0 2l-9 9-4 1ZM16 5l3 3"/>',
 image:'<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="1.7"/><path d="m4 17 5-5 3 3 4-4 5 5"/>',
 chat:'<path d="M4 21v-15q0-3 3-3h11q3 0 3 3v9q0 3-3 3H8zM9 8h7m-7 5h4"/>',
 paper:'<path d="M5 3h10l4 4v14H5zM14 3v5h5m-11 6 3 3 5-6"/>',
 check:'<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
 lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3"/>'
};
const icon=k=>`<svg aria-hidden="true" viewBox="0 0 24 24">${paths[k]}</svg>`;
const button=(act,title,cls="btn",off=false)=>`<button type="button" data-act="${act}" class="${cls}" ${off?"disabled":""}>${title}</button>`;
const note=(s,cls="notice")=>`<div class="${cls}" role="status">${esc(s)}</div>`;
const actions=(content,cls="")=>`<div class="actions ${cls}">${content}</div>`;
const question="Calculate the mass of water produced from 4.00 g of H₂ when oxygen is in excess.";
const demo={equation:"2H₂ + O₂ → 2H₂O",problem:question,masses:"Molar masses: H₂ = 2.00 g/mol, H₂O = 18.0 g/mol",
 solution:"4.00 × (2/2) × 18.0 = 72.0 g H₂O\nI used 4.00 as the moles of hydrogen."};
const blank=()=>({page:"home",tab:"photos",work:{equation:"",problem:"",solution:"",masses:""},photos:{},text:{problem:"",solution:""},local:false,examples:false,hints:0,tries:0,practiceTries:0,started:Date.now()});
let s=blank(),busy=false,readCount=0;
function go(page){
 s.page=page;render();root.focus({preventScroll:true});window.scrollTo(0,0);
}
function popup(title,body,extra=""){
 modal.innerHTML=`<h2>${esc(title)}</h2>${body}${actions(button("dismiss","Close","secondary")+extra)}`;
 if(!modal.open)modal.showModal();
}
const coachPortrait=(size="")=>`<span class="portrait ${size}" aria-hidden="true"><img src="/coach-tiger.png" alt=""></span>`;
const progress=current=>`<div class="progress" aria-label="Learning progress">${["Submit","Review","Learn","Practice","Summary"].map((v,i)=>`<div class="${i===current?"active":i<current?"done":""}" ${i===current?'aria-current="step"':""}><span aria-hidden="true">${i<current?icon("check"):i+1}</span>${v}</div>`).join("")}</div>`;
const intro=(i,back,h,p)=>`${i>=0?progress(i):""}${button(back,"← "+(i<0&&back==="home"?"Home":"Back"),"back")}<div class="intro">${i===2?"":coachPortrait("welcome")}<div><h1>${h}</h1><p>${p}</p></div></div>`;
function home(){
 const steps=[
  ["upload","Share your work","Upload a photo or type the problem and your solution."],
  ["guide","Find the tricky step","Talk through your reasoning with Coach T and get hints as you go."],
  ["pencil","Try it yourself","Apply what you’ve learned to a fresh practice problem."]
 ];
 return `<section class="hero">
 <div class="hero-copy"><div class="eyebrow">${icon("paw")} CHEMISTRY PRACTICE</div>
 <h1>Learn from your own mistakes.<br><em>I’ll guide you <span>along the way.<svg viewBox="0 0 276 17" preserveAspectRatio="none" aria-hidden="true"><path d="M3 11Q125 -5 272 8Q280 12 265 12Q150 5 6 16Q-2 16 3 11Z"/></svg></span></em></h1>
 <p>Show me your problem and how you tried to solve it. I’ll help you work through it, one step at a time.</p>
 ${actions(button("new",'Start a new problem '+icon("arrow"))+button("example",icon("sample")+'Try an example',"secondary"))}
 </div>
 <div class="hero-art">
 <div class="sun"></div>
 <svg class="chalk" viewBox="0 0 520 420" aria-hidden="true">
  <g class="molecule" transform="translate(34 88) rotate(-17)"><path d="M0 0v-23l21-12 21 12V0L21 12Z M5 -4v-15m16-10 16 9M22 6l15-8M42-23l17-10m-17 33 14 9m-56-9-15 8"/><circle cx="61" cy="-34" r="3"/></g>
  <g class="twinkles"><path d="M56 93q2 14 13 15-11 2-13 15-2-13-13-15 11-1 13-15ZM445 194q2 16 16 18-14 1-16 17-2-16-16-17 14-2 16-18Z"/><path d="M469 183v13m-6-7h12M36 319v16m-8-8h16"/></g>
  <g class="atom" transform="translate(486 273) rotate(18) scale(.89)"><ellipse rx="32" ry="11"/><ellipse rx="32" ry="11" transform="rotate(60)"/><ellipse rx="32" ry="11" transform="rotate(-60)"/><circle r="3" fill="currentColor"/></g>
  <path class="pointer" d="M476 66q7 29-51 35m9-10-12 10 14 6"/>
 </svg>
 <img src="/coach-tiger.png" fetchpriority="high" width="1254" height="1254" alt="Coach T, a smiling tiger in a lab coat holding a flask">
 <span class="signature">Coach T</span>
 </div></section>
 <section class="walkthrough"><h2>How it works</h2>
 <div class="features">${steps.map(([ico,h,p],i)=>`<article><span class="step-icon">${icon(ico)}</span><div><h3>${h}</h3><p>${p}</p></div></article>`).join("")}</div></section>`;
}
function how(){
 return intro(-1,s.from&&s.from!=="home"?"return":"home","How it works","I’ll guide you from your first attempt to a new problem you can solve on your own.")+`<div class="stack">${[
 ["Share your attempt","Start with your own work, even if it is incomplete."],
 ["Review your reasoning","Confirm what the coach recognizes in your solution."],
 ["Learn through questions","Explore the mistake and receive hints when needed. If your answer is correct, explain why it works. You can use two hints and review a sample explanation if you’re still unsure."],
 ["Correct your work","Revise your original solution yourself."],
 ["Practice independently","Try a new problem on your own. After three unsuccessful attempts, review the worked solution."]].map(([h,p],i)=>`<section class="card"><h2>${i+1}. ${h}</h2><p>${p}</p></section>`).join("")}</div>`+actions(button("records","Learning history","secondary")+button("new","Get started →"),"between");
}
function submit(){
 const photos=s.tab==="photos";
 return intro(0,"home","Show me your work","Hi, I’m Coach T! Show me where you got stuck and I’ll walk you through it.")+
 `<div class="tabs">${button("photos","Upload photos",photos?"selected":"")}${button("text","Enter text",photos?"":"selected")}</div>
 <div class="grid">${["problem","solution"].map((k,i)=>`<section class="card"><h2>${i?"2. Your attempted solution":"1. Chemistry problem"}</h2><p>${i?"Show your calculations, even if you are unsure.":"Include the full question and any given values."}</p>
 ${photos?`<label class="drop">${s.photos[k]?`<img alt="Preview of ${k}" src="${s.photos[k]}">Replace photo`:icon("image")+"<span>Choose a photo</span>"}<input aria-label="Choose a ${k} photo" type="file" data-file="${k}" accept="image/*"></label>${s.photos[k]?button("remove-"+k,"Remove photo","text-link"):""}`:
 `<textarea class="tall" maxlength="3500" aria-label="${k}" data-field="text.${k}" placeholder="${i?"Show your calculation steps and final answer…":"Enter the equation and question…"}">${esc(s.text[k])}</textarea>`}</section>`).join("")}</div>
 ${note("Please include your own attempt. It is okay if your solution is incomplete or incorrect.")}
 ${actions(button("review","Review my work →","btn",!ready()))}
 <p class="small">${photos?"One photo with both parts is fine. Select Review my work to send your photos for AI transcription.":"Your text stays here until you confirm it for AI analysis."} Remove names before submitting.</p>`;
}
function ready(){return !readCount && (s.tab==="photos"?!!(s.photos.problem||s.photos.solution):!!(s.text.problem.trim()&&s.text.solution.trim()))}
function review(){
 const w=s.work;
 return intro(1,s.examples?"home":"submit","Review your work","Did I read your work correctly? Fix anything I missed, then let’s talk it through.")+
 `<div class="grid"><section class="card"><div class="label-line"><label class="label" for="prob">Recognized problem</label>${s.photos.problem?button("see-problem","View photo","text-link"):""}</div>
 <input type="text" class="equation" aria-label="Chemical equation" maxlength="700" data-field="work.equation" placeholder="Chemical equation" value="${esc(w.equation)}">
 <textarea id="prob" maxlength="3500" data-field="work.problem">${esc(w.problem)}</textarea>
 <input type="text" aria-label="Molar masses" class="masses" maxlength="600" data-field="work.masses" value="${esc(w.masses)}" placeholder="Molar masses, if given"></section>
 <section class="card"><div class="label-line"><label class="label" for="sol">Recognized solution</label>${s.photos.solution?button("see-solution","View photo","text-link"):""}</div>
 <textarea class="tall" id="sol" maxlength="3500" data-field="work.solution">${esc(w.solution)}</textarea></section></div>
 ${note(s.uncertain||"Check the numbers, chemical symbols and units before continuing.",s.uncertain?"warning":"notice")}
 ${actions((s.examples?button("use-ai","Analyze with AI","secondary"):"")+button("analyze","Confirm & analyze →"))}
 ${s.examples?'<p class="small">Guided example · Local checks use the molar masses shown. Choose Analyze with AI to review other problems or free-form reasoning.</p>':""}`;
}
function practicePhoto(){
 const photo=s.practicePhoto;
 const picker=`<label class="secondary photo-picker">${icon("image")}${photo?"Replace photo":"Upload handwritten work"}
  <input type="file" accept="image/*" aria-label="Choose a practice photo" data-file="practice"></label>`;
 return `<div class="practice-entry"><label class="field" for="practiceSteps">Show your reasoning</label>${picker}</div>
 ${photo?`<section class="photo-review">
  <button type="button" data-act="view-practice" aria-label="Enlarge practice photo"><img src="${photo}" alt="Your practice work"></button>
  <div class="photo-tools">
   <p class="small">${s.transcript?"Check the transcription below before submitting.":"Read photo sends your image for transcription only. Remove names first."}</p>
   <div class="row">${s.transcript?button("apply-photo","View transcription","secondary"):button("read-practice","Read photo","secondary")}
   ${button("remove-practice","Remove photo","text-link")}</div>
  </div></section>`:""}
 ${s.transcript&&!s.transcript.answer?note("Check the final answer and its unit. Enter it below if needed.","warning"):""}`;
}
function fillPractice(replace=false){
 const t=s.transcript;
 if(replace||!s.practiceReason.trim())s.practiceReason=t.solution;
 if(t.answer&&(replace||!s.practiceAnswer.trim()))s.practiceAnswer=t.answer;
 s.practiceFeedback="";
 render();
 document.querySelector("#practiceSteps").scrollIntoView({block:"nearest"});
}
function previewPractice(){
 const t=s.transcript;
 popup("Review handwriting",`<div class="step">${esc(t.solution)}</div>${t.answer?`<p>Final answer · ${esc(t.answer)} ${esc(s.exercise.params.targetUnit)}</p>`:""}
 <p class="small">Use this transcription to replace your written steps${t.answer?" and final answer":""}. Close to keep your current text.</p>`,button("replace-practice","Use transcription"));
}
function form(mode){
 const practicing=mode==="practice";
 const p=practicing?s.exercise.params:s.a.params;
 const label=practicing?practicePhoto():`<label class="field" for="${mode}Steps">${mode==="explain"?"Explain your reasoning":"Revise your work"}</label>`;
 return `${label}
 <textarea id="${mode}Steps" maxlength="3200" data-field="${mode}Reason" placeholder="${mode==="explain"?"Reply to Coach T in your own words…":"Write your calculation steps here…"}">${esc(s[mode+"Reason"])}</textarea>${mode==="explain"?"":`<label class="field">Final answer<span class="pair"><input type="text" inputmode="${practicing?"numeric":"decimal"}" maxlength="80" data-field="${mode}Answer" value="${esc(s[mode+"Answer"])}" placeholder="Enter your answer"><span>${esc(p.targetUnit)} ${esc(p.target)}</span></span></label>`}`;
}
// A thread belongs to the current analysis only. No dialogue is saved to learning history.
function chatLine(author,text,kind="",label=""){
 const mine=author==="student";
 return `<div class="chat-row ${mine?"from-student":"from-coach"}">
  ${mine?"":coachPortrait("speaker")}
  <div class="chat-speech ${kind}"><span class="chat-name">${mine?"You":"Coach T"}</span>
   ${label?`<strong class="chat-caption">${esc(label)}</strong>`:""}<p>${esc(text)}</p></div></div>`;
}
function exchange(reply,text,kind="",label=""){
 s.dialogue.push({reply,text,kind,label});
}
function thread(a){
 const first=a.correct
  ?`You got ${a.initial} right! Let’s talk through how you got there.`
  :"I’ll help you work through this. Let’s start with one step.";
 const turns=s.dialogue.map(({reply,text,kind,label})=>
  chatLine("student",reply)+chatLine("coach",text,kind,label)).join("");
 return `<div class="conversation" id="coach-thread" role="log" tabindex="0" aria-label="Your conversation with Coach T" aria-live="polite">
  ${chatLine("coach",first+"\n\n"+(a.correct?a.explain:a.question))}
  ${turns}</div>`;
}
function explanationPanel(){
 const used=s.explanationHints.length;
 const help=s.pendingHint&&used<2
  ?button("explanation-hint",`Hint ${used+1} of 2`,"secondary")
  :button("unsure",used===2?"I’m still not sure":"I’m not sure","text-link");
 return form("explain")+actions(help+button("check-explain","Check my reasoning "+icon("arrow")),"explain-actions");
}
function learn(){
 const a=s.a;
 let controls;
 if(s.learned){
  controls=`<div class="confirmed-answer">${icon("check")} ${a.correct?"Answer confirmed":"Revised answer"} <strong>${esc(s.learned.answer)}</strong></div>`+
   actions(button("practice",s.exercise?"Resume practice →":"Practice on your own →"));
 }else if(a.correct){
  controls=explanationPanel();
 }else if(s.revise){
  controls=form("revise")+actions(button("check-revise","Check my revision "+icon("arrow")));
 }else{
  controls=`<div class="reply-options" role="group" aria-label="Choose one answer">${a.options.map((o,i)=>`<button data-act="option-${i}" class="choice ${s.choice===i?"picked":""}" aria-pressed="${s.choice===i}"><span aria-hidden="true">${"ABC"[i]}</span>${esc(o)}</button>`).join("")}</div>`+
   actions((s.retry?button("revise","Explain this step","text-link"):"")+button("hint","Hint","secondary",s.hint)+button("choice","Check my reasoning "+icon("arrow"),"btn",s.choice==null));
 }
 return intro(2,"back-review","Understand your reasoning","Talk through your solution with Coach T.")+
 `<div class="grid"><section class="card">
 <div class="label">Original problem</div><div class="equation">${esc(a.balanced)}</div>
 <p class="pre">${esc(s.work.problem)}</p><p class="small">${esc(s.work.masses)}</p><hr>
 <div class="label">Your original solution</div>${a.steps.map((step,i)=>{const focus=!a.correct && i===Number(a.focus);return `<div class="step ${focus?"focus":""}">${esc(step)}${focus?"<small>Step to examine</small>":""}</div>`}).join("")}
 </section><section class="card" id="coach" aria-label="Learning coach"><h2 class="coach-title">${coachPortrait()}<span>Coach T<small>Your chemistry coach</small></span>${icon("chat")}</h2>${thread(a)}<div class="composer">${controls}</div></section></div>`;
}
const recentKey="chemistry-practice-recent";
let recentFallback=[];
function checkPracticeNumbers(exercise){
 const p=exercise.params;
 const values=[p.sourceMass,p.targetMass,p.sourceCoef,p.targetCoef,p.given];
 const step=p.sourceCoef*(p.givenUnit==="g"?p.sourceMass:1);
 if(!values.every(n=>Number.isSafeInteger(n)&&n>0)||p.given%step!==0||
    exercise.displayAmount!==String(p.given)||/\d\.\d/.test(exercise.question)){
  throw Error("This problem uses outdated values. Run Start-ChemistryCoach.cmd again, then retry.");
 }
}
async function loadExercise(){
 const a=s.a;
 let recent=recentFallback;
 try{
  const saved=JSON.parse(localStorage.getItem(recentKey));
  if(Array.isArray(saved))recent=saved;
 }catch{}
 if(s.exercise && recent.at(-1)!==s.exercise.id)recent=[...recent,s.exercise.id];
 const payload={
  params:a.params,equation:a.balanced,problem:s.work.problem,attempt:s.work.solution,
  concept:a.concept||"",diagnosis:s.learned?.guided?"Correct final quantity. The coach modeled the reasoning after two hints.":a.correct?"Correct final quantity":a.why||a.question||"",
  reflection:(a.correct?s.explainReason:s.reviseReason)||"",feedback:(s.learned?.feedback||"").slice(0,1500),
  practiceFeedback:s.practiceFeedback||s.completed?.feedback||"",recent:recent.slice(-64)
 };
 const status=document.createElement("div");
 status.className="generating";
 status.setAttribute("role","status");
 status.textContent="Creating and checking a new practice problem…";
 document.body.append(status);
 let exercise;
 try{exercise=await api("practice",payload)}
 finally{status.remove()}
 checkPracticeNumbers(exercise);
 recentFallback=[...recent,exercise.id].slice(-64);
 try{localStorage.setItem(recentKey,JSON.stringify(recentFallback))}catch{}
 Object.assign(s,{exercise,practicePhoto:null,transcript:null,practiceReason:"",practiceAnswer:"",
  practiceFeedback:"",practiceTries:0,completed:null});
 go("practice");
}
function practiceReview(a,p){
 const result=s.completed;
 return progress(3)+`<section class="practice card worked">
 <div class="label-line"><div><div class="label">Practice · 3 attempts</div><h1>Let’s work through it</h1></div>${coachPortrait()}</div>
 <div class="equation">${esc(a.balanced)}</div>
 <p>${esc(a.question)}${a.excess?" Assume all other reactants are in excess.":""}</p>
 <details><summary>Your last attempt</summary><p class="pre">${esc(s.practiceReason)}</p><strong>Final answer · ${esc(s.practiceAnswer)}</strong></details>
 ${chatLine("coach","Let’s look at the steps together. "+result.feedback)}
 <h2>Worked solution</h2>
 <ol>${result.steps.map(step=>`<li><h3>${esc(step.title)}</h3><p>${esc(step.why)}</p><p class="math-line">${esc(step.calculation)}</p></li>`).join("")}</ol>
 <div class="notice"><strong>Correct answer · ${esc(result.answer)} ${esc(p.target)}</strong></div>
 ${actions(button("practice-summary","Continue to Summary →"))}</section>`;
}
function practice(){
 const a=s.exercise,p=a.params;
 if(s.completed?.guided)return practiceReview(a,p);
 return progress(3)+button("back-learn","← Back","back")+`<section class="practice card"><div class="label-line"><div><h1>Try it on your own</h1><p>You take the lead on this one. I’ll check your work when you’re ready.</p></div>${coachPortrait()}</div><hr><div class="label-line"><div class="label">New problem</div>${button("different","Different problem","secondary swap")}</div>
 <div class="equation">${esc(a.balanced)}</div><p>${esc(a.question)}${a.excess?" Assume all other reactants are in excess.":""}</p>
 <p class="small">Use these rounded molar masses: ${esc(p.source)} = ${esc(p.sourceMass)} g/mol, ${esc(p.target)} = ${esc(p.targetMass)} g/mol. Enter a whole number.</p>
 ${form("practice")}
 <div class="lock">${icon("lock")}Attempt ${s.practiceTries+1} of 3 · After three unsuccessful attempts, I’ll walk you through the solution.</div>
 ${s.practiceFeedback?chatLine("coach",s.practiceFeedback):""}
 ${actions(button("check-practice","Submit my work →"))}</section>`;
}
function summary(){
 const reviewed=s.completed.guided;
 const learned=s.learned.guided?"You reviewed an example explanation":s.a.correct?"You explained your reasoning":"You understood your mistake";
 const a=s.a,p=s.exercise.params,units=[p.givenUnit,...(p.givenUnit==="g"?["mol"]:[]),"mol",...(p.targetUnit==="g"?["g"]:[])];
 const points=[...(p.givenUnit==="g"?["Convert grams to moles using molar mass."]:[]),"Apply the mole ratio from a balanced equation.",...(p.targetUnit==="g"?["Convert moles back to mass."]:[])];
 return progress(4)+`<section class="result"><div class="result-top">${coachPortrait("celebrate")}<h1>${reviewed?"Practice complete":"Great work!"}</h1>
 <p>${learned} and ${reviewed?"reviewed the practice solution after three attempts":"solved a new problem on your own"}.</p></div><hr>
 <div class="three scores">${[["Initial answer",a.initial,a.correct?"Correct":"Needs revision"],[s.learned.guided?"Guided review":a.correct?"Verified answer":"Revised answer",s.learned.answer,s.learned.guided?"Example reviewed":a.correct?"Explained":"Corrected"],[reviewed?"Correct answer":"New problem",s.completed.answer+" "+p.target,reviewed?"Solution reviewed":"Independent"]].map(([h,n,t],i)=>`<div>${h}<strong class="${i===2&&reviewed?"":i||a.correct?"good":""}">${esc(n)}</strong><span class="small">${t}</span></div>`).join("")}</div><hr>
 <h2>What you learned</h2><p class="small">${esc(s.exercise.balanced)} · ${esc(s.exercise.displayAmount)} ${esc(p.givenUnit)} ${esc(p.source)} → ${esc(s.completed.answer)} ${esc(p.target)}</p>${points.map(v=>`<p class="learned">${icon("check")}${v}</p>`).join("")}
 <h2>Remember for next time</h2>${!a.local?`<p>${esc(a.concept)}</p>`:""}<div class="units">${units.map(u=>`<b>${esc(u)}</b>`).join(" → ")}</div>
 ${actions(button("home","Back to home","text-link")+button("new","Start another problem","secondary")+button("different","Practice again →"),"between")}</section>`;
}
function revealReply(){
 const log=document.getElementById("coach-thread");
 if(!log)return;
 const last=log.lastElementChild;
 log.scrollTop=last&&last.offsetHeight>log.clientHeight?last.offsetTop:log.scrollHeight;
}
window.addEventListener("resize",()=>{
 if(s.page==="learn")revealReply();
});
function render(){
 root.className="wrap page-"+s.page;
 root.innerHTML=({home,how,submit,review,learn,practice,summary})[s.page]();
 if(s.page==="learn")revealReply();
}

async function api(path,data){
 const r=await fetch("/api/"+path,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)});
 const v=await r.json();
 if(!r.ok)throw Object.assign(new Error(v.error||"Check your work and try again."),v);
 return v;
}
function logResult(){
 try{
  const key="chemistry-coach-history";
  const history=JSON.parse(localStorage.getItem(key)||"[]");
  history.push({time:new Date().toISOString(),seconds:Math.round((Date.now()-s.started)/1000),correct:s.a.correct,guided:!!s.learned?.guided,hints:s.hints,tries:s.tries,practiceTries:s.practiceTries,practiceGuided:!!s.completed?.guided,local:s.a.local});
  localStorage.setItem(key,JSON.stringify(history.slice(-100)));
 }catch{}
}
async function analyze(local){
 const a=await api("analyze",{...s.work,local});
 Object.assign(s,{a,dialogue:[],exercise:null,practicePhoto:null,transcript:null,choice:null,revise:false,hint:false,hints:0,tries:0,explanationHints:[],pendingHint:"",retry:false,learned:null,practiceFeedback:"",completed:null});
 for(const k of ["explainReason","reviseReason","reviseAnswer","practiceReason","practiceAnswer"])s[k]="";
 go("learn");
}
async function checkReply(reply,data){
 const log=document.getElementById("coach-thread");
 const pending=document.createElement("div");
 pending.className="pending-reply";
 pending.innerHTML=chatLine("student",reply)+chatLine("coach","Let me check that…","thinking");
 if(log){
  log.append(pending);
  revealReply();
 }
 try{return await api("check",data)}
 finally{pending.remove()}
}
async function run(act){
 if(act==="dismiss"){modal.close();return}
 if(act==="records"){
  let rows=[];
  try{rows=JSON.parse(localStorage.getItem("chemistry-coach-history")||"[]")}catch{}
  const content=rows.slice(-10).reverse().map(r=>`<div class="step"><strong>${esc(new Date(r.time).toLocaleString())}</strong><br>${r.correct?"Initially correct":"Revised answer"}${r.guided?" · Example reviewed":""} · ${esc(r.hints)} hints · ${esc(r.practiceTries)} practice submissions${r.practiceGuided?" · Solution reviewed":""} · ${esc(r.seconds)} s</div>`).join("");
  popup("Learning history",'<p>Recent completed problems on this browser.</p>'+(content||'<p>No completed problems yet.</p>'),rows.length?button("erase","Clear history","secondary"):"");return;
 }
 if(act==="erase"){popup("Clear saved history?","<p>This removes learning records on this browser.</p>",button("erase-yes","Clear history"));return}
 if(act==="erase-yes"){localStorage.removeItem("chemistry-coach-history");localStorage.removeItem(recentKey);recentFallback=[];modal.close();return}
 if(act==="home"){s=blank();go("home");return}
 if(act==="how"){s.from=s.page==="how"?s.from:s.page;go(act);return}
 if(act==="return"){go(s.from||"home");return}
 if(act==="new"||act==="example"){
  s=blank();
  if(act==="example"){s.examples=true;s.work={...demo};go("review")}
  else go("submit");
  return;
 }
 if(act==="submit"){go("submit");return}
 if(act==="text"||act==="photos"){s.tab=act;render();return}
 if(act==="remove-practice"){
  s.practicePhoto=null;s.transcript=null;render();return;
 }
 if(act==="view-practice"){
  popup("Your practice work",`<img src="${s.practicePhoto}" alt="Your practice work">`);return;
 }
 if(act==="read-practice"){
  s.transcript=await api("read-practice",{photo:s.practicePhoto,targetUnit:s.exercise.params.targetUnit});
  if(s.practiceReason.trim()||(s.practiceAnswer.trim()&&s.transcript.answer&&s.practiceAnswer.trim()!==s.transcript.answer)){
   render();previewPractice();
  }else fillPractice();
  return;
 }
 if(act==="apply-photo"){previewPractice();return}
 if(act==="replace-practice"){modal.close();fillPractice(true);return}
 if(act.startsWith("remove-")){delete s.photos[act.slice(7)];render();return}
 if(act.startsWith("see-")){popup("Original photo",`<img src="${s.photos[act.slice(4)]}" alt="Original photo">`);return}
 if(act==="review"){
  if(!ready())return;
  s.uncertain="";
  if(s.tab==="photos"){
   const result=await api("read",s.photos);s.uncertain=result.uncertain;s.work=result;
  }else{
   const lines=s.text.problem.trim().split("\n");
   const eq=lines.length>1&&/→|->|⇌/.test(lines[0])?lines.shift():"";
   s.work={...s.text,problem:lines.join("\n"),equation:eq,masses:""};
  }
  go("review");return;
 }
 if(["analyze","use-ai","local"].includes(act)){
  if(modal.open)modal.close();
  if(!s.work.problem.trim()||!s.work.solution.trim())throw Error("Include both a problem and your attempted solution.");
  await analyze(act==="local"||(act==="analyze"&&s.examples));return;
 }
 if(act==="back-review"){go("review");return}
 if(act==="back-learn"){go("learn");return}
 if(act.startsWith("option-")){s.choice=Number(act.slice(7));s.retry=false}
 else if(act==="explanation-hint"){
  if(!s.pendingHint||s.learned||s.explanationHints.length>=2)return;
  const index=s.explanationHints.length+1;
  exchange(index===1?"Could I have a hint?":"Can you give me another clue?",
   s.pendingHint+(index===2?"\n\nGive it one more try. If you’re still stuck, I’ll show you how I’d explain it.":""),"clue",`Hint ${index} of 2`);
  s.explanationHints.push(s.pendingHint);
  s.pendingHint="";
  s.hints++;
 }else if(act==="hint"){
  if(s.hint)return;
  s.hint=true;s.hints++;
  exchange("Could I have a hint?",s.a.hint,"clue","Hint");
 }
 else if(act==="choice"){
  s.tries++;
  if(s.choice===s.a.answerIndex){
   s.revise=true;
   exchange(s.a.options[s.choice],"That’s right! "+s.a.why+"\n\nCan you try that step again and show me your new answer?");
  }else{
   s.retry=true;
   exchange(s.a.options[s.choice],s.a.retry);
  }
 }else if(act==="revise"){
  s.revise=true;
  exchange("Can you explain this step?","Of course. "+s.a.why+"\n\nNow try it in your own words. I’ll check your revision.");
 }
 else if(act==="practice-summary"){
  if(s.page!=="practice"||!s.completed?.guided)return;
  logResult();go("summary");return;
 }
 else if(act==="practice"){
  if(s.exercise)go("practice");else await loadExercise();
  return;
 }
 else if(act==="different"||act==="confirm-different"){
  if(act==="different"&&s.page==="practice"&&(s.practicePhoto||s.practiceReason.trim()||s.practiceAnswer.trim())){
   popup("Switch practice problems?","<p>Your photo, work and answer for this exercise will be cleared.</p>",button("confirm-different","Switch problem"));
   return;
  }
  modal.close();
  await loadExercise();return;
 }
 else if(act==="unsure"||act==="check-explain"){
  if(!s.a.correct||s.learned)return;
  const unsure=act==="unsure",reason=s.explainReason.trim();
  if(!reason&&!unsure)throw Error("Write a short explanation or use the help option beside Check my reasoning.");
  const reply=unsure?(s.explanationHints.length===2?"I’m still not sure.":"I’m not sure."):reason;
  const result=await checkReply(reply,{mode:"explain",params:s.a.params,equation:s.a.balanced,question:s.a.explain,
   local:s.a.local,reason,unsure,shownHints:s.explanationHints});
  s.tries++;
  if(result.ok||result.guided){
   const next=result.guided?"Here’s how I’d explain it.\n\n"+result.feedback+"\n\nLet’s try a new problem together. You’ll take the lead.":result.feedback+"\n\nReady to try a new problem on your own?";
   exchange(reply,next,result.guided?"example":"positive",result.guided?"Example explanation":"");
   s.learned=result;
   s.pendingHint="";
   if(unsure)s.explainReason="I’m not sure.";
  }else{
   s.pendingHint=result.nextHint;
   exchange(reply,result.feedback);
  }
 }
 else if(act==="check-revise"||act==="check-practice"){
  const mode=act.slice(6),reason=s[mode+"Reason"].trim(),answer=s[mode+"Answer"]||"";
  if(mode==="practice"&&s.completed)return;
  if(mode==="practice"&&s.practicePhoto&&!s.transcript&&(!reason||!answer.trim()))throw Error("Click Read photo to transcribe your work, or complete both fields by typing.");
  if(!reason||!answer.trim())throw Error("Show your reasoning and complete all fields first.");
  const problem=mode==="practice"?{practiceId:s.exercise.id,previousFailures:s.practiceTries}:{params:s.a.params,equation:s.a.balanced,question:s.a.explain};
  const data={...problem,local:s.a.local,mode,reason,answer};
  const reply=reason+"\nFinal answer · "+answer;
  const result=mode==="revise"?await checkReply(reply,data):await api("check",data);
  if(mode==="practice"){
   s.practiceTries++;
   if(result.ok||result.guided){
    s.practicePhoto=null;s.transcript=null;s.practiceFeedback="";s.completed=result;
    if(result.guided){go("practice");return}
    logResult();go("summary");return;
   }
   s.practiceFeedback=result.feedback;
  }else{
   s.tries++;
   exchange(reply,result.feedback+(result.ok?"\n\nWant to try a new problem on your own?":""),result.ok?"positive":"");
   if(result.ok)s.learned=result;
  }
 }
 render();
 if(s.page==="learn"&&!act.startsWith("option-")){
  const panel=document.getElementById("coach");
  if(panel){
   const target=panel.offsetHeight>window.innerHeight?panel.querySelector(".chat-row:last-child"):panel;
   target?.scrollIntoView({block:"nearest"});
  }
 }
}
document.addEventListener("input",e=>{
 const key=e.target.dataset.field;
 if(!key||busy)return;
 const [k,name]=key.split(".");
 if(name)s[k][name]=e.target.value;else s[k]=e.target.value;
 if(s.page==="submit")document.querySelector('[data-act="review"]').disabled=!ready();
});
document.addEventListener("change",async e=>{
 const role=e.target.dataset.file,file=e.target.files?.[0];
 if(!role||!file||busy)return;
 const session=s;
 readCount++;
 const practiceFile=role==="practice";
 const destination=practiceFile?session.exercise:session.photos;
 const task=practiceFile?"check-practice":"review";
 document.querySelector('[data-act="'+task+'"]').disabled=true;
 if(practiceFile){
  e.target.disabled=true;
  document.querySelectorAll(".photo-review button").forEach(b=>b.disabled=true);
 }
 try{
  if(file.size>25000000)throw Error("Choose a photo smaller than 25 MB.");
  const img=await createImageBitmap(file,{imageOrientation:"from-image"});
  const canvas=document.createElement("canvas"),scale=Math.min(1,2100/Math.max(img.width,img.height));
  canvas.width=Math.round(img.width*scale);canvas.height=Math.round(img.height*scale);
  const ctx=canvas.getContext("2d");ctx.fillStyle="#fff";ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.drawImage(img,0,0,canvas.width,canvas.height);img.close();
  const data=canvas.toDataURL("image/jpeg",.9);
  if(!data.startsWith("data:image/jpeg;")||data.length>6000023)throw Error("Photo is too large");
  if(practiceFile){
   if(s===session&&session.exercise===destination){
    session.practicePhoto=data;session.transcript=null;session.practiceFeedback="";
   }
  }else session.photos[role]=data;
 }catch{popup("Photo unavailable","<p>Try a JPEG or PNG photo smaller than 25 MB.</p>")}
 finally{readCount--;if(s===session&&(s.page==="submit"||s.page==="practice"))render()}
});
document.addEventListener("click",async e=>{
 const b=e.target.closest("[data-act]");if(!b||busy||b.disabled)return;
 const act=b.dataset.act,old=b.innerHTML;
 busy=true;
 const block=[...document.querySelectorAll("button:not(:disabled),textarea,input")];
 block.forEach(node=>node.disabled=true);
 if(["analyze","use-ai","review","read-practice","unsure"].includes(act)||act.startsWith("check-")){
  b.classList.add("busy");b.textContent=act==="review"||act==="read-practice"?"Reading…":"Checking…";
 }
 try{await run(act)}
 catch(err){
  const message=err instanceof TypeError?"Check that the local server is running, then retry.":err.message;
  const signIn=err.login?'<a class="link-btn" target="_blank" rel="noreferrer" href="/sign-in">Sign in ↗</a>':"";
  const fallback=err.gateway&&s.page==="review"&&/hydrogen|h[₂2]/i.test(s.work.problem)?button("local","Use local H₂ example","secondary"):"";
  popup(err.gateway?"Connection issue":(["practice","different","confirm-different"].includes(act)?"Practice generation":"Check your submission"),`<p>${esc(message)}</p>`,signIn+fallback);
 }finally{
  block.forEach(node=>node.disabled=false);b.classList.remove("busy");b.innerHTML=old;busy=false;
 }
});
render();
