const products = {
  "shield-case": {
    name: "Shield shockproof case",
    price: 24.99,
    image: "assets/shop/shockproof-case.webp",
  },
  "fast-charger": {
    name: "20W USB-C fast charger",
    price: 19.99,
    image: "assets/shop/usb-c-charger.webp",
  },
  "glass-pack": {
    name: "Tempered glass 2-pack",
    price: 14.99,
    image: "assets/shop/screen-protector-kit.webp",
  },
  "braided-cable": {
    name: "Braided USB-C cable",
    price: 12.99,
    image: "assets/shop/braided-usb-c-cable.webp",
  },
  "charging-stand": {
    name: "Magnetic charging stand",
    price: 34.99,
    image: "assets/shop/magnetic-charging-stand.webp",
  },
  "power-bank": {
    name: "Travel power bank",
    price: 29.99,
    image: "assets/shop/power-bank.webp",
  },
};

const storageKey = "dan-the-phone-cart-v1";
const drawer = document.querySelector("[data-cart-drawer]");
const overlay = document.querySelector("[data-cart-overlay]");
const cartItems = document.querySelector("[data-cart-items]");
const cartFooter = document.querySelector("[data-cart-footer]");
const cartEmpty = document.querySelector("[data-cart-empty]");
const subtotalElement = document.querySelector("[data-cart-subtotal]");
const countHeading = document.querySelector("[data-cart-count-heading]");
const countElements = document.querySelectorAll("[data-cart-count]");
const toast = document.querySelector("[data-shop-toast]");
const searchInput = document.querySelector("[data-product-search]");
const filterButtons = document.querySelectorAll("[data-filter]");
const productCards = document.querySelectorAll("[data-product-card]");
const emptySearch = document.querySelector("[data-empty-search]");

let cart = loadCart();
let activeFilter = "all";
let toastTimer;
let lastCartTrigger;

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (!saved || typeof saved !== "object") return {};

    return Object.fromEntries(
      Object.entries(saved).filter(([id, quantity]) => products[id] && Number.isInteger(quantity) && quantity > 0),
    );
  } catch {
    return {};
  }
}

function saveCart() {
  localStorage.setItem(storageKey, JSON.stringify(cart));
}

function formatEuro(amount) {
  return new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR" }).format(amount);
}

function getCartCount() {
  return Object.values(cart).reduce((total, quantity) => total + quantity, 0);
}

function getSubtotal() {
  return Object.entries(cart).reduce(
    (total, [id, quantity]) => total + products[id].price * quantity,
    0,
  );
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 2200);
}

function renderCart() {
  const entries = Object.entries(cart);
  const count = getCartCount();

  countElements.forEach((element) => {
    element.textContent = count;
  });
  countHeading.textContent = `(${count})`;

  cartItems.querySelectorAll(".cart-item").forEach((item) => item.remove());
  cartEmpty.hidden = entries.length > 0;
  cartFooter.classList.toggle("is-hidden", entries.length === 0);

  entries.forEach(([id, quantity]) => {
    const product = products[id];
    const item = document.createElement("article");
    item.className = "cart-item";
    item.dataset.cartItem = id;
    item.innerHTML = `
      <div class="cart-item__image"><img src="${product.image}" alt="" width="76" height="76"></div>
      <div class="cart-item__details">
        <h3>${product.name}</h3>
        <span>${formatEuro(product.price)} each</span>
        <div class="quantity-control" aria-label="Quantity for ${product.name}">
          <button type="button" data-cart-action="decrease" data-product-id="${id}" aria-label="Decrease ${product.name} quantity">−</button>
          <span>${quantity}</span>
          <button type="button" data-cart-action="increase" data-product-id="${id}" aria-label="Increase ${product.name} quantity">+</button>
        </div>
      </div>
      <div class="cart-item__end">
        <strong>${formatEuro(product.price * quantity)}</strong>
        <button type="button" class="cart-remove" data-cart-action="remove" data-product-id="${id}">Remove</button>
      </div>
    `;
    cartItems.append(item);
  });

  subtotalElement.textContent = formatEuro(getSubtotal());
  saveCart();
}

function addToCart(id) {
  if (!products[id]) return;
  cart[id] = (cart[id] || 0) + 1;
  renderCart();
  showToast(`${products[id].name} added to your basket.`);
}

function openCart(trigger) {
  lastCartTrigger = trigger || document.activeElement;
  drawer.classList.add("is-open");
  overlay.classList.add("is-visible");
  drawer.inert = false;
  document.querySelector("[data-cart-close]")?.focus();
}

function closeCart() {
  drawer.classList.remove("is-open");
  overlay.classList.remove("is-visible");
  drawer.inert = true;
  lastCartTrigger?.focus();
}

function filterProducts() {
  const query = searchInput.value.trim().toLowerCase();
  let visibleCount = 0;

  productCards.forEach((card) => {
    const matchesCategory = activeFilter === "all" || card.dataset.category === activeFilter;
    const matchesSearch = !query || card.dataset.search.includes(query);
    card.hidden = !(matchesCategory && matchesSearch);
    if (!card.hidden) visibleCount += 1;
  });

  emptySearch.hidden = visibleCount > 0;
}

document.querySelectorAll("[data-add-product]").forEach((button) => {
  button.addEventListener("click", () => addToCart(button.dataset.addProduct));
});

document.querySelectorAll("[data-cart-open]").forEach((button) => {
  button.addEventListener("click", () => openCart(button));
});

document.querySelectorAll("[data-cart-close]").forEach((button) => {
  button.addEventListener("click", closeCart);
});

overlay.addEventListener("click", closeCart);

cartItems.addEventListener("click", (event) => {
  const button = event.target.closest("[data-cart-action]");
  if (!button) return;

  const id = button.dataset.productId;
  const action = button.dataset.cartAction;

  if (action === "increase") cart[id] += 1;
  if (action === "decrease") cart[id] -= 1;
  if (action === "remove" || cart[id] <= 0) delete cart[id];

  renderCart();
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    filterButtons.forEach((candidate) => {
      candidate.setAttribute("aria-pressed", String(candidate === button));
    });
    filterProducts();
  });
});

searchInput.addEventListener("input", filterProducts);

document.querySelector("[data-checkout]")?.addEventListener("click", () => {
  const lines = [
    "Hi Dan,",
    "",
    "I’d like to enquire about the following accessories:",
    "",
    ...Object.entries(cart).map(([id, quantity]) => {
      const product = products[id];
      return `${quantity} × ${product.name} — ${formatEuro(product.price * quantity)}`;
    }),
    "",
    `Example subtotal: ${formatEuro(getSubtotal())}`,
    "",
    "Please confirm compatibility, availability and the final price.",
    "",
    "Thanks",
  ];

  window.location.href = `mailto:danthephone@gmail.com?subject=${encodeURIComponent("Accessory order enquiry")}&body=${encodeURIComponent(lines.join("\n"))}`;
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && drawer.classList.contains("is-open")) closeCart();
});

renderCart();
