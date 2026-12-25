let currentLanguage = "english";
let currentGroup = "swara";        // Malayalam only: "swara" | "vyanjana"
let currentIndex = 0;
let currentScreen = "languageScreen";
let currentAudio = null;
let playToken = 0;                 // cancels old audio sequences
let warnedNoMalayalamVoice = false;

/* ---------- helpers ---------- */
function getList() {
  return currentLanguage === "english" ? LESSON_DATA.english : LESSON_DATA.malayalam[currentGroup];
}
function currentItem() { return getList()[currentIndex]; }
function isMalayalam() { return currentLanguage === "malayalam"; }
function langCode() { return isMalayalam() ? "ml-IN" : "en-US"; }

// Word as HTML. For Malayalam the matching letter(s) are shown in red (see "hl" in data.js).
function wordHTML(item) {
  const esc = s => s.replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
  const w = item.word || "", h = item.hl, i = h ? w.indexOf(h) : -1;
  if (i < 0) return esc(w);
  return esc(w.slice(0, i)) + '<span class="hl">' + esc(h) + "</span>" + esc(w.slice(i + h.length));
}

/* ---------- navigation ---------- */
function showScreen(id) {
  document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
  document.getElementById(id).classList.add("active");
  document.body.classList.toggle("tracing", id === "traceScreen");
  if (id !== "traceScreen" && typeof leaveTrace === "function") leaveTrace();
  currentScreen = id;
  window.scrollTo(0, 0);
}
function goHome() { stopSpeech(); showScreen("languageScreen"); }

function chooseLanguage(language) {
  currentLanguage = language;
  if (language === "malayalam") {
    showScreen("groupScreen");
  } else {
    openLevels();
  }
}
function chooseGroup(group) {
  currentGroup = group;
  openLevels();
}
function openLevels() {
  const heading = document.getElementById("languageHeading");
  heading.textContent = isMalayalam()
    ? `മലയാളം · ${MALAYALAM_GROUPS[currentGroup].title}`
    : "English";
  showScreen("levelsScreen");
}
function backFromLevels() {
  showScreen(isMalayalam() ? "groupScreen" : "languageScreen");
}

/* Level 1 -> overview of ALL letters */
function openLevelOne() { openOverview(); }

function openOverview() {
  stopSpeech();
  const ml = isMalayalam();
  document.getElementById("overviewChip").textContent = ml ? MALAYALAM_GROUPS[currentGroup].title : "English";
  document.getElementById("overviewTitle").textContent = ml ? "കേട്ട് പഠിക്കാം" : "Learn and Listen";
  document.getElementById("overviewPrompt").textContent = ml ? "ഒരു അക്ഷരം തൊടൂ" : "Touch a letter to begin";

  const grid = document.getElementById("alphabetGrid");
  grid.innerHTML = "";
  grid.className = "alphabet-grid" + (ml ? " malayalam-grid" : "");
  getList().forEach((item, i) => {
    const tile = document.createElement("button");
    tile.className = "letter-tile tile-color-" + (i % 6);
    tile.setAttribute("aria-label", item.letter);
    tile.textContent = item.small ? item.letter + item.small : item.letter;
    tile.onclick = () => openLesson(i);
    grid.appendChild(tile);
  });
  showScreen("overviewScreen");
}

function openLesson(index) {
  currentIndex = index;
  showScreen("learnScreen");
  renderItem();
  // Speak after a clear user action (the teacher tapped a letter).
  setTimeout(playIntro, 300);
}
function showComingSoon(level) { showToast(`Level ${level} will be added after Level 1.`); }

/* ---------- lesson rendering ---------- */
function renderItem() {
  const item = currentItem();
  const ml = isMalayalam();
  const hasWord = !!item.word;

  document.getElementById("lessonLanguageChip").textContent = ml ? `മലയാളം · ${MALAYALAM_GROUPS[currentGroup].title}` : "English";
  document.getElementById("lessonTitle").textContent = ml ? "കേട്ട് പഠിക്കാം" : "Learn and Listen";
  document.getElementById("lessonPrompt").textContent = hasWord
    ? (ml ? "അക്ഷരവും വാക്കും തൊട്ടു കേൾക്കൂ" : "Touch the letter and the word")
    : (ml ? "അക്ഷരം തൊട്ടു കേൾക്കൂ" : "Touch the letter");
  document.getElementById("lessonSubtext").textContent = ml ? "കേൾക്കൂ, കാണൂ, പഠിക്കൂ." : "Listen, look and learn at your own pace.";

  document.getElementById("capitalLetter").textContent = item.letter;
  const small = document.getElementById("smallLetter");
  small.textContent = item.small || " ";
  small.style.display = item.small ? "block" : "none";
  document.getElementById("letterAudioLabel").textContent = item.letter;
  document.getElementById("capitalLetter").classList.toggle("malayalam-letter", ml);

  // Word card (hidden when the letter has no word)
  document.getElementById("wordCard").style.display = hasWord ? "flex" : "none";
  document.getElementById("learningCards").classList.toggle("single-card", !hasWord);
  document.getElementById("wordName").innerHTML = wordHTML(item);
  document.getElementById("wordAudioLabel").innerHTML = wordHTML(item);
  document.getElementById("pictureEmoji").textContent = item.emoji;

  const img = document.getElementById("wordPicture");
  const emojiEl = document.getElementById("pictureEmoji");
  img.alt = item.word;
  img.style.display = "none";
  // Show the emoji only when there is no picture file to try (no flash while loading)
  emojiEl.style.display = item.image ? "none" : "block";
  if (item.image) {
    // Try an animated file first (assets/<language>/animations/<name>.webp or .gif),
    // then the normal picture, then the emoji.
    const base = item.image.replace(/\.[^.]+$/, "");
    const tries = [
      `assets/${currentLanguage}/animations/${base}.webp`,
      `assets/${currentLanguage}/animations/${base}.gif`,
      `assets/${currentLanguage}/${item.image}`
    ];
    let n = 0;
    const next = () => {
      if (n >= tries.length) { img.style.display = "none"; emojiEl.style.display = "block"; return; }
      img.src = tries[n++];
    };
    img.onload = () => { console.log("PICTURE OK: " + img.src + " (" + img.naturalWidth + "x" + img.naturalHeight + ")"); img.style.display = "block"; emojiEl.style.display = "none"; };
    img.onerror = () => { console.log("PICTURE NOT FOUND: " + img.src); next(); };
    next();
  }

  [currentIndex + 1, currentIndex - 1].forEach(i => {
    const nb = getList()[i];
    if (nb && nb.image) { const pre = new Image(); pre.src = `assets/${currentLanguage}/${nb.image}`; }
  });

  document.getElementById("letterProgress").textContent = `${currentIndex + 1} of ${getList().length}`;
  const prev = document.getElementById("previousButton");
  prev.disabled = currentIndex === 0;
  prev.style.opacity = currentIndex === 0 ? ".45" : "1";
}
function showEmojiFallback(img) {
  img.style.display = "none";
  document.getElementById("pictureEmoji").style.display = "block";
}

/* ---------- gentle animation ---------- */
function animate(id, cls) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.remove(cls);
  void el.offsetWidth;            // restart the animation
  el.classList.add(cls);
  setTimeout(() => el.classList.remove(cls), 900);
}

/* ---------- voice ---------- */
const FEMALE_HINTS = ["female","zira","hazel","susan","samantha","heera","neerja","aria","jenny","sonia","sobhana","swara","kalpana","lekha","veena","karen","tessa","moira","fiona"];
const MALE_HINTS = ["male","david","mark","george","ravi","hemant","midhun","prabhat","james","richard","daniel","alex"];
function voicesFor(lang) {
  if (!("speechSynthesis" in window)) return [];
  const prefix = lang.slice(0, 2).toLowerCase();
  return speechSynthesis.getVoices().filter(v => v.lang.replace("_", "-").toLowerCase().startsWith(prefix));
}
function isFemaleName(v) {
  const n = v.name.toLowerCase();
  if (/\bmale\b/.test(n) && !/female/.test(n)) return false;
  return FEMALE_HINTS.some(h => n.includes(h));
}
function findVoice(lang) {
  const list = voicesFor(lang);
  if (!list.length) return null;
  let saved = null;
  try { saved = localStorage.getItem("voice_" + lang.slice(0, 2)); } catch (e) {}
  if (saved) { const v = list.find(x => x.name === saved); if (v) return v; }
  return list.find(isFemaleName) || list[0];   // female preferred
}

/* ---------- voice settings (teacher) ---------- */
function fillVoiceSelect(selectId, lang) {
  const sel = document.getElementById(selectId);
  sel.innerHTML = "";
  const auto = document.createElement("option");
  auto.value = ""; auto.textContent = "Automatic (female preferred)";
  sel.appendChild(auto);
  voicesFor(lang).forEach(v => {
    const o = document.createElement("option");
    o.value = v.name; o.textContent = v.name + (isFemaleName(v) ? "  ♀" : "");
    sel.appendChild(o);
  });
  let saved = ""; try { saved = localStorage.getItem("voice_" + lang.slice(0, 2)) || ""; } catch (e) {}
  sel.value = saved;
  sel.onchange = () => { try { localStorage.setItem("voice_" + lang.slice(0, 2), sel.value); } catch (e) {} };
}
function openVoiceSettings() {
  fillVoiceSelect("voiceEn", "en-US");
  fillVoiceSelect("voiceMl", "ml-IN");
  document.getElementById("voiceHint").textContent = voicesFor("ml-IN").length
    ? "" : "No Malayalam voice is installed on this computer (see README), or use recorded audio files.";
  document.getElementById("voiceModal").classList.add("show");
}
function closeVoiceSettings() { document.getElementById("voiceModal").classList.remove("show"); }
function testVoice(which) {
  stopSpeech();
  if (which === "en") speakTTS("A for Apple", "en-US"); else speakTTS("അ. അമ്മ", "ml-IN");
}

// Speak with the computer's text-to-speech voice. Resolves when finished.
function speakTTS(text, lang) {
  return new Promise(resolve => {
    if (!("speechSynthesis" in window)) {
      showToast("Audio is not supported in this window.");
      return resolve();
    }
    const voice = findVoice(lang);
    if (lang.startsWith("ml") && !voice && !warnedNoMalayalamVoice) {
      warnedNoMalayalamVoice = true;
      showToast("Malayalam voice not found on this computer. See README (Malayalam voice).");
    }
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang;
    u.rate = 0.78;
    u.pitch = 1.05;
    if (voice) u.voice = voice;
    let done = false;
    const finish = () => { if (!done) { done = true; resolve(); } };
    u.onend = finish;
    u.onerror = finish;
    setTimeout(finish, 9000); // safety net
    speechSynthesis.speak(u);
  });
}

// Play a recorded file; if it does not exist, use text-to-speech instead.
function playRecorded(path, fallbackText, lang) {
  return new Promise(resolve => {
    let handled = false;
    const useTTS = () => { if (!handled) { handled = true; speakTTS(fallbackText, lang).then(resolve); } };
    const audio = new Audio(path);
    currentAudio = audio;
    audio.onended = () => { if (!handled) { handled = true; resolve(); } };
    audio.onerror = useTTS;
    audio.play().catch(useTTS);
  });
}

// kind: "letter" | "word"
function sayItem(item, kind) {
  const text = kind === "letter" ? item.letter : item.word;
  if (!text) return Promise.resolve();
  const path = `assets/audio/${currentLanguage}/${item.id}-${kind}.mp3`;
  return playRecorded(path, text, langCode());
}

function stopSpeech() {
  playToken++;
  if (currentAudio) { currentAudio.pause(); currentAudio = null; }
  if ("speechSynthesis" in window) speechSynthesis.cancel();
}
function speakCurrentLetter() { stopSpeech(); animate("capitalLetter", "pop"); sayItem(currentItem(), "letter"); }
function speakCurrentWord()   { stopSpeech(); animate("pictureWrap", "bounce"); sayItem(currentItem(), "word"); }

async function playIntro() {
  stopSpeech();
  const token = playToken;
  const item = currentItem();
  animate("capitalLetter", "pop");
  await sayItem(item, "letter");
  if (token !== playToken || !item.word) return;
  await new Promise(r => setTimeout(r, 250));
  if (token !== playToken) return;
  animate("pictureWrap", "bounce");
  await sayItem(item, "word");
}

/* ---------- next / previous ---------- */
function nextItem() {
  if (currentIndex < getList().length - 1) {
    currentIndex++;
    renderItem();
    playIntro();
  } else {
    showToast("Wonderful! You completed this alphabet set. 🎉");
    stopSpeech();
    speakTTS(isMalayalam() ? "വളരെ നന്നായി! അക്ഷരങ്ങൾ പഠിച്ചു." : "Wonderful! You completed the alphabet set.", langCode());
  }
}
function previousItem() {
  if (currentIndex > 0) {
    currentIndex--;
    renderItem();
    playIntro();
  }
}

/* ---------- toast ---------- */
let toastTimer;
function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 3200);
}

window.addEventListener("beforeunload", stopSpeech);
if ("speechSynthesis" in window) speechSynthesis.onvoiceschanged = () => speechSynthesis.getVoices();
