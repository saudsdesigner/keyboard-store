// الرئيسية: الواجهة، اختيار الحجم، المنتجات، نموذج التواصل
(function () {
  const grid = document.getElementById("grid");
  const sizes = document.getElementById("sizes");
  const ALL = "الكل";
  const HERO_PRODUCT = 8;
  const FEATURED = [3, 1]; // أصحاب البطاقات الكبيرة
  const BESIDE_SECOND = 10; // يظهر جنب البطاقة الكبيرة الثانية

  const SIZE_NOTES = {
    "60%": "بدون أسهم ولا صف F",
    "65%": "صغيرة ومعها الأسهم",
    "75%": "أسهم وصف F",
    "TKL": "بدون لوحة الأرقام",
    "كاملة": "كل الأزرار",
  };

  // مخطط مصغر للوحة: كل مجموعة أزرار [بداية x، بداية y، أعمدة، صفوف] بنفس المقياس لكل الأحجام
  const MAIN = [0, 1.4, 14, 5];
  const F_ROW = [0, 0, 14, 1];
  const NAV = [14.6, 1.4, 3, 2];
  const ARROWS = [[15.6, 4.4, 1, 1], [14.6, 5.4, 3, 1]];
  const NUMPAD = [18.2, 1.4, 4, 5];
  const DIAGRAMS = {
    "60%": [MAIN],
    "65%": [MAIN, [14, 1.4, 1, 3], [13.999, 4.4, 1, 1], [14, 5.4, 1, 1], [15, 5.4, 1, 1], [13, 5.4, 1, 1]],
    "75%": [MAIN, F_ROW, [14, 1.4, 1, 3], [14, 4.4, 1, 1], [14, 5.4, 1, 1], [15, 5.4, 1, 1], [13, 5.4, 1, 1]],
    "TKL": [MAIN, F_ROW, NAV, ...ARROWS],
    "كاملة": [MAIN, F_ROW, NAV, ...ARROWS, NUMPAD],
  };

  function diagram(size) {
    const keys = (DIAGRAMS[size] || [MAIN]).flatMap(([x, y, cols, rows]) =>
      Array.from({ length: cols * rows }, (_, i) =>
        `<rect x="${x + (i % cols)}" y="${y + Math.floor(i / cols)}" width=".82" height=".82" rx=".18"/>`));
    const box = h("span");
    box.innerHTML = `<svg viewBox="0 0 22.2 6.4" preserveAspectRatio="xMaxYMid meet" aria-hidden="true">${keys.join("")}</svg>`;
    return box.firstChild;
  }

  const card = (product, feature) => h("article", { class: feature ? "product feature" : "product" },
    productImage(product),
    h("button", { class: "peek", type: "button", "aria-label": `تفاصيل ${product.name}`, onclick: () => openQuick(product) }),
    h("span", { class: "price price-tag" }, money(product.price)),
    h("div", { class: "info" },
      h("div", {},
        h("h3", {}, product.name),
        h("p", { class: "spec" }, `سويتش ${product.switch}، حجم ${product.layout}`),
      ),
      h("button", { class: "add", type: "button", "aria-label": `إضافة ${product.name} إلى السلة`, onclick: e => add(product.id, e.target.closest("article").querySelector("img")) }, "+"),
    ),
  );

  function add(id, image, qty = 1) {
    changeQty(id, qty);
    flyToCart(image);
    toast("أضيفت إلى السلة");
  }

  // نافذة التفاصيل: لها رابط (#p-3) وزر الرجوع في المتصفح يقفلها
  const quick = h("dialog", { class: "quick", "aria-label": "تفاصيل المنتج", onclick: e => { if (e.target === quick) shut(); } });
  document.body.append(quick);

  function openQuick(product, push = true) {
    let qty = 1;
    const count = h("span", {}, "1");
    const total = h("span", { class: "price" }, money(product.price));
    const step = delta => {
      qty = Math.min(Math.max(qty + delta, 1), MAX_QTY);
      count.textContent = qty;
      total.replaceChildren(money(product.price * qty));
    };
    const image = productImage(product);
    const fact = (label, value) => h("div", {}, h("dt", {}, label), h("dd", {}, value));

    quick.replaceChildren(
      h("div", { class: "quick-art" }, image),
      h("div", { class: "quick-info" },
        h("button", { class: "quick-close", type: "button", "aria-label": "إغلاق", onclick: shut }, "✕"),
        h("h2", {}, product.name),
        diagram(product.layout),
        h("dl", {},
          fact("الحجم", `${product.layout}، ${SIZE_NOTES[product.layout] || ""}`),
          fact("السويتش", product.switch),
          fact("الدفع", "عند الاستلام"),
        ),
        h("div", { class: "quick-buy" },
          h("div", { class: "qty" },
            h("button", { type: "button", "aria-label": "زيادة", onclick: () => step(1) }, "+"),
            count,
            h("button", { type: "button", "aria-label": "إنقاص", onclick: () => step(-1) }, "−"),
          ),
          total,
        ),
        h("button", { class: "btn block enter", type: "button", onclick: () => {
          const source = [...grid.querySelectorAll("img")].find(img => img.alt === product.name);
          shut();
          add(product.id, source, qty);
        } }, "أضف إلى السلة"),
      ),
    );
    if (push) history.pushState({ quick: product.id }, "", `#p-${product.id}`);
    quick.showModal();
  }

  // الإغلاق يرجع خطوة في السجل، عشان زر الرجوع في المتصفح ما يتعلّق
  function shut() {
    if (!quick.open) return;
    quick.close();
    if (history.state?.quick) history.back();
    else history.replaceState(null, "", location.pathname + location.search);
  }
  quick.addEventListener("cancel", e => { e.preventDefault(); shut(); }); // زر Esc
  addEventListener("popstate", () => {
    const id = history.state?.quick;
    if (!id) return quick.close();
    getProducts().then(list => {
      const product = list.find(p => p.id === id);
      if (product && !quick.open) openQuick(product, false);
    });
  });

  getProducts().then(products => {
    document.getElementById("board-count").textContent = products.length;
    const hero = products.find(p => p.id === HERO_PRODUCT);
    if (hero) {
      document.getElementById("hero-name").textContent = hero.name;
      document.getElementById("hero-price").replaceChildren(money(hero.price));
    }
    const show = size => {
      const list = products.filter(p => size === ALL || p.layout === size);
      // البطاقات الكبيرة تظهر في عرض الكل فقط
      let ordered = list;
      if (size === ALL) {
        const [first, second] = FEATURED.map(id => list.find(p => p.id === id));
        const rest = list.filter(p => !FEATURED.includes(p.id))
          .sort((a, b) => (b.id === BESIDE_SECOND) - (a.id === BESIDE_SECOND));
        const twin = rest.shift();
        rest.splice(4, 0, twin);
        ordered = [first, ...rest.slice(0, 4), second, ...rest.slice(4)].filter(Boolean);
      }
      grid.replaceChildren(...ordered.map(p => card(p, size === ALL && FEATURED.includes(p.id))));
      for (const button of sizes.children) button.setAttribute("aria-pressed", String(button.dataset.size === size));
    };
    const sizeButton = size => h("button", { class: "size", type: "button", "data-size": size, onclick: () => show(size) },
      size === ALL ? h("span", { class: "count" }, String(products.length)) : diagram(size),
      h("strong", {}, size),
      h("small", {}, size === ALL ? "جميع اللوحات" : SIZE_NOTES[size]),
    );
    const order = [ALL, ...Object.keys(SIZE_NOTES).filter(size => products.some(p => p.layout === size))];
    sizes.replaceChildren(...order.map(sizeButton));
    show(ALL);
    const linked = products.find(p => location.hash === `#p-${p.id}`);
    if (linked) openQuick(linked, false);
    // المنتجات تدفع الأقسام اللي بعدها للأسفل، فنرجع للقسم المطلوب بعد ظهورها
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: "instant" });
  }).catch(err => grid.replaceChildren(h("p", { class: "empty" }, err.message)));

  document.getElementById("hero-add").addEventListener("click", () => add(HERO_PRODUCT, document.querySelector(".cutout img")));

  // اللوحة في الواجهة تميل مع حركة المؤشر
  const stage = document.getElementById("stage");
  const float = document.getElementById("float");
  if (matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)").matches) {
    stage.addEventListener("pointermove", e => {
      const box = stage.getBoundingClientRect();
      float.style.setProperty("--ry", `${((e.clientX - box.left) / box.width - .5) * 18}deg`);
      float.style.setProperty("--rx", `${12 - ((e.clientY - box.top) / box.height - .5) * 22}deg`);
    });
    stage.addEventListener("pointerleave", () => float.removeAttribute("style"));
  }

  const contact = document.getElementById("contact");
  contact.addEventListener("submit", async e => {
    e.preventDefault();
    const message = contact.querySelector(".form-msg");
    const button = contact.querySelector("button");
    button.disabled = true;
    try {
      await api("/messages", Object.fromEntries(new FormData(contact)));
      contact.reset();
      formMessage(message, "وصلت رسالتك، شكراً لك.");
    } catch (err) {
      formMessage(message, err.message, true);
    }
    button.disabled = false;
  });
})();
