// أدوات مشتركة: إنشاء العناصر، الاتصال بالسيرفر، الأرقام

// إنشاء عناصر بأمان (النصوص لا تُفسَّر كـ HTML)
function h(tag, props = {}, ...children) {
  const el = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (key.startsWith("on")) el.addEventListener(key.slice(2), value);
    else if (key === "class") el.className = value;
    else el.setAttribute(key, value);
  }
  el.append(...children.flat().filter(child => child !== null && child !== false));
  return el;
}

// path مثل "/orders"، وإذا مررت body يصير الطلب POST
async function api(path, body) {
  const options = body === undefined ? {} : {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
  };
  let res;
  try { res = await fetch("api/index.php?r=" + path.slice(1), options); }
  catch { throw new Error("تعذّر الاتصال بالسيرفر، تأكد أن XAMPP شغّال"); }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "صار خطأ، حاول مرة ثانية");
  return data;
}

// السعر برمز الريال السعودي الرسمي، والرمز على يسار الرقم
const money = amount => h("span", { class: "money", dir: "ltr" },
  h("i", { class: "riyal", role: "img", "aria-label": "ريال سعودي" }),
  h("span", {}, Number(amount).toLocaleString("en-US")),
);

// رسالة تحت النموذج
function formMessage(el, text, isError = false) {
  el.className = isError ? "form-msg error" : "form-msg";
  el.textContent = text;
}

// الأرقام العربية (٠-٩) والفارسية (۰-۹) تتحول إلى إنجليزية أثناء الكتابة
document.addEventListener("input", e => {
  const el = e.target;
  if (!el.matches("input:not([type=password]):not([type=checkbox]), textarea")) return;
  const english = el.value.replace(/[٠-٩۰-۹]/g, digit => digit.charCodeAt(0) & 0xf);
  if (english === el.value) return;
  const cursor = el.selectionStart;
  el.value = english;
  if (cursor !== null) el.setSelectionRange(cursor, cursor);
});
