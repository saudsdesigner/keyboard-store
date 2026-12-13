// السلة: تُحفظ في المتصفح برقم المنتج والكمية فقط، والأسعار دائماً من السيرفر
const CART_KEY = "kb-cart";
const MAX_QTY = 20;

let productsRequest;
const getProducts = () => (productsRequest ||= api("/products"));

function getCart() {
  try {
    const cart = JSON.parse(localStorage.getItem(CART_KEY));
    return Array.isArray(cart) ? cart.filter(item => Number.isInteger(item.id) && item.qty > 0) : [];
  } catch { return []; }
}

// كل تغيير يطلق حدث "cart" لتتحدث الواجهة
function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  document.dispatchEvent(new Event("cart"));
}

function changeQty(id, delta) {
  const cart = getCart();
  const item = cart.find(i => i.id === id);
  if (item) item.qty = Math.min(item.qty + delta, MAX_QTY);
  else if (delta > 0) cart.push({ id, qty: delta });
  saveCart(cart.filter(i => i.qty > 0));
}

const addToCart = id => changeQty(id, 1);
const clearCart = () => saveCart([]);
const cartCount = () => getCart().reduce((sum, item) => sum + item.qty, 0);

window.addEventListener("storage", e => {
  if (e.key === CART_KEY) document.dispatchEvent(new Event("cart"));
});

const productImage = product => h("img", {
  src: product.image, alt: product.name, loading: "lazy", referrerpolicy: "no-referrer",
  onerror: e => { if (!e.target.src.endsWith("fallback.svg")) e.target.src = "assets/img/fallback.svg"; },
});

function cartLine(line) {
  const button = (label, delta, props = {}) =>
    h("button", { type: "button", onclick: () => changeQty(line.id, delta), ...props }, label);
  return h("div", { class: "line" },
    productImage(line),
    h("div", {},
      h("strong", {}, line.name),
      h("div", { class: "qty" },
        button("+", 1, { "aria-label": "زيادة" }),
        h("span", {}, String(line.qty)),
        button("−", -1, { "aria-label": "إنقاص" }),
        button("حذف", -line.qty, { class: "link" }),
      ),
    ),
    h("span", { class: "price" }, money(line.price * line.qty)),
  );
}

// ترسم السلة داخل أي حاوية (الدرج وصفحة الطلب) وترجع عدد الأسطر
async function renderCart(box, totalEl) {
  const products = await getProducts();
  const lines = getCart()
    .map(item => ({ ...products.find(p => p.id === item.id), qty: item.qty }))
    .filter(line => line.name);
  box.replaceChildren(...(lines.length
    ? lines.map(cartLine)
    : [h("p", { class: "empty" }, "سلتك فارغة. ",
      h("a", { href: homeLink("#products"), onclick: () => document.querySelector("dialog[open]")?.close() }, "تصفّح المنتجات"))]));
  totalEl.replaceChildren(money(lines.reduce((sum, line) => sum + line.price * line.qty, 0)));
  return lines.length;
}
