// "داخل اللوحة": طبقات لوحة 60% مرسومة بالكود، تنفك مع التمرير أو شريط التحكم
(function () {
  const board = document.getElementById("board");
  const list = document.getElementById("layers");
  const slider = document.getElementById("explode");

  // عرض كل زر في كل صف (مجموع الصف 15 وحدة)
  const ROWS = [
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2],
    [1.5, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.5],
    [1.75, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.25],
    [2.25, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.75],
    [1.25, 1.25, 1.25, 6.25, 1.25, 1.25, 1.25, 1.25],
  ];
  const KEYS = ROWS.flatMap((row, y) => {
    let x = 0;
    return row.map((w, i) => {
      const key = { x, y, w, edge: i === 0 || i === row.length - 1 || y === 4 };
      x += w;
      return key;
    });
  });

  const rect = (x, y, w, height, fill, radius = .12) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${height}" rx="${radius}" fill="${fill}"/>`;
  const draw = each => KEYS.map(each).join("");
  const center = key => key.x + key.w / 2;

  // من الأسفل إلى الأعلى
  const LAYERS = [
    {
      name: "الهيكل", note: "القاعدة اللي تحمل كل شي", color: "#23242b",
      art: rect(-.4, -.4, 15.8, 5.8, "#23242b", .35) + rect(-.05, -.05, 15.1, 5.1, "#121318", .2),
    },
    {
      name: "اللوحة الإلكترونية", note: "حساسات تقرأ بعد المغناطيس", color: "#14256f",
      art: rect(-.2, -.2, 15.4, 5.4, "#14256f", .2)
        + [0, 1, 2, 3, 4].map(y => `<path d="M0 ${y + .82}H15" stroke="#e8b84b" stroke-width=".035" fill="none"/>`).join("")
        + draw(key => rect(center(key) - .16, key.y + .34, .32, .32, "#0b0d12", .04)
          + `<circle cx="${center(key) + .28}" cy="${key.y + .5}" r=".06" fill="#e8b84b"/>`),
    },
    {
      name: "لوح التثبيت", note: "يمسك السويتشات بمكانها", color: "#8d939e",
      art: `<path fill="#8d939e" fill-rule="evenodd" d="M-.2 -.2H15.2V5.2H-.2Z${KEYS.map(k => `M${center(k) - .34} ${k.y + .16}h.68v.68h-.68Z`).join("")}"/>`,
    },
    {
      name: "السويتشات المغناطيسية", note: "بدون تلامس معدني", color: "#e0188a",
      art: draw(key => rect(center(key) - .36, key.y + .14, .72, .72, "#e9eaf0", .1)
        + `<path d="M${center(key) - .18} ${key.y + .5}h.36M${center(key)} ${key.y + .32}v.36" stroke="#e0188a" stroke-width=".13"/>`),
    },
    {
      name: "الأزرار", note: "اللي تلمسه أصابعك", color: "#f1efea",
      art: draw((key, i) => {
        const [face, side] = i === 0 ? ["#ff3326", "#b21e15"] : key.edge ? ["#2b2d35", "#15161a"] : ["#f1efea", "#b9b6ad"];
        return rect(key.x + .05, key.y + .05, key.w - .1, .9, side, .16) + rect(key.x + .12, key.y + .08, key.w - .24, .74, face, .14);
      }),
    },
  ];

  board.innerHTML = LAYERS.map((layer, i) =>
    `<svg class="layer" style="--i:${i - 2}" viewBox="-.4 -.4 15.8 5.8">${layer.art}</svg>`).join("");

  function focusLayer(index) {
    [...board.children].forEach((el, i) => el.classList.toggle("dim", index !== null && i !== index));
    for (const button of list.querySelectorAll("button")) {
      button.setAttribute("aria-pressed", String(Number(button.dataset.layer) === index));
    }
  }

  // القائمة بنفس ترتيب ما تشوفه العين: الأزرار أولاً
  list.append(...LAYERS.map((layer, i) => h("li", {},
    h("button", {
      type: "button", "data-layer": i, "aria-pressed": "false",
      onclick: () => focusLayer(i), onpointerenter: () => focusLayer(i), onfocus: () => focusLayer(i),
    },
      h("i", { style: `background:${layer.color}` }),
      h("span", {}, h("strong", {}, layer.name), h("small", {}, layer.note)),
    ))).reverse());
  list.addEventListener("pointerleave", () => focusLayer(null));

  const open = value => board.style.setProperty("--open", value / 100);

  // التمرير يفك الطبقات إلى أن يلمس المستخدم الشريط
  let manual = false;
  function onScroll() {
    if (manual) return;
    const top = board.parentElement.getBoundingClientRect().top;
    slider.value = Math.round(Math.min(Math.max((innerHeight - top) / (innerHeight * .8), 0), 1) * 100);
    open(slider.value);
  }
  slider.addEventListener("input", () => { manual = true; open(slider.value); });
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();
})();
