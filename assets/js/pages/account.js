// صفحة الحساب: دخول، تسجيل، طلباتي
(function () {
  const guest = document.getElementById("guest");
  const member = document.getElementById("member");
  const form = document.getElementById("auth");
  const message = form.querySelector(".form-msg");
  const submit = document.getElementById("submit");
  let mode = "login";

  function setMode(next) {
    mode = next;
    const isNew = mode === "register";
    for (const tab of document.querySelectorAll(".tabs button")) {
      tab.setAttribute("aria-pressed", String(tab.dataset.mode === mode));
    }
    document.getElementById("title").textContent = isNew ? "أنشئ حسابك" : "أهلاً بعودتك";
    document.getElementById("name-field").hidden = !isNew;
    document.getElementById("remember-row").hidden = isNew;
    submit.textContent = isNew ? "إنشاء الحساب" : "دخول";
    form.elements.name.required = isNew;
    form.elements.password.autocomplete = isNew ? "new-password" : "current-password";
    if (isNew) form.elements.password.minLength = 8;
    else form.elements.password.removeAttribute("minlength");
    formMessage(message, "");
  }

  document.querySelector(".tabs").addEventListener("click", e => {
    const tab = e.target.closest("button[data-mode]");
    if (tab) setMode(tab.dataset.mode);
  });

  form.addEventListener("submit", async e => {
    e.preventDefault();
    submit.disabled = true;
    formMessage(message, "");
    try {
      await api("/" + mode, { ...Object.fromEntries(new FormData(form)), remember: form.elements.remember.checked });
      location.reload();
    } catch (err) {
      formMessage(message, err.message, true);
      submit.disabled = false;
    }
  });

  document.getElementById("logout").addEventListener("click", async () => {
    await api("/logout", {});
    location.reload();
  });

  const orderCard = order => h("div", { class: "order" },
    h("div", { class: "total-row" }, h("bdi", {}, order.number), money(order.total)),
    h("span", { class: "status", "data-status": order.status }, order.status),
    h("p", { class: "note" }, order.items.map(i => `${i.name} × ${i.qty}`).join("، ")),
  );

  async function load() {
    const { user } = await api("/me");
    if (!user) { guest.hidden = false; return; }
    member.hidden = false;
    document.getElementById("hello").textContent = `أهلاً ${user.name}`;
    document.getElementById("admin-link").hidden = !user.admin;
    const orders = await api("/orders");
    document.getElementById("orders").append(
      h("h2", {}, "طلباتي"),
      ...(orders.length ? orders.map(orderCard) : [h("p", { class: "empty" }, "ما عندك طلبات بعد.")]),
    );
  }

  load().catch(err => { guest.hidden = false; formMessage(message, err.message, true); });
})();
