const productDialog = document.getElementById("product-dialog");
const productDetails = document.getElementById("product-details");
const wishlistButton = document.getElementById("wishlist-button");

const descriptions = {
  Electronics: "Reliable tech for work and play, with a 1-year warranty.",
  Fashion: "Comfortable, stylish and made for everyday wear.",
  Home: "A simple touch to make your space feel cosy."
};

function updateWishlistCount() {
  document.getElementById("wishlist-count").textContent = wishlist.length;
}

function toggleWishlist(id) {
  wishlist = wishlist.includes(id)
    ? wishlist.filter(item => item !== id)
    : [...wishlist, id];
  localStorage.setItem("wishlist", JSON.stringify(wishlist));
  updateWishlistCount();
  renderProducts();
}

function openProduct(id) {
  const p = products.find(item => item.id === id);
  const picture = typeof productImage === "function" ? productImage(p) : p.icon;

  productDetails.innerHTML = `
    <div class="card-image">${picture}</div>
    <span class="card-category">${p.category}</span>
    <h2>${p.name}</h2>
    <p class="card-rating">★ ${p.rating}</p>
    <p>${descriptions[p.category]}</p>
    <p class="price">${formatPrice(p.price)}</p>
    <button class="btn btn-full" data-add="${p.id}">Add to cart</button>
  `;
  productDialog.showModal();
}

grid.addEventListener("click", e => {
  const wish = e.target.closest("[data-wish]");
  if (wish) return toggleWishlist(Number(wish.dataset.wish));

  const view = e.target.closest("[data-view]");
  if (view) openProduct(Number(view.dataset.view));
});

productDetails.addEventListener("click", e => {
  const add = e.target.closest("[data-add]");
  if (!add) return;
  changeQuantity(add.dataset.add, 1);
  productDialog.close();
  openCart();
});

wishlistButton.addEventListener("click", () => {
  showWishlist = !showWishlist;
  wishlistButton.classList.toggle("active", showWishlist);
  wishlistButton.setAttribute("aria-pressed", showWishlist);
  renderProducts();
  document.getElementById("shop").scrollIntoView();
});

productDialog.querySelector(".modal-close").addEventListener("click", () => productDialog.close());

updateWishlistCount();