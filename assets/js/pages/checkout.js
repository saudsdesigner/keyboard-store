// صفحة الطلب: ملخص السلة وإرسال بيانات الشحن
(function () {
  const form = document.getElementById("order");
  const lines = document.getElementById("lines");
  const total = document.getElementById("total");
  const button = document.getElementById("confirm");
  const message = form.querySelector(".form-msg");
  let sent = false;

  async function draw() {
    if (sent) return;
    try { button.disabled = !(await renderCart(lines, total)); }
    catch (err) { formMessage(message, err.message, true); }
  }
  document.addEventListener("cart", draw);
  draw();

  // نعبّي الاسم للمسجلين. نستخدم form.elements لأن form.name تعني اسم النموذج نفسه
  api("/me").then(({ user }) => {
    if (user && !form.elements.name.value) form.elements.name.value = user.name;
  }).catch(() => {});

  form.addEventListener("submit", async e => {
    e.preventDefault();
    button.disabled = true;
    formMessage(message, "");
    try {
      const order = await api("/orders", { ...Object.fromEntries(new FormData(form)), items: getCart() });
      sent = true;
      sessionStorage.setItem("kb-last-order", JSON.stringify(order));
      clearCart();
      location.replace("success.html");
    } catch (err) {
      formMessage(message, err.message, true);
      button.disabled = false;
    }
  });
})();
