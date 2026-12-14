
const BUSINESS_WHATSAPP = "26775241831";

/* PRODUCT CATALOGUE */

const fragrances = [
  {
    name: "Kalahari Dusk",
    description: "Warm vanilla toffee and smooth sandalwood.",
    images: {
      "100ml Reed Diffuser": "images/kalahari-dusk-100ml.jpg",
      "200ml Reed Diffuser": "images/kalahari-dusk-200ml.jpg",
      "8ml Car Diffuser": "images/kalahari-dusk-car.jpg",
      "10-Pack Car Diffusers": "images/kalahari-dusk-car-pack.jpg",
      "500ml Fragrance Refill": "images/kalahari-dusk-refill.jpg"
    }
  },
  {
    name: "Okavango Mist",
    description: "Fresh sage, sea salt, lemongrass and frangipani.",
    images: {
      "100ml Reed Diffuser": "images/okavango-mist-100ml.jpg",
      "200ml Reed Diffuser": "images/okavango-mist-200ml.jpg",
      "8ml Car Diffuser": "images/okavango-mist-car.jpg"
    }
  },
  {
    name: "Makgadikgadi Rains",
    description: "Fresh, clean notes with soft desert rose.",
    images: {
      "500ml Fragrance Refill": "images/makgadikgadi-rains-refill.jpg"
    }
  },
  {
    name: "Wild Harvest",
    description: "A fruity, inviting fragrance with a hint of vanilla.",
    images: {}
  }
];

const formats = [
  { name: "100ml Reed Diffuser", price: 150, category: "Reed Diffusers" },
  { name: "200ml Reed Diffuser", price: 250, category: "Reed Diffusers" },
  { name: "8ml Car Diffuser", price: 40, category: "Car Diffusers" },
  { name: "10-Pack Car Diffusers", price: 300, category: "Car Diffusers" },
  { name: "500ml Fragrance Refill", price: 600, category: "Refills" }
];

const products = [];

fragrances.forEach(fragrance => {
  formats.forEach(format => {
    products.push({
      id: `${fragrance.name}-${format.name}`,
      name: fragrance.name,
      description: fragrance.description,
      format: format.name,
      category: format.category,
      price: format.price,
      image: fragrance.images[format.name] || ""
    });
  });
});

products.push({
  id: "gift-set",
  name: "Fragrance Gift Set",
  description: "A thoughtful fragrance gift for someone special.",
  format: "Gift Set",
  category: "Gift Sets",
  price: null,
  image: "",
  enquiry: true
});

/* ELEMENTS */

const shopScreen = document.getElementById("shop-screen");
const checkoutScreen = document.getElementById("checkout-section");
const contactScreen = document.getElementById("contact-panel");

const productGrid = document.getElementById("product-grid");
const emptyProducts = document.getElementById("empty-products");

const basketPanel = document.getElementById("basket-panel");
const basketOverlay = document.getElementById("basket-overlay");
const basketItems = document.getElementById("basket-items");
const basketCount = document.getElementById("basket-count");
const basketSubtotal = document.getElementById("basket-subtotal");

const fulfilment = document.getElementById("fulfilment");
const checkoutForm = document.getElementById("checkout-form");

let basket = [];
let activeCategory = "All";

/* HELPERS */

function money(value) {
  return `P${Number(value).toFixed(2)}`;
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[character]);
}

function showScreen(screen) {
  shopScreen.hidden = screen !== "shop";
  checkoutScreen.hidden = screen !== "checkout";
  contactScreen.hidden = screen !== "contact";
  closeBasket();
}

/* PRODUCT CARDS */

function renderProducts() {
  const searchTerm = document.getElementById("search-input").value.toLowerCase().trim();

  const filtered = products.filter(product => {
    const categoryMatch = activeCategory === "All" || product.category === activeCategory;
    const searchMatch = `${product.name} ${product.format} ${product.description}`.toLowerCase().includes(searchTerm);
    return categoryMatch && searchMatch;
  });

  productGrid.innerHTML = "";

  filtered.forEach(product => {
    const card = document.createElement("article");
    card.className = "product-card";

    const imageMarkup = product.image
      ? `
        <img class="product-image"
             src="${escapeHTML(product.image)}"
             alt="${escapeHTML(product.name)}"
             onerror="this.hidden=true;this.nextElementSibling.hidden=false;">
        <div class="product-image-placeholder" hidden>${escapeHTML(product.name)}</div>
      `
      : `<div class="product-image-placeholder">${escapeHTML(product.name)}</div>`;

    card.innerHTML = `
      <div class="product-image-wrap">
        ${imageMarkup}
      </div>

      <div class="product-info">
        <p class="product-category">${escapeHTML(product.category)}</p>
        <h3>${escapeHTML(product.name)}</h3>
        <p class="product-description">${escapeHTML(product.description)}</p>
        <p class="product-size">${escapeHTML(product.format)}</p>

        <p class="product-price">
          ${product.enquiry ? "Price on enquiry" : money(product.price)}
        </p>

        ${
          product.enquiry
            ? `<button class="primary-button" data-enquiry="true">Enquire on WhatsApp</button>`
            : `<button class="primary-button" data-add="${escapeHTML(product.id)}">Add to basket</button>`
        }
      </div>
    `;

    productGrid.appendChild(card);
  });

  emptyProducts.hidden = filtered.length > 0;
}

productGrid.addEventListener("click", event => {
  const add = event.target.closest("[data-add]");
  const enquiry = event.target.closest("[data-enquiry]");

  if (add) addToBasket(add.dataset.add);

  if (enquiry) {
    const message = encodeURIComponent("Hello, I would like to enquire about your fragrance gift sets.");
    window.open(`https://wa.me/${BUSINESS_WHATSAPP}?text=${message}`, "_blank");
  }
});

/* SEARCH */

document.getElementById("search-toggle").addEventListener("click", () => {
  const area = document.getElementById("search-area");
  area.hidden = !area.hidden;

  if (!area.hidden) {
    document.getElementById("search-input").focus();
  } else {
    document.getElementById("search-input").value = "";
    renderProducts();
  }
});

document.getElementById("search-input").addEventListener("input", renderProducts);

/* CATEGORIES */

document.getElementById("category-list").addEventListener("click", event => {
  const button = event.target.closest("[data-category]");
  if (!button) return;

  activeCategory = button.dataset.category;

  document.querySelectorAll(".category-button").forEach(item => {
    item.classList.toggle("active", item === button);
  });

  renderProducts();
});

/* BASKET */

function addToBasket(id) {
  const product = products.find(item => item.id === id);
  if (!product) return;

  const existing = basket.find(item => item.id === id);

  if (existing) {
    existing.quantity++;
  } else {
    basket.push({ ...product, quantity: 1 });
  }

  renderBasket();
  openBasket();
}

function changeQuantity(id, amount) {
  const item = basket.find(product => product.id === id);
  if (!item) return;

  item.quantity += amount;

  if (item.quantity <= 0) {
    basket = basket.filter(product => product.id !== id);
  }

  renderBasket();
}

function removeItem(id) {
  basket = basket.filter(product => product.id !== id);
  renderBasket();
}

function subtotal() {
  return basket.reduce((sum, item) => sum + (item.price || 0) * item.quantity, 0);
}

function renderBasket() {
  basketCount.textContent = basket.reduce((sum, item) => sum + item.quantity, 0);
  basketSubtotal.textContent = money(subtotal());

  if (!basket.length) {
    basketItems.innerHTML = `<p class="empty-basket">Your basket is empty. Explore our fragrances to get started.</p>`;
    return;
  }

  basketItems.innerHTML = basket.map(item => `
    <div class="basket-item">
      <div>
        <h3>${escapeHTML(item.name)}</h3>
        <p>${escapeHTML(item.format)}</p>

        <div class="quantity-controls">
          <button type="button" data-minus="${escapeHTML(item.id)}">−</button>
          <span>${item.quantity}</span>
          <button type="button" data-plus="${escapeHTML(item.id)}">+</button>
          <button type="button" class="remove-item" data-remove="${escapeHTML(item.id)}">Remove</button>
        </div>
      </div>

      <div class="basket-item-price">${money(item.price * item.quantity)}</div>
    </div>
  `).join("");
}

basketItems.addEventListener("click", event => {
  const plus = event.target.closest("[data-plus]");
  const minus = event.target.closest("[data-minus]");
  const remove = event.target.closest("[data-remove]");

  if (plus) changeQuantity(plus.dataset.plus, 1);
  if (minus) changeQuantity(minus.dataset.minus, -1);
  if (remove) removeItem(remove.dataset.remove);
});

function openBasket() {
  showScreen("shop");
  basketOverlay.hidden = false;
  basketPanel.classList.add("open");
  basketPanel.setAttribute("aria-hidden", "false");
  document.body.classList.add("no-scroll");
}

function closeBasket() {
  basketPanel.classList.remove("open");
  basketPanel.setAttribute("aria-hidden", "true");
  basketOverlay.hidden = true;
  document.body.classList.remove("no-scroll");
}

document.getElementById("basket-toggle").addEventListener("click", openBasket);
document.getElementById("nav-basket").addEventListener("click", openBasket);
document.getElementById("close-basket").addEventListener("click", closeBasket);
document.getElementById("continue-shopping").addEventListener("click", closeBasket);
basketOverlay.addEventListener("click", closeBasket);

/* CHECKOUT */

function renderCheckout() {
  document.getElementById("checkout-items").innerHTML = basket.map(item => `
    <div class="checkout-product-line">
      <span>${escapeHTML(item.name)} — ${escapeHTML(item.format)} × ${item.quantity}</span>
      <strong>${money(item.price * item.quantity)}</strong>
    </div>
  `).join("");

  const method = fulfilment.value;
  const delivery = method === "local" ? 20 : 0;

  document.getElementById("checkout-subtotal").textContent = money(subtotal());
  document.getElementById("checkout-delivery").textContent =
    method === "nationwide" ? "To be quoted" : method === "collection" ? "Free" : money(delivery);

  document.getElementById("checkout-total").textContent =
    method === "nationwide" ? "Courier fee pending" : money(subtotal() + delivery);

  document.getElementById("courier-note").hidden = method !== "nationwide";
}

function updateDeliveryFields() {
  const method = fulfilment.value;

  document.getElementById("local-delivery-fields").hidden = method !== "local";
  document.getElementById("nationwide-fields").hidden = method !== "nationwide";
  document.getElementById("collection-fields").hidden = method !== "collection";

  document.getElementById("local-ward").required = method === "local";
  document.getElementById("local-plot").required = method === "local";

  document.getElementById("town").required = method === "nationwide";
  document.getElementById("national-ward").required = method === "nationwide";
  document.getElementById("national-address").required = method === "nationwide";

  renderCheckout();
}

fulfilment.addEventListener("change", updateDeliveryFields);

document.getElementById("checkout-button").addEventListener("click", () => {
  if (!basket.length) {
    alert("Your basket is empty.");
    return;
  }

  closeBasket();
  showScreen("checkout");
  renderCheckout();
  window.scrollTo(0, 0);
});

document.getElementById("back-to-basket").addEventListener("click", () => {
  showScreen("shop");
  openBasket();
});

checkoutForm.addEventListener("submit", event => {
  event.preventDefault();

  if (!basket.length) {
    alert("Your basket is empty.");
    showScreen("shop");
    return;
  }

  if (!checkoutForm.reportValidity()) return;

  const name = document.getElementById("customer-name").value.trim();
  const phone = document.getElementById("customer-phone").value.trim();
  const email = document.getElementById("customer-email").value.trim();
  const method = fulfilment.value;
  const directions = document.getElementById("directions").value.trim();

  if (!method) {
    alert("Please select a delivery or collection method.");
    return;
  }

  let fulfilmentDetails = "";
  let paymentDetails = "";

  if (method === "local") {
    const ward = document.getElementById("local-ward").value.trim();
    const plot = document.getElementById("local-plot").value.trim();

    if (!ward || !plot) {
      alert("Please provide your ward and plot number.");
      return;
    }

    fulfilmentDetails = `Serowe district delivery\nWard: ${ward}\nPlot: ${plot}\nDelivery fee: P20`;
    paymentDetails = "Payment upon delivery.";
  }

  if (method === "nationwide") {
    const selectedTown = document.getElementById("town").value;
    const otherTown = document.getElementById("other-town").value.trim();
    const town = selectedTown === "Other" ? otherTown : selectedTown;
    const ward = document.getElementById("national-ward").value.trim();
    const address = document.getElementById("national-address").value.trim();

    if (!town || !ward || !address) {
      alert("Please complete your town, ward and address.");
      return;
    }

    fulfilmentDetails = `Sprint Couriers\nTown/Village: ${town}\nWard/Area: ${ward}\nPhysical address: ${address}\nCourier charge: To be quoted separately`;
    paymentDetails = "Payment for products and courier is required before dispatch.";
  }

  if (method === "collection") {
    fulfilmentDetails = "Collection from Serowe Main Mall.\nDelivery fee: Free.";
    paymentDetails = "Payment upon collection.";
  }

  const orderLines = basket.map(item =>
    `${item.name} — ${item.format} × ${item.quantity} = ${money(item.price * item.quantity)}`
  ).join("\n");

  const total = subtotal() + (method === "local" ? 20 : 0);

  const message = `
THE ARTISAN SANCTUARY
NEW ORDER

CUSTOMER
Name: ${name}
Phone: ${phone}
Email: ${email || "Not provided"}

ORDER
${orderLines}

Products subtotal: ${money(subtotal())}
${method === "nationwide" ? "Courier charge: To be quoted" : `Total: ${money(total)}`}

FULFILMENT
${fulfilmentDetails}

PAYMENT
${paymentDetails}

LANDMARK / DIRECTIONS
${directions || "Not provided"}

Please confirm stock availability and fulfilment arrangements.
  `.trim();

  window.open(
    `https://wa.me/${BUSINESS_WHATSAPP}?text=${encodeURIComponent(message)}`,
    "_blank"
  );
});

/* NAVIGATION */

function activateNavigation(screen, activeButton) {
  showScreen(screen);

  document.querySelectorAll(".nav-button").forEach(button => {
    button.classList.toggle("active", button.id === activeButton);
  });

  window.scrollTo(0, 0);
}

document.getElementById("nav-shop").addEventListener("click", () => {
  activateNavigation("shop", "nav-shop");
});

document.getElementById("nav-contact").addEventListener("click", () => {
  activateNavigation("contact", "nav-contact");
});

document.getElementById("home-link").addEventListener("click", event => {
  event.preventDefault();
  activateNavigation("shop", "nav-shop");
});

/* INITIALISE */

document.getElementById("year").textContent = new Date().getFullYear();

renderProducts();
renderBasket();
