const bank=window.QUESTION_BANK||[];
const $=id=>document.getElementById(id);
let queue=[],pos=0,answers={},current=null,checked=false,selected=[],tfValues=[],fillValues=[],matchState={},matchActive=null;
const lessonNames={1:"Bài 1 · Khái quát pháp luật TMĐT",2:"Bài 2 · Thương nhân và hoạt động TMĐT",3:"Bài 3 · Giao dịch và chữ ký số"};
const typeNames={single:"CHỌN 1 ĐÁP ÁN",multi:"CHỌN 2 ĐÁP ÁN",match:"KÉO THẢ GHÉP ĐÔI",truefalse:"CÂU HỎI ĐÚNG / SAI",fill:"ĐIỀN VÀO CHỖ TRỐNG"};
function scoped(){let s=$("scope").value;return bank.filter(q=>s==="all"||String(q.lesson)===s)}
function shuffle(a){for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function updateCount(){$("countLabel").textContent=scoped().length+" câu có thể luyện tập"}
$("scope").addEventListener("change",updateCount);
function start(){queue=scoped().slice();if($("shuffle").checked)shuffle(queue);pos=0;answers={};$("home").classList.add("hidden");$("done").classList.add("hidden");$("quiz").classList.remove("hidden");render()}
$("start").onclick=start;
$("back").onclick=()=>{$("quiz").classList.add("hidden");$("home").classList.remove("hidden")};
$("homeBtn").onclick=()=>{$("done").classList.add("hidden");$("home").classList.remove("hidden")};
$("again").onclick=start;
$("prev").onclick=()=>{if(pos>0){pos--;render()}};
$("next").onclick=()=>{if(pos<queue.length-1){pos++;render()}else finish()};
$("check").onclick=checkAnswer;
$("shuffleNow").onclick=()=>{let currentId=current?.id;shuffle(queue);pos=Math.max(0,queue.findIndex(q=>q.id===currentId));render()};
function render(){
 current=queue[pos];checked=false;selected=[];tfValues=[];fillValues=[];matchState={};matchActive=null;
 $("progressText").textContent=`Câu ${pos+1} / ${queue.length}`;
 $("lessonText").textContent=lessonNames[current.lesson];
 $("progressFill").style.width=((pos+1)/queue.length*100)+"%";
 $("qType").textContent=typeNames[current.type];$("qNumber").textContent=`Bài ${current.lesson} · Câu ${current.number}`;
 $("stem").textContent=current.stem;
 $("feedback").className="feedback hidden";$("feedback").textContent="";
 $("interaction").innerHTML="";
 $("check").classList.toggle("hidden",current.type==="single");
 $("next").classList.add("hidden");
 $("prev").disabled=pos===0;
 if(current.type==="single"||current.type==="multi")renderOptions();
 if(current.type==="match")renderMatch();
 if(current.type==="truefalse")renderTF();
 if(current.type==="fill")renderFill();
}
function renderOptions(){
 const box=document.createElement("div");box.className="options";
 current.options.forEach(o=>{
  const b=document.createElement("button");b.className="option";b.dataset.label=o.label;
  b.innerHTML=`<span class="letter">${o.label}</span><span>${escapeHtml(o.text)}</span>`;
  b.onclick=()=>{
   if(checked)return;
   if(current.type==="single"){selected=[o.label];checkAnswer()}
   else {selected=selected.includes(o.label)?selected.filter(x=>x!==o.label):selected.length<2?[...selected,o.label]:[...selected.slice(1),o.label];paintOptions()}
  };
  box.appendChild(b);
 });
 $("interaction").appendChild(box);
 if(current.type==="multi"){const h=document.createElement("div");h.className="matchhint";h.textContent="Chọn đúng 2 phương án, sau đó nhấn “Kiểm tra đáp án”.";h.style.marginTop="12px";$("interaction").appendChild(h)}
}
function paintOptions(){
 document.querySelectorAll(".option").forEach(b=>{b.classList.toggle("selected",selected.includes(b.dataset.label));});
}
function checkAnswer(){
 if(checked)return;
 if(current.type==="truefalse"&&tfValues.filter(v=>typeof v==="boolean").length!==current.statements.length){showFeedback("bad","Dương hãy chọn Đúng hoặc Sai cho tất cả các nhận định.");return}
 if(current.type==="fill"&&[...document.querySelectorAll(".fillrow input")].some(x=>!x.value.trim())){showFeedback("bad","Dương hãy điền đầy đủ các ô trống trước khi kiểm tra.");return}
 if(current.type==="match"&&current.pairs.some((p,i)=>!matchState[i])){showFeedback("bad","Dương hãy ghép đủ các cặp trước khi xác nhận.");return}
 if(current.type==="multi"&&selected.length!==2){showFeedback("bad","Dương hãy chọn đủ 2 phương án rồi kiểm tra nhé.");return}
 let good=false,detail="";
 if(current.type==="single"||current.type==="multi"){
  const right=current.options.filter(o=>o.correct).map(o=>o.label).sort();
  good=selected.slice().sort().join("")===right.join("");
  document.querySelectorAll(".option").forEach(b=>{
   const o=current.options.find(x=>x.label===b.dataset.label);
   if(o.correct)b.classList.add("correct");
   else if(selected.includes(o.label))b.classList.add("wrong");
   b.disabled=true;
  });
  detail=good?"Chính xác! Dương đã chọn đúng đáp án.":"Chưa chính xác. Đáp án đúng: "+right.join(", ")+".";
 }
 if(current.type==="match"){
  let total=current.pairs.length;
  good=current.pairs.every((p,i)=>matchState[i]===p.right);
  detail=good?"Chính xác! Các cặp ghép đều đúng.":"Có cặp ghép chưa chính xác. Đáp án đúng: "+current.pairs.map(p=>p.left+" → "+p.right).join(" | ");
  current.pairs.forEach((p,i)=>{const el=document.querySelector(`[data-left="${i}"]`);if(el){el.classList.add(matchState[i]===p.right?"matched":"bad");el.disabled=true}});
 }
 if(current.type==="truefalse"){
  good=current.statements.every((s,i)=>tfValues[i]===s.answer);
  detail=good?"Chính xác! Tất cả nhận định đều đúng.":"Một hoặc nhiều nhận định chưa chính xác. Đáp án đúng được hiển thị màu xanh.";
  current.statements.forEach((s,i)=>{document.querySelectorAll(`[data-tf="${i}"]`).forEach(b=>{b.disabled=true;b.classList.remove("active");if(String(b.dataset.value)==String(s.answer))b.classList.add("correct");else if(String(b.dataset.value)==String(tfValues[i]))b.classList.add("wrong")})});
 }
 if(current.type==="fill"){
  const inputs=[...document.querySelectorAll(".fillrow input")];
  const outcomes=inputs.map((el,i)=>{let v=normalize(el.value);return current.blanks[i].accepted.some(a=>normalize(a)===v)});
  good=outcomes.every(Boolean);
  inputs.forEach((el,i)=>{el.disabled=true;el.classList.add(outcomes[i]?"good":"bad")});
  detail=good?"Chính xác! Câu trả lời được chấp nhận.":"Chưa chính xác. Đáp án được chấp nhận: "+current.blanks.map(b=>b.accepted.join(" / ")).join("; ")+".";
 }
 checked=true;showFeedback(good?"good":"bad",detail);$("check").classList.add("hidden");$("next").classList.remove("hidden");$("next").textContent=pos===queue.length-1?"Hoàn thành":"Tiếp tục →";
}
function renderTF(){
 current.statements.forEach((s,i)=>{
  const row=document.createElement("div");row.className="statement";
  const p=document.createElement("p");p.textContent=s.text;row.appendChild(p);
  const btns=document.createElement("div");btns.className="tfbuttons";
  [true,false].forEach(v=>{const b=document.createElement("button");b.textContent=v?"Đúng":"Sai";b.dataset.tf=i;b.dataset.value=String(v);b.onclick=()=>{if(checked)return;tfValues[i]=v;document.querySelectorAll(`[data-tf="${i}"]`).forEach(x=>x.classList.remove("active"));b.classList.add("active")};btns.appendChild(b)});
  row.appendChild(btns);$("interaction").appendChild(row);
 });
}
function renderFill(){
 current.blanks.forEach((b,i)=>{const row=document.createElement("div");row.className="fillrow";const l=document.createElement("label");l.textContent=`Ô trống ${b.label}`;const inp=document.createElement("input");inp.placeholder="Nhập đáp án của bạn...";inp.autocomplete="off";row.append(l,inp);$("interaction").appendChild(row)});
}
function renderMatch(){
 const hint=document.createElement("p");hint.className="matchhint";hint.textContent="Chọn một ô ở cột trái, sau đó chọn đáp án tương ứng ở cột phải. Có thể thao tác bằng cách chạm trên điện thoại."; $("interaction").appendChild(hint);
 const grid=document.createElement("div");grid.className="matchgrid";
 const left=document.createElement("div");left.className="matchcol";const right=document.createElement("div");right.className="matchcol";
 function assign(i,choice){if(checked)return;matchState[i]=choice;const target=document.querySelector(`[data-left="${i}"]`);target.textContent=current.pairs[i].left+"  →  "+choice;target.classList.remove("active");target.classList.add("assigned");matchActive=null}
 current.pairs.forEach((p,i)=>{const b=document.createElement("button");b.className="matchitem";b.textContent=p.left;b.dataset.left=i;b.ondragover=e=>e.preventDefault();b.ondrop=e=>{e.preventDefault();const choice=e.dataTransfer.getData("text/plain");if(choice)assign(i,choice)};b.onclick=()=>{if(checked)return;matchActive=i;document.querySelectorAll("[data-left]").forEach(x=>x.classList.remove("active"));b.classList.add("active")};left.appendChild(b)});
 let choices=current.pairs.map(p=>p.right).concat(current.distractors||[]);shuffle(choices);
 choices.forEach((choice,i)=>{const b=document.createElement("button");b.className="matchitem";b.textContent=choice;b.dataset.choice=choice;b.draggable=true;b.ondragstart=e=>e.dataTransfer.setData("text/plain",choice);b.onclick=()=>{if(checked||matchActive===null)return;assign(matchActive,choice)};right.appendChild(b)});
 grid.append(left,right);$("interaction").appendChild(grid);
}
function showFeedback(kind,text){$("feedback").className="feedback "+kind;$("feedback").textContent=text}
function finish(){
 $("quiz").classList.add("hidden");$("done").classList.remove("hidden");
 const attempted=Object.keys(answers).length;
 $("doneText").textContent=`Dương đã hoàn thành ${queue.length} câu trong lượt ôn tập. Hãy chọn làm lượt khác để luyện lại hoặc quay về danh sách bài.`;
}
function normalize(s){return (s||"").toLocaleLowerCase("vi").normalize("NFC").trim().replace(/[.,;:!?]/g,"").replace(/\s+/g," ")}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
updateCount();$("totalStat").textContent=bank.length;
