const STORAGE_KEY = "progettoInNumeriBudgetV1";

const categories = [
  "Personale",
  "Consulenze e servizi",
  "Materiali e attrezzature",
  "Trasporti e mobilità",
  "Comunicazione e diffusione",
  "Spazi e utenze",
  "Assicurazioni e sicurezza",
  "Altre spese"
];

const defaultState = {
  projectTitle: "",
  organizationName: "",
  beneficiaries: "",
  duration: "",
  cofinancing: "",
  projectNote: "",
  items: [
    { id: crypto.randomUUID(), category: "Personale", description: "", amount: "" },
    { id: crypto.randomUUID(), category: "Materiali e attrezzature", description: "", amount: "" }
  ]
};

const fields = {
  projectTitle: document.getElementById("projectTitle"),
  organizationName: document.getElementById("organizationName"),
  beneficiaries: document.getElementById("beneficiaries"),
  duration: document.getElementById("duration"),
  cofinancing: document.getElementById("cofinancing"),
  projectNote: document.getElementById("projectNote")
};

const budgetItems = document.getElementById("budgetItems");
const emptyBudgetState = document.getElementById("emptyBudgetState");
const totalBudget = document.getElementById("totalBudget");
const requestedGrant = document.getElementById("requestedGrant");
const costPerBeneficiary = document.getElementById("costPerBeneficiary");
const cofinancingRate = document.getElementById("cofinancingRate");
const categoryBreakdown = document.getElementById("categoryBreakdown");
const analysisNote = document.getElementById("analysisNote");
const autosaveStatus = document.getElementById("autosaveStatus");

let state = loadState();

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!saved || typeof saved !== "object") return structuredClone(defaultState);
    return {
      ...structuredClone(defaultState),
      ...saved,
      items: Array.isArray(saved.items) ? saved.items : structuredClone(defaultState.items)
    };
  } catch {
    return structuredClone(defaultState);
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  autosaveStatus.textContent = "Bozza salvata nel browser";
  window.clearTimeout(saveState.timer);
  saveState.timer = window.setTimeout(() => {
    autosaveStatus.textContent = "Salvataggio locale attivo";
  }, 1500);
}

function parseAmount(value) {
  const normalized = String(value ?? "").replace(",", ".").trim();
  const amount = Number(normalized);
  return Number.isFinite(amount) && amount > 0 ? amount : 0;
}

function formatCurrency(value) {
  return new Intl.NumberFormat("it-IT", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(value || 0);
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function renderFieldValues() {
  Object.entries(fields).forEach(([key, input]) => {
    input.value = state[key] ?? "";
  });
}

function categoryOptions(selected) {
  return categories
    .map((category) => `<option value="${escapeHtml(category)}" ${category === selected ? "selected" : ""}>${escapeHtml(category)}</option>`)
    .join("");
}

function renderBudgetItems() {
  budgetItems.innerHTML = state.items
    .map((item) => `
      <tr data-id="${item.id}">
        <td>
          <select data-field="category" aria-label="Categoria della voce">
            ${categoryOptions(item.category)}
          </select>
        </td>
        <td>
          <input data-field="description" value="${escapeHtml(item.description)}" maxlength="120" placeholder="Es. Educatore professionale - 80 ore" aria-label="Descrizione della voce" />
        </td>
        <td class="amount-cell">
          <input data-field="amount" value="${escapeHtml(item.amount)}" type="number" min="0" step="0.01" placeholder="0,00" aria-label="Importo della voce" />
        </td>
        <td>
          <button class="delete-item" type="button" data-action="delete" aria-label="Elimina voce">×</button>
        </td>
      </tr>
    `)
    .join("");

  emptyBudgetState.hidden = state.items.length !== 0;
}

function calculateSummary() {
  const total = state.items.reduce((sum, item) => sum + parseAmount(item.amount), 0);
  const cofinancing = parseAmount(state.cofinancing);
  const beneficiaries = Number(state.beneficiaries) || 0;
  const request = Math.max(total - cofinancing, 0);
  const cofinancingPercent = total > 0 ? (cofinancing / total) * 100 : 0;

  return { total, cofinancing, beneficiaries, request, cofinancingPercent };
}

function renderSummary() {
  const { total, request, beneficiaries, cofinancingPercent } = calculateSummary();
  totalBudget.textContent = formatCurrency(total);
  requestedGrant.textContent = formatCurrency(request);
  costPerBeneficiary.textContent = beneficiaries > 0 ? formatCurrency(total / beneficiaries) : "—";
  cofinancingRate.textContent = `${cofinancingPercent.toLocaleString("it-IT", { maximumFractionDigits: 1 })}%`;
}

function renderBreakdown() {
  const { total } = calculateSummary();
  const grouped = state.items.reduce((acc, item) => {
    const amount = parseAmount(item.amount);
    acc[item.category] = (acc[item.category] || 0) + amount;
    return acc;
  }, {});

  const entries = Object.entries(grouped)
    .filter(([, amount]) => amount > 0)
    .sort((a, b) => b[1] - a[1]);

  if (!entries.length || total === 0) {
    categoryBreakdown.innerHTML = "";
    analysisNote.textContent = "Inserisci almeno una voce di costo per visualizzare la ripartizione.";
    return;
  }

  categoryBreakdown.innerHTML = entries
    .map(([category, amount]) => {
      const share = (amount / total) * 100;
      return `
        <div class="breakdown-row">
          <div class="breakdown-label"><span>${escapeHtml(category)}</span><span>${formatCurrency(amount)} · ${share.toLocaleString("it-IT", { maximumFractionDigits: 1 })}%</span></div>
          <div class="bar-track"><div class="bar-fill" style="width: ${Math.max(share, 2)}%"></div></div>
        </div>
      `;
    })
    .join("");

  const topCategory = entries[0];
  analysisNote.textContent = `La categoria più rilevante è “${topCategory[0]}”, con ${formatCurrency(topCategory[1])} sul budget totale.`;
}

function render() {
  renderFieldValues();
  renderBudgetItems();
  renderSummary();
  renderBreakdown();
}

function addBudgetItem() {
  state.items.push({
    id: crypto.randomUUID(),
    category: "Personale",
    description: "",
    amount: ""
  });
  saveState();
  render();

  const lastInput = budgetItems.querySelector("tr:last-child input[data-field='description']");
  lastInput?.focus();
}

function updateStateFromFields() {
  Object.entries(fields).forEach(([key, input]) => {
    state[key] = input.value;
  });
  saveState();
  renderSummary();
  renderBreakdown();
}

function exportCsv() {
  const { total, cofinancing, request } = calculateSummary();
  const rows = [
    ["Titolo progetto", state.projectTitle],
    ["Ente proponente", state.organizationName],
    ["Beneficiari stimati", state.beneficiaries],
    ["Durata in mesi", state.duration],
    ["Cofinanziamento previsto", cofinancing.toFixed(2).replace(".", ",")],
    ["Budget complessivo", total.toFixed(2).replace(".", ",")],
    ["Contributo richiesto", request.toFixed(2).replace(".", ",")],
    [],
    ["Categoria", "Descrizione", "Importo"]
  ];

  state.items.forEach((item) => {
    rows.push([item.category, item.description, parseAmount(item.amount).toFixed(2).replace(".", ",")]);
  });

  const csv = rows
    .map((row) => row.map((cell) => `"${String(cell ?? "").replaceAll('"', '""')}"`).join(";"))
    .join("\n");

  downloadFile(`budget-${safeFilename(state.projectTitle || "progetto")}.csv`, "\ufeff" + csv, "text/csv;charset=utf-8;");
}

function exportJson() {
  downloadFile(`backup-budget-${safeFilename(state.projectTitle || "progetto")}.json`, JSON.stringify(state, null, 2), "application/json");
}

function safeFilename(value) {
  return String(value)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 60) || "progetto";
}

function downloadFile(filename, content, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

Object.values(fields).forEach((input) => {
  input.addEventListener("input", updateStateFromFields);
});

document.getElementById("addItemButton").addEventListener("click", addBudgetItem);

budgetItems.addEventListener("input", (event) => {
  const row = event.target.closest("tr");
  const field = event.target.dataset.field;
  if (!row || !field) return;

  const item = state.items.find((entry) => entry.id === row.dataset.id);
  if (!item) return;

  item[field] = event.target.value;
  saveState();
  renderSummary();
  renderBreakdown();
});

budgetItems.addEventListener("click", (event) => {
  const button = event.target.closest("[data-action='delete']");
  if (!button) return;

  const row = button.closest("tr");
  state.items = state.items.filter((item) => item.id !== row.dataset.id);
  saveState();
  render();
});

document.getElementById("exportCsvButton").addEventListener("click", exportCsv);
document.getElementById("exportJsonButton").addEventListener("click", exportJson);
document.getElementById("printButton").addEventListener("click", () => window.print());
document.getElementById("resetButton").addEventListener("click", () => {
  const accepted = window.confirm("Vuoi azzerare la bozza locale? Questa azione non può essere annullata.");
  if (!accepted) return;
  state = structuredClone(defaultState);
  state.items = [];
  saveState();
  render();
});

render();
