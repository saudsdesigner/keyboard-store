// الأجزاء المشتركة بين الصفحات: الشريط العلوي، درج السلة، التذييل، التنبيه
const SOCIAL = { "تيليجرام": "#", "X": "#", "إنستقرام": "#" }; // ضع روابط حساباتك هنا

// في الرئيسية ننزل للقسم بدون إعادة تحميل، ومن غيرها نروح للرئيسية أولاً
const HOME = /(\/|index\.html)$/.test(location.pathname);
const homeLink = hash => (HOME ? hash : `index.html${hash}`);

const LINKS = [
  [homeLink("#top"), "الرئيسية"],
  [homeLink("#products"), "المنتجات"],
  [homeLink("#about"), "عن المتجر"],
  [homeLink("#contact"), "تواصل معنا"],
];

const ICONS = {
  menu: "M4 7h16M4 12h16M4 17h16",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21c1-4 4.5-6 8-6s7 2 8 6",
  cart: "M3 4h2l2.4 11h10.4L20 7H6M9 20h.01M17 20h.01",
};

function icon(name) {
  const box = h("span");
  box.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICONS[name]}"/></svg>`;
  return box.firstChild;
}

function toast(message) {
  document.querySelector(".toast")?.remove();
  const el = h("div", { class: "toast", role: "status" }, message);
  (document.querySelector("dialog[open]") || document.body).append(el);
  setTimeout(() => el.remove(), 2200);
}

// صورة المنتج تطير لأيقونة السلة، عشان تشوف وين راحت
function flyToCart(image) {
  const target = document.querySelector('.tool[aria-label="السلة"]');
  if (!image || !target || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const from = image.getBoundingClientRect();
  const to = target.getBoundingClientRect();
  const size = Math.min(from.width, from.height, 180);
  const ghost = h("img", { class: "flyer", src: image.currentSrc || image.src, alt: "", referrerpolicy: "no-referrer" });
  ghost.style.cssText = `left:${from.left + (from.width - size) / 2}px;top:${from.top + (from.height - size) / 2}px;width:${size}px;height:${size}px`;
  document.body.append(ghost);
  const dx = to.left + to.width / 2 - (from.left + from.width / 2);
  const dy = to.top + to.height / 2 - (from.top + from.height / 2);
  ghost.animate([
    { transform: "none", opacity: 1 },
    { transform: `translate(${dx * .5}px, ${dy * .5 - 80}px) scale(.55) rotate(-8deg)`, opacity: 1, offset: .5 },
    { transform: `translate(${dx}px, ${dy}px) scale(.12) rotate(6deg)`, opacity: .3 },
  ], { duration: 650, easing: "cubic-bezier(.4, 0, .6, 1)" });
  setTimeout(() => {
    ghost.remove();
    target.animate([{ scale: 1 }, { scale: 1.35 }, { scale: 1 }], { duration: 300 });
  }, 650);
}

function createDrawer() {
  const body = h("div", { class: "drawer-body" });
  const total = h("span", { class: "price" });
  const checkout = h("a", { class: "btn block", href: "checkout.html" }, "إتمام الطلب");
  const dialog = h("dialog", { class: "drawer", "aria-label": "سلة التسوق", onclick: e => { if (e.target === dialog) dialog.close(); } },
    h("div", { class: "drawer-head" },
      h("h2", {}, "سلتك"),
      h("button", { class: "tool", type: "button", onclick: () => dialog.close() }, "إغلاق"),
    ),
    body,
    h("div", { class: "drawer-foot" }, h("div", { class: "total-row" }, "الإجمالي", total), checkout),
  );

  async function refresh() {
    try { checkout.hidden = !(await renderCart(body, total)); }
    catch (err) { body.replaceChildren(h("p", { class: "empty" }, err.message)); }
  }
  return { dialog, refresh };
}

function createHeader(openCart) {
  const nav = h("nav", { class: "site-nav", "aria-label": "الرئيسية", onclick: () => nav.classList.remove("open") },
    LINKS.map(([href, label]) => h("a", { href }, label)));
  const badge = h("span", { class: "badge" });
  const userLabel = h("span", { class: "label" }, "دخول");

  const el = h("header", { class: "site-header" }, h("div", { class: "wrap" },
    h("button", { class: "tool menu-btn", type: "button", "aria-label": "القائمة", onclick: () => nav.classList.toggle("open") }, icon("menu")),
    h("a", { class: "brand", href: HOME ? "#top" : "index.html" },
      h("img", { src: "assets/img/logo.webp", alt: "Keyboard" })),
    nav,
    h("div", { class: "tools" },
      h("a", { class: "tool", href: "account.html", "aria-label": "حسابي" }, icon("user"), userLabel),
      h("button", { class: "tool", type: "button", "aria-label": "السلة", onclick: openCart }, icon("cart"), badge),
    ),
  ));

  const showUser = () => api("/me")
    .then(({ user }) => { userLabel.textContent = user ? user.name.split(" ")[0] : "دخول"; })
    .catch(() => {});
  showUser();

  function refresh() {
    const count = cartCount();
    badge.textContent = count;
    badge.hidden = count === 0;
  }
  return { el, refresh, showUser };
}

// الفوتر على هيئة لوحة مفاتيح: الروابط أزرار، واسم المتجر أزرار تنضغط من لوحتك
function createFooter() {
  const key = (props, ...children) => h(props.href ? "a" : "button",
    { ...(props.href ? {} : { type: "button" }), ...props, class: `fk ${props.class || ""}` }, ...children);

  // سلك الشعار، يمر فيه ضوء مع كل ضغطة
  const cable = h("div", { class: "cable" });
  const path = "M170 -12C170 58 330 26 370 84S620 70 620 138";
  cable.innerHTML = `<svg viewBox="0 0 1240 150" aria-hidden="true">
    <path class="wire" d="${path}"/><path class="signal" d="${path}" pathLength="100"/>
    <rect x="590" y="132" width="60" height="18" rx="5"/></svg>`;

  const letters = [..."KEYBOARD"].map((letter, i) =>
    key({ class: "letter", style: `--i:${i}`, "data-code": `Key${letter}`, "aria-label": letter }, letter));

  function press(button, hold = 180) {
    button.classList.add("on");
    cable.classList.remove("live");
    void cable.offsetWidth; // يعيد تشغيل حركة الضوء
    cable.classList.add("live");
    setTimeout(() => button.classList.remove("on"), hold);
  }

  const nav = h("nav", { class: "fk-row fk-nav", dir: "rtl", "aria-label": "روابط سريعة" },
    LINKS.map(([href, text]) => key({ href }, text)),
    key({ href: "account.html" }, "حسابي"),
    key({ href: "#top", class: "red", "aria-label": "العودة لأعلى الصفحة" }, "Esc"),
  );

  const bottom = h("nav", { class: "fk-row fk-bottom", dir: "rtl", "aria-label": "تابعنا" },
    Object.entries(SOCIAL).map(([label, href]) => key({
      href, class: "black",
      onclick: e => {
        if (href !== "#") return;
        e.preventDefault();
        toast(`حسابنا في ${label} قريباً`);
      },
    }, label)),
    key({ href: homeLink("#products"), class: "space" }, "اطلب لوحتك"),
  );

  const keyboard = h("div", { class: "fk-case" },
    h("div", { class: "fk-plate" }, nav, h("div", { class: "fk-row fk-word", dir: "ltr" }, letters), bottom));

  const el = h("footer", { class: "site-footer dark" }, h("div", { class: "wrap" },
    h("div", { class: "footer-top" },
      cable,
      h("div", { class: "footer-call" },
        h("h2", {}, "لوحتك الجاية تنتظرك"),
        h("p", {}, "اكتب كلمة Keyboard من لوحتك وشوف وش يصير."),
      ),
    ),
    keyboard,
    h("div", { class: "footer-end" },
      h("small", {}, "© 2026 جميع الحقوق محفوظة"),
      h("small", {}, "الدفع عند الاستلام"),
    ),
  ));

  for (const button of letters) button.addEventListener("click", () => press(button));

  let visible = false;
  let greeted = false;
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (!visible || greeted || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    greeted = true; // موجة ترحيب مرة وحدة
    letters.forEach((button, i) => setTimeout(() => press(button), 120 * i));
  }, { threshold: .45 }).observe(keyboard);

  document.addEventListener("keydown", e => {
    if (!visible || e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.target.matches?.("input, textarea, select")) return;
    const button = letters.find(b => b.dataset.code === e.code);
    if (button) press(button);
  });

  return el;
}

(function buildLayout() {
  const drawer = createDrawer();
  const header = createHeader(() => drawer.dialog.showModal());
  // #top عنصر عادي: الشريط المثبّت ما يصلح هدف للرجوع لأعلى الصفحة
  document.body.prepend(h("span", { id: "top" }), header.el);
  document.body.append(createFooter(), drawer.dialog);

  const refresh = () => { header.refresh(); drawer.refresh(); };
  document.addEventListener("cart", refresh);
  refresh();

  // الرجوع بزر المتصفح يعرض نسخة محفوظة من الصفحة، فنحدّثها
  addEventListener("pageshow", e => {
    if (!e.persisted) return;
    if (/(account|admin)\.html$/.test(location.pathname)) return location.reload();
    document.dispatchEvent(new Event("cart"));
    header.showUser();
  });
})();
