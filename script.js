// LocalStorage key
const STORAGE_KEY = "jobApplications";

// Elements
const form = document.getElementById("application-form");
const appIdInput = document.getElementById("app-id");
const companyInput = document.getElementById("company");
const roleInput = document.getElementById("role");
const locationInput = document.getElementById("location");
const dateInput = document.getElementById("date");
const jobTypeInput = document.getElementById("job-type");
const statusInput = document.getElementById("status");
const sourceInput = document.getElementById("source");
const notesInput = document.getElementById("notes");
const saveBtn = document.getElementById("save-btn");
const resetBtn = document.getElementById("reset-btn");
const formTitle = document.getElementById("form-title");

const searchInput = document.getElementById("search");
const filterStatusSelect = document.getElementById("filter-status");
const sortOrderSelect = document.getElementById("sort-order");

const statTotal = document.getElementById("stat-total");
const statApplied = document.getElementById("stat-applied");
const statInterviewing = document.getElementById("stat-interviewing");
const statOffer = document.getElementById("stat-offer");
const statRejected = document.getElementById("stat-rejected");

const tableBody = document.getElementById("applications-body");
const tableCount = document.getElementById("table-count");
const emptyState = document.getElementById("empty-state");

// State
let applications = [];
let searchQuery = "";
let filterStatus = "All";
let sortOrder = "desc";

// Helpers for LocalStorage
function loadApplications() {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) return [];
  try {
    return JSON.parse(stored);
  } catch (e) {
    console.error("Failed to parse applications from storage", e);
    return [];
  }
}

function saveApplications() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(applications));
}

// Render
function renderStats() {
  const total = applications.length;
  const applied = applications.filter((a) => a.status === "Applied").length;
  const interviewing = applications.filter(
    (a) => a.status === "Interviewing"
  ).length;
  const offer = applications.filter((a) => a.status === "Offer").length;
  const rejected = applications.filter((a) => a.status === "Rejected").length;

  statTotal.textContent = total;
  statApplied.textContent = applied;
  statInterviewing.textContent = interviewing;
  statOffer.textContent = offer;
  statRejected.textContent = rejected;
}

function applyFiltersAndSort() {
  let filtered = [...applications];

  if (searchQuery.trim() !== "") {
    const q = searchQuery.toLowerCase();
    filtered = filtered.filter(
      (a) =>
        a.company.toLowerCase().includes(q) ||
        a.role.toLowerCase().includes(q)
    );
  }

  if (filterStatus !== "All") {
    filtered = filtered.filter((a) => a.status === filterStatus);
  }

  filtered.sort((a, b) => {
    const da = new Date(a.date || 0).getTime();
    const db = new Date(b.date || 0).getTime();
    if (sortOrder === "asc") return da - db;
    return db - da;
  });

  return filtered;
}

function renderTable() {
  const rows = applyFiltersAndSort();
  tableBody.innerHTML = "";

  if (rows.length === 0) {
    emptyState.style.display = "block";
    tableCount.textContent = "0 records";
    return;
  }

  emptyState.style.display = "none";
  tableCount.textContent = `${rows.length} record${rows.length > 1 ? "s" : ""}`;

  rows.forEach((app) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${escapeHtml(app.company)}</td>
      <td>${escapeHtml(app.role)}</td>
      <td>${escapeHtml(app.location || "-")}</td>
      <td>${app.date || "-"}</td>
      <td>${escapeHtml(app.jobType)}</td>
      <td>
        <span class="status-badge status-${app.status}">
          ${app.status}
        </span>
      </td>
      <td>${escapeHtml(app.source)}</td>
      <td title="${escapeHtml(app.notes || "")}">
        ${app.notes ? truncateText(app.notes, 25) : "-"}
      </td>
      <td>
        <div class="actions">
          <button class="btn small ghost" data-action="edit" data-id="${app.id}">
            Edit
          </button>
          <button class="btn small primary" data-action="status" data-id="${
            app.id
          }">
            Next Status
          </button>
          <button class="btn small ghost" data-action="delete" data-id="${
            app.id
          }" style="color:#f97373;border-color:#4b5563;">
            Del
          </button>
        </div>
      </td>
    `;
    tableBody.appendChild(tr);
  });
}

function renderAll() {
  renderStats();
  renderTable();
}

// Utility functions
function escapeHtml(str) {
  if (!str) return "";
  return str
    .toString()
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function truncateText(str, maxLen) {
  if (!str) return "";
  if (str.length <= maxLen) return str;
  return str.slice(0, maxLen) + "...";
}

function resetForm() {
  form.reset();
  appIdInput.value = "";
  formTitle.textContent = "Add New Application";
  saveBtn.textContent = "Save Application";
}

// CRUD

function handleFormSubmit(e) {
  e.preventDefault();

  const company = companyInput.value.trim();
  const role = roleInput.value.trim();
  const date = dateInput.value;

  if (!company || !role || !date) {
    alert("Please fill in Company, Role and Date.");
    return;
  }

  const payload = {
    company,
    role,
    location: locationInput.value.trim(),
    date,
    jobType: jobTypeInput.value,
    status: statusInput.value,
    source: sourceInput.value,
    notes: notesInput.value.trim(),
  };

  const existingId = appIdInput.value;

  if (existingId) {
    const index = applications.findIndex((a) => a.id === existingId);
    if (index !== -1) {
      applications[index] = { ...applications[index], ...payload };
    }
  } else {
    const newApp = {
      id: Date.now().toString(),
      ...payload,
    };
    applications.push(newApp);
  }

  saveApplications();
  renderAll();
  resetForm();
}

function handleTableClick(e) {
  const btn = e.target.closest("button[data-action]");
  if (!btn) return;

  const id = btn.getAttribute("data-id");
  const action = btn.getAttribute("data-action");
  const app = applications.find((a) => a.id === id);
  if (!app) return;

  if (action === "edit") {
    appIdInput.value = app.id;
    companyInput.value = app.company;
    roleInput.value = app.role;
    locationInput.value = app.location || "";
    dateInput.value = app.date || "";
    jobTypeInput.value = app.jobType;
    statusInput.value = app.status;
    sourceInput.value = app.source;
    notesInput.value = app.notes || "";
    formTitle.textContent = "Edit Application";
    saveBtn.textContent = "Update Application";
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (action === "delete") {
    const ok = confirm("Delete this application?");
    if (!ok) return;
    applications = applications.filter((a) => a.id !== id);
    saveApplications();
    renderAll();
  }

  if (action === "status") {
    const order = ["Applied", "Interviewing", "Offer", "Rejected"];
    const currentIndex = order.indexOf(app.status);
    const nextStatus = order[(currentIndex + 1) % order.length];
    app.status = nextStatus;
    saveApplications();
    renderAll();
  }
}

// Filters / Search / Sort

searchInput.addEventListener("input", (e) => {
  searchQuery = e.target.value;
  renderTable();
});

filterStatusSelect.addEventListener("change", (e) => {
  filterStatus = e.target.value;
  renderTable();
});

sortOrderSelect.addEventListener("change", (e) => {
  sortOrder = e.target.value;
  renderTable();
});

// Form events

form.addEventListener("submit", handleFormSubmit);
resetBtn.addEventListener("click", (e) => {
  e.preventDefault();
  resetForm();
});

// Table events (event delegation)
tableBody.addEventListener("click", handleTableClick);

// Init
applications = loadApplications();
renderAll();
