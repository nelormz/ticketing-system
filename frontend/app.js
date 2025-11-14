// Flask API:
const API_BASE = "http://127.0.0.1:5000/api";

// create form
const form = document.getElementById("ticket-form");
const titleEl = document.getElementById("title");
const descEl = document.getElementById("description");
const priorityEl = document.getElementById("priority");
const tbody = document.getElementById("tickets-body");
const errorEl = document.getElementById("error");

// filters/sorting
const searchEl = document.getElementById("search");
const statusEl = document.getElementById("filter-status");
const prioFilterEl = document.getElementById("filter-priority");
const sortByEl = document.getElementById("sort-by");
const sortOrderEl = document.getElementById("sort-order");
const applyBtn = document.getElementById("apply");
const clearBtn = document.getElementById("clear");

// modal
const modal = document.getElementById("modal");
const modalClose = document.getElementById("modal-close");
const mId = document.getElementById("m-id");
const mPriority = document.getElementById("m-priority");
const mStatus = document.getElementById("m-status");
const mCreated = document.getElementById("m-created");
const mTitle = document.getElementById("modal-title");
const mDescription = document.getElementById("m-description");
const mStatusSelect = document.getElementById("m-status-select");
const mStatusSave = document.getElementById("m-status-save");

let currentQuery = {
  q: "",
  status: "",
  priority: "",
  sort_by: "created_at",
  order: "desc",
};

function buildQuery(q) {
  const p = new URLSearchParams();
  if (q.q) p.set("q", q.q);
  if (q.status) p.set("status", q.status);
  if (q.priority) p.set("priority", q.priority);
  if (q.sort_by) p.set("sort_by", q.sort_by);
  if (q.order) p.set("order", q.order);
  return p.toString();
}

async function loadTickets() {
  try {
    const qs = buildQuery(currentQuery);
    const res = await fetch(`${API_BASE}/tickets?${qs}`);
    if (!res.ok) throw new Error(`GET /tickets ${res.status}`);
    const tickets = await res.json();
    renderTable(tickets);
    errorEl.textContent = "";
  } catch (e) {
    console.error(e);
    errorEl.textContent = "Could not load tickets. Is the Python backend running?";
  }
}

function renderTable(tickets) {
  tbody.innerHTML = "";
  for (const t of tickets) {
    const tr = document.createElement("tr");

    tr.innerHTML = `
      <td>${t.id}</td>
      <td><button class="link" data-id="${t.id}" aria-label="Open details">${escapeHtml(t.title)}</button></td>
      <td>${t.priority}</td>
      <td>${t.status}</td>
      <td><button class="next" data-id="${t.id}">Next Status</button></td>
    `;
    tbody.appendChild(tr);
  }

  tbody.querySelectorAll(".next").forEach(btn => {
    btn.onclick = async () => {
      const id = btn.getAttribute("data-id");
      const row = btn.closest("tr");
      const current = row.children[3].textContent;
      const next = current === "Open" ? "In Progress" : current === "In Progress" ? "Closed" : "Open";
      await fetch(`${API_BASE}/tickets/${id}/status`, {
        method: "PUT",
        headers: {"Content-Type":"application/json"},
        body: JSON.stringify({ status: next })
      });
      await loadTickets();
    };
  });

  tbody.querySelectorAll(".link").forEach(btn => {
    btn.onclick = () => openDetails(btn.getAttribute("data-id"));
  });
}

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

form.onsubmit = async (e) => {
  e.preventDefault();
  try {
    const body = {
      title: titleEl.value.trim(),
      description: descEl.value.trim(),
      priority: priorityEl.value
    };
    if (!body.title || !body.description) {
      errorEl.textContent = "Title and description are required.";
      return;
    }
    const res = await fetch(`${API_BASE}/tickets`, {
      method: "POST",
      headers: {"Content-Type":"application/json"},
      body: JSON.stringify(body)
    });
    if (!res.ok) throw new Error(`POST /tickets ${res.status}`);
    form.reset();
    await loadTickets();
  } catch (e) {
    console.error(e);
    errorEl.textContent = "Could not create ticket.";
  }
};

applyBtn.onclick = () => {
  currentQuery = {
    q: searchEl.value.trim(),
    status: statusEl.value,
    priority: prioFilterEl.value,
    sort_by: sortByEl.value,
    order: sortOrderEl.value
  };
  loadTickets();
};

clearBtn.onclick = () => {
  searchEl.value = "";
  statusEl.value = "";
  prioFilterEl.value = "";
  sortByEl.value = "created_at";
  sortOrderEl.value = "desc";
  currentQuery = { q:"", status:"", priority:"", sort_by:"created_at", order:"desc" };
  loadTickets();
};

async function openDetails(id) {
  try {
    const res = await fetch(`${API_BASE}/tickets/${id}`);
    if (!res.ok) throw new Error(`GET /tickets/${id} ${res.status}`);
    const t = await res.json();

    mId.textContent = t.id;
    mTitle.textContent = t.title;
    mPriority.textContent = t.priority;
    mStatus.textContent = t.status;
    mCreated.textContent = new Date(t.created_at).toLocaleString();
    mDescription.textContent = t.description;
    mStatusSelect.value = t.status;

    modal.classList.remove("hidden");
    modal.setAttribute("aria-hidden", "false");

    mStatusSave.onclick = async () => {
      const newStatus = mStatusSelect.value;
      await fetch(`${API_BASE}/tickets/${id}/status`, {
        method: "PUT",
        headers: {"Content-Type":"application/json"},
        body: JSON.stringify({ status: newStatus })
      });
      modal.classList.add("hidden");
      modal.setAttribute("aria-hidden", "true");
      await loadTickets();
    };
  } catch (e) {
    console.error(e);
    alert("Could not load ticket details.");
  }
}

modalClose.onclick = () => {
  modal.classList.add("hidden");
  modal.setAttribute("aria-hidden", "true");
};
modal.querySelector(".modal-backdrop").onclick = modalClose;

loadTickets();
