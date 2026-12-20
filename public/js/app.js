const state = { prices: [], adminKey: "", timer: null };
const $ = (id) => document.getElementById(id);
const money = (value) => new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 }).format(value);
const dateText = (value) => value ? new Date(value.replace(" ", "T") + "Z").toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }) : "—";

async function api(url, options = {}) {
  const headers = { ...(options.body ? { "Content-Type": "application/json" } : {}), ...(options.admin ? { "x-admin-key": state.adminKey } : {}), ...options.headers };
  const response = await fetch(url, { ...options, headers });
  const data = response.status === 204 ? {} : await response.json();
  if (!response.ok) throw new Error(data.error || `Request failed (${response.status})`);
  return data;
}

function showToast(message) {
  $("toast").textContent = message;
  $("toast").classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => $("toast").classList.remove("show"), 2800);
}

function renderPrices() {
  const query = $("searchInput").value.trim().toLowerCase();
  const category = $("categoryFilter").value;
  const sort = $("sortFilter").value;
  let rows = state.prices.filter(item => (category === "All" || item.category === category) &&
    (`${item.name} ${item.market}`.toLowerCase().includes(query)));
  rows.sort((a,b) => sort === "price-low" ? a.price-b.price : sort === "price-high" ? b.price-a.price : a.name.localeCompare(b.name));
  $("priceRows").innerHTML = rows.length ? rows.map(item => `
    <tr>
      <td>${escapeHtml(item.name)}</td>
      <td><span class="category-pill">${escapeHtml(item.category)}</span></td>
      <td>${escapeHtml(item.market)}</td>
      <td><span class="price-value">₹${money(item.price)}</span> / ${escapeHtml(item.unit)}</td>
      <td>${dateText(item.updated_at)}</td>
    </tr>`).join("") : `<tr><td colspan="5" class="empty-state">No matching commodities found.</td></tr>`;
  $("commodityCount").textContent = state.prices.length;
  $("lastUpdated").textContent = state.prices.length ? "Available" : "No data";
  $("marketName").textContent = state.prices[0]?.market || "Main Market";
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" })[char]);
}

async function loadPrices() {
  $("refreshButton").disabled = true;
  $("refreshButton").textContent = "↻ Loading...";
  try {
    const data = await api("/api/prices");
    state.prices = data.prices;
    renderPrices();
    if (state.adminKey) renderAdminList();
  } catch (error) {
    $("priceRows").innerHTML = `<tr><td colspan="5" class="empty-state">${escapeHtml(error.message)}. Check that the server is running.</td></tr>`;
  } finally {
    $("refreshButton").disabled = false;
    $("refreshButton").textContent = "↻ Refresh prices";
  }
}

async function loadCategories() {
  try {
    const categories = await api("/api/categories");
    $("categoryFilter").innerHTML = '<option value="All">All categories</option>' + categories.map(c => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join("");
  } catch {}
}

function resetCommodityForm() {
  $("commodityForm").reset();
  $("commodityId").value = "";
  $("commodityUnit").value = "quintal";
  $("commodityMarket").value = "Main Market";
  $("formTitle").textContent = "Add a commodity";
  $("saveCommodity").textContent = "Save commodity";
}

function renderAdminList() {
  $("adminList").innerHTML = state.prices.map(item => `
    <div class="admin-item">
      <div><strong>${escapeHtml(item.name)} — ₹${money(item.price)}</strong><small>${escapeHtml(item.category)} · ${escapeHtml(item.unit)}</small></div>
      <div class="admin-actions">
        <button class="small-button" data-edit="${item.id}">Edit</button>
        <button class="small-button danger" data-delete="${item.id}">Delete</button>
      </div>
    </div>`).join("") || "<p>No commodities yet.</p>";
}

$("refreshButton").addEventListener("click", loadPrices);
$("searchInput").addEventListener("input", renderPrices);
$("categoryFilter").addEventListener("change", renderPrices);
$("sortFilter").addEventListener("change", renderPrices);
$("openAdmin").addEventListener("click", () => $("adminDialog").showModal());
$("closeAdmin").addEventListener("click", () => $("adminDialog").close());
$("resetForm").addEventListener("click", resetCommodityForm);
$("adminKeyForm").addEventListener("submit", async event => {
  event.preventDefault();
  state.adminKey = $("adminKey").value;
  try {
    await api("/api/prices", { headers: { "x-admin-key": state.adminKey } });
  } catch (error) {
    if (!String(error.message).includes("Invalid or missing admin key")) {
      $("adminMessage").textContent = error.message;
      return;
    }
  }
  // Verify the key using a protected, harmless validation request: invalid body must return 400, not 401.
  try {
    const response = await fetch("/api/prices/0", { method: "PUT", headers: { "Content-Type":"application/json", "x-admin-key":state.adminKey }, body: JSON.stringify({ name:"", price:-1 }) });
    if (response.status === 401) throw new Error("Incorrect admin key. Please try again.");
    $("adminTools").hidden = false;
    $("adminMessage").textContent = "Admin access granted.";
    await loadPrices();
    renderAdminList();
  } catch (error) {
    state.adminKey = "";
    $("adminMessage").textContent = error.message;
  }
});

$("commodityForm").addEventListener("submit", async event => {
  event.preventDefault();
  const id = $("commodityId").value;
  const body = {
    name: $("commodityName").value,
    category: $("commodityCategory").value,
    price: $("commodityPrice").value,
    unit: $("commodityUnit").value,
    market: $("commodityMarket").value
  };
  try {
    const result = await api(id ? `/api/prices/${id}` : "/api/prices", {
      method: id ? "PUT" : "POST", body: JSON.stringify(body), admin: true
    });
    showToast(result.message);
    resetCommodityForm();
    await loadPrices();
    await loadCategories();
  } catch (error) { $("adminMessage").textContent = error.message; }
});

$("adminList").addEventListener("click", async event => {
  const editId = event.target.dataset.edit;
  const deleteId = event.target.dataset.delete;
  if (editId) {
    const item = state.prices.find(row => row.id === Number(editId));
    if (!item) return;
    $("commodityId").value = item.id;
    $("commodityName").value = item.name;
    $("commodityCategory").value = item.category;
    $("commodityPrice").value = item.price;
    $("commodityUnit").value = item.unit;
    $("commodityMarket").value = item.market;
    $("formTitle").textContent = `Update ${item.name}`;
    $("saveCommodity").textContent = "Update commodity";
    $("commodityName").focus();
  }
  if (deleteId && confirm("Delete this commodity from the price board?")) {
    try {
      const result = await api(`/api/prices/${deleteId}`, { method:"DELETE", admin:true });
      showToast(result.message);
      await loadPrices(); await loadCategories();
    } catch (error) { $("adminMessage").textContent = error.message; }
  }
});

$("year").textContent = new Date().getFullYear();
loadPrices();
loadCategories();
state.timer = setInterval(loadPrices, 60000);
