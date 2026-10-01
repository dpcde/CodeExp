(() => {
  const cartKey = "codeexp-cart-v1";
  const products = window.CODEEXP_PRODUCTS;
  const form = document.querySelector("[data-checkout-form]");
  const summary = document.querySelector(".order-summary");
  const checkoutLayout = document.querySelector(".checkout-layout");
  const success = document.querySelector("[data-order-success]");
  const formatMoney = (cents) => (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  let cart;
  try {
    const stored = JSON.parse(localStorage.getItem(cartKey) || "[]");
    cart = Array.isArray(stored) ? stored.filter((item) => products.some((product) => product.id === item.id && product.type === "plan") && Number.isInteger(item.quantity) && item.quantity > 0) : [];
  } catch {
    cart = [];
  }

  const total = cart.reduce((sum, item) => sum + products.find((product) => product.id === item.id).price * item.quantity, 0);
  document.querySelector("[data-order-items]").innerHTML = cart.map((item) => {
    const product = products.find((entry) => entry.id === item.id);
    return `<article class="order-item"><span class="order-item-icon">${product.id === "acesso-frontend" ? "&lt;/&gt;" : product.id === "acesso-backend" ? "{ }" : "CX"}</span><div><strong>${product.name}</strong><small>${item.quantity} × ${formatMoney(product.price)}</small></div><b>${formatMoney(product.price * item.quantity)}</b></article>`;
  }).join("");
  document.querySelector("[data-order-subtotal]").textContent = formatMoney(total);
  document.querySelector("[data-order-total]").textContent = formatMoney(total);

  if (!cart.length) {
    form.hidden = true;
    summary.innerHTML = `<p class="eyebrow">CARRINHO VAZIO</p><h2>Seu próximo passo começa na loja.</h2><p>Escolha uma trilha para ver o resumo do pedido.</p><a class="button button-primary" href="index.html#planos">Ver planos <span>→</span></a>`;
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!cart.length || !form.reportValidity()) return;
    localStorage.removeItem(cartKey);
    checkoutLayout.hidden = true;
    document.querySelector(".checkout-heading").hidden = true;
    success.hidden = false;
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
})();