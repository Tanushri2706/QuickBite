/* =========================================================
   FoodExpress — script.js
   Vanilla JS: data render, search/filter, cart, modal, UI
   Connected to the QuickBite Express + MongoDB API
   ========================================================= */

(function () {
  "use strict";

  const API_BASE =
    window.location.port === "5000" || window.location.origin.includes(":5000")
      ? "/api"
      : "http://localhost:5000/api";

  const SESSION_KEY = "quickbiteSession";

  const getSession = () => {
    try {
      return JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
    } catch {
      return null;
    }
  };

  const setSession = (session) => {
    if (!session) localStorage.removeItem(SESSION_KEY);
    else localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  };

  const getUserId = () => {
    const session = getSession();
    return session && session.user ? session.user.id : null;
  };

  const isLoggedIn = () => Boolean(getUserId() && getSession()?.token);

  async function api(path, options = {}) {
    const session = getSession();
    const headers = { "Content-Type": "application/json", ...(options.headers || {}) };
    if (session && session.token) {
      headers.Authorization = `Bearer ${session.token}`;
    }
    const res = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
    });
    let body = null;
    try {
      body = await res.json();
    } catch {
      body = null;
    }
    if (!res.ok || (body && body.success === false)) {
      const message = (body && body.message) || `Request failed (${res.status})`;
      throw new Error(message);
    }
    return body;
  }

  /* ---------------------------------------------------------
     1. SAMPLE DATA (offers stay local; restaurants/menu/cart come from API)
  --------------------------------------------------------- */
  let restaurants = [];
  let foods = [];
  let cart = { items: [], subtotal: 0, deliveryFee: 0, total: 0, itemCount: 0 };

  const offers = [
    { id: 1, title: "Flat 50% Off", desc: "On your first 3 orders above ₹299. New users only, applied automatically at checkout.", img: "https://t3.ftcdn.net/jpg/03/98/03/84/360_F_398038481_Uacvc83Xu0sE7CLtIjJrHCIDbwfKlUE5.jpg" },
    { id: 2, title: "Buy 1 Get 1 Free", desc: "Every Tuesday & Thursday on all pizzas and burgers from partner restaurants.", img: "https://static.vecteezy.com/system/resources/thumbnails/031/765/176/small/buy-one-get-one-special-offer-design-for-badge-label-tag-sticker-logo-sign-symbol-icon-stamp-illustration-free-vector.jpg" },
    { id: 3, title: "Free Delivery", desc: "Zero delivery fee on all orders above ₹499, all day, every day.", img: "https://img.magnific.com/free-vector/free-delivery-logo-with-bike-man-courier_1308-48827.jpg?semt=ais_hybrid&w=740&q=80" },
    { id: 4, title: "Weekend Combo", desc: "Meal-for-two combos starting at ₹399, curated from top-rated kitchens.", img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRl4P8oRcx7derK39ncMoUZFudTj06D9xBmJO4OI4N188yV2fPZL7z56i4&s=10" },
    { id: 5, title: "Cashback Offer", desc: "Get 15% cashback in wallet credit on payments via UPI, up to ₹75.", img: "https://www.rajmusical.com/ekart/media/cashbackofferdesignnew.jpg" }
  ];

  /* ---------------------------------------------------------
     2. STATE
  --------------------------------------------------------- */
  const activeFilters = { category: "all", cuisine: "all", price: "all", search: "", restaurantId: "" };
  let restaurantClickBound = false;
  let searchTimer = null;

  /* ---------------------------------------------------------
     3. HELPERS
  --------------------------------------------------------- */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const formatPrice = (n) => `₹${n}`;
  const findFood = (id) => foods.find((f) => String(f.id) === String(id));

  function buildMenuQuery() {
    const params = new URLSearchParams();
    const { category, cuisine, price, search, restaurantId } = activeFilters;

    if (category === "veg" || category === "non-veg") {
      params.set("foodType", category);
    }
    if (cuisine !== "all") params.set("cuisine", cuisine);
    if (price === "under200") params.set("maxPrice", "199");
    if (price === "200to500") {
      params.set("minPrice", "200");
      params.set("maxPrice", "500");
    }
    if (price === "above500") params.set("minPrice", "501");
    if (search) params.set("search", search);
    if (restaurantId) params.set("restaurantId", restaurantId);

    const qs = params.toString();
    return qs ? `/menu?${qs}` : "/menu";
  }

  async function loadRestaurants() {
    const grid = $("#restaurantGrid");
    if (grid) {
      grid.innerHTML = `
        <div class="col-12 text-center py-5">
          <div class="spinner-border text-danger" role="status" style="width: 2.8rem; height: 2.8rem;">
            <span class="visually-hidden">Loading...</span>
          </div>
          <p class="mt-3 text-muted fw-semibold">Loading popular restaurants from database...</p>
        </div>`;
    }
    try {
      const res = await api("/restaurants");
      restaurants = res.data || [];
      renderRestaurants();
    } catch (err) {
      if (grid) {
        grid.innerHTML = `
          <div class="col-12">
            <div class="alert alert-danger text-center shadow-sm py-4 mb-0">
              <i class="bi bi-exclamation-triangle-fill fs-3 text-danger d-block mb-2"></i>
              <strong>Failed to load restaurants</strong>
              <p class="mb-0 mt-1 small text-secondary">${err.message || "Could not connect to backend API."}</p>
            </div>
          </div>`;
      }
      showToast("Error loading restaurants", err.message, "danger");
    }
  }

  async function loadFoods() {
    const grid = $("#menuGrid");
    if (grid) {
      $("#noResults")?.classList.add("d-none");
      grid.innerHTML = `
        <div class="col-12 text-center py-5">
          <div class="spinner-border text-danger" role="status" style="width: 2.8rem; height: 2.8rem;">
            <span class="visually-hidden">Loading...</span>
          </div>
          <p class="mt-3 text-muted fw-semibold">Fetching menu items from database...</p>
        </div>`;
    }
    try {
      const res = await api(buildMenuQuery());
      foods = res.data || [];
      renderFoods();
    } catch (err) {
      if (grid) {
        grid.innerHTML = `
          <div class="col-12">
            <div class="alert alert-danger text-center shadow-sm py-4 mb-0">
              <i class="bi bi-exclamation-triangle-fill fs-3 text-danger d-block mb-2"></i>
              <strong>Failed to load menu items</strong>
              <p class="mb-0 mt-1 small text-secondary">${err.message || "Could not connect to backend API."}</p>
            </div>
          </div>`;
      }
      showToast("Error loading menu", err.message, "danger");
    }
  }

  async function loadCart() {
    if (!isLoggedIn()) return;
    try {
      const res = await api(`/cart/${getUserId()}`);
      cart = res.data || { items: [], subtotal: 0, deliveryFee: 0, total: 0, itemCount: 0 };
      renderCart();
    } catch (err) {
      console.error("Cart loading error:", err);
    }
  }

  function applyAuthUI() {
    const loggedIn = isLoggedIn();
    document.body.classList.toggle("logged-in", loggedIn);
    document.body.classList.toggle("logged-out", !loggedIn);
    const nameEl = $("#navUserName");
    if (nameEl) {
      const session = getSession();
      nameEl.textContent = session && session.user ? session.user.name : "";
    }
  }

  function switchAuthTab(tab) {
    const isSignup = tab === "signup";
    $$(".auth-tab").forEach((btn) => btn.classList.toggle("active", btn.dataset.authTab === tab));
    $("#loginForm").classList.toggle("d-none", isSignup);
    $("#signupForm").classList.toggle("d-none", !isSignup);
    $("#authModalTitle").textContent = isSignup ? "Create your account" : "Welcome back";
  }

  function saveAuth(res) {
    setSession({
      token: res.token,
      user: { id: res.data.id || res.data._id, name: res.data.name, email: res.data.email },
    });
    applyAuthUI();
  }

  /* ---------------------------------------------------------
     4. RENDER: RESTAURANTS
  --------------------------------------------------------- */
  function renderRestaurants() {
    const grid = $("#restaurantGrid");
    grid.innerHTML = restaurants
      .map(
        (r) => `
      <div class="col-lg-3 col-md-6">
        <div class="glass-card restaurant-card">
          <div class="card-img-wrap">
            <img src="${r.img}" alt="${r.name}" loading="lazy">
            <span class="rating-pill"><i class="bi bi-star-fill"></i> ${r.rating}</span>
          </div>
          <div class="card-body">
            <h5>${r.name}</h5>
            <p class="cuisine-tag">${r.cuisine} Cuisine</p>
            <div class="restaurant-meta">
              <span><i class="bi bi-clock"></i>${r.time}</span>
              <span><i class="bi bi-currency-rupee"></i>Starts ${formatPrice(r.price)}</span>
            </div>
            <button class="btn-explore" data-restaurant="${r.name}" data-restaurant-id="${r.id}">Explore Menu</button>
          </div>
        </div>
      </div>`
      )
      .join("");

    if (!restaurantClickBound) {
      restaurantClickBound = true;
      grid.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-restaurant]");
        if (!btn) return;
        $("#menuSearchInput").value = btn.dataset.restaurant;
        activeFilters.search = btn.dataset.restaurant.toLowerCase();
        activeFilters.restaurantId = "";
        loadFoods().catch((err) => showToast("Could not load menu", err.message));
        document.getElementById("menu").scrollIntoView({ behavior: "smooth" });
      });
    }
  }

  /* ---------------------------------------------------------
     5. RENDER: FOOD MENU
  --------------------------------------------------------- */
  function renderFoods() {
    const grid = $("#menuGrid");
    const filtered = foods;

    $("#noResults").classList.toggle("d-none", filtered.length !== 0);

    grid.innerHTML = filtered
      .map(
        (f) => `
      <div class="col-lg-3 col-md-6">
        <div class="glass-card food-card">
          <div class="card-img-wrap">
            <img src="${f.img}" alt="${f.name}" loading="lazy">
            <span class="${f.category === "veg" || f.foodType === "veg" ? "veg-badge" : "nonveg-badge"}" title="${f.category === "veg" || f.foodType === "veg" ? "Veg" : "Non-Veg"}"></span>
            <span class="price-tag">${formatPrice(f.price)}</span>
          </div>
          <div class="card-body">
            <h6>${f.name}</h6>
            <div class="food-meta">
              <span>${f.restaurant}</span>
              <span class="stars"><i class="bi bi-star-fill"></i> ${f.rating}</span>
            </div>
            <div class="btn-row">
              <button class="btn-add-cart" data-id="${f.id}"><i class="bi bi-basket3"></i> Add</button>
              <button class="btn-view-details" data-id="${f.id}" data-bs-toggle="modal" data-bs-target="#foodDetailsModal">Details</button>
            </div>
          </div>
        </div>
      </div>`
      )
      .join("");
  }

  /* ---------------------------------------------------------
     6. FOOD DETAILS MODAL
  --------------------------------------------------------- */
  let modalQty = 1;
  let modalFoodId = null;

  function openFoodModal(id) {
    const f = findFood(id);
    if (!f) return;
    modalFoodId = id;
    modalQty = 1;
    const veg = f.category === "veg" || f.foodType === "veg";
    const ingredients = f.ingredients || [];

    $("#foodModalContent").innerHTML = `
      <button type="button" class="btn-close position-absolute top-0 end-0 m-3" style="z-index:5" data-bs-dismiss="modal"></button>
      <img src="${f.img}" alt="${f.name}" class="food-modal-img">
      <div class="food-modal-content-inner">
        <div class="badge-row">
          <span class="badge ${veg ? "text-bg-success" : "text-bg-danger"}">${veg ? "Veg" : "Non-Veg"}</span>
          <span class="badge text-bg-light text-dark">${f.cuisine}</span>
        </div>
        <h4>${f.name}</h4>
        <p class="text-muted mb-2">${f.restaurant}</p>
        <div class="food-modal-meta">
          <span><i class="bi bi-star-fill"></i>${f.rating} Rating</span>
          <span><i class="bi bi-clock"></i>${f.prepTime || "15 min"} prep</span>
        </div>
        <p>${f.desc || f.description || ""}</p>
        <div class="food-modal-ingredients">
          ${ingredients.map((i) => `<span>${i}</span>`).join("")}
        </div>
        <div class="modal-qty-row">
          <div class="modal-qty-control">
            <button type="button" id="modalQtyMinus">-</button>
            <span id="modalQtyValue">1</span>
            <button type="button" id="modalQtyPlus">+</button>
          </div>
          <div class="modal-price-total" id="modalPriceTotal">${formatPrice(f.price)}</div>
        </div>
        <button class="btn btn-hero-primary w-100 mt-4" id="modalAddToCart">
          <i class="bi bi-basket3"></i> Add to Cart
        </button>
      </div>
    `;

    $("#modalQtyMinus").addEventListener("click", () => updateModalQty(-1, f.price));
    $("#modalQtyPlus").addEventListener("click", () => updateModalQty(1, f.price));
    $("#modalAddToCart").addEventListener("click", () => {
      addToCart(f.id, modalQty);
      bootstrap.Modal.getInstance($("#foodDetailsModal")).hide();
    });
  }

  function updateModalQty(delta, price) {
    modalQty = Math.max(1, modalQty + delta);
    $("#modalQtyValue").textContent = modalQty;
    $("#modalPriceTotal").textContent = formatPrice(price * modalQty);
  }

  /* ---------------------------------------------------------
     7. CART
  --------------------------------------------------------- */
  async function addToCart(id, qty = 1) {
    if (!isLoggedIn()) {
      showToast("Sign in required", "Please sign in to add items to your cart.", "warning");
      const modalEl = $("#loginModal");
      if (modalEl) bootstrap.Modal.getOrCreateInstance(modalEl).show();
      return;
    }
    try {
      const res = await api(`/cart/${getUserId()}`, {
        method: "POST",
        body: JSON.stringify({ menuItemId: id, quantity: qty }),
      });
      cart = res.data;
      renderCart();
      const f = findFood(id);
      showToast("Added to cart", `${f ? f.name : "Item"} x${qty} added to your cart.`, "success");
    } catch (err) {
      showToast("Could not add to cart", err.message, "danger");
    }
  }

  async function removeFromCart(itemId) {
    try {
      const res = await api(`/cart/${getUserId()}/${itemId}`, { method: "DELETE" });
      cart = res.data;
      renderCart();
    } catch (err) {
      showToast("Could not update cart", err.message);
    }
  }

  async function changeQty(itemId, delta) {
    try {
      const res = await api(`/cart/${getUserId()}/${itemId}`, {
        method: "PUT",
        body: JSON.stringify({ action: delta > 0 ? "increase" : "decrease" }),
      });
      cart = res.data;
      renderCart();
    } catch (err) {
      showToast("Could not update cart", err.message);
    }
  }

  function renderCart() {
    const container = $("#cartItemsContainer");
    const items = cart.items || [];
    const totalCount = cart.itemCount || items.reduce((sum, c) => sum + (c.quantity || c.qty || 0), 0);
    $("#navCartCount").textContent = totalCount;

    if (items.length === 0) {
      container.innerHTML = "";
      $("#cartEmptyState").classList.remove("d-none");
      $("#cartSummary").style.display = "none";
      return;
    }

    $("#cartEmptyState").classList.add("d-none");
    $("#cartSummary").style.display = "block";

    container.innerHTML = items
      .map((c) => {
        const qty = c.quantity || c.qty;
        const lineId = c.itemId || c.id || c._id;
        const img = c.img || c.image || "";
        return `
        <div class="cart-item">
          <img src="${img}" alt="${c.name}">
          <div class="cart-item-info">
            <h6>${c.name}</h6>
            <div class="cart-item-price">${formatPrice(c.subtotal != null ? c.subtotal : c.price * qty)}</div>
            <div class="qty-control">
              <button type="button" data-action="minus" data-id="${lineId}">-</button>
              <span>${qty}</span>
              <button type="button" data-action="plus" data-id="${lineId}">+</button>
            </div>
          </div>
          <button class="remove-item-btn" data-action="remove" data-id="${lineId}" aria-label="Remove item">
            <i class="bi bi-trash"></i>
          </button>
        </div>`;
      })
      .join("");

    $("#cartSubtotal").textContent = formatPrice(cart.subtotal || 0);
    $("#cartDelivery").textContent = formatPrice(cart.deliveryFee || 0);
    $("#cartTotal").textContent = formatPrice(cart.total || 0);
  }

  function bindCartEvents() {
    $("#cartItemsContainer").addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-action]");
      if (!btn) return;
      const id = btn.dataset.id;
      if (btn.dataset.action === "plus") changeQty(id, 1);
      if (btn.dataset.action === "minus") changeQty(id, -1);
      if (btn.dataset.action === "remove") removeFromCart(id);
    });

    $("#emptyCartBtn").addEventListener("click", async () => {
      try {
        const res = await api(`/cart/${getUserId()}`, { method: "DELETE" });
        cart = res.data;
        renderCart();
        showToast("Cart cleared", "All items have been removed from your cart.", "info");
      } catch (err) {
        showToast("Could not clear cart", err.message, "danger");
      }
    });

    $("#checkoutBtn").addEventListener("click", async () => {
      const checkoutBtn = $("#checkoutBtn");
      if (!isLoggedIn()) {
        showToast("Sign in required", "Please sign in before placing an order.", "warning");
        bootstrap.Modal.getOrCreateInstance($("#loginModal")).show();
        return;
      }
      if (!cart.items || cart.items.length === 0) return;
      const address = ($("#checkoutAddress")?.value || "").trim();
      if (address.length < 8) {
        showToast("Address needed", "Enter a delivery address (at least 8 characters).", "warning");
        return;
      }
      const originalText = checkoutBtn.innerHTML;
      checkoutBtn.disabled = true;
      checkoutBtn.innerHTML = `<span class="spinner-border spinner-border-sm me-2" role="status"></span>Placing order...`;
      try {
        const orderRes = await api("/orders", {
          method: "POST",
          body: JSON.stringify({ address }),
        });
        const order = orderRes.data;
        await loadCart();
        if ($("#checkoutAddress")) $("#checkoutAddress").value = "";
        showToast(
          "Order placed!",
          `Order total ${formatPrice(order.total)}${order.discount ? ` (saved ${formatPrice(order.discount)})` : ""}.`,
          "success"
        );
        bootstrap.Offcanvas.getInstance($("#cartCanvas"))?.hide();
        loadOrders().catch(() => {});
      } catch (err) {
        showToast("Checkout failed", err.message, "danger");
      } finally {
        checkoutBtn.disabled = false;
        checkoutBtn.innerHTML = originalText;
      }
    });

    $("#menuGrid").addEventListener("click", (e) => {
      const addBtn = e.target.closest(".btn-add-cart");
      if (addBtn) {
        addToCart(addBtn.dataset.id, 1);
        return;
      }
      const detailsBtn = e.target.closest(".btn-view-details");
      if (detailsBtn) openFoodModal(detailsBtn.dataset.id);
    });
  }

  /* ---------------------------------------------------------
     8. FILTERS + SEARCH
  --------------------------------------------------------- */
  function scheduleFoodReload() {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      loadFoods().catch((err) => showToast("Could not filter menu", err.message));
    }, 250);
  }

  function bindFilterEvents() {
    $("#categoryFilter").addEventListener("click", (e) => {
      const chip = e.target.closest(".filter-chip");
      if (!chip) return;
      $$(".filter-chip", $("#categoryFilter")).forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      activeFilters.category = chip.dataset.value;
      loadFoods().catch((err) => showToast("Could not filter menu", err.message));
    });

    $("#cuisineFilter").addEventListener("change", (e) => {
      activeFilters.cuisine = e.target.value;
      loadFoods().catch((err) => showToast("Could not filter menu", err.message));
    });

    $("#priceFilter").addEventListener("change", (e) => {
      activeFilters.price = e.target.value;
      loadFoods().catch((err) => showToast("Could not filter menu", err.message));
    });

    $("#menuSearchInput").addEventListener("input", (e) => {
      activeFilters.search = e.target.value.trim().toLowerCase();
      activeFilters.restaurantId = "";
      scheduleFoodReload();
    });

    $("#navSearchInput").addEventListener("input", (e) => {
      const val = e.target.value.trim();
      $("#menuSearchInput").value = val;
      activeFilters.search = val.toLowerCase();
      activeFilters.restaurantId = "";
      scheduleFoodReload();
    });
    $("#navSearchInput").addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        document.getElementById("menu").scrollIntoView({ behavior: "smooth" });
      }
    });
  }

  /* ---------------------------------------------------------
     9. OFFERS CAROUSEL
  --------------------------------------------------------- */
  function renderOffers() {
    const inner = $("#offerCarouselInner");
    inner.innerHTML = offers
      .map(
        (o, idx) => `
      <div class="carousel-item position-relative ${idx === 0 ? "active" : ""}" style="background-image:url('${o.img}')">
        <div class="offer-slide-content">
          <span class="offer-badge">Limited Time</span>
          <h3>${o.title}</h3>
          <p>${o.desc}</p>
          <a href="#menu" class="btn btn-hero-primary align-self-start">Order Now <i class="bi bi-arrow-right"></i></a>
        </div>
      </div>`
      )
      .join("");
  }

  /* ---------------------------------------------------------
     10. TOASTS
  --------------------------------------------------------- */
  /* ---------------------------------------------------------
     10. TOASTS
  --------------------------------------------------------- */
  function showToast(title, message, type = "info") {
    const id = `toast-${Date.now()}`;
    let bgClass = "bg-primary text-white";
    let iconClass = "bi bi-egg-fried";
    let closeBtnClass = "btn-close-white";

    if (type === "success") {
      bgClass = "bg-success text-white";
      iconClass = "bi bi-check-circle-fill";
    } else if (type === "error" || type === "danger") {
      bgClass = "bg-danger text-white";
      iconClass = "bi bi-exclamation-triangle-fill";
    } else if (type === "warning") {
      bgClass = "bg-warning text-dark";
      iconClass = "bi bi-exclamation-circle-fill";
      closeBtnClass = "";
    }

    const toastHTML = `
      <div class="toast shadow-lg border-0" id="${id}" role="alert" aria-live="assertive" aria-atomic="true">
        <div class="toast-header ${bgClass}">
          <i class="${iconClass} me-2"></i>
          <strong class="me-auto">${title}</strong>
          <button type="button" class="btn-close ${closeBtnClass}" data-bs-dismiss="toast"></button>
        </div>
        <div class="toast-body bg-white text-dark">${message}</div>
      </div>`;
    $("#toastContainer").insertAdjacentHTML("beforeend", toastHTML);
    const el = document.getElementById(id);
    const toast = new bootstrap.Toast(el, { delay: 3600 });
    toast.show();
    el.addEventListener("hidden.bs.toast", () => el.remove());
  }

  /* ---------------------------------------------------------
     11. FORM VALIDATION
  --------------------------------------------------------- */
  function bindContactForm() {
    const form = $("#contactForm");
    form?.addEventListener("submit", (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (!form.checkValidity()) {
        form.classList.add("was-validated");
        return;
      }
      showToast("Message sent", "Thanks for reaching out — we'll reply within 24 hours.", "success");
      form.reset();
      form.classList.remove("was-validated");
    });

    $("#loginForm")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const submitBtn = e.target.querySelector('button[type="submit"]');
      const originalText = submitBtn ? submitBtn.innerHTML : "Sign in";
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = `<span class="spinner-border spinner-border-sm me-2" role="status"></span>Signing in...`;
      }
      try {
        const res = await api("/auth/signin", {
          method: "POST",
          body: JSON.stringify({
            email: $("#signinEmail").value.trim(),
            password: $("#signinPassword").value,
          }),
        });
        saveAuth(res);
        bootstrap.Modal.getInstance($("#loginModal"))?.hide();
        $("#loginForm").reset();
        showToast("Welcome back!", `Signed in as ${res.data.name}.`, "success");
        await afterLogin();
      } catch (err) {
        showToast("Sign in failed", err.message, "danger");
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalText;
        }
      }
    });

    $("#signupForm")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const submitBtn = e.target.querySelector('button[type="submit"]');
      const originalText = submitBtn ? submitBtn.innerHTML : "Create account";
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = `<span class="spinner-border spinner-border-sm me-2" role="status"></span>Creating account...`;
      }
      try {
        const res = await api("/auth/signup", {
          method: "POST",
          body: JSON.stringify({
            name: $("#signupName").value.trim(),
            email: $("#signupEmail").value.trim(),
            password: $("#signupPassword").value,
          }),
        });
        saveAuth(res);
        bootstrap.Modal.getInstance($("#loginModal"))?.hide();
        $("#signupForm").reset();
        showToast("Account created", `Welcome, ${res.data.name}!`, "success");
        await afterLogin();
      } catch (err) {
        showToast("Sign up failed", err.message, "danger");
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalText;
        }
      }
    });

    $$("[data-auth-tab]").forEach((el) => {
      el.addEventListener("click", () => switchAuthTab(el.dataset.authTab));
    });

    $("#logoutBtn")?.addEventListener("click", () => {
      setSession(null);
      cart = { items: [], subtotal: 0, deliveryFee: 0, total: 0, itemCount: 0 };
      applyAuthUI();
      renderCart();
      showToast("Signed out", "You have been signed out successfully.", "info");
      loadRestaurants();
      loadFoods();
    });

    $("#newsletterForm")?.addEventListener("submit", () => {
      showToast("Subscribed", "You will now receive our best offers by email.", "success");
    });
  }

  /* ---------------------------------------------------------
     12. UI: NAVBAR SCROLL / SCROLL-TO-TOP / LOADER
  --------------------------------------------------------- */
  function bindScrollUI() {
    const navbar = $("#mainNavbar");
    const scrollBtn = $("#scrollTopBtn");

    window.addEventListener("scroll", () => {
      const scrolled = window.scrollY > 40;
      navbar.classList.toggle("scrolled", scrolled);
      scrollBtn.classList.toggle("show", window.scrollY > 400);
    });

    scrollBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    $$("#navMenu .nav-link").forEach((link) => {
      link.addEventListener("click", () => {
        const collapseEl = $("#navMenu");
        if (collapseEl.classList.contains("show")) {
          bootstrap.Collapse.getOrCreateInstance(collapseEl).hide();
        }
      });
    });
  }

  function hideLoader() {
    window.addEventListener("load", () => {
      setTimeout(() => {
        $("#loader")?.classList.add("hide");
      }, 500);
    });
    setTimeout(() => $("#loader")?.classList.add("hide"), 2500);
  }

  function orderCardHTML(order, heading) {
    if (!order) return `<p class="text-muted">${heading}</p>`;
    const when = new Date(order.createdAt).toLocaleString();
    const items = (order.items || [])
      .map((i) => `<li>${i.name} × ${i.quantity} — ${formatPrice(i.subtotal)}</li>`)
      .join("");
    return `
      <div class="order-card">
        <div class="order-meta">
          <span>${when}</span>
          <span class="order-status">${order.status}</span>
        </div>
        <ul>${items}</ul>
        <p class="mb-1 mt-2"><small>${order.address || ""}</small></p>
        ${order.discount ? `<p class="mb-1"><small>Discount: ${formatPrice(order.discount)} ${order.discountLabel || ""}</small></p>` : ""}
        <strong>Total ${formatPrice(order.total)}</strong>
      </div>`;
  }

  async function loadOrders() {
    if (!isLoggedIn()) return;
    const userId = getUserId();
    const [currentRes, historyRes] = await Promise.all([
      api(`/orders/user/${userId}/current`),
      api(`/orders/user/${userId}`),
    ]);
    $("#currentOrderBox").innerHTML = orderCardHTML(
      currentRes.data,
      "No active order right now."
    );
    const history = (historyRes.data || []).filter(
      (o) => !currentRes.data || String(o._id) !== String(currentRes.data._id)
    );
    $("#orderHistoryBox").innerHTML = history.length
      ? history.map((o) => orderCardHTML(o)).join("")
      : `<p class="text-muted">No past orders yet.</p>`;
  }

  async function afterLogin() {
    applyAuthUI();
    try {
      await Promise.all([loadRestaurants(), loadFoods(), loadCart(), loadOrders()]);
    } catch (err) {
      showToast("Could not load menu", err.message, "danger");
    }
  }

  /* ---------------------------------------------------------
     13. INIT
  --------------------------------------------------------- */
  async function init() {
    applyAuthUI();
    renderOffers();
    renderCart();
    bindCartEvents();
    bindFilterEvents();
    bindContactForm();
    bindScrollUI();
    hideLoader();

    $("#ordersCanvas")?.addEventListener("show.bs.offcanvas", () => {
      loadOrders().catch((err) => showToast("Could not load orders", err.message, "danger"));
    });

    // Load public restaurants and menu for all visitors
    loadRestaurants().catch((err) => console.error("Error loading restaurants:", err));
    loadFoods().catch((err) => console.error("Error loading foods:", err));

    if (!isLoggedIn()) return;

    try {
      const me = await api("/auth/me");
      const session = getSession();
      setSession({
        token: session.token,
        user: { id: me.data.id || me.data._id, name: me.data.name, email: me.data.email },
      });
      await Promise.all([loadCart(), loadOrders()]);
    } catch (err) {
      setSession(null);
      applyAuthUI();
      showToast("Please sign in", "Session expired or backend is offline.", "warning");
      console.error(err);
    }
  }

  document.addEventListener("DOMContentLoaded", init);
})();
