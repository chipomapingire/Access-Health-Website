
/* =========================
   CART + UI INTERACTIONS
   ========================= */

// Map: packageName -> qty
const cart = new Map();

// DOM ready
document.addEventListener('DOMContentLoaded', () => {
  bindPackageAddButtons();
  bindCartButtons();
  bindFilters();
  loadCartFromStorage();
  renderCart();
});

/* ---------- Add Buttons (event delegation) ---------- */
function bindPackageAddButtons() {
  document.body.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-add]');
    if (!btn) return;
    const name = btn.getAttribute('data-add');
    addToCart(name);
    showToast(`${name} added to cart`);
  });
}

/* ---------- Filters & Search ---------- */
function bindFilters() {
  // Pills
  const pills = document.getElementById('filter-pills');
  pills.addEventListener('click', (e) => {
    const pill = e.target.closest('.pill');
    if (!pill) return;
    pills.querySelectorAll('.pill').forEach(p => p.classList.remove('active'));
    pill.classList.add('active');
    const filter = pill.getAttribute('data-filter');
    applyFilter(filter, document.getElementById('package-search').value.trim().toLowerCase());
  });

  // Search
  const search = document.getElementById('package-search');
  search.addEventListener('input', () => {
    const active = pills.querySelector('.pill.active')?.getAttribute('data-filter') || 'all';
    applyFilter(active, search.value.trim().toLowerCase());
  });
}

function applyFilter(category, query) {
  const cards = document.querySelectorAll('.pkg');
  cards.forEach(card => {
    const cat = card.getAttribute('data-cat');
    const name = (card.getAttribute('data-name') || '').toLowerCase();
    const tags = (card.getAttribute('data-tags') || '').toLowerCase();

    const catMatch = category === 'all' ? true : (cat === category);
    const textMatch = !query ? true : (name.includes(query) || tags.includes(query));
    card.style.display = (catMatch && textMatch) ? '' : 'none';
  });
}

/* ---------- Cart Badge & Render ---------- */
function updateBadge() {
  let total = 0;
  cart.forEach(q => total += q);
  const badge = document.getElementById('cart-count');
  if (badge) badge.textContent = total;
  const itemCount = document.getElementById('item-count');
  if (itemCount) itemCount.textContent = `Items: ${total}`;
}

function renderCart() {
  const list = document.getElementById('cart-list');
  if (!list) return;

  list.innerHTML = '';
  cart.forEach((qty, name) => {
    const li = document.createElement('li');
    li.className = 'cart-item';

    const nameDiv = document.createElement('div');
    nameDiv.className = 'cart-item-name';
    nameDiv.textContent = name;

    const qtyGroup = document.createElement('div');
    qtyGroup.className = 'qty-group';

    const minus = document.createElement('button');
    minus.className = 'qty-btn';
    minus.textContent = '−';
    minus.onclick = () => decrementItem(name);

    const qtySpan = document.createElement('span');
    qtySpan.className = 'qty';
    qtySpan.textContent = qty;

    const plus = document.createElement('button');
    plus.className = 'qty-btn';
    plus.textContent = '+';
    plus.onclick = () => incrementItem(name);

    qtyGroup.append(minus, qtySpan, plus);

    const remove = document.createElement('button');
    remove.className = 'remove-btn';
    remove.innerHTML = '<i class="fa-solid fa-xmark"></i> Remove';
    remove.onclick = () => removeItem(name);

    li.append(nameDiv, qtyGroup, remove);
    list.appendChild(li);
  });

  updateBadge();
  saveCartToStorage();
}

/* ---------- Cart Ops ---------- */
function addToCart(name) {
  const qty = cart.get(name) || 0;
  cart.set(name, qty + 1);
  renderCart();
}
function incrementItem(name) { addToCart(name); }
function decrementItem(name) {
  const qty = cart.get(name) || 0;
  if (qty > 1) cart.set(name, qty - 1);
  else cart.delete(name);
  renderCart();
}
function removeItem(name) { cart.delete(name); renderCart(); }
function clearCart() { cart.clear(); renderCart(); }

/* ---------- Storage ---------- */
function saveCartToStorage() {
  const obj = {};
  cart.forEach((q, n) => obj[n] = q);
  localStorage.setItem('ahmf_cart', JSON.stringify(obj));
}
function loadCartFromStorage() {
  try {
    const raw = localStorage.getItem('ahmf_cart');
    if (!raw) return;
    const obj = JSON.parse(raw);
    Object.keys(obj).forEach(k => cart.set(k, obj[k]));
  } catch(_) {}
}

/* ---------- Checkout helpers ---------- */
function getCartMessage() {
  if (cart.size === 0) return '';
  const parts = [];
  cart.forEach((qty, name) => parts.push(`${name} (x${qty})`));
  return parts.join(', ');
}

function bindCartButtons() {
  const wa = document.getElementById('btn-wa');
  const em = document.getElementById('btn-email');
  const clr = document.getElementById('btn-clear');
  if (wa) wa.addEventListener('click', checkoutWhatsApp);
  if (em) em.addEventListener('click', checkoutEmail);
  if (clr) clr.addEventListener('click', clearCart);
}

function checkoutWhatsApp() {
  if (cart.size === 0) { alert('Your cart is empty.'); return; }
  const phone = '263777238762';
  const message = `Hello, I would like to inquire about the following AHMF packages: ${getCartMessage()}. Please send next steps.`;
  const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
  window.open(url, '_blank');
}

function checkoutEmail() {
  if (cart.size === 0) { alert('Your cart is empty.'); return; }
  const to = 'info@accesshealth.co.zw';
  const subject = 'AHMF Package Inquiry';
  const body = `Hello,\n\nI would like to inquire about the following AHMF packages:\n\n${getCartMessage()}\n\nPlease send enrollment details.\n\nThanks.`;
  // mailto fallback (works if user has default email client)
  location.href = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

/* ---------- Toast ---------- */
function showToast(msg){
  const root = document.getElementById('toast-root');
  if (!root) return;
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  root.appendChild(el);
  setTimeout(() => el.remove(), 2600);
}
