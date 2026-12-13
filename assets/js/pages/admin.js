// لوحة التحكم: الطلبات وحالتها، أسعار المنتجات، رسائل التواصل
(function () {
  const state = document.getElementById("state");
  const panel = document.getElementById("panel");
  const view = document.getElementById("view");
  let data;
  let current = "orders";

  const empty = text => [h("p", { class: "empty" }, text)];

  // يرسل التعديل ثم يعيد تحميل البيانات من السيرفر
  async function save(path, body, done) {
    try {
      await api(path, body);
      await load();
      toast(done);
    } catch (err) {
      toast(err.message);
      render();
    }
  }

  function orderCard(order) {
    const select = h("select", {
      "aria-label": `حالة الطلب ${order.number}`,
      onchange: () => save("/admin/status", { id: order.id, status: select.value }, "تم تحديث الحالة"),
    }, data.statuses.map(status => h("option", { value: status }, status)));
    select.value = order.status;

    return h("article", { class: "panel row-card" },
      h("div", {},
        h("h2", {}, h("bdi", {}, order.number)),
        h("small", { dir: "ltr" }, order.date.slice(0, 16)),
      ),
      h("div", {},
        h("strong", {}, order.name),
        h("p", { class: "note" }, h("bdi", {}, order.phone), `، ${order.city}، ${order.address}`),
        h("p", {}, order.items.map(i => `${i.name} × ${i.qty}`).join("، ")),
      ),
      h("div", { class: "row-end" }, h("span", { class: "price" }, money(order.total)), select),
    );
  }

  function productRow(product) {
    const input = h("input", { type: "number", min: "1", max: "100000", step: "1", required: "", dir: "ltr", value: product.price, "aria-label": `سعر ${product.name}` });
    return h("form", {
      class: "panel price-row",
      onsubmit: e => {
        e.preventDefault();
        save("/admin/price", { id: product.id, price: Number(input.value) }, "تم حفظ السعر");
      },
    },
      h("div", {}, h("strong", {}, product.name), h("small", {}, `حجم ${product.layout}`)),
      h("label", { class: "price-input" }, h("i", { class: "riyal", role: "img", "aria-label": "ريال سعودي" }), input),
      h("button", { class: "btn" }, "حفظ السعر"),
    );
  }

  const messageCard = m => h("article", { class: "panel message" },
    h("strong", {}, m.name),
    h("a", { href: `mailto:${m.email}`, dir: "ltr" }, m.email),
    h("p", {}, m.body),
    h("small", { dir: "ltr" }, m.created_at.slice(0, 16)),
  );

  const VIEWS = {
    orders: () => data.orders.length ? data.orders.map(orderCard) : empty("ما وصل أي طلب بعد."),
    products: () => data.products.map(productRow),
    messages: () => data.messages.length ? data.messages.map(messageCard) : empty("ما فيه رسائل."),
  };

  function render() {
    view.replaceChildren(...VIEWS[current]());
    for (const tab of document.querySelectorAll("#tabs button")) {
      tab.setAttribute("aria-pressed", String(tab.dataset.view === current));
    }
  }

  async function load() {
    data = await api("/admin");
    const stat = (label, value) => h("div", { class: "stat" }, h("span", {}, label), h("strong", {}, value));
    document.getElementById("stats").replaceChildren(
      stat("الطلبات", String(data.stats.orders)),
      stat("المبيعات", money(data.stats.revenue)),
      stat("الرسائل", String(data.stats.messages)),
    );
    render();
    state.hidden = true;
    panel.hidden = false;
  }

  document.getElementById("tabs").addEventListener("click", e => {
    const tab = e.target.closest?.("button[data-view]");
    if (tab) { current = tab.dataset.view; render(); }
  });

  load().catch(err => {
    state.replaceChildren(err.message, h("br"), h("a", { href: "account.html" }, "سجّل دخولك بحساب المدير"));
  });
})();
