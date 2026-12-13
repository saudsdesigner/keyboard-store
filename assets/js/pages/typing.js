// قسم "جرّب الكتابة": لوحة على الشاشة تضيء مع ضغطاتك
(function () {
  const letters = chars => chars.split("").map(c => ["Key" + c, c]);
  // كل زر: [رمز لوحة المفاتيح، النص، العرض، غامق]
  const ROWS = [
    [["Escape", "Esc", 1, true], ...letters("QWERTYUIOP"), ["Backspace", "⌫", 1.5, true]],
    [["Tab", "Tab", 1.4], ...letters("ASDFGHJKL"), ["Enter", "Enter", 2.1, true]],
    [["ShiftLeft", "Shift", 2], ...letters("ZXCVBNM"), ["Comma", ","], ["Period", "."], ["ShiftRight", "Shift", 1.6]],
    [["ControlLeft", "Ctrl", 1.6], ["AltLeft", "Alt", 1.3], ["Space", "Space", 7], ["AltRight", "Alt", 1.3], ["ControlRight", "Ctrl", 1.6]],
  ];

  const deck = document.getElementById("keys");
  const soundButton = document.getElementById("sound");
  const keys = new Map();
  let audio = null;
  let deckVisible = false;

  // صوت نقرة قصير يُولَّد بالمتصفح بدون ملفات صوت
  function playClick() {
    if (!audio) return;
    const buffer = audio.createBuffer(1, audio.sampleRate * 0.04, audio.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (data.length / 8));
    const source = audio.createBufferSource();
    const filter = audio.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 1800 + Math.random() * 500;
    source.buffer = buffer;
    source.connect(filter).connect(audio.destination);
    source.start();
  }

  function press(code) {
    const key = keys.get(code);
    if (!key) return;
    key.classList.add("on");
    playClick();
    setTimeout(() => key.classList.remove("on"), 140);
  }

  function createKey([code, label, width = 1, dark = false]) {
    const key = h("button", {
      class: dark ? "key black" : "key", type: "button", tabindex: "-1",
      style: `--w:${width}`, onpointerdown: () => press(code),
    }, label);
    keys.set(code, key);
    return key;
  }

  deck.append(...ROWS.map(row => h("div", { class: "key-row" }, row.map(createKey))));

  new IntersectionObserver(([entry]) => { deckVisible = entry.isIntersecting; }).observe(deck);

  addEventListener("keydown", e => {
    if (!deckVisible || e.target.closest?.("input, textarea, dialog")) return;
    if (e.code === "Space" && e.target === document.body) e.preventDefault(); // المسافة ما تنزّل الصفحة وأنت تجرّب
    if (!e.repeat) press(e.code);
  });

  // ألوان اللوحة: [الاسم، زر، ظل الزر، حرف، زر جانبي، ظله، حرفه، الهيكل]
  const WAYS = [
    ["كلاسيك", "#f1efea", "#c9c6be", "#16171a", "#202125", "#000000", "#ffffff", "#9ba3ad"],
    ["ليلي", "#32353f", "#1d1f26", "#ffffff", "#17181d", "#000000", "#ff6aa8", "#4a4e59"],
    ["كرز", "#f6efe6", "#cfc3b2", "#8c0f22", "#c8102e", "#7d0a1c", "#ffffff", "#26262b"],
    ["محيط", "#dfe7ff", "#a9b8e8", "#10206b", "#2a4bff", "#172c9e", "#ffffff", "#1a2250"],
    ["توت", "#ffe0ee", "#e9aac8", "#7a0b4c", "#e0188a", "#930f5a", "#ffffff", "#f1efea"],
  ];
  const VARS = ["--cap", "--cap-side", "--cap-ink", "--mod", "--mod-side", "--mod-ink", "--case"];
  const board = document.getElementById("deck");
  const ways = document.getElementById("ways");

  function paint(index) {
    const [, ...colors] = WAYS[index];
    VARS.forEach((name, i) => board.style.setProperty(name, colors[i]));
    [...ways.children].forEach((button, i) => button.setAttribute("aria-pressed", String(i === index)));
    localStorage.setItem("kb-colorway", index);
  }

  ways.append(...WAYS.map(([name, cap, , , mod], i) =>
    h("button", { type: "button", class: "way", onclick: () => paint(i) },
      h("i", { style: `background:linear-gradient(135deg, ${cap} 50%, ${mod} 50%)` }), name)));
  paint(WAYS[Number(localStorage.getItem("kb-colorway"))] ? Number(localStorage.getItem("kb-colorway")) : 0);

  soundButton.addEventListener("click", () => {
    const on = !audio;
    if (on) audio = new AudioContext();
    else { audio.close(); audio = null; }
    soundButton.setAttribute("aria-pressed", String(on));
    soundButton.textContent = on ? "إيقاف صوت النقر" : "تشغيل صوت النقر";
  });
})();
