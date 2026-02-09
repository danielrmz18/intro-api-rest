// ========= Config =========
const API_BASE = "https://698a177cc04d974bc6a1538d.mockapi.io/api/v1/dispositivos_IoT";

const DIRECCIONES = {
  1: "Adelante",
  2: "Detener",
  3: "Atras",
  4: "Vuelta Derecha adelante",
  5: "Vuelta Izquierda adelante",
  6: "Vuelta derecha atras",
  7: "Vuelta Izquierda atras",
  8: "giro 90° derecha",
  9: "giro 90° izquierda",
};

// ========= DOM =========
const tableBody = document.getElementById("tableBody");
const loadingState = document.getElementById("loadingState");
const emptyState = document.getElementById("emptyState");

const statTotal = document.getElementById("statTotal");
const statLastLoad = document.getElementById("statLastLoad");
const statStatus = document.getElementById("statStatus");

const btnRefresh = document.getElementById("btnRefresh");
const btnNew = document.getElementById("btnNew");
const btnEmptyNew = document.getElementById("btnEmptyNew");
const btnSeed = document.getElementById("btnSeed");
const btnDeleteAll = document.getElementById("btnDeleteAll");

const searchInput = document.getElementById("searchInput");
const btnClearSearch = document.getElementById("btnClearSearch");
const filterDireccion = document.getElementById("filterDireccion");

// Modal + form
const deviceModalEl = document.getElementById("deviceModal");
const deviceModal = new bootstrap.Modal(deviceModalEl);
const deviceForm = document.getElementById("deviceForm");
const modalTitle = document.getElementById("modalTitle");

const deviceId = document.getElementById("deviceId");
const deviceName = document.getElementById("deviceName");
const direccionCode = document.getElementById("direccionCode");
const direccionText = document.getElementById("direccionText");
const dateTime = document.getElementById("dateTime");
const ipClient = document.getElementById("ipClient");

// Toast
const toastEl = document.getElementById("appToast");
const toastMsg = document.getElementById("toastMsg");
const toast = new bootstrap.Toast(toastEl, { delay: 2600 });

// ========= State =========
let allItems = [];
let currentMode = "create"; // create | edit

// ========= Helpers =========
function showToast(message) {
  toastMsg.textContent = message;
  toast.show();
}

function setStatusBadge(text, type = "secondary") {
  statStatus.innerHTML = `<span class="badge rounded-pill text-bg-${type}">${text}</span>`;
}

function escapeHtml(str) {
  return String(str ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function formatDate(val) {
  if (!val) return "—";
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return String(val);
  return d.toLocaleString();
}

function nowIso() {
  return new Date().toISOString();
}

function randomLocalIpLike() {
  // No es IP real; solo para ejemplo visual
  const a = 192, b = 168;
  const c = Math.floor(Math.random() * 255);
  const d = Math.floor(Math.random() * 255);
  return `${a}.${b}.${c}.${d}`;
}

function buildDireccionOptions(selectEl, includePlaceholder = false) {
  selectEl.innerHTML = "";

  if (includePlaceholder) {
    const opt = document.createElement("option");
    opt.value = "";
    opt.textContent = "Selecciona...";
    selectEl.appendChild(opt);
  }

  Object.entries(DIRECCIONES).forEach(([code, text]) => {
    const opt = document.createElement("option");
    opt.value = code;
    opt.textContent = `${code}. ${text}`;
    selectEl.appendChild(opt);
  });
}

function populateDireccionFilter() {
  // llena el filtro superior
  filterDireccion.innerHTML = `<option value="">Todas las direcciones</option>`;
  Object.entries(DIRECCIONES).forEach(([code, text]) => {
    const opt = document.createElement("option");
    opt.value = code;
    opt.textContent = `${code}. ${text}`;
    filterDireccion.appendChild(opt);
  });
}

function applyFilters() {
  const q = searchInput.value.trim().toLowerCase();
  const dir = filterDireccion.value;

  let filtered = [...allItems];

  if (dir) {
    filtered = filtered.filter(x => String(x.direccionCode) === String(dir));
  }

  if (q) {
    filtered = filtered.filter(x => {
      const hay = [
        x.id,
        x.deviceName,
        x.ipClient,
        x.direccionText,
        x.direccionCode,
        x.dateTime,
      ].join(" ").toLowerCase();
      return hay.includes(q);
    });
  }

  renderTable(filtered);
}

function setLoading(isLoading) {
  loadingState.classList.toggle("d-none", !isLoading);
}

function setEmpty(isEmpty) {
  emptyState.classList.toggle("d-none", !isEmpty);
}

// ========= API =========
async function apiRequest(url, options = {}) {
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`HTTP ${res.status} - ${text || res.statusText}`);
  }

  // mockapi devuelve JSON casi siempre
  return await res.json().catch(() => null);
}

async function getAll() {
  setStatusBadge("Cargando...", "info");
  setLoading(true);
  setEmpty(false);

  try {
    const data = await apiRequest(API_BASE, { method: "GET" });
    allItems = Array.isArray(data) ? data : [];
    statTotal.textContent = String(allItems.length);
    statLastLoad.textContent = new Date().toLocaleTimeString();
    setStatusBadge("OK", "success");

    applyFilters();

    setEmpty(allItems.length === 0);
  } catch (err) {
    console.error(err);
    setStatusBadge("Error", "danger");
    showToast("Error al cargar datos. Revisa consola.");
    allItems = [];
    renderTable([]);
    setEmpty(true);
  } finally {
    setLoading(false);
  }
}

async function createItem(payload) {
  return await apiRequest(API_BASE, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

async function updateItem(id, payload) {
  return await apiRequest(`${API_BASE}/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

async function deleteItem(id) {
  return await apiRequest(`${API_BASE}/${id}`, { method: "DELETE" });
}

// ========= Render =========
function renderTable(items) {
  tableBody.innerHTML = "";

  if (!items.length) return;

  const rows = items.map(item => {
    const id = escapeHtml(item.id);
    const name = escapeHtml(item.deviceName);
    const dirCode = escapeHtml(item.direccionCode);
    const dirText = escapeHtml(item.direccionText);
    const dt = escapeHtml(formatDate(item.dateTime));
    const ip = escapeHtml(item.ipClient || "—");

    return `
      <tr>
        <td class="ps-3"><span class="badge text-bg-dark">${id}</span></td>
        <td>
          <div class="fw-semibold">${name || "—"}</div>
          <div class="small text-secondary-emphasis">${ip}</div>
        </td>
        <td>
          <div class="fw-semibold">${dirText || "—"}</div>
          <div class="small text-secondary-emphasis">Código: ${dirCode || "—"}</div>
        </td>
        <td>${dt}</td>
        <td>${ip}</td>
        <td class="text-end pe-3">
          <div class="btn-group btn-group-sm" role="group">
            <button class="btn btn-outline-lightish" data-action="edit" data-id="${id}">
              <i class="bi bi-pencil-square"></i>
            </button>
            <button class="btn btn-outline-danger" data-action="delete" data-id="${id}">
              <i class="bi bi-trash3"></i>
            </button>
          </div>
        </td>
      </tr>
    `;
  });

  tableBody.innerHTML = rows.join("");
}

// ========= Modal / Form =========
function openCreateModal() {
  currentMode = "create";
  modalTitle.textContent = "Nuevo dispositivo";

  deviceId.value = "";
  deviceName.value = "";
  direccionCode.value = "1";
  direccionText.value = DIRECCIONES[1];
  dateTime.value = "";
  ipClient.value = "";

  deviceModal.show();
  setTimeout(() => deviceName.focus(), 250);
}

function openEditModal(item) {
  currentMode = "edit";
  modalTitle.textContent = `Editar dispositivo #${item.id}`;

  deviceId.value = item.id ?? "";
  deviceName.value = item.deviceName ?? "";

  const code = String(item.direccionCode ?? "1");
  direccionCode.value = DIRECCIONES[code] ? code : "1";
  direccionText.value = DIRECCIONES[direccionCode.value];

  dateTime.value = item.dateTime ?? "";
  ipClient.value = item.ipClient ?? "";

  deviceModal.show();
  setTimeout(() => deviceName.focus(), 250);
}

function buildPayloadFromForm() {
  const name = deviceName.value.trim();
  const code = Number(direccionCode.value);

  if (!name) throw new Error("El nombre del dispositivo es obligatorio.");
  if (!DIRECCIONES[code]) throw new Error("Selecciona un código de dirección válido.");

  const payload = {
    deviceName: name,
    direccionCode: code,
    direccionText: DIRECCIONES[code],
    dateTime: dateTime.value.trim() || nowIso(),
    ipClient: ipClient.value.trim() || randomLocalIpLike(),
  };

  return payload;
}

// ========= Events =========
tableBody.addEventListener("click", async (e) => {
  const btn = e.target.closest("button[data-action]");
  if (!btn) return;

  const action = btn.dataset.action;
  const id = btn.dataset.id;

  const item = allItems.find(x => String(x.id) === String(id));

  if (action === "edit" && item) {
    openEditModal(item);
  }

  if (action === "delete") {
    const ok = confirm(`¿Eliminar el dispositivo #${id}?`);
    if (!ok) return;

    try {
      setStatusBadge("Eliminando...", "warning");
      await deleteItem(id);
      showToast("Eliminado ✅");
      await getAll();
    } catch (err) {
      console.error(err);
      setStatusBadge("Error", "danger");
      showToast("No se pudo eliminar ❌");
    }
  }
});

direccionCode.addEventListener("change", () => {
  const code = Number(direccionCode.value);
  direccionText.value = DIRECCIONES[code] || "";
});

deviceForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  try {
    const payload = buildPayloadFromForm();

    if (currentMode === "create") {
      setStatusBadge("Creando...", "info");
      await createItem(payload);
      showToast("Creado ✅");
    } else {
      const id = deviceId.value;
      if (!id) throw new Error("ID inválido para editar.");
      setStatusBadge("Actualizando...", "info");
      await updateItem(id, payload);
      showToast("Actualizado ✅");
    }

    deviceModal.hide();
    await getAll();
  } catch (err) {
    console.error(err);
    showToast(err.message || "Error al guardar ❌");
    setStatusBadge("Error", "danger");
  }
});

btnRefresh.addEventListener("click", getAll);
btnNew.addEventListener("click", openCreateModal);
btnEmptyNew.addEventListener("click", openCreateModal);

btnClearSearch.addEventListener("click", () => {
  searchInput.value = "";
  filterDireccion.value = "";
  applyFilters();
});

searchInput.addEventListener("input", applyFilters);
filterDireccion.addEventListener("change", applyFilters);

btnSeed.addEventListener("click", async () => {
  try {
    const code = Math.floor(Math.random() * 9) + 1;
    const payload = {
      deviceName: `Rover-${Math.floor(Math.random() * 900 + 100)}`,
      direccionCode: code,
      direccionText: DIRECCIONES[code],
      dateTime: nowIso(),
      ipClient: randomLocalIpLike(),
    };

    setStatusBadge("Creando ejemplo...", "info");
    await createItem(payload);
    showToast("Ejemplo creado ⭐");
    await getAll();
  } catch (err) {
    console.error(err);
    showToast("No se pudo crear el ejemplo ❌");
    setStatusBadge("Error", "danger");
  }
});

btnDeleteAll.addEventListener("click", async () => {
  const ok = confirm("¿Seguro que quieres borrar TODOS los registros? Esta acción no se puede deshacer.");
  if (!ok) return;

  try {
    setStatusBadge("Borrando todo...", "warning");
    // borrar en serie para evitar saturar
    for (const item of allItems) {
      await deleteItem(item.id);
    }
    showToast("Todo eliminado 🗑️");
    await getAll();
  } catch (err) {
    console.error(err);
    showToast("Error al borrar todo ❌");
    setStatusBadge("Error", "danger");
  }
});

// ========= Init =========
(function init() {
  buildDireccionOptions(direccionCode, false);
  populateDireccionFilter();

  // Set defaults modal fields
  direccionCode.value = "1";
  direccionText.value = DIRECCIONES[1];

  getAll();
})();