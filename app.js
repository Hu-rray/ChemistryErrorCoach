"use strict";
const root=document.querySelector("#app"), modal=document.querySelector("#modal");
const esc=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const paths={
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
const progress=current=>`<div class="progress" aria-label="Learning progress">${["Submit","Review","Learn","Practice","Summary"].map((v,i)=>`<div class="${i===current?"active":i<current?"done":""}" ${i===current?'aria-current="step"':""}>${v}</div>`).join("")}</div>`;
const intro=(i,back,h,p)=>`${i>=0?progress(i):""}${button(back,"← "+(i<0&&back==="home"?"Home":"Back"),"back")}<div class="intro"><h1>${h}</h1><p>${p}</p></div>`;
function home(){
 return `<section class="hero"><div class="eyebrow">Your personal chemistry learning coach</div><h1>Learn from your mistakes.<br>Build your understanding.</h1><p>Bring a chemistry problem and your attempted solution. We’ll help you understand where you went wrong — one step at a time.</p>
 <div class="tags"><span>Mole ratios</span><span>Unit conversions</span></div>
 ${actions(button("new","Start a new problem →")+button("example","Try an example","secondary"),"center")}</section>
 <div class="three features">${[["image","Share your work","Upload a photo or type your attempt."],["chat","Understand your mistakes","Work through questions and hints."],["paper","Try it yourself","Apply what you learned to a new problem."]].map(([ico,h,p],i)=>`<section class="card"><div class="icon">${icon(ico)}</div><h2>${i+1}. ${h}</h2><p>${p}</p></section>`).join("")}</div>
 <p class="strip">You don’t need to get it right the first time. Just show us how you tried.</p>`;
}
function how(){
 return intro(-1,s.from&&s.from!=="home"?"return":"home","How it works","A coach for your thinking, not an answer generator.")+`<div class="stack">${[
 ["Share your attempt","Start with your own work, even if it is incomplete."],
 ["Review your reasoning","Confirm what the coach recognizes in your solution."],
 ["Learn through questions","Explore the mistake and receive hints when needed. If your answer is correct, explain why it works. You can use two hints and review a sample explanation if you’re still unsure."],
 ["Correct your work","Revise your original solution yourself."],
 ["Practice independently","Try a new problem on your own. After three unsuccessful attempts, review the worked solution."]].map(([h,p],i)=>`<section class="card"><h2>${i+1}. ${h}</h2><p>${p}</p></section>`).join("")}</div>`+actions(button("records","Learning history","secondary")+button("new","Get started →"),"between");
}
function submit(){
 const photos=s.tab==="photos";
 return intro(0,"home","Show us your work","Enter your chemistry problem and what you have tried so far.")+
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
 return intro(1,s.examples?"home":"submit","Review your work","Check that the coach has correctly understood your problem and solution.")+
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
 <textarea id="${mode}Steps" maxlength="3200" data-field="${mode}Reason" placeholder="${mode==="explain"?"Explain why your steps work…":"Write your calculation steps here…"}">${esc(s[mode+"Reason"])}</textarea>${mode==="explain"?"":`<label class="field">Final answer<span class="pair"><input type="text" inputmode="${practicing?"numeric":"decimal"}" maxlength="80" data-field="${mode}Answer" value="${esc(s[mode+"Answer"])}" placeholder="Enter your answer"><span>${esc(p.targetUnit)} ${esc(p.target)}</span></span></label>`}`;
}
function explanationPanel(a){
 const used=s.explanationHints.length;
 const clues=s.explanationHints.map((hint,i)=>`<div class="reason-clue"><strong>Hint ${i+1} of 2</strong><p>${esc(hint)}</p></div>`).join("");
 const help=s.pendingHint&&used<2
  ?button("explanation-hint",`Hint ${used+1} of 2`,"secondary")
  :button("unsure",used===2?"I’m still not sure":"I’m not sure","text-link");
 const next=used===2?'<p class="small next-try">Try once more. If you’re still unsure, we’ll walk through an example answer together.</p>':"";
 return note("Your final answer is correct. Let’s check your reasoning.","okay")+note(a.explain,"bubble")+
  `<div aria-live="polite">${clues}</div>`+form("explain")+
  (s.feedback?note(s.feedback,"warning"):"")+next+actions(help+button("check-explain","Check my reasoning"),"explain-actions");
}
function learn(){
 const a=s.a, mode=a.correct?"explain":"revise";
 let coach="";
 if(s.learned){
  const review=s.learned.guided
   ?note(a.explain,"bubble")+`<div class="model-answer"><h3>Example explanation</h3><p class="pre">${esc(s.learned.feedback)}</p></div><p class="small next-try">Read the example, then try the same idea on a new problem.</p>`
   :note(s.learned.feedback,"okay");
  coach=review+`<p class="bubble">${a.correct?"Answer confirmed":"Revised answer"} · <strong>${esc(s.learned.answer)}</strong></p>`+
   actions(button("practice",s.exercise?"Resume practice →":"Practice on your own →"));
 }else if(a.correct){
  coach=explanationPanel(a);
 }else if(s.revise){
  coach=note(a.why,"bubble")+form(mode)+(s.feedback?note(s.feedback,"warning"):"")+actions(button("check-revise","Check my revision"));
 }else{
  coach=note(a.question,"bubble")+`<div role="group" aria-label="Choose one answer">${a.options.map((o,i)=>`<button data-act="option-${i}" class="choice ${s.choice===i?"picked":""}" aria-pressed="${s.choice===i}">${esc(o)}</button>`).join("")}</div>`+
   (s.hint?note(a.hint):"")+(s.retry?note(a.retry,"warning"):"")+actions((s.retry?button("revise","Explain this step","text-link"):"")+button("hint","Hint","secondary",s.hint)+button("choice","Check my reasoning","btn",s.choice==null));
 }
 return intro(2,"back-review","Understand your reasoning",a.correct?"Let’s look at why your solution works.":"Let’s examine the part of your solution that may need another look.")+
 `<div class="grid"><section class="card">
 <div class="label">Original problem</div><div class="equation">${esc(a.balanced)}</div>
 <p class="pre">${esc(s.work.problem)}</p><p class="small">${esc(s.work.masses)}</p><hr>
 <div class="label">Your original solution</div>${a.steps.map((step,i)=>{const focus=!a.correct && i===Number(a.focus);return `<div class="step ${focus?"focus":""}">${esc(step)}${focus?"<small>Step to examine</small>":""}</div>`}).join("")}
 </section><section class="card" id="coach"><h2 class="coach-title"><span class="spark">✦</span>Your Learning Coach</h2>${coach}</section></div>`;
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
 <div class="label">Practice · 3 attempts</div><h1>Let’s work through it</h1>
 <div class="equation">${esc(a.balanced)}</div>
 <p>${esc(a.question)}${a.excess?" Assume all other reactants are in excess.":""}</p>
 <details><summary>Your last attempt</summary><p class="pre">${esc(s.practiceReason)}</p><strong>Final answer · ${esc(s.practiceAnswer)}</strong></details>
 ${note(result.feedback,"bubble")}
 <h2>Worked solution</h2>
 <ol>${result.steps.map(step=>`<li><h3>${esc(step.title)}</h3><p>${esc(step.why)}</p><p class="math-line">${esc(step.calculation)}</p></li>`).join("")}</ol>
 <div class="notice"><strong>Correct answer · ${esc(result.answer)} ${esc(p.target)}</strong></div>
 ${actions(button("practice-summary","Continue to Summary →"))}</section>`;
}
function practice(){
 const a=s.exercise,p=a.params;
 if(s.completed?.guided)return practiceReview(a,p);
 return progress(3)+button("back-learn","← Back","back")+`<section class="practice card"><div class="label-line"><h1>Try it on your own</h1>${icon("paper")}</div>
 <p>Apply what you have learned to a new problem.</p><hr><div class="label-line"><div class="label">New problem</div>${button("different","Different problem","secondary swap")}</div>
 <div class="equation">${esc(a.balanced)}</div><p>${esc(a.question)}${a.excess?" Assume all other reactants are in excess.":""}</p>
 <p class="small">Use these rounded molar masses: ${esc(p.source)} = ${esc(p.sourceMass)} g/mol, ${esc(p.target)} = ${esc(p.targetMass)} g/mol. Enter a whole number.</p>
 ${form("practice")}
 <div class="lock">${icon("lock")}Attempt ${s.practiceTries+1} of 3 · After three unsuccessful attempts, you’ll see a worked solution.</div>
 ${s.practiceFeedback?note(s.practiceFeedback,"warning"):""}
 ${actions(button("check-practice","Submit my work →"))}</section>`;
}
function summary(){
 const reviewed=s.completed.guided;
 const learned=s.learned.guided?"You reviewed an example explanation":s.a.correct?"You explained your reasoning":"You understood your mistake";
 const a=s.a,p=s.exercise.params,units=[p.givenUnit,...(p.givenUnit==="g"?["mol"]:[]),"mol",...(p.targetUnit==="g"?["g"]:[])];
 const points=[...(p.givenUnit==="g"?["Convert grams to moles using molar mass."]:[]),"Apply the mole ratio from a balanced equation.",...(p.targetUnit==="g"?["Convert moles back to mass."]:[])];
 return progress(4)+`<section class="result"><div class="result-top"><span class="success">${icon("check")}</span><h1>${reviewed?"Practice complete":"Great work!"}</h1>
 <p>${learned} and ${reviewed?"reviewed the practice solution after three attempts":"solved a new problem on your own"}.</p></div><hr>
 <div class="three scores">${[["Initial answer",a.initial,a.correct?"Correct":"Needs revision"],[s.learned.guided?"Guided review":a.correct?"Verified answer":"Revised answer",s.learned.answer,s.learned.guided?"Example reviewed":a.correct?"Explained":"Corrected"],[reviewed?"Correct answer":"New problem",s.completed.answer+" "+p.target,reviewed?"Solution reviewed":"Independent"]].map(([h,n,t],i)=>`<div>${h}<strong class="${i===2&&reviewed?"":i||a.correct?"good":""}">${esc(n)}</strong><span class="small">${t}</span></div>`).join("")}</div><hr>
 <h2>What you learned</h2><p class="small">${esc(s.exercise.balanced)} · ${esc(s.exercise.displayAmount)} ${esc(p.givenUnit)} ${esc(p.source)} → ${esc(s.completed.answer)} ${esc(p.target)}</p>${points.map(v=>`<p class="learned">${icon("check")}${v}</p>`).join("")}
 <h2>Remember for next time</h2>${!a.local?`<p>${esc(a.concept)}</p>`:""}<div class="units">${units.map(u=>`<b>${esc(u)}</b>`).join(" → ")}</div>
 ${actions(button("home","Back to home","text-link")+button("new","Start another problem","secondary")+button("different","Practice again →"),"between")}</section>`;
}
function render(){root.innerHTML=({home,how,submit,review,learn,practice,summary})[s.page]()}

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
 Object.assign(s,{a,exercise:null,practicePhoto:null,transcript:null,choice:null,revise:false,hint:false,hints:0,tries:0,explanationHints:[],pendingHint:"",retry:false,feedback:"",learned:null,practiceFeedback:"",completed:null});
 for(const k of ["explainReason","reviseReason","reviseAnswer","practiceReason","practiceAnswer"])s[k]="";
 go("learn");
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
  s.explanationHints.push(s.pendingHint);
  s.pendingHint="";
  s.feedback="";
  s.hints++;
 }else if(act==="hint"){s.hint=true;s.hints++}
 else if(act==="choice"){
  s.tries++;
  if(s.choice===s.a.answerIndex)s.revise=true;
  else s.retry=true;
 }else if(act==="revise")s.revise=true;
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
  const result=await api("check",{mode:"explain",params:s.a.params,equation:s.a.balanced,question:s.a.explain,
   local:s.a.local,reason,unsure,shownHints:s.explanationHints});
  s.tries++;
  if(result.ok||result.guided){
   s.learned=result;
   s.pendingHint="";
   if(unsure)s.explainReason="I’m not sure.";
  }else{
   s.feedback=result.feedback;
   s.pendingHint=result.nextHint;
  }
 }
 else if(act==="check-revise"||act==="check-practice"){
  const mode=act.slice(6),reason=s[mode+"Reason"].trim(),answer=s[mode+"Answer"]||"";
  if(mode==="practice"&&s.completed)return;
  if(mode==="practice"&&s.practicePhoto&&!s.transcript&&(!reason||!answer.trim()))throw Error("Click Read photo to transcribe your work, or complete both fields by typing.");
  if(!reason||!answer.trim())throw Error("Show your reasoning and complete all fields first.");
  const problem=mode==="practice"?{practiceId:s.exercise.id,previousFailures:s.practiceTries}:{params:s.a.params,equation:s.a.balanced,question:s.a.explain};
  const result=await api("check",{...problem,local:s.a.local,mode,reason,answer});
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
   if(result.ok)s.learned=result;
   else s.feedback=result.feedback;
  }
 }
 render();
 if(s.page==="learn"&&window.innerWidth<=630)document.getElementById("coach")?.scrollIntoView({block:"nearest"});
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
