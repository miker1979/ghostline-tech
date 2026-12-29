"use strict";

document.addEventListener("DOMContentLoaded", () => {
  // Preview only. Prices use integer cents; future checkout must validate
  // product/variant IDs, availability and pricing on a trusted server.
  const products = [
    {
      id: "official-logo-tee",
      name: "Ghostline Technology – Official Logo T-Shirt",
      description: "Black unisex classic tee (Gildan 5000) with a small left-chest logo and a large back logo.",
      color: "Black",
      variants: [
        { size: "S", price: 2999 }, { size: "M", price: 2999 },
        { size: "L", price: 2999 }, { size: "XL", price: 2999 },
        { size: "2XL", price: 3199 }, { size: "3XL", price: 3399 },
        { size: "4XL", price: 3599 }, { size: "5XL", price: 3799 }
      ],
      photos: [
        { file: "front-and-back", label: "Front and back" },
        { file: "front", label: "Front" },
        { file: "back", label: "Back" },
        { file: "left", label: "Left side" },
        { file: "right", label: "Right side" }
      ].map(photo => ({ ...photo, src: "images/shop/official-logo-tee-" + photo.file + ".webp" }))
    }
  ];

  const key = "ghostlineShopPreviewCartV1";
  const money = cents => (cents / 100).toLocaleString("en-US", { style: "currency", currency: "USD" });
  const selectProduct = id => products.find(product => product.id === id);
  const selectVariant = (product, size) => product && product.variants.find(variant => variant.size === size);
  const make = (tag, className, value) => {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (value !== undefined) el.textContent = value;
    return el;
  };
  const button = (className, label, fn) => {
    const el = make("button", className, label);
    el.type = "button";
    el.addEventListener("click", fn);
    return el;
  };

  const catalog = document.getElementById("catalog");
  const cartList = document.getElementById("cart-items");
  const count = document.getElementById("cart-count");
  const subtotal = document.getElementById("subtotal");
  const status = document.getElementById("cart-status");
  document.getElementById("product-count").textContent = products.length + (products.length === 1 ? " product" : " products");
  let cart = [];
  try {
    const stored = JSON.parse(localStorage.getItem(key) || "[]");
    if (Array.isArray(stored)) {
      for (const item of stored) {
        if (!item || typeof item !== "object" || !Number.isInteger(item.quantity) || item.quantity < 1 ||
            !selectVariant(selectProduct(item.id), item.size)) continue;
        const existing = cart.find(row => row.id === item.id && row.size === item.size);
        if (existing) existing.quantity = Math.min(99, existing.quantity + item.quantity);
        else cart.push({ id: item.id, size: item.size, quantity: Math.min(99, item.quantity) });
      }
    }
  } catch {
    // A blocked or invalid localStorage value must not stop the shop.
  }

  function saveCart() {
    try { localStorage.setItem(key, JSON.stringify(cart)); } catch {}
  }

  function renderCart() {
    cartList.replaceChildren();
    let itemCount = 0;
    let total = 0;
    if (!cart.length) cartList.append(make("p", "shop-muted", "Your cart is empty."));
    for (const item of cart) {
      const product = selectProduct(item.id);
      const variant = selectVariant(product, item.size);
      itemCount += item.quantity;
      total += variant.price * item.quantity;

      const row = make("div", "shop-cart-item");
      const img = make("img", "shop-cart-thumb");
      img.src = product.photos[1].src;
      img.alt = "";
      const details = make("div", "shop-cart-item-detail");
      details.append(make("strong", "", product.name), make("p", "shop-muted shop-small", product.color + " · " + item.size + " · " + money(variant.price) + " each"));
      const controls = make("div", "shop-cart-controls");
      const decrease = button("shop-step", "−", () => {
        if (item.quantity > 1) item.quantity--;
        else cart = cart.filter(row => row !== item);
        saveCart(); renderCart();
        status.textContent = "Cart updated.";
      });
      decrease.setAttribute("aria-label", "Decrease quantity for " + product.name + ", " + item.size);
      const increase = button("shop-step", "+", () => {
        item.quantity = Math.min(99, item.quantity + 1);
        saveCart(); renderCart();
        status.textContent = "Cart updated.";
      });
      increase.disabled = item.quantity >= 99;
      increase.setAttribute("aria-label", "Increase quantity for " + product.name + ", " + item.size);
      const remove = button("shop-remove", "Remove", () => {
        cart = cart.filter(row => row !== item);
        saveCart(); renderCart();
        status.textContent = product.name + ", " + item.size + " removed.";
      });
      remove.setAttribute("aria-label", "Remove " + product.name + ", " + item.size);
      controls.append(decrease, make("span", "shop-line-qty", String(item.quantity)), increase, remove);
      details.append(controls, make("strong", "shop-line-total", money(variant.price * item.quantity)));
      row.append(img, details);
      cartList.append(row);
    }
    count.textContent = String(itemCount);
    count.setAttribute("aria-label", itemCount + (itemCount === 1 ? " item in cart" : " items in cart"));
    subtotal.textContent = money(total);
  }

  function renderProduct(product) {
    const article = make("article", "shop-card shop-product");
    const figure = make("figure", "shop-gallery");
    const mainImg = make("img", "shop-product-photo");
    mainImg.width = 1000;
    mainImg.height = 1000;
    const caption = make("figcaption", "shop-photo-caption");
    const thumbs = make("div", "shop-thumbnails");
    thumbs.setAttribute("role", "group");
    thumbs.setAttribute("aria-label", "Product views");
    const photoButtons = [];
    function showPhoto(index) {
      const photo = product.photos[index];
      mainImg.src = photo.src;
      mainImg.alt = product.name + " – " + photo.label;
      caption.textContent = photo.label;
      photoButtons.forEach((photoButton, i) => photoButton.setAttribute("aria-pressed", String(i === index)));
    }
    product.photos.forEach((photo, index) => {
      const photoButton = button("shop-thumb", "", () => showPhoto(index));
      photoButton.setAttribute("aria-label", "View " + photo.label.toLowerCase());
      const thumb = make("img");
      thumb.src = photo.src;
      thumb.alt = "";
      thumb.loading = "lazy";
      photoButton.append(thumb);
      photoButtons.push(photoButton);
      thumbs.append(photoButton);
    });
    showPhoto(0);
    figure.append(mainImg, caption, thumbs);

    const body = make("div", "shop-product-info");
    body.append(make("h3", "", product.name), make("p", "shop-muted", product.description));
    const price = make("p", "shop-price", "From " + money(Math.min(...product.variants.map(variant => variant.price))));
    price.setAttribute("aria-live", "polite");
    const form = make("form", "shop-product-form");
    const size = make("select", "shop-select");
    size.id = product.id + "-size";
    size.required = true;
    size.append(new Option("Choose a size", "", true, true));
    product.variants.forEach(variant => size.append(new Option(variant.size + " — " + money(variant.price), variant.size)));
    size.addEventListener("change", () => {
      const variant = selectVariant(product, size.value);
      price.textContent = variant ? money(variant.price) + " USD" : "From " + money(Math.min(...product.variants.map(v => v.price)));
    });
    const sizeLabel = make("label", "", "Size");
    sizeLabel.htmlFor = size.id;
    const quantity = make("select", "shop-select");
    quantity.id = product.id + "-qty";
    for (let i = 1; i <= 10; i++) quantity.append(new Option(String(i), String(i)));
    const quantityLabel = make("label", "", "Quantity");
    quantityLabel.htmlFor = quantity.id;
    const sizeField = make("div", "shop-field");
    sizeField.append(sizeLabel, size);
    const quantityField = make("div", "shop-field");
    quantityField.append(quantityLabel, quantity);
    const fields = make("div", "shop-fields");
    fields.append(sizeField, quantityField);
    const add = make("button", "shop-button shop-primary", "Add to cart");
    add.type = "submit";
    const feedback = make("p", "shop-add-feedback shop-small");
    feedback.setAttribute("aria-live", "polite");
    form.append(fields, add, feedback);
    form.addEventListener("submit", event => {
      event.preventDefault();
      const variant = selectVariant(product, size.value);
      if (!variant) return;
      const n = Number(quantity.value);
      if (!Number.isInteger(n) || n < 1 || n > 10) return;
      const existing = cart.find(item => item.id === product.id && item.size === variant.size);
      if (existing) existing.quantity = Math.min(99, existing.quantity + n);
      else cart.push({ id: product.id, size: variant.size, quantity: n });
      saveCart(); renderCart();
      feedback.textContent = "Added to cart · " + count.textContent + " total items";
      status.textContent = product.name + ", " + variant.size + " added to cart. " + count.textContent + " total items.";
    });
    body.append(price, form);
    article.append(figure, body);
    return article;
  }

  catalog.append(...products.map(renderProduct));
  renderCart();
});
