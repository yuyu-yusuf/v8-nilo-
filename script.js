// =====================================================
// NILO — script.js (used by every page)
//
//  0. Languages (English, French, Arabic)
//  1. Navbar and footer (written once here, shown on every page)
//  2. Bubbles in the background
//  3. Animated page titles
//  4. Cart (saved in localStorage)
//  5. Contact form
//  6. Reviews (home page)
//  7. Flavour switcher (Flavours page)
//  8. Food pairing (Food page)
//  9. Video filter (Watch page)
// 10. Order calculator (Shop page)
// 11. Scroll moments (glowing flavour line on Home, pack story on Shop, light-up text)
// 12. Home hero: the cans switch places
// 13. Language menu (globe button)
// 14. Ask NILO chatbot
// 15. Flavour picker for packs (one flavour, mixed, or your own split)
// 16. Food search (Food page): type any famous food, get a flavour
// 17. Accessibility menu (button with the little body icon, bottom corner)
// =====================================================


// Accessibility choices saved from the menu (section 17) are applied first, before anything moves
const a11yOptions = ["big", "contrast", "calm", "font", "links"];
let a11ySaved = [];
try { a11ySaved = JSON.parse(localStorage.getItem("niloA11y") || "[]"); } catch (e) { a11ySaved = []; }
a11ySaved.forEach(function (o) { if (a11yOptions.indexOf(o) >= 0) document.documentElement.classList.add("a11y-" + o); });


// The picture of each can (Pure has a new file name so browsers load the new photo)
function canImg(key) {
  return key === "pure" ? "img/pure-2.webp" : "img/" + key + ".webp";
}


// ----- 0. LANGUAGES -----
// The chosen language is saved in localStorage ("en", "fr" or "ar").
// t("English text") gives back the text in the chosen language, from translations.js.

let lang = "en";
try {
  lang = localStorage.getItem("niloLang") || "en";
} catch (e) {}

function t(text, values) {
  let result = text;
  let row = translations[text];
  if (lang !== "en" && row && row[lang]) {
    result = row[lang];
  }
  // fill in {n}, {name}... with real values
  if (values) {
    for (let key in values) {
      result = result.split("{" + key + "}").join(values[key]);
    }
  }
  return result;
}

// Numbers always use the site's language, not the visitor's browser settings.
// (A browser set to German would show "64.800", one set to Arabic "٦٤٬٨٠٠".)
function num(n) {
  return Number(n).toLocaleString(lang === "fr" ? "fr-FR" : "en-US");
}
function money(n) {
  return num(n) + (lang === "ar" ? " جنيه" : " EGP");
}

// Prices like "864 EGP" or "36 EGP per can"
function translatePrice(text) {
  if (lang === "en") return text;
  let match = text.match(/^([\d,]+) EGP( per can)?$/);
  if (!match) return null;
  if (lang === "fr") return match[1] + " EGP" + (match[2] ? " la canette" : "");
  return match[1] + " جنيه" + (match[2] ? " للعلبة" : "");
}

// Go through every text on the page and translate it
function translatePage() {
  document.documentElement.lang = lang;
  document.documentElement.dir = (lang === "ar") ? "rtl" : "ltr";   // Arabic reads right to left
  if (lang === "en") return;

  let walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let node;
  while ((node = walker.nextNode())) {
    let text = node.nodeValue.trim();
    if (!text) continue;
    let translated = translations[text] ? t(text) : translatePrice(text);
    if (translated) node.nodeValue = node.nodeValue.replace(text, translated);
  }
  for (let field of document.querySelectorAll("[placeholder]")) {
    field.placeholder = t(field.placeholder);
  }
  // Image descriptions and labels that screen readers read out
  for (let img of document.querySelectorAll("img[alt]")) img.alt = t(img.alt);
  for (let el of document.querySelectorAll("[aria-label]")) {
    el.setAttribute("aria-label", t(el.getAttribute("aria-label")));
  }
  if (lang === "ar") {
    for (let el of document.querySelectorAll(".tot, #cart-total")) el.dir = "rtl";
  }
}


// ----- 1. NAVBAR AND FOOTER -----
// Each page has <body data-page="..."> so we know which link to highlight.

// The main pages are in the navbar. Food, Watch and Privacy are in the footer.
const pages = [
  ["index", "Home"], ["products", "Flavours"], ["shop", "Shop"], ["about", "About"],
  ["blog", "Blog"], ["faq", "FAQ"], ["contact", "Contact"]
];
const currentPage = document.body.dataset.page;

let navLinks = "";
pages.forEach(function (p, i) {
  let file = p[0];
  let name = p[1];
  // --i lets the phone menu bring the links in one after the other; the number shows in the phone menu
  navLinks += '<a href="' + file + '.html"' + (file === currentPage ? ' class="on"' : '') + ' style="--i:' + i + '">' +
              '<span class="n" aria-hidden="true">0' + (i + 1) + '</span>' + t(name) + '</a>';
});

// Header: logo, the page links, the language switch, the cart, and (on phones) a Menu button
// that opens the links full screen.
document.getElementById("nav").innerHTML =
  '<span class="byline">' + t("Edited by Yusuf Khaled") + '</span>' +
  '<a href="index.html" class="logo" translate="no">NILO</a>' +
  '<nav id="site-nav" aria-label="' + t("Main menu") + '">' + navLinks + '</nav>' +
  // Language: one round globe button that opens a small menu (section 13)
  '<div class="lang">' +
    '<button type="button" class="lang-btn" aria-haspopup="true" aria-expanded="false" aria-label="' + t("Language") + '">' +
      '<svg class="globe" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/></svg>' +
      '<b>' + (lang === "ar" ? "ع" : lang.toUpperCase()) + '</b></button>' +
    '<div class="lang-menu" hidden>' +
      '<button type="button" data-lang="en" lang="en">English</button>' +
      '<button type="button" data-lang="fr" lang="fr">Français</button>' +
      '<button type="button" data-lang="ar" lang="ar">عربي</button>' +
    '</div>' +
  '</div>' +
  '<a href="checkout.html" class="pill cart" aria-haspopup="dialog">' +
    '<svg class="bag" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 8h12l-1 12H7L6 8Z"/><path d="M9 8a3 3 0 0 1 6 0"/></svg>' +
    '<span class="cart-word">' + t("Cart") + '</span><span class="cc" data-n="0">0</span></a>' +
  '<button type="button" class="menu-btn" aria-label="Menu" aria-expanded="false" aria-controls="site-nav">' +
    '<span class="menu-ico" aria-hidden="true"></span><span class="menu-word">' + t("Menu") + '</span></button>';

// The page you are on is announced to screen readers too
let onLink = document.querySelector("#nav nav a.on");
if (onLink) onLink.setAttribute("aria-current", "page");

// "Skip to content" link: the first thing the Tab key reaches
let main = document.querySelector("main");
main.id = main.id || "main";
main.tabIndex = -1;
document.body.insertAdjacentHTML("afterbegin", '<a class="skip" href="#' + main.id + '">' + t("Skip to content") + '</a>');

// Phone menu
let menuButton = document.querySelector(".menu-btn");
function setMenu(open) {
  document.documentElement.classList.toggle("menu-open", open);
  menuButton.setAttribute("aria-expanded", open);
  menuButton.querySelector(".menu-word").textContent = open ? t("Close") : t("Menu");
  if (open) document.querySelector("#site-nav a").focus();
}
menuButton.addEventListener("click", function () {
  setMenu(menuButton.getAttribute("aria-expanded") !== "true");
});
document.addEventListener("keydown", function (event) {
  if (event.key === "Escape" && document.documentElement.classList.contains("menu-open")) {
    setMenu(false);
    menuButton.focus();
  }
});
document.querySelector("#site-nav").addEventListener("click", function (event) {
  if (event.target.closest("a")) setMenu(false);
});
// The menu closes by itself if the window gets wide again
window.matchMedia("(min-width: 1181px)").addEventListener("change", function (m) {
  if (m.matches) setMenu(false);
});

// Highlight the language in use
for (let b of document.querySelectorAll("[data-lang]")) {
  b.setAttribute("aria-pressed", b.dataset.lang === lang);
}

document.getElementById("ft").innerHTML =
  '<div class="f-top">' +
    '<div class="f-brand"><a href="index.html" class="logo" translate="no">NILO</a>' +
      '<p>Prebiotic soda made in Egypt. Cans for you, cartons and pallets for supermarkets and suppliers.</p>' +
      '<a class="btn alt" href="contact.html">Get a wholesale quote</a></div>' +
    '<div><h2>Shop</h2><a href="products.html">Flavours</a><a href="shop.html#wholesale">Wholesale packs</a>' +
      '<a href="shop.html#retail">Single cans</a><a href="checkout.html">Checkout</a></div>' +
    '<div><h2>NILO</h2><a href="about.html">About</a><a href="food.html">Food deserves NILO</a>' +
      '<a href="watch.html">Watch</a><a href="blog.html">Blog</a><a href="faq.html">FAQ</a><a href="privacy.html">Privacy</a></div>' +
    '<div><h2>Say hello</h2><a href="tel:+201000006456">' + t("Customer service") + ': <span dir="ltr">0100 000 6456</span></a><a href="mailto:hello@nilo.eg">hello@nilo.eg</a><a href="contact.html">@nilo.soda</a><a href="contact.html">Cairo, Egypt</a></div>' +
  '</div>' +
  '<div class="f-mark" aria-hidden="true" translate="no">NILO</div>' +
  '<div class="f-bot"><span>© 2026 NILO. All rights reserved.</span><span>0 added sugar · Prebiotic · Made in Egypt</span></div>';


// The slide-in cart (section 4): the same on every page, opened by the Cart button
document.body.insertAdjacentHTML("beforeend",
  '<dialog id="drawer" class="drawer" aria-labelledby="dr-h">' +
    '<div class="dr-head"><h2 id="dr-h">' + t("Your cart") + '</h2>' +
      '<button type="button" class="dr-close" aria-label="' + t("Close the cart") + '"><span aria-hidden="true">×</span></button></div>' +
    '<div id="cart-items" class="dr-items"></div>' +
    '<div class="dr-foot">' +
      '<p class="tot">' + t("Total:") + ' <span id="cart-total">0</span> ' + t("EGP") + '</p>' +
      '<ul class="dr-info"><li>' + t("Delivery within 2 days in Cairo and Giza") + '</li><li>' + t("Pay cash or with InstaPay on delivery") + '</li></ul>' +
      '<a class="btn dr-go" href="checkout.html">' + t("Checkout") + '</a>' +
      '<button type="button" class="btn alt dr-close">' + t("Continue shopping") + '</button>' +
    '</div>' +
  '</dialog>');

translatePage();


// ----- 2. BUBBLES -----
// We create 10 little circles. The CSS animation "rise" moves them up.

let bubbleBox = document.createElement("div");
bubbleBox.className = "bubbles";
for (let i = 0; i < 10; i++) {
  let bubble = document.createElement("span");
  let size = 6 + Math.random() * 26;                       // random size
  bubble.style.width = size + "px";
  bubble.style.height = size + "px";
  bubble.style.left = Math.random() * 100 + "%";           // random place
  bubble.style.animationDuration = 16 + Math.random() * 14 + "s";   // random speed
  bubble.style.animationDelay = -Math.random() * 20 + "s";        // start at different times
  bubbleBox.appendChild(bubble);
}
document.body.appendChild(bubbleBox);


// ----- 3. ANIMATED TITLES -----
// Every word of the page's main title gets its own <span>,
// and each span starts its animation a little later than the one before.

let title = document.querySelector("main h1, .reviews h2");
if (title) {
  let lines = title.innerHTML.split("<br>");      // keep line breaks
  let delay = 0;
  let newLines = [];
  for (let line of lines) {
    let words = line.trim().split(" ");
    let wrapped = [];
    for (let word of words) {
      wrapped.push('<span class="word" style="animation-delay:' + delay + 's">' + word + '</span>');
      delay = delay + 0.12;
    }
    newLines.push(wrapped.join(" "));
  }
  title.innerHTML = newLines.join("<br>");

  // Then what follows the title (its text and buttons) rises 12px, one after the other,
  // and the main picture of the page settles. Once, on load.
  let start = Math.min(delay, 0.5) + 0.2;
  let next = title.nextElementSibling;
  for (let i = 0; next && i < 4; i++) {
    next.classList.add("rise");
    next.style.animationDelay = (start + i * 0.08).toFixed(2) + "s";
    next = next.nextElementSibling;
  }
  for (let pic of document.querySelectorAll(".hero .cans .pimg, .st-can .pimg, .ab-hero .river")) pic.classList.add("settle");
}


// ----- 4. CART -----
// The cart is a list like [{name: "Mango can", price: 45, qty: 2}]
// saved in the browser as JSON text.

function getCart() {
  try {
    return JSON.parse(localStorage.getItem("niloCart")) || [];
  } catch (e) {
    return [];
  }
}

function saveCart(cart) {
  try {
    localStorage.setItem("niloCart", JSON.stringify(cart));
  } catch (e) {}
}

// Add a product. The button carries the name and price: data-name="..." data-price="..."
function addToCart(button, flavourText) {
  let cart = getCart();
  let name = button.dataset.name;
  if (flavourText) name = name + " · " + flavourText;    // e.g. "Carton (24 cans) · Mango"
  let price = Number(button.dataset.price);

  let item = cart.find(function (p) { return p.name === name; });
  if (item) {
    item.qty = item.qty + 1;
  } else {
    cart.push({ name: name, price: price, qty: 1 });
  }
  saveCart(cart);
  showCart();

  fizz(button);

  // A short notice at the bottom of the screen, with a link to the cart
  toast(t("{item} added to your cart", { item: itemName(name) }), "checkout.html#cart", t("View cart"));
  for (let el of document.querySelectorAll(".pill.cart")) {
    el.classList.remove("bump");
    void el.offsetWidth;            // restart the flash
    el.classList.add("bump");
  }

  // Feedback on the button
  let oldText = button.textContent;
  button.textContent = t("Added ✓");
  setTimeout(function () { button.textContent = oldText; }, 1000);
}

// Fizz: a handful of bubbles pop out of the button and float up (skipped with reduced motion)
function fizz(button, howMany) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("a11y-calm") || !button.animate) return;
  let r = button.getBoundingClientRect();
  let colours = ["#ff4f7b", "#ffb703", "#2ec4a6", "#ffffff"];
  for (let i = 0; i < (howMany || 16); i++) {
    let b = document.createElement("span");
    let size = 8 + Math.random() * 16;
    b.className = "fizz";
    b.style.borderColor = colours[i % colours.length];
    b.style.width = b.style.height = size + "px";
    b.style.left = (r.left + r.width * (0.2 + Math.random() * 0.6) - size / 2) + "px";
    b.style.top = (r.top + r.height / 2 - size / 2) + "px";
    document.body.appendChild(b);
    let dx = (Math.random() - 0.5) * 120;
    let dy = -50 - Math.random() * 110;
    b.animate([
      { transform: "translate(0, 0) scale(.4)", opacity: 0 },
      { transform: "translate(" + dx * 0.3 + "px, " + dy * 0.3 + "px) scale(1)", opacity: 1, offset: 0.2 },
      { transform: "translate(" + dx + "px, " + dy + "px) scale(1.15)", opacity: 0 }
    ], { duration: 700 + Math.random() * 500, easing: "cubic-bezier(.2,.8,.2,1)", delay: Math.random() * 90 })
     .onfinish = function () { b.remove(); };
  }
}

// Small notice that disappears after a few seconds (screen readers read it too)
let toastTimer;
function toast(text, href, linkText) {
  let box = document.getElementById("toast");
  if (!box) {
    box = document.createElement("div");
    box.id = "toast";
    box.setAttribute("role", "status");
    document.body.appendChild(box);
  }
  box.innerHTML = '<span>' + clean(text) + '</span>' + (href ? '<a href="' + href + '">' + clean(linkText) + '</a>' : '');
  box.classList.remove("show");
  void box.offsetWidth;
  box.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () { box.classList.remove("show"); }, 3200);
}

// The + and − buttons in the cart
function changeQty(name, amount) {
  let cart = getCart();
  let item = cart.find(function (p) { return p.name === name; });
  if (!item) return;
  item.qty = item.qty + amount;
  cart = cart.filter(function (p) { return p.qty > 0; });   // remove if 0
  saveCart(cart);
  showCart();
}

// Update the navbar number and (on the Shop page) the cart list
function showCart() {
  let cart = getCart();

  let count = 0;
  for (let item of cart) count = count + item.qty;
  for (let el of document.querySelectorAll(".cc")) {
    el.textContent = count;
    el.dataset.n = count;
  }

  let box = document.getElementById("cart-items");
  if (!box) return;                 // not on the Shop page

  if (cart.length === 0) {
    box.innerHTML = '<p class="dr-empty">' + t("Your cart is empty.") + ' <a href="shop.html">' + t("Go to the shop") + '</a></p>';
  } else {
    let html = "";
    for (let item of cart) {
      let label = clean(itemName(item.name));
      // animation: a new line slides in, a changed amount bumps (not on the first showing)
      let before = lastCart ? lastCart[item.name] : item.qty;
      let rowClass = before === undefined ? "row new" : "row";
      let qtyClass = (before !== undefined && before !== item.qty) ? "q bump" : "q";
      html += '<div class="' + rowClass + '">' +
                '<span>' + label + '</span>' +
                '<span class="qty">' +
                  '<button type="button" data-name="' + clean(item.name) + '" data-amount="-1" aria-label="' + t("Remove one") + ': ' + label + '">−</button><span class="' + qtyClass + '">' + item.qty + '</span>' +
                  '<button type="button" data-name="' + clean(item.name) + '" data-amount="1" aria-label="' + t("Add one") + ': ' + label + '">+</button>' +
                '</span>' +
                '<b>' + money(item.price * item.qty) + '</b>' +
              '</div>';
    }
    box.innerHTML = html;
  }

  let total = 0;
  for (let item of cart) total = total + item.price * item.qty;
  let totalEl = document.getElementById("cart-total");
  totalEl.textContent = num(total);
  document.querySelector(".dr-go").hidden = cart.length === 0;
  showCheckoutSummary(cart, total);          // the Checkout page shows the same order (section 4)
  lastCart = {};
  for (let item of cart) lastCart[item.name] = item.qty;
}
let lastCart = null;      // what the cart held the last time it was shown (a new line slides in)

// Cart item names in the chosen language
function itemName(name) {
  let parts = name.split(" · ");                         // "Carton (24 cans) · 12 Mango, 12 Guava"
  let pack = parts[0];
  let custom = pack.match(/^Custom order \((\d+) cartons\)$/);
  pack = custom ? t("Custom order ({c} cartons)", { c: custom[1] }) : t(pack);
  if (parts.length < 2) return pack;
  let flavourText = parts[1];
  for (let key in flavours) {
    flavourText = flavourText.split(flavours[key].name).join(t(flavours[key].name));
  }
  return pack + " · " + flavourText;
}
function translatePriceOrSame(text) {
  return translatePrice(text) || text;
}

// ----- The slide-in cart -----
const drawer = document.getElementById("drawer");
function openCart() {
  showCart();
  if (!drawer.open) drawer.showModal();
}
document.addEventListener("click", function (event) {
  // the Cart button, "View cart" in the notice and any link to "#cart" open the slide-in cart
  let opener = event.target.closest(".pill.cart, a[href$='#cart']");
  if (opener && !event.ctrlKey && !event.metaKey) {
    event.preventDefault();
    openCart();
  }
  if (event.target.closest(".dr-close")) drawer.close();
  if (event.target === drawer) drawer.close();          // click on the dark area outside the panel
});

// ----- The Checkout page -----
// The order is sent to NILO's email with Formspree (same address as the contact form).
// No online payment: the customer pays cash or with InstaPay when the order arrives, within 2 days.

function showCheckoutSummary(cart, total) {
  let box = document.getElementById("co-items");
  if (!box) return;                                     // not on the Checkout page
  let form = document.getElementById("checkout-form");
  if (cart.length === 0) {
    box.innerHTML = '<p>' + t("Your cart is empty.") + ' <a href="shop.html">' + t("Go to the shop") + '</a></p>';
  } else {
    box.innerHTML = cart.map(function (item) {
      return '<div class="co-line"><span>' + item.qty + ' × ' + clean(itemName(item.name)) + '</span><b>' + money(item.price * item.qty) + '</b></div>';
    }).join("");
  }
  document.getElementById("co-total").textContent = num(total);
  form.querySelector("button[type=submit]").disabled = cart.length === 0;
}

// Egyptian mobile numbers: 11 digits starting with 010, 011, 012 or 015 (+20 at the start is fine)
function egyptPhone(value) {
  let digits = value.replace(/[\s\-().]/g, "").replace(/^\+?20/, "0").replace(/^0020/, "0");
  return /^01[0125]\d{8}$/.test(digits) ? digits : null;
}

let coForm = document.getElementById("checkout-form");
if (coForm) {
  let phone = document.getElementById("co-phone");
  let phoneErr = document.getElementById("co-phone-err");
  function checkPhone() {
    let ok = !phone.value || egyptPhone(phone.value);
    let text = ok ? "" : t("Enter an Egyptian mobile number: 11 digits starting with 010, 011, 012 or 015.");
    phone.setCustomValidity(text);          // stops the order until it is right
    phoneErr.textContent = text;            // and says what to fix, under the field
    phone.setAttribute("aria-invalid", ok ? "false" : "true");
  }
  phone.addEventListener("blur", checkPhone);
  phone.addEventListener("input", function () { if (phoneErr.textContent) checkPhone(); });

  // the note under the payment choice
  coForm.addEventListener("change", function (event) {
    if (event.target.name !== "payment") return;
    document.getElementById("pay-note").textContent = event.target.value === "InstaPay"
      ? t("We send you our InstaPay details when we call to confirm your order.")
      : t("You pay the driver when your order arrives.");
  });

  coForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    checkPhone();
    if (!coForm.reportValidity()) return;
    let message = document.getElementById("co-msg");
    let cart = getCart();
    if (cart.length === 0) { message.textContent = t("Your cart is empty."); return; }

    // The order as plain text, always in English so NILO's inbox is easy to read
    let lines = [];
    let total = 0;
    for (let item of cart) {
      lines.push(item.qty + " x " + item.name + " = " + (item.price * item.qty).toLocaleString("en-US") + " EGP");
      total = total + item.price * item.qty;
    }
    let orderNumber = "NILO-" + Math.floor(1000 + Math.random() * 9000);
    let data = new FormData(coForm);
    data.set("phone", egyptPhone(phone.value));
    data.append("order_number", orderNumber);
    data.append("order", lines.join("\n"));
    data.append("order_total", total.toLocaleString("en-US") + " EGP");
    data.append("delivery", "Within 2 days");
    data.append("site_language", lang);
    data.append("_subject", "New NILO order " + orderNumber + ": " + total.toLocaleString("en-US") + " EGP (" + data.get("payment") + ")");

    let button = coForm.querySelector("button[type=submit]");
    button.disabled = true;
    message.textContent = t("Sending your order…");
    try {
      let answer = await fetch(coForm.action, { method: "POST", body: data, headers: { Accept: "application/json" } });
      if (!answer.ok) throw new Error("not sent");
      // Thank-you screen with the order number and what happens next
      document.getElementById("co-num").textContent = orderNumber;
      document.getElementById("co-done-items").innerHTML = document.getElementById("co-items").innerHTML +
        '<div class="co-line co-sum-total"><span>' + t("Total:") + '</span><b>' + money(total) + '</b></div>';
      document.getElementById("co-pay").textContent = data.get("payment") === "InstaPay"
        ? t("You chose InstaPay: we send you the details when we call.")
        : t("You chose cash on delivery: pay the driver when it arrives.");
      document.querySelector(".co-grid").hidden = true;
      let done = document.getElementById("co-done");
      done.hidden = false;
      done.focus();
      window.scrollTo(0, 0);
      saveCart([]);
      showCart();
      fizz(done.querySelector(".btn"), 30);
    } catch (error) {
      message.textContent = t("Your order could not be sent. Your cart is still saved, please try again.");
      button.disabled = false;
    }
  });
}


// ----- 5. CONTACT FORM: sends the message to NILO's email with Formspree -----
// The form's action="https://formspree.io/f/..." is the address that receives it.
// Each field needs a name="..." so it shows up in the email.

async function send(event) {
  event.preventDefault();                 // stay on the page
  let form = event.target;
  let message = document.getElementById("form-msg");
  let button = form.querySelector("button[type=submit]");
  button.disabled = true;                 // no double sending
  message.textContent = t("Sending…");

  try {
    let answer = await fetch(form.action, {
      method: "POST",
      body: new FormData(form),           // all the fields of the form
      headers: { Accept: "application/json" }
    });
    if (answer.ok) {
      form.reset();
      let who = form.querySelector("#who");
      if (who) who.dispatchEvent(new Event("change"));   // back to the short customer form
      message.textContent = t("Thank you! Your message was sent. We will reply within one working day.");
      fizz(button, 30);
    } else {
      message.textContent = t("Something went wrong. Please try again.");
    }
  } catch (error) {
    message.textContent = t("Could not send right now. Check your internet and try again.");
  }
  button.disabled = false;
}


// The contact form changes with who is writing:
// a customer sees name, email and message; a business also gets company, phone, area and order size.
let who = document.getElementById("who");
if (who) {
  let biz = document.getElementById("biz");
  let subject = document.getElementById("subject");
  let msg = document.getElementById("msg");
  function updateForm() {
    let isBusiness = who.value !== "A customer";
    biz.hidden = !isBusiness;
    // business fields are required only when they are shown
    for (let field of biz.querySelectorAll("[data-biz-required]")) field.required = isBusiness;
    // the email subject tells NILO who wrote
    subject.value = isBusiness ? "Business enquiry: " + who.value : "Customer message";
    msg.placeholder = t(isBusiness ? "Flavours, delivery area, how often" : "How can we help?");
  }
  who.addEventListener("change", updateForm);
  // "Ask your shop for NILO" buttons open this page with a message ready
  if (location.hash === "#ask") {
    msg.value = t("Please stock NILO in my area. My shop is:") + " ";
    msg.focus();
  }
  updateForm();
}


// ----- 6. REVIEWS (home page) -----
// Sample reviews for the project, plus the ones visitors post (saved in localStorage).

const sampleReviews = [
  { name: "Mariam, Zamalek", stars: 5, text: "Tastes like the karkadeh I grew up with, but lighter. The fizz is perfect." },
  { name: "Omar, New Cairo", stars: 5, text: "The mango is dangerously good. It is the only soda in my fridge now." },
  { name: "Karim, shop owner in Giza", stars: 5, text: "Easy to order by the carton and customers keep asking for the guava." }
];

function getMyReviews() {
  try {
    return JSON.parse(localStorage.getItem("niloReviews")) || [];
  } catch (e) {
    return [];
  }
}

// Stop people from typing HTML into a review
function clean(text) {
  return String(text).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; });
}

function showReviews() {
  let grid = document.getElementById("rv-grid");
  if (!grid) return;                // not on the home page

  let all = getMyReviews().concat(sampleReviews);
  let html = "";
  let totalStars = 0;
  for (let r of all) {
    totalStars = totalStars + r.stars;
    html += '<div class="rcard">' +
              '<div class="st">' + "★".repeat(r.stars) + "☆".repeat(5 - r.stars) + '</div>' +
              '<p>' + clean(t(r.text)) + '</p>' +
              '<b>' + clean(t(r.name)) + '</b>' +
            '</div>';
  }
  grid.innerHTML = html;

  let average = totalStars / all.length;
  document.getElementById("rv-avg").innerHTML = average.toFixed(1) + "<small>" + t("average from {n} reviews", { n: all.length }) + "</small>";
}

let rating = 5;
function setStars(n, clicked) {
  rating = n;
  if (clicked) {
    document.querySelectorAll(".stars button").forEach(function (b, i) {
      b.classList.remove("pop");
      if (i < n) { void b.offsetWidth; b.style.animationDelay = (i * 40) + "ms"; b.classList.add("pop"); }
    });
  }
  let buttons = document.querySelectorAll(".stars button");
  buttons.forEach(function (b, i) {
    b.classList.toggle("on", i < n);
    b.setAttribute("aria-pressed", i + 1 === n);
  });
}

function addReview(event) {
  event.preventDefault();
  let form = event.target;
  let name = form.elements.name.value.trim();
  let text = form.elements.text.value.trim();
  let msg = document.getElementById("rv-msg");
  if (!name || !text) {
    msg.textContent = t("Please write your name and area, and say what you think.");
    return;
  }
  let mine = getMyReviews();
  mine.unshift({ name: name, stars: rating, text: text });
  try { localStorage.setItem("niloReviews", JSON.stringify(mine)); } catch (e) {}
  form.reset();
  setStars(5);
  showReviews();
  msg.textContent = t("Thank you for your review!");
  let first = document.querySelector(".rcard");
  if (first) first.classList.add("new");
  fizz(form.querySelector("button[type=submit]"), 24);
}


// ----- 7. FLAVOUR SWITCHER (Flavours page) -----
// "taste" = [sweet, tart, fizz], each out of 5
// "food" = nutrition per 330 ml can (sample values): calories, carbs, fruit sugar, fibre (grams)

const flavours = {
  "karkadeh": { name: "Karkadeh", tag: "Hibiscus, ice cold.", colour: "#ff4f7b", taste: [2, 5, 4],
    food: { kcal: 25, carbs: 9, sugar: 3, fibre: 6 },
    text: "Our first flavour. Deep ruby colour and the tart, floral bite of the hibiscus drink you know from every Egyptian street corner, now with a clean sparkle and no added sugar." },
  "mango": { name: "Mango", tag: "Summer in a can.", colour: "#ffb703", taste: [4, 2, 4],
    food: { kcal: 35, carbs: 12, sugar: 5, fibre: 6 },
    text: "Ripe, smooth mango with a soft sweetness that comes from real fruit and stevia. Rounder and gentler than karkadeh, and the one most people pick first." },
  "lemon-mint": { name: "Lemon Mint", tag: "Fresh and sparkling.", colour: "#2ec4a6", taste: [2, 4, 5],
    food: { kcal: 20, carbs: 8, sugar: 2, fibre: 6 },
    text: "Sharp lemon with a cool wave of fresh mint. It is the lightest, most refreshing flavour in the range and the fizziest." },
  "guava": { name: "Guava", tag: "Sweet and very Egyptian.", colour: "#b5d334", taste: [4, 1, 3],
    food: { kcal: 30, carbs: 11, sugar: 4, fibre: 6 },
    text: "The aroma of a fresh guava juice stand in a can. Sweet, floral and fruity, with the softest fizz of the four." },
  "pure": { name: "Pure", tag: "Pure Nile water, sparkling.", colour: "#7fd8ff", taste: [1, 0, 5],
    food: { kcal: 5, carbs: 6, sugar: 0, fibre: 6 },
    text: "The Nile in a can: clear sparkling water with prebiotic fibre. No flavour, no sugar, just clean bubbles that are good for your gut." }
};

function pickFlavour(key) {
  let f = flavours[key];
  if (!f || !document.getElementById("stage")) return;

  // The title slides in again each time you switch flavour
  document.getElementById("fn").innerHTML = '<span class="word">' + t(f.name) + '</span>';
  document.getElementById("fg").textContent = t(f.tag);
  document.getElementById("fd").textContent = t(f.text);

  // Nutrition table (the macros)
  let g = lang === "ar" ? " جم" : " g";
  let rows = [
    ["Calories", f.food.kcal + " " + t("kcal")],
    ["Carbs", f.food.carbs + g],
    ["Fruit sugar", f.food.sugar + g],
    ["Added sugar", "0" + g],
    ["Prebiotic fibre", f.food.fibre + g],
    ["Protein", "0" + g],
    ["Fat", "0" + g]
  ];
  let table = "<h2>" + t("Nutrition per 330 ml can") + "</h2><dl>";
  for (let r of rows) table += "<div><dt>" + t(r[0]) + "</dt><dd>" + r[1] + "</dd></div>";
  table += "</dl><p class=\"note\">" + t("Sample values for this student project.") + "</p>";
  let macros = document.getElementById("macros");
  macros.innerHTML = table;
  macros.classList.remove("swap");
  void macros.offsetWidth;
  macros.classList.add("swap");

  let can = document.getElementById("bigcan");
  can.src = canImg(key);
  can.alt = t("NILO " + f.name + " can");
  can.classList.remove("pop");
  void can.offsetWidth;                 // restart the "pop" animation
  can.classList.add("pop");

  document.getElementById("stage").style.setProperty("--g", f.colour);   // glow colour
  for (let i = 0; i < 3; i++) {
    document.getElementById("m" + i).style.setProperty("--v", f.taste[i] * 20 + "%");   // taste bars
  }

  let addButton = document.getElementById("fadd");
  addButton.dataset.name = f.name + " can";
  addButton.textContent = t("Add a can, 45 EGP");

  document.querySelectorAll(".picker button").forEach(function (b) {
    b.setAttribute("aria-pressed", b.dataset.f === key);
  });
}


// ----- 8. FOOD PAIRING (Food page) -----

const meals = {
  "koshary":  { dish: "Koshary", can: "karkadeh", name: "Karkadeh", c: "k", why: "The tart hibiscus cuts through the rich tomato sauce and crispy fried onions." },
  "fatteh":   { dish: "Fatteh", can: "lemon-mint", name: "Lemon Mint", c: "l", why: "Lemon and mint lighten a heavy, garlicky, buttery meal." },
  "shawarma": { dish: "Shawarma", can: "mango", name: "Mango", c: "m", why: "Sweet mango balances the spice and the garlic sauce." },
  "taameya":  { dish: "Ta'ameya sandwich", can: "guava", name: "Guava", c: "g", why: "Soft, fruity guava next to crunchy, herby falafel." },
  "grill":    { dish: "Grilled meat", can: "karkadeh", name: "Karkadeh", c: "k", why: "Hibiscus is the classic partner for smoky, fatty grilled meat." },
  "fish":     { dish: "Fried fish", can: "pure", name: "Pure", c: "o", why: "Clean, cold bubbles wash away the oil and let the fish taste like fish." }
};

function showMeal(key, searched) {
  let m = searched || meals[key];
  if (!m || !document.getElementById("res")) return;

  document.getElementById("rt").textContent = t("{dish} goes with {name}", { dish: t(m.dish), name: t(m.name) });
  document.getElementById("rw").textContent = t(m.why);
  document.getElementById("rl").href = "products.html#" + m.can;
  let res = document.getElementById("res");
  res.className = "result " + m.c;
  void res.offsetWidth;                 // restart the arrival animation
  res.classList.add("swap");
  document.getElementById("rcan").innerHTML = '<img class="pimg" src="' + canImg(m.can) + '" alt="' + t("NILO " + m.name + " can") + '">';

  document.querySelectorAll(".chips button[data-d]").forEach(function (b) {
    b.setAttribute("aria-pressed", b.dataset.d === key);
  });
}


// ----- 9. VIDEO FILTER (Watch page) -----

function filterVideos(button) {
  let type = button.dataset.v;           // "all", "Influencers" or "Events"
  document.querySelectorAll("[data-v]").forEach(function (b) {
    b.setAttribute("aria-pressed", b === button);
  });
  let shown = 0;
  document.querySelectorAll(".vc").forEach(function (card) {
    card.hidden = (type !== "all" && card.dataset.c !== type);
    card.classList.remove("in-filter");
    if (!card.hidden) {
      void card.offsetWidth;
      card.style.setProperty("--d", (shown++ * 70) + "ms");
      card.classList.add("in-filter");
    }
  });
}

function playVideo(button) {
  toast(t("Video coming soon"));
}


// ----- 10. ORDER CALCULATOR (Shop page) -----
// Round up to full cartons of 24, then the price per can depends on the size.

function calculate() {
  let input = document.getElementById("calc-n");
  if (!input) return;

  let maxCans = 24000;                     // 10 full pallets; bigger orders get a quote
  let wanted = Math.max(1, Number(input.value) || 1);
  let tooMany = wanted > maxCans;
  if (tooMany) wanted = maxCans;
  let cartons = Math.ceil(wanted / 24);
  let cans = cartons * 24;

  let pricePerCan = 36;                    // carton price
  if (cans >= 240) pricePerCan = 33;       // shelf pack
  if (cans >= 1200) pricePerCan = 30;      // half pallet
  if (cans >= 2400) pricePerCan = 27;      // full pallet

  let total = cans * pricePerCan;
  document.getElementById("calc-out").innerHTML = "<b>" +
    t("{c} cartons ({n} cans) at {p} EGP per can = {t} EGP",
      { c: num(cartons), n: num(cans), p: pricePerCan, t: num(total) }) + "</b>" +
    (tooMany ? "<br><small>" + t("For more than 10 pallets (24,000 cans), ask us for a quote.") + "</small>" : "");

  let button = document.getElementById("calc-add");
  button.dataset.name = "Custom order (" + cartons + " cartons)";
  button.dataset.price = total;
  button.dataset.cans = cans;
}


// ----- ONE CLICK LISTENER FOR THE WHOLE SITE -----
// We check what was clicked and call the right function.

document.addEventListener("click", function (event) {
  let el = event.target;

  let add = el.closest(".add");
  if (add && add.dataset.cans) openFlavourPicker(add);   // packs: choose flavours first (section 15)
  else if (add) addToCart(add);

  let qty = el.closest(".qty button");
  if (qty) changeQty(qty.dataset.name, Number(qty.dataset.amount));

  let star = el.closest(".stars button");
  if (star) setStars(Number(star.dataset.n), true);

  let flavour = el.closest("[data-f]");
  if (flavour) {
    pickFlavour(flavour.dataset.f);
    if (flavour.classList.contains("try")) window.scrollTo({ top: 0, behavior: "smooth" });
  }

  let meal = el.closest("[data-d]");
  if (meal) {
    showMeal(meal.dataset.d);
    // if the answer is below the screen, slide down to it
    let res = document.getElementById("res");
    let r = res.getBoundingClientRect();
    if (r.bottom > window.innerHeight || r.top < 0) {
      res.scrollIntoView({ behavior: calm.matches ? "auto" : "smooth", block: "center" });
    }
  }

  let filter = el.closest("[data-v]");
  if (filter) filterVideos(filter);

  let read = el.closest(".read");                 // Blog: open or close the full article
  if (read) {
    let art = document.getElementById(read.getAttribute("aria-controls"));
    let open = art.hidden;
    art.hidden = !open;
    read.setAttribute("aria-expanded", open);
    if (!read.dataset.label) read.dataset.label = read.textContent;
    read.textContent = open ? t("Show less") : read.dataset.label;
  }

  let video = el.closest(".vp");
  if (video) playVideo(video);

  // Language buttons: save the choice and reload the page in that language
  let langButton = el.closest("[data-lang]");
  if (langButton) {
    try { localStorage.setItem("niloLang", langButton.dataset.lang); } catch (e) {}
    location.reload();
  }
});


// ----- SHOP SWITCH: "For me" (single cans) or "For my shop" (cartons and pallets) -----
// Only one side shows. Links to shop.html#wholesale open the shop side. The cart is always there.
let modeButtons = document.querySelectorAll("[data-mode]");
function setMode(mode) {
  document.getElementById("retail").hidden = (mode !== "me");
  document.getElementById("wholesale").hidden = (mode !== "shop");
  modeButtons.forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.mode === mode); });
}
if (modeButtons.length) {
  modeButtons.forEach(function (b) {
    b.addEventListener("click", function () {
      setMode(b.dataset.mode);
      setupStories();                 // the pack story measures itself again (section 11)
    });
  });
  // footer links like "Wholesale packs" or "Single cans" pick the right side
  window.addEventListener("hashchange", function () {
    if (location.hash === "#wholesale") setMode("shop");
    if (location.hash === "#retail") setMode("me");
    setupStories();
  });
  setMode(location.hash === "#wholesale" ? "shop" : "me");
}


// ----- 11. SCROLL MOMENTS -----
// Both follow the scrollbar (they run back when you scroll up) and only move inside their own section.
// With "reduce motion" switched on in the system, they stay still and everything is readable.

let calmQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
// "calm" is true when the phone/computer asks for less motion OR "Stop animations" is on in the accessibility menu
let calm = {
  get matches() { return calmQuery.matches || document.documentElement.classList.contains("a11y-calm"); },
  addEventListener: function (type, fn) { calmQuery.addEventListener(type, fn); }
};

// a) Pinned stories: the section stays on screen while each next part is uncovered from below.
//    Home: the four flavours. Shop: carton, shelf pack, half pallet, full pallet.
//    Each story: a root (tall when live), a pin (stays on screen), its parts, and markers that show where you are.
let stories = [
  { root: ".chapters", pin: ".ch-pin", part: ".ch", marks: ".ch-dots i" },
  { root: ".packs-story", pin: ".ps-pin", part: ".pk", marks: ".ps-steps li" }
].map(function (s) {
  let root = document.querySelector(s.root);
  if (!root) return null;
  return { root: root, pin: root.querySelector(s.pin), parts: root.querySelectorAll(s.part), marks: root.querySelectorAll(s.marks) };
}).filter(Boolean);

function storyTravel(st) {
  let foot = parseFloat(getComputedStyle(st.root).paddingBottom) || 0;   // room under the pinned part
  return { travel: st.root.offsetHeight - st.pin.offsetHeight - foot, top: parseFloat(getComputedStyle(st.pin).top) || 0 };
}
function setupStories() {
  for (let st of stories) {
    st.root.classList.toggle("is-live", !calm.matches && window.innerHeight >= 600 && window.innerWidth > 800);
  }
  updateStories();
}
function updateStories() {
  for (let st of stories) {
    if (!st.root.classList.contains("is-live")) continue;
    let m = storyTravel(st);
    let n = st.parts.length;
    let x = Math.min(Math.max((m.top - st.root.getBoundingClientRect().top) / m.travel, 0), 1) * (n - 1);   // 0 to n-1
    let current = 0;
    st.parts.forEach(function (part, i) {
      // a short hold, then the next part is uncovered over half of its stretch of scroll, then it holds
      let p = i === 0 ? 1 : Math.min(Math.max((x - (i - 1) - 0.3) / 0.5, 0), 1);
      part.style.setProperty("--p", p.toFixed(3));
      if (p >= 0.5) current = i;
    });
    st.parts.forEach(function (part, i) { part.classList.toggle("is-on", i === current); });
    st.marks.forEach(function (mk, i) {
      mk.classList.toggle("on", i === current);
      mk.classList.toggle("past", i < current);
    });
  }
}
// Keyboard: tabbing to a button inside a part scrolls to that part
for (let st of stories) {
  st.parts.forEach(function (part, i) {
    part.addEventListener("focusin", function () {
      if (!st.root.classList.contains("is-live")) return;
      let m = storyTravel(st);
      let y = window.scrollY + st.root.getBoundingClientRect().top - m.top + m.travel * Math.max(i - 0.15, 0) / (st.parts.length - 1);
      window.scrollTo(0, Math.round(y));
    });
  });
}

// a2) Home: the glowing line. It runs past every can, draws itself as you scroll down
//     (and undraws when you scroll up), and takes the colour of the flavour on screen.
let flow = document.querySelector(".flow");
let flowLength = 0;
function buildFlowLine() {
  if (!flow) return;
  let svg = flow.querySelector(".flow-line");
  let paths = svg.querySelectorAll("path");
  let w = flow.clientWidth, h = flow.offsetHeight;
  svg.setAttribute("viewBox", "0 0 " + w + " " + h);
  let narrow = w < 800;
  let rtl = document.documentElement.dir === "rtl";
  // the points the line passes through: the top, next to each can (left and right in turn), the bottom
  let points = [[w / 2, 0]];
  flow.querySelectorAll(".stop").forEach(function (stop, i) {
    let side = (i % 2 === 0) !== rtl ? 0 : 1;
    let x = narrow ? (side ? w * 0.94 : w * 0.06) : (side ? w * 0.72 : w * 0.28);
    points.push([x, stop.offsetTop + stop.offsetHeight / 2]);
  });
  points.push([w / 2, h]);
  // smooth S-bends between the points
  let d = "M " + points[0][0] + " " + points[0][1];
  for (let i = 1; i < points.length; i++) {
    let x0 = points[i - 1][0], y0 = points[i - 1][1], x1 = points[i][0], y1 = points[i][1];
    let my = (y0 + y1) / 2;
    d += " C " + x0 + " " + my + ", " + x1 + " " + my + ", " + x1 + " " + y1;
  }
  paths.forEach(function (p) { p.setAttribute("d", d); });
  flowLength = paths[1].getTotalLength();
  paths.forEach(function (p) { p.style.strokeDasharray = flowLength; });
  updateFlowLine();
}
function updateFlowLine() {
  if (!flow || !flowLength) return;
  let r = flow.getBoundingClientRect();
  // how far the line is drawn: up to 65% of the screen height
  let p = calm.matches ? 1 : Math.min(Math.max((window.innerHeight * 0.65 - r.top) / r.height, 0), 1);
  flow.querySelectorAll(".flow-line path").forEach(function (path) {
    path.style.strokeDashoffset = flowLength * (1 - p);
  });
  // the flavour nearest the middle of the screen gives the line its colour
  let middle = window.innerHeight / 2, best = null, bestGap = Infinity;
  flow.querySelectorAll(".stop").forEach(function (stop) {
    let b = stop.getBoundingClientRect();
    let gap = Math.abs(b.top + b.height / 2 - middle);
    if (gap < bestGap) { bestGap = gap; best = stop; }
  });
  flow.querySelectorAll(".stop").forEach(function (stop) { stop.classList.toggle("on", stop === best); });
  if (best) flow.style.setProperty("--line", best.dataset.colour);
}
if (flow) {
  window.addEventListener("load", buildFlowLine);   // after the photos have their size
  buildFlowLine();
}

// b) Light-up text: every word starts half-lit and turns fully lit as it passes the middle of the screen.
//    Home: the big statement. About: the story.
let lightWords = [];
for (let block of document.querySelectorAll("[data-light]")) {
  let walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT);
  let nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  for (let node of nodes) {
    let parts = node.nodeValue.split(/(\s+)/);
    let frag = document.createDocumentFragment();
    for (let part of parts) {
      if (!part) continue;
      if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); continue; }
      let span = document.createElement("span");
      span.className = "w";
      span.textContent = part;
      frag.appendChild(span);
      lightWords.push(span);
    }
    node.parentNode.replaceChild(frag, node);
  }
}
function updateLight() {
  let line = window.innerHeight * 0.62;
  for (let w of lightWords) {
    w.classList.toggle("lit", calm.matches || w.getBoundingClientRect().top < line);
  }
}

// c) Home hero: the three cans fan apart and lift as you scroll away (the middle one grows a little)
let heroCans = document.querySelector(".hero-cans");
function updateHeroCans() {
  if (!heroCans) return;
  let hero = document.querySelector(".hero");
  let p = calm.matches ? 0 : Math.min(Math.max(window.scrollY / hero.offsetHeight, 0), 1);
  heroCans.style.setProperty("--hp", p.toFixed(3));   // the cans spread out and lift (style.css)
}

// d) Footer: the giant NILO fills with colour from start to end as the footer comes into view
let footerMark = null;
function updateFooterMark() {
  footerMark = footerMark || document.querySelector(".f-mark");
  if (!footerMark) return;
  let r = footerMark.getBoundingClientRect();
  let p = Math.min(Math.max((window.innerHeight - r.top) / (r.height + 80), 0), 1);
  footerMark.style.setProperty("--fp", p.toFixed(3));
}

// One scroll listener, at most one update per frame
let ticking = false;
function onScroll() {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(function () {
    ticking = false;
    updateStories();
    updateFlowLine();
    updateLight();
    updateHeroCans();
    updateFooterMark();
  });
}
window.addEventListener("scroll", onScroll, { passive: true });
window.addEventListener("resize", function () { setupStories(); buildFlowLine(); onScroll(); });
calm.addEventListener("change", function () { setupStories(); onScroll(); });
setupStories();
onScroll();


// ----- 12. HOME HERO: THE CANS KEEP SWITCHING PLACES -----
// Five places: right → centre → left → back → back2 (then to the right again). Every 3 seconds the cans move one place.
// A side can you tap comes to the front; the front can opens its flavour. It stops while you point at it,
// with the pause button, when the tab is hidden and with reduced motion.
let carousel = document.querySelector(".hero-cans");
if (carousel) {
  let places = ["right", "center", "left", "back", "back2"];   // two hidden places behind, for five cans
  let cans = carousel.querySelectorAll(".hc");
  let pauseBtn = carousel.querySelector(".hc-pause");
  let paused = false, hovering = false;

  function move(steps) {          // +1: one place forward, -1: one place back
    cans.forEach(function (can) {
      let i = places.indexOf(can.dataset.pos);
      can.dataset.pos = places[(i + steps + places.length) % places.length];
    });
    showFront();
  }
  function showFront() {
    let front = carousel.querySelector('.hc[data-pos="center"]');
    let key = front.dataset.hc;
    let f = flavours[key];
    carousel.dataset.flavour = key;
    document.querySelector(".hero").style.setProperty("--hg", f.colour);
    let name = carousel.querySelector(".hc-name");
    name.href = "products.html#" + key;
    name.style.setProperty("--c", f.colour);
    name.querySelector("b").textContent = t(f.name);
    name.querySelector(".fruit").src = "img/fruit-" + key + ".webp";   // the real fruit next to the name
    name.querySelector(".hc-tag").textContent = t(f.tag);
    name.classList.remove("swap");
    void name.offsetWidth;
    name.classList.add("swap");
    cans.forEach(function (can) {
      // only the front can is a link to its flavour; the others bring themselves to the front
      can.setAttribute("aria-label", can.dataset.pos === "center" ? t(f.name) + ": " + t("See the flavour") : t("Show " + flavours[can.dataset.hc].name));
      can.tabIndex = can.dataset.pos.indexOf("back") === 0 ? -1 : 0;
    });
  }
  carousel.addEventListener("click", function (event) {
    let can = event.target.closest(".hc");
    if (can) {
      let pos = can.dataset.pos;
      if (pos === "center") { location.href = "products.html#" + can.dataset.hc; return; }
      move(pos === "right" ? 1 : pos === "left" ? -1 : 0);
      restart();
    }
    if (event.target.closest(".hc-pause")) {
      paused = !paused;
      pauseBtn.setAttribute("aria-pressed", paused);
      pauseBtn.setAttribute("aria-label", paused ? t("Play") : t("Pause"));
    }
  });
  let stage = carousel.querySelector(".hc-stage");
  stage.addEventListener("pointerenter", function () { hovering = true; });
  stage.addEventListener("pointerleave", function () { hovering = false; });
  stage.addEventListener("focusin", function () { hovering = true; });
  stage.addEventListener("focusout", function () { hovering = false; });

  let timer;
  function restart() {
    clearInterval(timer);
    timer = setInterval(function () {
      if (!paused && !hovering && !calm.matches && !document.hidden) move(1);
    }, 3000);
  }
  if (calm.matches) { paused = true; pauseBtn.hidden = true; }
  showFront();
  carousel.querySelector(".hc-name").classList.remove("swap");
  restart();
}


// ----- 13. LANGUAGE MENU (globe button) -----
// The globe opens a small menu with the three languages. Click outside or press Escape to close it.
let langBox = document.querySelector(".lang");
let langBtn = langBox.querySelector(".lang-btn");
let langMenu = langBox.querySelector(".lang-menu");

function setLangMenu(open) {
  langMenu.hidden = !open;
  langBtn.setAttribute("aria-expanded", open);
  if (open) langMenu.querySelector('[aria-pressed="true"]').focus();
}
langBtn.addEventListener("click", function () { setLangMenu(langMenu.hidden); });
document.addEventListener("click", function (event) {
  if (!langBox.contains(event.target)) setLangMenu(false);
});
document.addEventListener("keydown", function (event) {
  if (event.key === "Escape" && !langMenu.hidden) { setLangMenu(false); langBtn.focus(); }
});


// ----- 14. ASK NILO: the chatbot -----
// A chat bubble on every page. It answers from a list of questions and answers (the FAQ and a few more):
// tap a question, or type your own and it finds the closest one by its keywords.
// If nothing matches, it offers to send the question to NILO's email (Formspree, like the contact form).
const botAnswers = [
  { q: "Which flavours do you have?", a: "Five: Karkadeh, Mango, Lemon Mint, Guava and Pure, our plain sparkling water with prebiotic fibre. Two Ramadan flavours are coming soon.",
    keys: ["flavour", "flavor", "taste", "karkadeh", "mango", "guava", "lemon", "saveur", "goût", "نكه", "طعم"] },
  { q: "How much does a can cost?", a: "A single can is 45 EGP. By the carton it is 36 EGP per can, and it drops to 27 EGP per can for a full pallet.",
    keys: ["price", "cost", "how much", "egp", "cheap", "prix", "combien", "coût", "سعر", "بكام", "كام", "تمن"] },
  { q: "How do I order?", a: "Add cans or packs to your cart, open the cart and press Checkout. Fill in your phone and address, choose cash or InstaPay, and we deliver within 2 days.",
    keys: ["order", "buy", "cart", "checkout", "purchase", "commander", "acheter", "panier", "اطلب", "طلب", "اشتري", "سلة"] },
  { q: "What does \"prebiotic\" mean?", a: "Prebiotics are plant fibres that feed the good bacteria in your gut.",
    keys: ["prebiotic", "fibre", "fiber", "gut", "bacteria", "prébiotique", "intestin", "بريبايوتك", "ألياف", "معدة", "بكتيريا"] },
  { q: "Is NILO sugar free?", a: "We add no sugar. NILO is sweetened with stevia and real fruit.",
    keys: ["sugar", "sweet", "sucre", "سكر", "مسكر", "حلو"] },
  { q: "How many calories are in a can?", a: "Between 20 and 35, depending on the flavour. The prebiotic fibre has a few calories, but there is no added sugar.",
    keys: ["calorie", "kcal", "nutrition", "سعر حراري", "سعرات"] },
  { q: "Do you deliver?", a: "Yes, everywhere in Cairo and Giza, within 2 days. Wholesale orders over 5,000 EGP ship free.",
    keys: ["deliver", "shipping", "ship", "livr", "livraison", "توصيل", "شحن", "توصل"] },
  { q: "Where can I buy NILO?", a: "Online in our shop, and soon in Zamalek, New Cairo and Sheikh Zayed.",
    keys: ["where", "store", "shop near", "supermarket", "où", "magasin", "فين", "منين", "محل", "سوبرماركت"] },
  { q: "What is the smallest wholesale order?", a: "One carton of 24 cans. Prices fall for shelf packs (240 cans), half pallets (1,200) and full pallets (2,400).",
    keys: ["wholesale", "carton", "pallet", "bulk", "minimum", "gros", "palette", "جملة", "كرتونة", "باليت"] },
  { q: "Can I mix flavours in one order?", a: "Yes. When you add a pack to your cart, choose one flavour, a mix of all five, or your own split, for example 12 Mango and 12 Guava.",
    keys: ["mix", "different", "mélanger", "mélange", "أخلط", "اخلط", "مشكل"] },
  { q: "Do you give invoices and credit terms?", a: "Every order gets an invoice. Credit terms are available for repeat supermarket and supplier accounts. Ask us when you request a quote.",
    keys: ["invoice", "credit", "pay later", "facture", "crédit", "فاتورة", "تسهيلات", "آجل"] },
  { q: "How can I contact you?", a: "Call customer service on 0100 000 6456, use the Contact page or write to hello@nilo.eg. We reply within one working day.",
    keys: ["contact", "email", "mail", "phone", "talk", "joindre", "téléphone", "تواصل", "ايميل", "تليفون", "رقم"] },
  { q: "Is NILO OK during pregnancy?", a: "NILO has no caffeine, no alcohol and no added sugar, and prebiotic fibre is also found in everyday foods like bananas and onions. Most people can enjoy it, but if you are pregnant, check with your doctor first, as with any new food or drink.",
    keys: ["pregnan", "enceinte", "grossesse", "حامل", "الحمل", "حمل"] },
  { q: "Can I drink NILO while breastfeeding?", a: "NILO has no caffeine and no alcohol. Many breastfeeding mothers drink sparkling drinks without problems, but ask your doctor if you are unsure.",
    keys: ["breastfe", "nursing", "allait", "رضاعة", "رضعة", "مرضع"] },
  { q: "Can children drink NILO?", a: "Yes. NILO has no caffeine and no added sugar, so it is a better choice than regular soda. For young children, start with half a can, because fibre can be new to their stomach.",
    keys: ["child", "kid", "enfant", "أطفال", "طفل", "عيال", "ولاد", "ابني", "بنتي"] },
  { q: "Is NILO OK for people with diabetes?", a: "NILO has no added sugar and is sweetened with stevia, which does not raise blood sugar. The real fruit adds a few grams of natural sugar, and Pure has none at all. If you have diabetes, check the nutrition of each flavour and ask your doctor.",
    keys: ["diabet", "blood sugar", "insulin", "diabète", "glycémie", "سكري", "السكر في الدم", "مريض سكر", "انسولين"] },
  { q: "Does NILO have caffeine?", a: "No. NILO is caffeine-free, so you can drink it in the evening or before you sleep.",
    keys: ["caffein", "caféine", "coffee", "energy drink", "sleep", "كافيين", "منبه", "نوم", "قهوة"] },
  { q: "What sweetener do you use?", a: "Stevia, a natural sweetener that comes from a plant, plus real fruit. No aspartame and no artificial sweeteners. Pure is not sweetened at all.",
    keys: ["sweetener", "stevia", "aspartam", "édulcorant", "stévia", "محلي", "ستيفيا", "اسبارتام", "أسبارتام"] },
  { q: "What is inside a can?", a: "Sparkling water, prebiotic fibre, real fruit, natural flavour, stevia and a little lemon juice. Pure is only sparkling water and prebiotic fibre.",
    keys: ["ingredient", "inside", "made of", "contain", "ingrédient", "composition", "مكونات", "فيه ايه", "فيها ايه", "جواه"] },
  { q: "Is NILO safe if I have allergies?", a: "The NILO recipe has no nuts, milk, eggs, soy or gluten. If you have a serious allergy, always read the label on the can and ask your doctor.",
    keys: ["allerg", "nuts", "peanut", "lactose", "dairy", "milk", "allergie", "arachide", "حساسية", "مكسرات", "لاكتوز", "لبن"] },
  { q: "Is NILO gluten-free?", a: "Yes, there is no gluten in any NILO flavour.",
    keys: ["gluten", "celiac", "coeliac", "cœliaque", "جلوتين", "سيلياك"] },
  { q: "Is NILO vegan?", a: "Yes, every flavour is 100% plant-based.",
    keys: ["vegan", "végan", "vegetarian", "végétarien", "plant-based", "نباتي", "فيجان"] },
  { q: "Is NILO halal?", a: "Yes. NILO has no alcohol and no animal ingredients, so it is halal.",
    keys: ["halal", "alcohol", "alcool", "حلال", "كحول"] },
  { q: "How many cans can I drink a day?", a: "One or two cans a day is a good amount. Prebiotic fibre is good for you, but a lot at once can make some people feel bloated.",
    keys: ["how many can", "per day", "a day", "every day", "par jour", "combien de canettes", "كام علبة", "في اليوم", "يوميا", "كل يوم"] },
  { q: "Will NILO upset my stomach?", a: "Most people feel fine. If you are new to fibre, start with one can a day so your gut can get used to it. If you have a sensitive stomach or IBS, ask your doctor first.",
    keys: ["stomach", "bloat", "gas", "ibs", "colon", "ventre", "ballonn", "estomac", "انتفاخ", "غازات", "القولون", "بطني", "معدتي"] },
  { q: "Is NILO good for a diet?", a: "Yes. With 20 to 35 calories, and only 5 for Pure, it is an easy swap for a regular soda, which has around 140. For keto, Pure is the best choice.",
    keys: ["diet", "keto", "weight", "lose", "slim", "régime", "maigrir", "poids", "دايت", "رجيم", "وزن", "كيتو", "تخسيس"] },
  { q: "Is NILO good for my gut?", a: "Prebiotic fibre feeds the good bacteria in your gut, which helps digestion. NILO is a tasty way to add some fibre, but it is not a medicine and does not replace a balanced diet.",
    keys: ["good for", "healthy", "health", "digestion", "santé", "sain", "bon pour", "صحي", "مفيد", "هضم", "صحة"] },
  { q: "Can I drink NILO with my medicine?", a: "NILO is a soft drink with no caffeine and no alcohol. If you take medicine every day or have a medical condition, ask your doctor or pharmacist.",
    keys: ["medicine", "medication", "pill", "tablet", "médicament", "دوا", "أدوية", "ادوية", "علاج"] },
  { q: "Is NILO good after sport?", a: "Yes, it is a light, fizzy way to drink after the gym. For long, hard training you also need plain water and salts.",
    keys: ["sport", "gym", "workout", "training", "football", "entraînement", "salle", "جيم", "رياضة", "تمرين", "كورة"] },
  { q: "Is NILO good for Ramadan?", a: "Yes! It is a light choice at iftar and suhoor, with no added sugar. Our Ramadan flavours, Qamar El Din and Tamr Hindi, are coming soon.",
    keys: ["ramadan", "iftar", "suhoor", "sohour", "fasting", "ramadhan", "jeûne", "رمضان", "فطار", "سحور", "صيام"] },
  { q: "What is NILO Pure?", a: "Plain sparkling water with prebiotic fibre: no flavour, no sugar and only 5 calories. It is the Nile in a can.",
    keys: ["is pure", "nilo pure", "plain", "unflavoured", "unflavored", "nature", "sans goût", "بيور", "سادة", "من غير طعم"] },
  { q: "Which flavour should I try first?", a: "Mango is our most popular. If you like it less sweet, try Lemon Mint, and if you want no flavour at all, try Pure.",
    keys: ["best", "recommend", "favourite", "favorite", "popular", "try first", "meilleur", "conseil", "préféré", "أحسن", "انصح", "تنصح", "الأشهر"] },
  { q: "Does NILO taste like a regular soda?", a: "It is fizzy like a soda, but lighter and less sweet, with the taste of real fruit.",
    keys: ["taste like", "like soda", "like coca", "like pepsi", "comme un soda", "coca", "pepsi", "طعمه", "زي الكولا", "بيبسي", "كوكاكولا"] },
  { q: "How big is a can?", a: "Every can is 330 ml.",
    keys: [" ml", "size", "how big", "volume", "taille", "حجم", "مل", "كبيرة"] },
  { q: "How long does NILO last?", a: "12 months unopened. Keep it somewhere cool and out of the sun, and serve it cold. Once open, drink it the same day.",
    keys: ["expir", "shelf life", "last", "storage", "keep it", "fridge", "conserv", "périm", "frigo", "صلاحية", "تخزين", "تلاجة", "تنتهي", "احفظ"] },
  { q: "Where is NILO made?", a: "NILO is an Egyptian brand, made for Egypt, with Egyptian flavours.",
    keys: ["made in", "where is nilo made", "made where", "egyptian", "produced", "fabriqué", "origine", "مصنوع", "مصري", "اتعمل فين"] },
  { q: "Are the cans recyclable?", a: "Yes, aluminium cans can be recycled again and again.",
    keys: ["recycl", "environment", "plastic", "environnement", "تدوير", "بيئة", "بلاستيك"] },
  { q: "Are new flavours coming?", a: "Yes, Qamar El Din and Tamr Hindi are coming for Ramadan.",
    keys: ["new flavour", "new flavor", "coming", "next flavour", "nouvelle", "bientôt", "نكهة جديدة", "جديد", "قريب"] },
  { q: "Is NILO like Poppi or Olipop?", a: "Same idea, made for Egypt. Like them, NILO is a prebiotic soda with little sugar, but with Egyptian flavours like Karkadeh and Guava.",
    keys: ["poppi", "olipop", "similar", "same idea", "pareil", "شبه", "نفس الفكرة"] },
  { q: "How can I pay?", a: "Cash on delivery or InstaPay. There is no online card payment yet.",
    keys: ["pay", "payment", "cash", "instapay", "card", "visa", "payer", "paiement", "espèces", "carte", "دفع", "ادفع", "كاش", "انستاباي", "فيزا"] },
  { q: "How long does delivery take?", a: "Within 2 days in Cairo and Giza. We call you first to confirm the time.",
    keys: ["how long", "delivery time", "deliver", "days", "arrive", "délai", "quand", "jours", "امتى", "كام يوم", "يوصل", "هيوصل"] },
  { q: "How much is delivery?", a: "Delivery is free for wholesale orders over 5,000 EGP. For smaller orders, we tell you the delivery fee when we call to confirm.",
    keys: ["delivery fee", "delivery cost", "how much is delivery", "shipping cost", "free delivery", "frais de livraison", "livraison gratuite", "مصاريف الشحن", "سعر التوصيل", "شحن مجاني", "التوصيل بكام"] },
  { q: "Do you deliver outside Cairo?", a: "For now we deliver in Cairo and Giza. Other cities are coming; send us a message and we will tell you first.",
    keys: ["alexandria", "outside cairo", "other city", "governorate", "alex", "autre ville", "alexandrie", "اسكندرية", "محافظة", "بره القاهرة"] },
  { q: "Can I change or cancel my order?", a: "Yes, call customer service on 0100 000 6456 before your order leaves us.",
    keys: ["cancel", "change my order", "modify", "annuler", "modifier", "ألغي", "الغي", "إلغاء", "اغير", "أغير"] },
  { q: "What if a can arrives damaged?", a: "Tell us within 2 days with a photo and we replace it for free.",
    keys: ["damaged", "broken", "return", "refund", "replace", "cassé", "abîmé", "rembours", "retour", "مكسور", "مرتجع", "استرجاع", "تالف", "بايظ"] },
  { q: "Where is my order?", a: "After checkout you get an order number, like NILO-4821. Call 0100 000 6456 with it and we tell you where your order is.",
    keys: ["where is my order", "my order", "track", "order number", "suivi", "ma commande", "numéro de commande", "فين الأوردر", "فين طلبي", "تتبع", "رقم الطلب"] },
  { q: "Can I order NILO for an event or a wedding?", a: "Yes! For weddings, parties and company events, order cartons or pallets in the Shop, or ask us for a quote on the Contact page.",
    keys: ["event", "wedding", "party", "gift", "birthday", "événement", "mariage", "fête", "cadeau", "فرح", "حفلة", "مناسبة", "هدية", "عيد ميلاد"] },
  { q: "How can my shop sell NILO?", a: "Choose \"For my shop\" on the Shop page and order cartons or pallets, or send a business message on the Contact page. We deliver to supermarkets, kiosks, cafés and gyms.",
    keys: ["stockist", "sell nilo", "my shop", "kiosk", "distributor", "resell", "revendre", "mon magasin", "distributeur", "أبيع", "ابيع", "كشك", "موزع", "اوزع"] },
  { q: "Do you supply cafés and restaurants?", a: "Yes. Cafés and restaurants order by the carton and get wholesale prices. Ask us on the Contact page.",
    keys: ["café", "cafe", "restaurant", "hotel", "hôtel", "كافيه", "مطعم", "فندق"] },
  { q: "What should I drink with my food?", a: "Try our Food page: pick or search any dish and we tell you which flavour goes with it.",
    keys: ["food", "meal", "dish", "eating", "lunch", "dinner", "manger", "plat", "repas", "أكل", "وجبة", "اكلة", "غدا", "عشا"] },
  { q: "Are you hiring?", a: "We are a young brand and will share jobs soon. You can already send us your CV through the Contact page.",
    keys: ["job", "hiring", "career", "intern", "work with you", "emploi", "stage", "recrut", "شغل", "وظيفة", "تدريب", "تقديم"] },
  { q: "Who is behind NILO?", a: "NILO was founded in Egypt. The website was designed and built by co-founder Yusuf Khaled. Read more on the About page.",
    keys: ["who is behind", "who made", "founder", "owner", "the team", "fondateur", "équipe", "مين ورا", "مؤسس", "صاحب", "فريق"] }
];

document.body.insertAdjacentHTML("beforeend",
  '<button type="button" class="bot-btn" aria-expanded="false" aria-controls="bot" aria-label="' + t("Ask NILO") + '">' +
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H9l-5 4V5Z"/></svg><span>' + t("Ask NILO") + '</span></button>' +
  '<section class="bot" id="bot" role="dialog" aria-label="' + t("Ask NILO") + '" hidden>' +
    '<header class="bot-head"><b>' + t("Ask NILO") + '</b><small>' + t("Answers from our FAQ") + '</small>' +
      '<button type="button" class="bot-close" aria-label="' + t("Close") + '">✕</button></header>' +
    '<div class="bot-log" aria-live="polite"></div>' +
    '<form class="bot-form"><input type="text" name="q" autocomplete="off" placeholder="' + t("Type your question…") + '" aria-label="' + t("Type your question…") + '">' +
      '<button type="submit" class="btn">' + t("Send") + '</button></form>' +
  '</section>');

let bot = document.getElementById("bot");
let botBtn = document.querySelector(".bot-btn");
let botLog = bot.querySelector(".bot-log");
let botInput = bot.querySelector(".bot-form input");
let asked = [];          // questions already answered (they are not offered again)

// Add a chat bubble: "bot" or "me"
function say(who, html) {
  botLog.insertAdjacentHTML("beforeend", '<div class="msg from-' + who + '">' + html + '</div>');
  botLog.scrollTop = botLog.scrollHeight;
}
// Offer question buttons the visitor has not asked yet
function offerQuestions(label, howMany) {
  let left = botAnswers.filter(function (item) { return asked.indexOf(item.q) < 0; }).slice(0, howMany);
  if (!left.length) return;
  let html = '<p class="chips-label">' + label + '</p><div class="bot-chips">';
  for (let item of left) html += '<button type="button" data-q="' + clean(item.q) + '">' + clean(t(item.q)) + '</button>';
  say("bot", html + '</div>');
}
function answer(item) {
  asked.push(item.q);
  say("bot", clean(t(item.a)));
  offerQuestions(t("Other questions"), 3);
}
// Find the answer whose keywords best match what the visitor typed
function findAnswer(text) {
  let words = text.toLowerCase();
  let best = null, bestScore = 0;
  for (let item of botAnswers) {
    let score = 0;
    for (let key of item.keys) if (words.indexOf(key) >= 0) score++;
    if (score > bestScore) { bestScore = score; best = item; }
  }
  return best;
}
function setBot(open) {
  bot.hidden = !open;
  botBtn.setAttribute("aria-expanded", open);
  if (open) {
    if (!botLog.children.length) {
      say("bot", t("Hi! I'm the NILO assistant. Tap a question or type your own."));
      offerQuestions(t("Popular questions"), 6);
    }
    botInput.focus();
  } else {
    botBtn.focus();
  }
}
botBtn.addEventListener("click", function () { setBot(bot.hidden); });
bot.querySelector(".bot-close").addEventListener("click", function () { setBot(false); });
document.addEventListener("keydown", function (event) {
  if (event.key === "Escape" && !bot.hidden) setBot(false);
});
// Tapping a question button
botLog.addEventListener("click", function (event) {
  let chip = event.target.closest("[data-q]");
  if (!chip) return;
  let item = botAnswers.find(function (i) { return i.q === chip.dataset.q; });
  say("me", clean(t(item.q)));
  answer(item);
});
// Typing a question
bot.querySelector(".bot-form").addEventListener("submit", function (event) {
  event.preventDefault();
  let text = botInput.value.trim();
  if (!text) return;
  botInput.value = "";
  say("me", clean(text));
  let item = findAnswer(text);
  if (item) {
    answer(item);
  } else {
    // No match: offer to send the question to the NILO team by email
    say("bot", t("I'm not sure about that one yet. Want me to send your question to the NILO team?") +
      '<form class="bot-ask"><input type="email" name="email" required placeholder="' + t("Your email (so we can reply)") + '" aria-label="' + t("Your email (so we can reply)") + '">' +
      '<input type="hidden" name="message" value="' + clean(text) + '">' +
      '<input type="hidden" name="_subject" value="Question from Ask NILO">' +
      '<button type="submit" class="btn alt">' + t("Send to the team") + '</button></form>');
  }
});
// Sending an unanswered question to NILO's email
botLog.addEventListener("submit", async function (event) {
  let form = event.target.closest(".bot-ask");
  if (!form) return;
  event.preventDefault();
  let button = form.querySelector("button");
  button.disabled = true;
  button.textContent = t("Sending…");
  try {
    let res = await fetch("https://formspree.io/f/xzegekny", { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } });
    form.outerHTML = '<p class="sent">' + (res.ok ? t("Sent! The NILO team will reply by email.") : t("Could not send right now. Please try the Contact page.")) + '</p>';
  } catch (e) {
    form.outerHTML = '<p class="sent">' + t("Could not send right now. Please try the Contact page.") + '</p>';
  }
});


// Swipe rows on phones: when a row of cards scrolls sideways, the keyboard can reach and scroll it too
function markSwipeRows() {
  for (let row of document.querySelectorAll(".rv-grid, .ngrid, .pgrid, .packs-grid, .beliefs .wrap, .more, .vgrid")) {
    if (row.scrollWidth > row.clientWidth + 2) {
      row.tabIndex = 0;
      row.setAttribute("role", "region");
      row.setAttribute("aria-label", t("Swipe for more"));
    } else {
      row.removeAttribute("tabindex");
      row.removeAttribute("role");
      row.removeAttribute("aria-label");
    }
  }
}
window.addEventListener("load", markSwipeRows);
window.addEventListener("resize", markSwipeRows);

// ----- RUN WHEN A PAGE OPENS -----

showCart();

if (document.getElementById("rv-grid")) {
  setStars(5);
  showReviews();
}
markSwipeRows();

if (document.getElementById("stage")) {
  let start = location.hash.replace("#", "");
  pickFlavour(flavours[start] ? start : "karkadeh");
}

if (document.getElementById("stage")) {
  window.addEventListener("hashchange", function () {
    let key = location.hash.replace("#", "");
    if (flavours[key]) {
      pickFlavour(key);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  });
}

if (document.getElementById("res")) showMeal("koshary");

// Shop page: one nutrition line under each single can
for (let line of document.querySelectorAll(".mini-macros")) {
  let f = flavours[line.dataset.flavour];
  let g = lang === "ar" ? " جم " : " g ";
  line.textContent = f.food.kcal + " " + t("kcal") + " · 0" + g + t("added sugar") + " · " + f.food.fibre + g + t("fibre");
}

let calcInput = document.getElementById("calc-n");
if (calcInput) {
  calcInput.addEventListener("input", calculate);
  calculate();
}


// ----- 15. FLAVOUR PICKER FOR PACKS -----
// When you add a carton, a pallet or a custom order, a small window asks which flavours you want:
//   one flavour, a mix of all five (shared out as evenly as possible), or your own split.
// The choice is added to the cart line, e.g. "Carton (24 cans) · 12 Mango, 12 Guava",
// so it also shows in the order email.

const flavourKeys = Object.keys(flavours);
let pickerButton = null;          // the "Add to cart" button that opened the picker

document.body.insertAdjacentHTML("beforeend",
  '<dialog id="fpick" class="fpick" aria-labelledby="fp-h">' +
    '<form method="dialog" id="fp-form">' +
      '<h3 id="fp-h">' + t("Choose your flavours") + '</h3>' +
      '<p class="fp-sub" id="fp-sub"></p>' +
      '<fieldset class="fp-modes"><legend>' + t("How do you want your cans?") + '</legend>' +
        '<label><input type="radio" name="fpm" value="one" checked> ' + t("One flavour") + '</label>' +
        '<label><input type="radio" name="fpm" value="mix"> ' + t("Mixed (all 5 flavours)") + '</label>' +
        '<label><input type="radio" name="fpm" value="split"> ' + t("Choose my split") + '</label>' +
      '</fieldset>' +
      '<div class="fp-one"><label for="fp-flav">' + t("Flavour") + '</label><select id="fp-flav">' +
        flavourKeys.map(function (k) { return '<option value="' + k + '">' + t(flavours[k].name) + '</option>'; }).join("") +
      '</select></div>' +
      '<div class="fp-split" hidden>' +
        flavourKeys.map(function (k) {
          return '<label class="fp-row" style="--c:' + flavours[k].colour + '"><span>' + t(flavours[k].name) + '</span>' +
                 '<input type="number" min="0" step="1" value="0" data-k="' + k + '" inputmode="numeric"></label>';
        }).join("") +
      '</div>' +
      '<p class="fp-mixlist" hidden></p>' +
      '<p class="fp-left" id="fp-left" aria-live="polite"></p>' +
      '<div class="fp-actions"><button type="button" class="btn alt" id="fp-cancel">' + t("Cancel") + '</button>' +
        '<button type="submit" class="btn" id="fp-ok">' + t("Add to cart") + '</button></div>' +
    '</form>' +
  '</dialog>');

const picker = document.getElementById("fpick");

// Share a number of cans between the five flavours as evenly as possible
function mixedSplit(cans) {
  let each = Math.floor(cans / flavourKeys.length);
  let extra = cans % flavourKeys.length;
  return flavourKeys.map(function (k, i) { return each + (i < extra ? 1 : 0); });
}

function pickerMode() {
  return picker.querySelector("input[name=fpm]:checked").value;
}

// The flavour text that goes into the cart, always in English (the email stays readable)
function pickerText() {
  let cans = Number(pickerButton.dataset.cans);
  let mode = pickerMode();
  if (mode === "one") return flavours[document.getElementById("fp-flav").value].name;
  let counts = mode === "mix" ? mixedSplit(cans)
             : flavourKeys.map(function (k) { return Number(picker.querySelector('[data-k="' + k + '"]').value) || 0; });
  let parts = [];
  flavourKeys.forEach(function (k, i) { if (counts[i] > 0) parts.push(counts[i] + " " + flavours[k].name); });
  return parts.join(", ");
}

// Show the right part of the window and check the split adds up
function updatePicker() {
  let cans = Number(pickerButton.dataset.cans);
  let mode = pickerMode();
  picker.querySelector(".fp-one").hidden = mode !== "one";
  picker.querySelector(".fp-split").hidden = mode !== "split";
  let mixList = picker.querySelector(".fp-mixlist");
  mixList.hidden = mode !== "mix";
  if (mode === "mix") mixList.textContent = itemName("x · " + pickerText()).replace(/^x · /, "");

  let left = document.getElementById("fp-left");
  let ok = document.getElementById("fp-ok");
  ok.disabled = false;
  left.textContent = "";
  if (mode === "split") {
    let chosen = 0;
    for (let input of picker.querySelectorAll(".fp-split input")) chosen += Math.max(0, Math.floor(Number(input.value) || 0));
    if (chosen < cans) left.textContent = t("{n} of {total} cans left to choose", { n: num(cans - chosen), total: num(cans) });
    else if (chosen > cans) left.textContent = t("Too many: remove {n} cans", { n: num(chosen - cans) });
    else left.textContent = t("All {total} cans chosen ✓", { total: num(cans) });
    left.className = "fp-left" + (chosen === cans ? " done" : "");
    ok.disabled = chosen !== cans;
  }
}

function openFlavourPicker(button) {
  if (Number(button.dataset.cans) < 1) return;
  pickerButton = button;
  picker.querySelector('input[value="one"]').checked = true;      // every pack starts with "One flavour"
  document.getElementById("fp-sub").textContent = itemName(button.dataset.name) + " · " + num(Number(button.dataset.cans)) + " " + t("cans");
  // start the split with the whole pack in the first flavour, so it already adds up
  let inputs = picker.querySelectorAll(".fp-split input");
  inputs.forEach(function (input, i) { input.value = i === 0 ? button.dataset.cans : 0; input.max = button.dataset.cans; });
  updatePicker();
  picker.showModal();
}

picker.addEventListener("input", updatePicker);
picker.addEventListener("change", updatePicker);
document.getElementById("fp-cancel").addEventListener("click", function () { picker.close(); });
picker.addEventListener("click", function (event) { if (event.target === picker) picker.close(); });   // click outside
document.getElementById("fp-form").addEventListener("submit", function (event) {
  event.preventDefault();
  if (document.getElementById("fp-ok").disabled) return;
  addToCart(pickerButton, pickerText());
  picker.close();
});


// ----- 16. FOOD SEARCH (Food page) -----
// Every food belongs to a type (rich, spicy, fried...). Each type has the flavour that goes best with it
// and the reason why. To add a food, add one line to "foods": its names in English, French, Arabic
// (and other spellings people type), then its type.

const foodTypes = {
  rich:    { can: "lemon-mint", why: "Lemon and mint lighten a rich, heavy meal." },
  tomato:  { can: "karkadeh",   why: "Tart hibiscus cuts through tomato and rich sauce." },
  spicy:   { can: "mango",      why: "Sweet mango cools down the spice." },
  fried:   { can: "pure",   why: "Clean, cold bubbles wash away the oil." },
  grilled: { can: "karkadeh",   why: "Hibiscus is the classic partner for smoky grilled food." },
  street:  { can: "guava",      why: "Soft, fruity guava next to simple, savoury street food." },
  seafood: { can: "lemon-mint", why: "A lemon fizz does the job of a squeeze of lemon." },
  sweet:   { can: "pure",   why: "Plain bubbles refresh your mouth between sweet bites." }
};

// [English name, French name, Arabic name, other spellings..., type]
const foods = [
  ["Koshary", "Koshari", "كشري", "kushari", "koshari", "tomato"],
  ["Fatteh", "Fatteh", "فتة", "fatta", "rich"],
  ["Shawarma", "Chawarma", "شاورما", "shawerma", "spicy"],
  ["Ta'ameya", "Falafel", "طعمية", "taameya", "falafel", "ta3meya", "street"],
  ["Ful medames", "Foul", "فول", "foul", "fool", "street"],
  ["Molokhia", "Mloukhiya", "ملوخية", "molokheya", "mulukhiyah", "rich"],
  ["Mahshi", "Légumes farcis", "محشي", "mahshy", "stuffed", "tomato"],
  ["Feteer meshaltet", "Feteer", "فطير", "fetir", "rich"],
  ["Hawawshi", "Hawawshi", "حواوشي", "hawawshy", "spicy"],
  ["Liver sandwich", "Foie", "كبدة", "kebda", "liver", "spicy"],
  ["Macarona bechamel", "Macaronis béchamel", "مكرونة بشاميل", "bechamel", "béchamel", "rich"],
  ["Kofta", "Kefta", "كفتة", "kofta", "grilled"],
  ["Kebab", "Kebab", "كباب", "grilled"],
  ["Grilled chicken", "Poulet grillé", "فراخ مشوية", "grilled chicken", "grilled"],
  ["Grilled meat", "Viande grillée", "مشويات", "bbq", "barbecue", "grilled"],
  ["Fried fish", "Poisson frit", "سمك مقلي", "fish", "fried"],
  ["Shrimp", "Crevettes", "جمبري", "prawns", "seafood"],
  ["Calamari", "Calamars", "كاليماري", "squid", "fried"],
  ["Sushi", "Sushi", "سوشي", "seafood"],
  ["Fried chicken", "Poulet frit", "فراخ مقلية", "kfc", "broasted", "fried"],
  ["Chicken nuggets", "Nuggets", "ناجتس", "nuggets", "fried"],
  ["French fries", "Frites", "بطاطس محمرة", "fries", "chips", "fried"],
  ["Pizza", "Pizza", "بيتزا", "tomato"],
  ["Pasta", "Pâtes", "مكرونة", "spaghetti", "penne", "tomato"],
  ["Lasagna", "Lasagnes", "لازانيا", "lasagne", "rich"],
  ["Burger", "Burger", "برجر", "hamburger", "cheeseburger", "grilled"],
  ["Hot dog", "Hot-dog", "هوت دوج", "sausage", "grilled"],
  ["Steak", "Steak", "ستيك", "grilled"],
  ["Tacos", "Tacos", "تاكوس", "taco", "spicy"],
  ["Curry", "Curry", "كاري", "spicy"],
  ["Biryani", "Biryani", "برياني", "spicy"],
  ["Kabsa", "Kabsa", "كبسة", "mandi", "spicy"],
  ["Noodles", "Nouilles", "نودلز", "ramen", "chinese", "spicy"],
  ["Hummus", "Houmous", "حمص", "humus", "street"],
  ["Salad", "Salade", "سلطة", "street"],
  ["Sandwich", "Sandwich", "ساندوتش", "street"],
  ["Kunafa", "Knafeh", "كنافة", "konafa", "kunefe", "sweet"],
  ["Basbousa", "Basboussa", "بسبوسة", "sweet"],
  ["Om Ali", "Om Ali", "أم علي", "umm ali", "sweet"],
  ["Rice pudding", "Riz au lait", "رز بلبن", "roz bel laban", "sweet"],
  ["Cake", "Gâteau", "كيك", "sweet"],
  ["Chocolate", "Chocolat", "شوكولاتة", "sweet"],
  ["Ice cream", "Glace", "آيس كريم", "gelato", "sweet"],
  ["Pancakes", "Crêpes", "بان كيك", "crepe", "waffle", "sweet"],
  ["Donut", "Beignet", "دونات", "doughnut", "sweet"]
];

// Words that tell us the type when the food is not in the list ("spicy noodles", "مقلي"...)
const typeWords = {
  spicy:   ["spicy", "hot", "chili", "épicé", "piquant", "حار", "سبايسي"],
  fried:   ["fried", "crispy", "frit", "مقلي", "مقرمش"],
  grilled: ["grill", "bbq", "grillé", "مشوي"],
  sweet:   ["sweet", "dessert", "sucré", "حلو", "حلويات"],
  seafood: ["fish", "seafood", "poisson", "fruits de mer", "سمك", "سي فود"]
};

// lower case, no accents, no extra spaces ("Crêpes" → "crepes")
function plain(text) {
  return String(text).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ").trim();
}

function findFood(query) {
  let q = plain(query);
  if (q.length < 2) return null;
  // 1. a food whose name matches
  for (let f of foods) {
    let names = f.slice(0, -1).map(plain);
    if (names.some(function (n) { return n === q; })) return f;
  }
  for (let f of foods) {
    let names = f.slice(0, -1).map(plain);
    if (names.some(function (n) { return (q.length >= 3 && n.indexOf(q) >= 0) || (n.length >= 3 && q.indexOf(n) >= 0); })) return f;
  }
  // 2. a word that gives the type
  for (let type in typeWords) {
    if (typeWords[type].some(function (w) { return q.indexOf(plain(w)) >= 0; })) return [query, query, query, type];
  }
  return null;
}

let foodForm = document.getElementById("food-search");
if (foodForm) {
  // suggestions under the search box, in the visitor's language
  let column = lang === "fr" ? 1 : lang === "ar" ? 2 : 0;
  document.getElementById("fq-list").innerHTML = foods.map(function (f) {
    return '<option value="' + clean(f[column]) + '">';
  }).join("");

  foodForm.addEventListener("submit", function (event) {
    event.preventDefault();
    let query = document.getElementById("fq").value;
    let msg = document.getElementById("fq-msg");
    let food = findFood(query);
    if (!food) {
      msg.textContent = t("We don't know that dish yet. Try koshary, pizza or sushi.");
      return;
    }
    msg.textContent = "";
    let type = foodTypes[food[food.length - 1]];
    let dish = food[column];
    showMeal(null, { dish: dish, can: type.can, name: flavours[type.can].name, c: type.can === "pure" ? "o" : type.can.charAt(0), why: type.why });
    document.querySelectorAll(".chips button[data-d]").forEach(function (b) { b.setAttribute("aria-pressed", "false"); });
    let res = document.getElementById("res");
    let r = res.getBoundingClientRect();
    if (r.bottom > window.innerHeight || r.top < 0) res.scrollIntoView({ behavior: calm.matches ? "auto" : "smooth", block: "center" });
  });
}


// ----- 17. ACCESSIBILITY MENU -----
// A round button with the little body icon opens a few options. Each one adds a class to <html>
// (for example "a11y-big") and style.css does the rest. The choices are saved for every page.
const a11yLabels = {
  big: "Bigger text", contrast: "High contrast", calm: "Stop animations", font: "Easy-to-read font", links: "Underline links"
};
document.body.insertAdjacentHTML("beforeend",
  '<button type="button" class="a11y-btn" aria-expanded="false" aria-controls="a11y-panel" aria-label="' + t("Accessibility options") + '">' +
    '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="none" stroke="currentColor" stroke-width="1.6"/>' +
    '<circle cx="12" cy="6.2" r="1.7" fill="currentColor"/>' +
    '<path d="M6.5 9.2 12 10.4l5.5-1.2M12 10.4v4.1m0 0-2.6 4.7m2.6-4.7 2.6 4.7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
  '</button>' +
  '<section id="a11y-panel" class="a11y-panel" hidden aria-labelledby="a11y-h">' +
    '<h2 id="a11y-h">' + t("Accessibility") + '</h2>' +
    a11yOptions.map(function (o) {
      let on = document.documentElement.classList.contains("a11y-" + o);
      return '<button type="button" class="a11y-opt" data-a11y="' + o + '" aria-pressed="' + on + '">' +
             '<span>' + t(a11yLabels[o]) + '</span><span class="a11y-switch" aria-hidden="true"></span></button>';
    }).join("") +
    '<button type="button" class="a11y-reset">' + t("Reset") + '</button>' +
  '</section>');

const a11yBtn = document.querySelector(".a11y-btn");
const a11yPanel = document.getElementById("a11y-panel");
function setA11yPanel(open) {
  a11yPanel.hidden = !open;
  a11yBtn.setAttribute("aria-expanded", open);
  if (open) a11yPanel.querySelector(".a11y-opt").focus();
}
function saveA11y() {
  let on = a11yOptions.filter(function (o) { return document.documentElement.classList.contains("a11y-" + o); });
  try { localStorage.setItem("niloA11y", JSON.stringify(on)); } catch (e) {}
}
a11yBtn.addEventListener("click", function () { setA11yPanel(a11yPanel.hidden); });
a11yPanel.addEventListener("click", function (event) {
  let opt = event.target.closest(".a11y-opt");
  if (opt) {
    let on = document.documentElement.classList.toggle("a11y-" + opt.dataset.a11y);
    opt.setAttribute("aria-pressed", on);
    saveA11y();
    if (opt.dataset.a11y === "calm" && typeof onScroll === "function") onScroll();
  }
  if (event.target.closest(".a11y-reset")) {
    a11yOptions.forEach(function (o) { document.documentElement.classList.remove("a11y-" + o); });
    a11yPanel.querySelectorAll(".a11y-opt").forEach(function (b) { b.setAttribute("aria-pressed", "false"); });
    saveA11y();
  }
});
document.addEventListener("click", function (event) {
  if (!a11yPanel.hidden && !event.target.closest(".a11y-panel, .a11y-btn")) setA11yPanel(false);
});
document.addEventListener("keydown", function (event) {
  if (event.key === "Escape" && !a11yPanel.hidden) { setA11yPanel(false); a11yBtn.focus(); }
});
