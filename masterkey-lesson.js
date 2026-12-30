(() => {
  "use strict";
  const lesson = window.masterLesson;
  const area = document.getElementById("display-area");
  const nav = document.getElementById("nav-area");
  const header = document.getElementById("header-title");
  const next = document.getElementById("main-next-btn");
  const prev = document.getElementById("main-prev-btn");
  const prepositions = new Set("in on at by for from of with to into onto upon about above across after against along among around as before behind below beneath beside between beyond during except inside near off outside over past since through throughout under underneath until up within without".split(" "));
  let mode = 0, current = 0;
  function el(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function activate(node, fn) {
    node.addEventListener("click",fn);
    if (node.tagName !== "BUTTON") {
      node.tabIndex = 0; node.setAttribute("role","button");
      node.addEventListener("keydown",event=>{if(event.key==="Enter"||event.key===" "){event.preventDefault();fn();}});
    }
  }
  function button(cls,text,fn) {
    const node = el("button",cls,text);node.type="button";activate(node,fn);return node;
  }
  function speak(text) {
    if (!("speechSynthesis" in window) || !("SpeechSynthesisUtterance" in window)) {
      alert("이 브라우저에서는 음성 재생을 지원하지 않습니다.");return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-US";utterance.rate=.9;
    window.speechSynthesis.speak(utterance);
  }
  function start(step) {mode=step;current=0;render();}
  function fillVoca(voca) {
    const grid=el("div","voca-grid");
    for(let i=0;i<10;i++) {
      if(voca[i]) {
        const p=voca[i].indexOf(":");
        const english=voca[i].slice(0,p), korean=voca[i].slice(p+1);
        const entry=button("voca-item",english,()=>{
          const flipped=entry.classList.toggle("revealed");
          entry.textContent=flipped?korean:english;
          entry.setAttribute("aria-pressed",String(flipped));
        });
        entry.setAttribute("aria-pressed","false");grid.append(entry);
      } else {
        const fruit=el("div","voca-item",mode===2?"🍌":"🍇");
        fruit.style.color=mode===2?"#FFD600":"#9C27B0";
        fruit.style.cursor="default";
        grid.append(fruit);
      }
    }
    area.append(grid);
  }
  function fillBlanks(sentence) {
    const blanks=el("div","blank-area");
    sentence.split(/\s+/).forEach(word=>{
      const node=el("span","word-blank",word);
      const cleaned=word.toLowerCase().replace(/[^a-z]/g,"");
      const reveal=()=>{node.classList.add("revealed");node.style.borderBottomColor="transparent";node.setAttribute("aria-label",word);};
      if(prepositions.has(cleaned))reveal();
      else node.setAttribute("aria-label","빈칸 정답 듣기");
      activate(node,()=>{reveal();speak(word.replace(/[.,'"]/g,""));});
      blanks.append(node);
    });area.append(blanks);
  }
  function check(label,text) {
    const box=el("div","trans-content",text);box.style.display="none";
    const btn=button("btn-check",label,()=>{
      const show=box.style.display!=="block";box.style.display=show?"block":"none";
      btn.setAttribute("aria-expanded",String(show));
    });
    btn.setAttribute("aria-expanded","false");area.append(btn,box);
  }
  function intro() {
    header.textContent="English Master #"+lesson.number;
    nav.classList.add("hidden");
    const main=el("div","main-title-card");main.append(el("h1","",lesson.title),el("p","",lesson.label));
    const summary=el("div","intro-summary");
    ["서론","본론","결론"].forEach((label,i)=>{
      const paragraph=el("p");paragraph.append(el("b","","📍 "+label+": "),document.createTextNode(lesson.summary[i]));summary.append(paragraph);
    });
    const topic=el("div","intro-topic");topic.append(el("span","topic-kor","주제: "+lesson.topic),el("span","topic-eng","Topic: "+lesson.topicEn));
    const step2=button("btn-next","STEP 2: 문장 학습 시작 ▶",()=>start(2));
    const step3=button("btn-next","STEP 3: 영작 연습 시작 ▶",()=>start(3));step3.style.marginTop="10px";step3.style.background="#9C27B0";
    const source=el("div","source-note");
    const a=el("a","","원본 시험지");a.href=lesson.source;a.target="_blank";a.rel="noopener";
    const b=el("a","","공식 해설");b.href=lesson.answerSource;b.target="_blank";b.rel="noopener";
    source.append(a,document.createTextNode(" · "),b);
    area.append(main,summary,topic,step2,step3,source);
  }
  function render() {
    area.replaceChildren();
    if(mode===0) {intro();return;}
    header.textContent="STEP "+mode+". "+(mode===2?"문장 학습":"영작 연습")+" ("+(current+1)+"/"+lesson.data.length+")";
    nav.classList.remove("hidden");
    next.textContent=current===lesson.data.length-1?"FINISH":"NEXT";
    const item=lesson.data[current];
    if(mode===2) {
      const sentence=el("div","sentence-box",item.en);activate(sentence,()=>speak(item.en));
      area.append(sentence);fillVoca(item.voca);check("해석 확인하기",item.ko);
    } else {
      area.append(el("div","kor-box",item.ko));fillBlanks(item.en);fillVoca(item.voca);check("정답 확인하기",item.en);
    }
  }
  next.addEventListener("click",()=>{if(current<lesson.data.length-1)current++;else mode=0;render();});
  prev.addEventListener("click",()=>{if(current>0)current--;else mode=0;render();});
  render();
})();
