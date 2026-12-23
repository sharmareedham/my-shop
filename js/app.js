// Elements
const grid = document.getElementById("product-grid");
const noResults = document.getElementById("no-results");
const searchInput = document.getElementById("search");
const sortSelect = document.getElementById("sort");
const categoriesBox = document.getElementById("categories");
const cartPanel = document.getElementById("cart");
const overlay = document.getElementById("overlay");
const cartItemsBox = document.getElementById("cart-items");
const cartCount = document.getElementById("cart-count");
const cartTotal = document.getElementById("cart-total");

// State
let selectedCategory = "All";
let cart = loadCart(); // looks like { productId: quantity }

function formatPrice(value) {
  return "$" + value.toFixed(2);
}
// Shows the photo, or the emoji if the photo is missing
function productImage(p) {
  return `<img src="${p.image}" alt="${p.name}" onerror="this.replaceWith('${p.icon}')">`;
}

function loadCart() {
  try {
    return JSON.parse(localStorage.getItem("cart")) || {};
  } catch {
    return {};
  }
}

function saveCart() {
  localStorage.setItem("cart", JSON.stringify(cart));
}

// Category buttons
function renderCategories() {
  const categories = ["All", ...new Set(products.map(p => p.category))];

  categoriesBox.innerHTML = categories.map(c => `
    <button class="category-btn ${c === selectedCategory ? "active" : ""}" data-category="${c}">
      ${c}
    </button>
  `).join("");
}

// Wishlist
let wishlist = loadWishlist();
let showWishlist = false;

function loadWishlist() {
  try {
    return JSON.parse(localStorage.getItem("wishlist")) || [];
  } catch {
    return [];
  }
}

// Products: search, filter and sort
function renderProducts() {
  const query = searchInput.value.trim().toLowerCase();

  const list = products.filter(p =>
    (selectedCategory === "All" || p.category === selectedCategory) &&
    (!showWishlist || wishlist.includes(p.id)) &&
    p.name.toLowerCase().includes(query)
  );

  if (sortSelect.value === "low") list.sort((a, b) => a.price - b.price);
  if (sortSelect.value === "high") list.sort((a, b) => b.price - a.price);
  if (sortSelect.value === "rating") list.sort((a, b) => b.rating - a.rating);

  grid.innerHTML = list.map(p => {
    const picture = typeof productImage === "function" ? productImage(p) : p.icon;
    const saved = wishlist.includes(p.id);

    return `
      <article class="card">
        <button class="wish" data-wish="${p.id}" aria-label="Save to wishlist" aria-pressed="${saved}">
          ${saved ? "♥" : "♡"}
        </button>
        <div class="card-image" data-view="${p.id}">${picture}</div>
        <div class="card-body">
          <span class="card-category">${p.category}</span>
          <h3><button class="card-title" data-view="${p.id}">${p.name}</button></h3>
          <span class="card-rating">★ ${p.rating}</span>
          <div class="card-bottom">
            <span class="price">${formatPrice(p.price)}</span>
            <button class="btn" data-id="${p.id}">Add to cart</button>
          </div>
        </div>
      </article>
    `;
  }).join("");

  noResults.hidden = list.length > 0;
}

// Cart
function renderCart() {
  let count = 0;
  let total = 0;

  const rows = Object.entries(cart).map(([id, qty]) => {
    const p = products.find(item => item.id === Number(id));
    if (!p) return "";

    count += qty;
    total += p.price * qty;

    return `
      <div class="cart-item">
        <span class="cart-item-icon">${productImage(p)}</span>
        <div class="cart-item-info">
          <p>${p.name}</p>
          <small>${formatPrice(p.price)}</small>
        </div>
        <div class="qty">
          <button data-id="${p.id}" data-change="-1" aria-label="Decrease quantity">−</button>
          <span>${qty}</span>
          <button data-id="${p.id}" data-change="1" aria-label="Increase quantity">+</button>
        </div>
      </div>
    `;
  }).join("");

  cartItemsBox.innerHTML = rows || `<p class="empty-cart">Your cart is empty.</p>`;
  cartCount.textContent = count;
  cartTotal.textContent = formatPrice(total);
}

function changeQuantity(id, change) {
  cart[id] = (cart[id] || 0) + change;
  if (cart[id] <= 0) delete cart[id];
  saveCart();
  renderCart();
}

function openCart() {
  cartPanel.classList.add("open");
  overlay.hidden = false;
}

function closeCart() {
  cartPanel.classList.remove("open");
  overlay.hidden = true;
}

// Events
categoriesBox.addEventListener("click", e => {
  const button = e.target.closest("[data-category]");
  if (!button) return;
  selectedCategory = button.dataset.category;
  renderCategories();
  renderProducts();
});

searchInput.addEventListener("input", renderProducts);
sortSelect.addEventListener("change", renderProducts);

grid.addEventListener("click", e => {
  const button = e.target.closest("[data-id]");
  if (!button) return;
  changeQuantity(button.dataset.id, 1);
  openCart();
});

cartItemsBox.addEventListener("click", e => {
  const button = e.target.closest("[data-change]");
  if (!button) return;
  changeQuantity(button.dataset.id, Number(button.dataset.change));
});

document.getElementById("cart-button").addEventListener("click", openCart);
document.getElementById("close-cart").addEventListener("click", closeCart);
overlay.addEventListener("click", closeCart);
document.addEventListener("keydown", e => {
  if (e.key === "Escape") closeCart();
});

const dialog = document.getElementById("checkout-dialog");
const form = document.getElementById("checkout-form");
const success = document.getElementById("order-success");

// Each field has a test and an error message
const rules = {
  name:    [v => v.length >= 3, "Enter your full name"],
  email:   [v => /^\S+@\S+\.\S+$/.test(v), "Enter a valid email"],
  phone:   [v => /^\d{10}$/.test(v), "Enter a 10-digit phone number"],
  address: [v => v.length >= 10, "Enter your complete address"],
  city:    [v => v.length >= 2, "Enter your city"],
  pin:     [v => /^[A-Za-z0-9 -]{4,10}$/.test(v), "Enter a valid code"]
};

function showError(input, message) {
  input.parentElement.querySelector(".error").textContent = message;
  input.classList.toggle("invalid", message !== "");
}

function validate() {
  let firstInvalid = null;

  for (const [field, [test, message]] of Object.entries(rules)) {
    const input = form.elements[field];
    const ok = test(input.value.trim());
    showError(input, ok ? "" : message);
    if (!ok && !firstInvalid) firstInvalid = input;
  }

  if (firstInvalid) firstInvalid.focus();
  return !firstInvalid;
}

document.getElementById("checkout").addEventListener("click", () => {
  if (Object.keys(cart).length === 0) {
    alert("Your cart is empty.");
    return;
  }
  document.getElementById("checkout-total").textContent =
    document.getElementById("cart-total").textContent;
  form.hidden = false;
  success.hidden = true;
  closeCart();
  dialog.showModal();
});

form.addEventListener("input", e => {
  if (rules[e.target.name]) showError(e.target, "");
});

form.addEventListener("submit", e => {
  e.preventDefault();
  if (!validate()) return;

  const orderId = "NS" + Date.now().toString().slice(-6);
  document.getElementById("order-message").textContent =
    `Thank you, ${form.elements.name.value.trim()}. Your order ID is ${orderId}. This is a demo, so nothing will be charged or shipped.`;

  cart = {};
  saveCart();
  renderCart();
  form.reset();
  form.hidden = true;
  success.hidden = false;
});

dialog.querySelector(".modal-close").addEventListener("click", () => dialog.close());

// Start
renderCategories();
renderProducts();
renderCart();