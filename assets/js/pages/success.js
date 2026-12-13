// صفحة نجاح الطلب: رقم الطلب وملخصه
(function () {
  const result = document.getElementById("result");
  let order = null;
  try { order = JSON.parse(sessionStorage.getItem("kb-last-order")); } catch {}

  if (!order) {
    result.append(
      h("h1", {}, "ما فيه طلب حديث"),
      h("p", {}, "أضف منتجاتك وأكمل الطلب."),
      h("a", { class: "btn", href: "index.html#products" }, "تصفّح المنتجات"),
    );
    return;
  }

  // رقم الطلب على هيئة أزرار لوحة مفاتيح
  const keycaps = number => h("div", { class: "order-no", role: "img", "aria-label": number },
    [...number].map((char, i) => h("span", { class: char === "-" ? "cap black" : "cap", style: `--i:${i}`, "aria-hidden": "true" }, char)));

  const copy = h("button", { class: "btn ghost", type: "button", onclick: async () => {
    try { await navigator.clipboard.writeText(order.number); copy.textContent = "تم النسخ"; }
    catch { copy.textContent = "انسخه يدوياً"; }
  } }, "نسخ رقم الطلب");

  const summaryLine = (label, value, tag = "span") =>
    h("div", { class: "summary-line" }, h(tag, {}, label), h(tag, {}, value));

  result.append(
    h("h1", {}, "تم استلام طلبك بنجاح"),
    h("p", {}, `شكراً ${order.name}، سنتواصل معك على ${order.phone} لتأكيد التوصيل.`),
    h("p", { class: "order-label" }, "رقم الطلب"),
    keycaps(order.number),
    copy,
    h("div", { class: "panel" },
      order.items.map(i => summaryLine(`${i.name} × ${i.qty}`, money(i.price * i.qty))),
      summaryLine("الإجمالي (الدفع عند الاستلام)", money(order.total), "strong"),
      h("p", { class: "note" }, `التوصيل إلى: ${order.city}، ${order.address}`),
    ),
    h("a", { class: "btn light", href: "index.html" }, "العودة للمتجر"),
  );
})();
