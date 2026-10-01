(() => {
  const products = window.CODEEXP_PRODUCTS;
  const cartKey = "codeexp-cart-v1";
  const productGrid = document.querySelector("#product-grid");
  const planGrid = document.querySelector("#plan-grid");
  const drawer = document.querySelector("[data-cart-drawer]");
  const overlay = document.querySelector("[data-overlay]");
  const dialog = document.querySelector("[data-product-dialog]");
  let activeFilter = "Todos";
  let toastTimer;

  const money = (cents) => (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  const safeReadCart = () => {
    try {
      const parsed = JSON.parse(localStorage.getItem(cartKey) || "[]");
      return Array.isArray(parsed) ? parsed.filter((item) => products.some((product) => product.id === item.id && product.type === "plan") && Number.isInteger(item.quantity) && item.quantity > 0) : [];
    } catch {
      return [];
    }
  };
  let cart = safeReadCart();

  function courseArtwork(product) {
    return `<div class="course-art art-${product.id}" aria-hidden="true"><span class="art-index">CX / 0${products.filter((item) => item.type === "course").indexOf(product) + 1}</span><img src="${product.image}" alt="" loading="lazy"><span class="art-label">${product.technology}</span><i>&lt;/&gt;</i></div>`;
  }

  function planArtwork(product) {
    const modules = product.id === "acesso-frontend" ? ["HTML", "CSS", "JS"] : product.id === "acesso-backend" ? ["JAVA", "SQL"] : ["HTML", "CSS", "JS", "JAVA", "SQL"];
    return `<div class="plan-art ${product.featured ? "plan-art-featured" : ""}" aria-hidden="true"><span class="plan-art-code">CODEEXP / TRILHA</span><div class="module-flow">${modules.map((module, index) => `<span>${module}</span>${index < modules.length - 1 ? '<i>→</i>' : ""}`).join("")}</div><span class="plan-art-year">ACESSO ANUAL</span></div>`;
  }

  function productCard(product) {
    const isPlan = product.type === "plan";
    const art = isPlan ? planArtwork(product) : courseArtwork(product);
    const price = isPlan ? `<strong class="product-price">${money(product.price)}<small> / ano</small></strong>` : `<span class="included-price">Incluso na trilha</span>`;
    const purchase = isPlan ? `<button class="button button-small button-primary" type="button" data-add-cart="${product.id}">Adicionar <span>+</span></button>` : `<span class="included-badge">${product.includedIn}</span>`;
    return `<article class="product-card ${product.featured ? "is-featured" : ""}">${product.featured ? `<span class="product-badge">${product.badge}</span>` : ""}${art}<div class="product-info"><div class="product-meta"><span>${product.category === "Planos" ? "TRILHA / ASSINATURA" : product.category.toUpperCase()}</span><span>${isPlan ? "12 MESES" : "MÓDULO"}</span></div><h3>${product.name}</h3><p>${product.description}</p><div class="product-card-bottom">${price}<div class="product-actions"><button class="details-button" type="button" data-details="${product.id}">Ver detalhes <span>↗</span></button>${purchase}</div></div></div></article>`;
  }

  function renderCatalog() {
    const filtered = products.filter((product) => activeFilter === "Todos" || product.category === activeFilter);
    productGrid.innerHTML = filtered.map(productCard).join("");
    planGrid.innerHTML = products.filter((product) => product.type === "plan").map((product) => `<article class="path-card ${product.featured ? "path-card-featured" : ""}">${product.featured ? `<span class="product-badge">${product.badge}</span>` : ""}<p class="eyebrow">${product.id === "acesso-frontend" ? "01 / FRONT-END" : product.id === "acesso-backend" ? "02 / BACK-END" : "03 / AS DUAS ÁREAS"}</p><h3>${product.name}</h3><p class="path-description">${product.description}</p><ul>${product.contents.slice(0, product.featured ? 4 : 3).map((item) => `<li><span>+</span>${item}</li>`).join("")}</ul><div class="path-bottom"><strong>${money(product.price)}<small> / ano</small></strong><button class="button ${product.featured ? "button-primary" : "button-outline"}" type="button" data-add-cart="${product.id}">Escolher plano <span>→</span></button></div></article>`).join("");
  }

  function updateCartUI() {
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = cart.reduce((sum, item) => sum + products.find((product) => product.id === item.id).price * item.quantity, 0);
    document.querySelectorAll("[data-cart-count]").forEach((node) => { node.textContent = count; });
    document.querySelector("[data-cart-title-count]").textContent = `(${count})`;
    document.querySelector("[data-cart-subtotal]").textContent = money(subtotal);
    document.querySelector("[data-cart-total]").textContent = money(subtotal);
    document.querySelector("[data-cart-empty]").hidden = cart.length > 0;
    document.querySelector("[data-cart-summary]").hidden = cart.length === 0;
    document.querySelector("[data-cart-items]").innerHTML = cart.map((item) => {
      const product = products.find((entry) => entry.id === item.id);
      return `<article class="cart-item"><div class="cart-item-art">${product.id === "acesso-frontend" ? "&lt;/&gt;" : product.id === "acesso-backend" ? "{ }" : "CX"}</div><div class="cart-item-copy"><span>${product.category.toUpperCase()}</span><h3>${product.name}</h3><strong>${money(product.price)}</strong><div class="quantity-control"><button type="button" data-quantity="${product.id}" data-change="-1" aria-label="Diminuir quantidade de ${product.name}">−</button><span>${item.quantity}</span><button type="button" data-quantity="${product.id}" data-change="1" aria-label="Aumentar quantidade de ${product.name}">+</button></div></div><button class="remove-item" type="button" data-remove="${product.id}" aria-label="Remover ${product.name}">×</button></article>`;
    }).join("");
    localStorage.setItem(cartKey, JSON.stringify(cart));
  }

  function showToast(message) {
    const toast = document.querySelector("[data-toast]");
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 2600);
  }

  function addToCart(id) {
    const product = products.find((item) => item.id === id && item.type === "plan");
    if (!product) return;
    const existing = cart.find((item) => item.id === id);
    if (existing) existing.quantity += 1;
    else cart.push({ id, quantity: 1 });
    updateCartUI();
    showToast(`${product.name} adicionado ao carrinho`);
  }

  function openCart() {
    drawer.inert = false;
    drawer.setAttribute("aria-hidden", "false");
    drawer.classList.add("is-open");
    overlay.hidden = false;
    document.body.classList.add("has-overlay");
    document.querySelector("[data-close-cart]").focus();
  }

  function closeCart() {
    drawer.classList.remove("is-open");
    drawer.setAttribute("aria-hidden", "true");
    drawer.inert = true;
    overlay.hidden = true;
    document.body.classList.remove("has-overlay");
  }

  function openDetails(id) {
    const product = products.find((item) => item.id === id);
    if (!product) return;
    const art = product.type === "plan" ? planArtwork(product) : courseArtwork(product);
    const price = product.type === "plan" ? money(product.price) + " / ano" : `Incluso no ${product.includedIn}`;
    const action = product.type === "plan" ? `<button class="button button-primary" type="button" data-add-cart="${product.id}">Adicionar ao carrinho <span>→</span></button>` : `<a class="button button-primary" href="#planos" data-dialog-plans>Ver planos <span>→</span></a>`;
    document.querySelector("[data-dialog-content]").innerHTML = `<div class="dialog-art">${art}</div><div class="dialog-info"><p class="eyebrow">${product.category.toUpperCase()} · ${product.type === "plan" ? "ACESSO ANUAL" : product.includedIn.toUpperCase()}</p><h2 id="dialog-title">${product.name}</h2><p class="dialog-description">${product.description}</p><div class="dialog-price">${price}</div><h3>O que está incluído</h3><ul class="dialog-contents">${product.contents.map((item) => `<li><span>✓</span>${item}</li>`).join("")}</ul>${action}<p class="demo-note">${product.type === "plan" ? "Pagamento demonstrativo. Nenhuma cobrança real." : "Os cursos são vendidos somente como parte de uma trilha."}</p></div>`;
    dialog.showModal();
  }

  document.addEventListener("click", (event) => {
    const addButton = event.target.closest("[data-add-cart]");
    const detailsButton = event.target.closest("[data-details]");
    const filterButton = event.target.closest("[data-filter]");
    const categoryButton = event.target.closest("[data-filter-category]");
    const quantityButton = event.target.closest("[data-quantity]");
    const removeButton = event.target.closest("[data-remove]");
    if (addButton) addToCart(addButton.dataset.addCart);
    if (detailsButton) openDetails(detailsButton.dataset.details);
    if (filterButton) {
      activeFilter = filterButton.dataset.filter;
      document.querySelectorAll("[data-filter]").forEach((button) => {
        const selected = button === filterButton;
        button.classList.toggle("is-active", selected);
        button.setAttribute("aria-pressed", String(selected));
      });
      renderCatalog();
      document.querySelector("#cursos").scrollIntoView({ behavior: "smooth" });
    }
    if (categoryButton) {
      activeFilter = categoryButton.dataset.filterCategory;
      const matching = document.querySelector(`[data-filter="${activeFilter}"]`);
      if (matching) matching.click();
    }
    if (quantityButton) {
      const item = cart.find((entry) => entry.id === quantityButton.dataset.quantity);
      if (item) {
        item.quantity += Number(quantityButton.dataset.change);
        if (item.quantity <= 0) cart = cart.filter((entry) => entry !== item);
        updateCartUI();
      }
    }
    if (removeButton) {
      cart = cart.filter((item) => item.id !== removeButton.dataset.remove);
      updateCartUI();
    }
    if (event.target.closest("[data-open-cart]")) openCart();
    if (event.target.closest("[data-close-cart]")) closeCart();
    if (event.target.matches("[data-clear-cart]")) { cart = []; updateCartUI(); }
    if (event.target.closest("[data-close-dialog]")) dialog.close();
    if (event.target.closest("[data-dialog-plans]")) dialog.close();
  });

  overlay.addEventListener("click", closeCart);
  dialog.addEventListener("click", (event) => { if (event.target === dialog) dialog.close(); });
  document.addEventListener("keydown", (event) => { if (event.key === "Escape") closeCart(); });
  const menuToggle = document.querySelector(".menu-toggle");
  menuToggle.addEventListener("click", () => {
    const expanded = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!expanded));
    document.querySelector(".primary-nav").classList.toggle("is-open", !expanded);
  });
  document.querySelectorAll(".primary-nav a").forEach((link) => link.addEventListener("click", () => {
    menuToggle.setAttribute("aria-expanded", "false");
    document.querySelector(".primary-nav").classList.remove("is-open");
  }));

  renderCatalog();
  updateCartUI();
})();