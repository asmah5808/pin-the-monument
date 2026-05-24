const locations = [
  { name: "Funan", x: 614, y: 409, labelX: 590, labelY: 385 },
  { name: "Champa", x: 632, y: 158, labelX: 655, labelY: 166 },
  { name: "Kedah Tua", x: 369, y: 464, labelX: 251, labelY: 466 },
  { name: "Chih-Tu", x: 428, y: 499, labelX: 444, labelY: 507 },
  { name: "Gangga Nagara", x: 430, y: 533, labelX: 446, labelY: 541 },
  { name: "Srivijaya", x: 473, y: 723, labelX: 489, labelY: 731 },
  { name: "Mataram", x: 792, y: 790, labelX: 815, labelY: 798 },
  { name: "Santubong", x: 991, y: 617, labelX: 1015, labelY: 644 },
  { name: "Majapahit", x: 900, y: 824, labelX: 922, labelY: 858 },
  { name: "Beruas", x: 431, y: 566, labelX: 449, labelY: 574 }
];

const rounds = [
  { monument: "Tapak Bandar Oc-Eo", answer: "Funan", image: "assets/tapak-bandar-oc-eo.png" },
  { monument: "Candi Po Nagar", answer: "Champa", image: "assets/candi-po-nagar.png" },
  { monument: "Candi Bukit Batu Pahat di Lembah Bujang", answer: "Kedah Tua", image: "assets/candi-bukit-batu-pahat.png" },
  { monument: "Candi Muara Jambi", answer: "Srivijaya", image: "assets/candi-muara-jambi.png" },
  { monument: "Candi Prambanan", answer: "Mataram", image: "assets/candi-prambanan.png" },
  { monument: "Gapura Bajang Ratu", answer: "Majapahit", image: "assets/gapura-bajang-ratu.png" }
];

let currentRound = 0;
let score = 0;
let answered = false;
let soundOn = true;
let malayVoice = null;

const pinsGroup = document.querySelector("#pins");
const monumentName = document.querySelector("#monumentName");
const monumentArt = document.querySelector("#monumentArt");
const scoreText = document.querySelector("#score");
const progressText = document.querySelector("#progress");
const message = document.querySelector("#message");
const nextButton = document.querySelector("#nextButton");
const soundToggle = document.querySelector("#soundToggle");

function createPins() {
  locations.forEach((loc, index) => {
    const group = document.createElementNS("http://www.w3.org/2000/svg", "g");
    group.classList.add("pin-hit");
    group.dataset.name = loc.name;
    group.setAttribute("tabindex", "0");
    group.setAttribute("role", "button");
    group.setAttribute("aria-label", `Pin ${loc.name}`);
    group.style.transformOrigin = `${loc.x}px ${loc.y}px`;

    const target = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    target.classList.add("pin-target");
    target.setAttribute("cx", loc.x);
    target.setAttribute("cy", loc.y);
    target.setAttribute("r", 36);

    const ring = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    ring.classList.add("pin-ring");
    ring.setAttribute("cx", loc.x);
    ring.setAttribute("cy", loc.y);
    ring.setAttribute("r", 18);

    const dot = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    dot.classList.add("pin-dot");
    dot.setAttribute("cx", loc.x);
    dot.setAttribute("cy", loc.y);
    dot.setAttribute("r", 10);

    const label = document.createElementNS("http://www.w3.org/2000/svg", "text");
    label.classList.add("pin-label");
    label.setAttribute("x", loc.labelX ?? loc.x + 20);
    label.setAttribute("y", loc.labelY ?? loc.y - 20);
    label.textContent = loc.name;

    group.append(target, ring, dot, label);
    group.addEventListener("click", () => choosePin(loc.name, group));
    group.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        choosePin(loc.name, group);
      }
    });
    ring.style.animationDelay = `${index * .12}s`;
    dot.style.animationDelay = `${index * .12}s`;
    pinsGroup.appendChild(group);
  });
}

function choosePin(name, group) {
  if (answered) return;

  const round = rounds[currentRound];
  const isCorrect = name === round.answer;
  group.classList.add(isCorrect ? "correct" : "wrong");
  message.className = `message ${isCorrect ? "correct" : "wrong"}`;

  if (isCorrect) {
    score += 10;
    answered = true;
    scoreText.textContent = score;
    message.textContent = "Betul! Tahniah!";
    speak("Tahniah, jawapan betul!");
  } else {
    message.textContent = "Cuba lagi";
    speak("Cuba lagi, cuba pilih lokasi lain.");
    setTimeout(() => group.classList.remove("wrong"), 650);
  }
}

function nextRound() {
  if (currentRound < rounds.length - 1) {
    currentRound += 1;
    renderRound();
    return;
  }

  currentRound = 0;
  score = 0;
  renderRound();
}

function renderRound() {
  const round = rounds[currentRound];
  answered = false;
  monumentName.textContent = round.monument;
  monumentArt.innerHTML = round.image
    ? `<img class="monument-photo" src="${round.image}" alt="${round.monument}">`
    : monumentSvg(round.type);
  scoreText.textContent = score;
  progressText.textContent = `${currentRound + 1} / ${rounds.length}`;
  message.className = "message";
  message.textContent = currentRound === 0 && score === 0 ? "Pilih pin pada peta." : "Soalan baharu.";
  document.querySelectorAll(".pin-hit").forEach(pin => pin.classList.remove("correct", "wrong"));
  nextButton.textContent = currentRound === rounds.length - 1 ? "Main semula" : "Seterusnya";
}

function speak(text) {
  if (!soundOn) return;

  if ("speechSynthesis" in window) {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "ms-MY";
    utterance.voice = getMalayVoice();
    utterance.rate = .95;
    utterance.pitch = 1.08;
    window.speechSynthesis.speak(utterance);
    return;
  }

  const context = new (window.AudioContext || window.webkitAudioContext)();
  const osc = context.createOscillator();
  const gain = context.createGain();
  osc.connect(gain);
  gain.connect(context.destination);
  osc.frequency.value = text.includes("Betul") ? 660 : 220;
  gain.gain.setValueAtTime(.08, context.currentTime);
  gain.gain.exponentialRampToValueAtTime(.001, context.currentTime + .28);
  osc.start();
  osc.stop(context.currentTime + .3);
}

function getMalayVoice() {
  if (malayVoice) return malayVoice;

  const voices = window.speechSynthesis.getVoices();
  malayVoice = voices.find(voice => voice.lang.toLowerCase() === "ms-my")
    || voices.find(voice => voice.lang.toLowerCase().startsWith("ms"))
    || voices.find(voice => /malay|melayu|malaysia|bahasa melayu/i.test(`${voice.name} ${voice.lang}`))
    || voices.find(voice => voice.lang.toLowerCase() === "id-id")
    || null;

  return malayVoice;
}

if ("speechSynthesis" in window) {
  window.speechSynthesis.onvoiceschanged = () => {
    malayVoice = null;
    getMalayVoice();
  };
  getMalayVoice();
}

function monumentSvg(type) {
  const common = `
    <defs>
      <linearGradient id="goldFill" x1="0" x2="1" y1="0" y2="1">
        <stop offset="0%" stop-color="#fff0aa"/>
        <stop offset="54%" stop-color="#d79635"/>
        <stop offset="100%" stop-color="#7c4219"/>
      </linearGradient>
      <linearGradient id="shadowFill" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0%" stop-color="#6d3c1c"/>
        <stop offset="100%" stop-color="#2d170b"/>
      </linearGradient>
    </defs>
    <rect x="32" y="210" width="196" height="22" rx="8" fill="#3a1d0d" opacity=".88"/>
  `;

  const drawings = {
    city: `
      <path d="M58 204h148l-14-72H72Z" fill="url(#goldFill)" stroke="#2d170b" stroke-width="5"/>
      <path d="M84 132V86h38v46M144 132V72h40v60" fill="url(#goldFill)" stroke="#2d170b" stroke-width="5"/>
      <path d="M67 102h146M74 160h128" stroke="#fff0aa" stroke-width="6" opacity=".7"/>
      <circle cx="111" cy="164" r="10" fill="url(#shadowFill)"/>
      <circle cx="160" cy="164" r="10" fill="url(#shadowFill)"/>
    `,
    tower: `
      <path d="M124 42 88 96h72Z" fill="url(#goldFill)" stroke="#2d170b" stroke-width="5"/>
      <path d="M84 96h80l-10 106H94Z" fill="url(#goldFill)" stroke="#2d170b" stroke-width="5"/>
      <path d="M72 202h104v20H72Z" fill="url(#goldFill)" stroke="#2d170b" stroke-width="5"/>
      <path d="M107 137h34v65h-34Z" fill="url(#shadowFill)"/>
      <path d="M98 112h52M94 130h60" stroke="#fff0aa" stroke-width="5" opacity=".72"/>
    `,
    temple: `
      <path d="M54 196h148v28H54Z" fill="url(#goldFill)" stroke="#2d170b" stroke-width="5"/>
      <path d="M70 160h116v36H70Z" fill="url(#goldFill)" stroke="#2d170b" stroke-width="5"/>
      <path d="M91 118h74l20 42H70Z" fill="url(#goldFill)" stroke="#2d170b" stroke-width="5"/>
      <path d="M128 62 92 118h72Z" fill="url(#goldFill)" stroke="#2d170b" stroke-width="5"/>
      <path d="M111 164h34v32h-34Z" fill="url(#shadowFill)"/>
    `,
    stupa: `
      <ellipse cx="128" cy="198" rx="80" ry="24" fill="url(#goldFill)" stroke="#2d170b" stroke-width="5"/>
      <path d="M72 194c8-64 104-64 112 0Z" fill="url(#goldFill)" stroke="#2d170b" stroke-width="5"/>
      <path d="M96 132c6-42 58-42 64 0Z" fill="url(#goldFill)" stroke="#2d170b" stroke-width="5"/>
      <path d="M128 54 108 100h40Z" fill="url(#goldFill)" stroke="#2d170b" stroke-width="5"/>
      <path d="M128 34v30" stroke="#fff0aa" stroke-width="6" stroke-linecap="round"/>
    `,
    spire: `
      <path d="M128 30 96 104h64Z" fill="url(#goldFill)" stroke="#2d170b" stroke-width="5"/>
      <path d="M82 104h92l-13 96H95Z" fill="url(#goldFill)" stroke="#2d170b" stroke-width="5"/>
      <path d="M55 202h146v24H55Z" fill="url(#goldFill)" stroke="#2d170b" stroke-width="5"/>
      <path d="M58 130 32 202h55l8-72Z" fill="url(#goldFill)" stroke="#2d170b" stroke-width="5"/>
      <path d="M198 130 224 202h-55l-8-72Z" fill="url(#goldFill)" stroke="#2d170b" stroke-width="5"/>
      <path d="M114 148h28v52h-28Z" fill="url(#shadowFill)"/>
    `,
    gate: `
      <path d="M64 72h128l-12 132H76Z" fill="url(#goldFill)" stroke="#2d170b" stroke-width="5"/>
      <path d="M128 42 82 72h92Z" fill="url(#goldFill)" stroke="#2d170b" stroke-width="5"/>
      <path d="M104 144c0-34 48-34 48 0v60h-48Z" fill="url(#shadowFill)"/>
      <path d="M78 96h100M74 120h108" stroke="#fff0aa" stroke-width="5" opacity=".72"/>
      <path d="M54 204h148v20H54Z" fill="url(#goldFill)" stroke="#2d170b" stroke-width="5"/>
    `
  };

  return `<svg viewBox="0 0 256 256" aria-hidden="true">${common}${drawings[type]}</svg>`;
}

nextButton.addEventListener("click", nextRound);
soundToggle.addEventListener("click", () => {
  soundOn = !soundOn;
  soundToggle.classList.toggle("muted", !soundOn);
  soundToggle.querySelector("span").textContent = soundOn ? "ON" : "OFF";
});

createPins();
renderRound();
