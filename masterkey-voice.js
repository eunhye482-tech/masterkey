(() => {
  "use strict";
  const synth = window.speechSynthesis;
  let requestId = 0;
  let pendingTimer = null;
  const language = voice => String(voice.lang || "").replace(/_/g, "-").toLowerCase();
  function selectEnglishVoice(voices) {
    const english = voices.filter(v => /^en(?:-|$)/.test(language(v)) && !/korean|한국|ko[-_]kr/i.test(v.name || ""));
    const score = v => {
      const name = String(v.name || "");
      const locale = language(v);
      return (locale === "en-us" ? 100 : locale === "en-gb" ? 70 : 40)
        + (/natural|neural|premium|enhanced/i.test(name) ? 45 : 0)
        + (/google us english|microsoft.*online|samantha|ava|allison|daniel|aria|jenny|guy/i.test(name) ? 20 : 0)
        + (v.localService === false ? 5 : 0);
    };
    return english.sort((a,b) => score(b)-score(a))[0] || null;
  }
  function stopPending() {
    if (pendingTimer !== null) { window.clearTimeout(pendingTimer); pendingTimer = null; }
  }
  window.masterkeySpeak = function(text) {
    const value = String(text || "").trim();
    if (!value) return;
    if (!synth || typeof window.SpeechSynthesisUtterance !== "function") {
      alert("이 브라우저는 영어 음성 재생을 지원하지 않습니다. Chrome 또는 Edge에서 열어 주세요.");
      return;
    }
    const id = ++requestId;
    stopPending();
    synth.cancel();
    const play = (waited = false) => {
      if (id !== requestId) return;
      const voice = selectEnglishVoice(synth.getVoices());
      if (!voice) {
        if (!waited) { pendingTimer = window.setTimeout(() => { pendingTimer = null; play(true); }, 1200); return; }
        alert("영어 음성을 찾을 수 없습니다. Chrome 또는 Edge를 이용하거나 기기의 영어(미국) 음성을 설치한 뒤 다시 눌러 주세요.");
        return;
      }
      const utterance = new window.SpeechSynthesisUtterance(value);
      utterance.voice = voice;
      utterance.lang = voice.lang.replace(/_/g, "-");
      utterance.rate = .9;
      utterance.pitch = 1;
      utterance.onerror = e => {
        if (id === requestId && e.error !== "canceled" && e.error !== "interrupted") {
          alert("영어 음성 재생에 실패했습니다. 브라우저의 영어 음성 설정을 확인해 주세요.");
        }
      };
      synth.speak(utterance);
    };
    play();
  };
  if (synth && typeof synth.getVoices === "function") synth.getVoices();
})();