/* ---- DATA ---- */
const DB = {
  users: [
    {
      id: 1,
      name: "Maria Reyes",
      email: "maria@bmis.gov.ph",
      password: "password",
      role: "super_admin",
    },
    {
      id: 2,
      name: "John Admin",
      email: "admin@bmis.gov.ph",
      password: "password",
      role: "admin",
    },
    {
      id: 3,
      name: "Juan Dela Cruz",
      email: "juan@resident.gov.ph",
      password: "password",
      role: "user",
    },
  ],
  residents: [
    {
      id: 1,
      name: "Juan dela Cruz",
      gender: "M",
      age: 34,
      purok: "Purok 3",
      civilStatus: "Married",
      status: "Active",
      registered: "Jun 2, 2026",
    },
    {
      id: 2,
      name: "Ana Maria Santos",
      gender: "F",
      age: 28,
      purok: "Purok 1",
      civilStatus: "Single",
      status: "Active",
      registered: "Jun 1, 2026",
    },
    {
      id: 3,
      name: "Roberto Lim",
      gender: "M",
      age: 52,
      purok: "Purok 5",
      civilStatus: "Widower",
      status: "Pending",
      registered: "May 30, 2026",
    },
    {
      id: 4,
      name: "Luisa Fernandez",
      gender: "F",
      age: 19,
      purok: "Purok 2",
      civilStatus: "Single",
      status: "Active",
      registered: "May 28, 2026",
    },
    {
      id: 5,
      name: "Pedro Mendoza",
      gender: "M",
      age: 41,
      purok: "Purok 4",
      civilStatus: "Married",
      status: "Inactive",
      registered: "May 25, 2026",
    },
    {
      id: 6,
      name: "Carla Reyes",
      gender: "F",
      age: 23,
      purok: "Purok 1",
      civilStatus: "Single",
      status: "New",
      registered: "May 24, 2026",
    },
  ],
  activities: [
    {
      text: "Barangay Clearance issued to <strong>J. dela Cruz</strong>",
      time: "5 mins ago",
      color: "var(--maroon)",
    },
    {
      text: "New resident <strong>C. Reyes</strong> registered",
      time: "22 mins ago",
      color: "#3a6ea5",
    },
    {
      text: "Blotter case #009 filed – noise complaint",
      time: "1 hr ago",
      color: "#c0392b",
    },
    {
      text: "Certificate of Indigency issued to <strong>R. Lim</strong>",
      time: "2 hrs ago",
      color: "var(--gold)",
    },
  ],
};

let currentUser = null;

/* ---- HELPERS ---- */
function statusBadge(s) {
  const m = {
    Active: "badge-green",
    Pending: "badge-gold",
    Inactive: "badge-red",
    New: "badge-blue",
  };
  return `<span class="badge ${m[s] || "badge-gray"}">${s}</span>`;
}

function initials(name) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good Morning" : h < 18 ? "Good Afternoon" : "Good Evening";
}

function showToast(msg, type = "success") {
  const t = document.createElement("div");
  t.className = `toast toast-${type}`;
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => {
    t.style.opacity = "0";
    setTimeout(() => t.remove(), 400);
  }, 3000);
}

/* ---- MOBILE SIDEBAR TOGGLE ---- */
function toggleSidebar() {
  const sidebars = document.querySelectorAll(".sidebar");
  const backdrop = document.getElementById("sidebarBackdrop");
  sidebars.forEach((s) => {
    if (s.closest(".page.page-active")) s.classList.toggle("open");
  });
  if (backdrop) backdrop.classList.toggle("open");
}

function closeSidebar() {
  document
    .querySelectorAll(".sidebar")
    .forEach((s) => s.classList.remove("open"));
  const backdrop = document.getElementById("sidebarBackdrop");
  if (backdrop) backdrop.classList.remove("open");
}

/* ---- AUTH ---- */
function autofill(email, pw) {
  document.getElementById("loginEmail").value = email;
  document.getElementById("loginPassword").value = pw;
}

function doLogin() {
  const email = document.getElementById("loginEmail").value.trim();
  const pw = document.getElementById("loginPassword").value;
  const user = DB.users.find((u) => u.email === email && u.password === pw);
  if (!user) {
    showToast("Invalid credentials. Please try again.", "error");
    return;
  }
  currentUser = user;
  loadDashboard(user);
}

document.getElementById("loginPassword").addEventListener("keydown", (e) => {
  if (e.key === "Enter") doLogin();
});

function doLogout() {
  if (confirm("Are you sure you want to logout?")) {
    currentUser = null;
    closeSidebar();
    document.querySelectorAll(".page").forEach((p) => {
      p.classList.remove("page-active");
      p.style.display = "none";
    });
    const lp = document.getElementById("page-login");
    lp.style.display = "flex";
    lp.classList.add("page-active");
    document.getElementById("loginEmail").value = "";
    document.getElementById("loginPassword").value = "";
  }
}

function loadDashboard(user) {
  document.querySelectorAll(".page").forEach((p) => {
    p.classList.remove("page-active");
    p.style.display = "none";
  });
  const pageId = "page-" + user.role;
  const page = document.getElementById(pageId);
  if (!page) {
    showToast("Dashboard not found", "error");
    return;
  }
  page.style.display = "flex";
  page.classList.add("page-active");

  if (user.role === "admin") {
    document.getElementById("adminAvatar").textContent = initials(user.name);
    document.getElementById("adminName").textContent = user.name;
    renderDashResidents();
    renderDashActivities();
  } else if (user.role === "super_admin") {
    document.getElementById("saAvatar").textContent = initials(user.name);
    document.getElementById("saName").textContent = user.name;
  } else if (user.role === "user") {
    document.getElementById("userAvatar").textContent = initials(user.name);
    document.getElementById("userName").textContent = user.name;
    document.getElementById("userGreeting").textContent =
      `${greeting()}, ${user.name.split(" ")[0]}!`;
  }
}

/* ---- ADMIN SECTIONS ---- */
function adminSection(id, navEl) {
  closeSidebar();
  document
    .querySelectorAll("#page-admin .section-view")
    .forEach((s) => s.classList.remove("active"));
  const sv = document.getElementById("sv-" + id);
  if (sv) sv.classList.add("active");
  const titleMap = {
    dashboard: "Dashboard",
    residents: "Residents",
    households: "Households",
    documents: "Documents",
    certificates: "Certificate Issuance",
    blotter: "Blotter Records",
    officials: "Barangay Officials",
    finance: "Finance & Revenue",
    reports: "Reports",
    announcements: "Announcements",
    settings: "Settings",
  };
  document.getElementById("adminPageTitle").textContent = titleMap[id] || id;

  if (navEl) {
    document
      .querySelectorAll("#page-admin .nav-item")
      .forEach((n) => n.classList.remove("active"));
    navEl.classList.add("active");
  }

  if (id === "residents") renderResidentTable();
  if (id === "certificates") updateCertPreview();
}

function saSection(id, navEl) {
  closeSidebar();
  document
    .querySelectorAll("#page-super_admin .section-view")
    .forEach((s) => s.classList.remove("active"));
  const sv = document.getElementById(id);
  if (sv) sv.classList.add("active");
  if (navEl) {
    document
      .querySelectorAll("#page-super_admin .nav-item")
      .forEach((n) => n.classList.remove("active"));
    navEl.classList.add("active");
  }
}

function userSection(id, navEl) {
  closeSidebar();
  document
    .querySelectorAll("#page-user .section-view")
    .forEach((s) => s.classList.remove("active"));
  const sv = document.getElementById(id);
  if (sv) sv.classList.add("active");
  if (navEl) {
    document
      .querySelectorAll("#page-user .nav-item")
      .forEach((n) => n.classList.remove("active"));
    navEl.classList.add("active");
  }
  const t = {
    "u-dashboard": "My Dashboard",
    "u-profile": "My Profile",
    "u-documents": "My Documents",
    "u-request": "Request Document",
    "u-track": "Track Request",
    "u-announcements": "Announcements",
  };
  document.getElementById("userPageTitle").textContent = t[id] || "Portal";
}

/* ---- RESIDENT TABLE RENDER ---- */
function renderDashResidents(data) {
  const rows = (data || DB.residents).slice(0, 6);
  document.getElementById("dashResidentBody").innerHTML = rows
    .map(
      (r) => `
    <tr>
      <td><div class="res-name">${r.name}</div><div class="res-sub">${r.gender} · ${r.age} yrs</div></td>
      <td>${r.purok}</td><td>${r.civilStatus}</td>
      <td>${statusBadge(r.status)}</td><td>${r.registered}</td>
    </tr>`,
    )
    .join("");
}

function renderResidentTable(data) {
  const rows = data || DB.residents;
  document.getElementById("residentTableBody").innerHTML = rows
    .map(
      (r) => `
    <tr>
      <td><div class="res-name">${r.name}</div><div class="res-sub">${r.gender} · ${r.age} yrs</div></td>
      <td>${r.gender === "M" ? "Male" : "Female"}</td><td>${r.age}</td><td>${r.purok}</td><td>${r.civilStatus}</td>
      <td>${statusBadge(r.status)}</td><td>${r.registered}</td>
      <td>
        <button class="btn-secondary" style="padding:4px 8px;font-size:11.5px;margin-right:4px;" onclick="editResident(${r.id})">Edit</button>
        <button class="btn-secondary" style="padding:4px 8px;font-size:11.5px;color:#b02020;border-color:#f0c0c0;" onclick="deleteResident(${r.id})">Delete</button>
      </td>
    </tr>`,
    )
    .join("");
}

function renderDashActivities() {
  document.getElementById("dashActivity").innerHTML = DB.activities
    .map(
      (a) => `
    <div class="act-item">
      <div class="act-dot" style="background:${a.color}"></div>
      <div><div class="act-text">${a.text}</div><div class="act-time">${a.time}</div></div>
    </div>`,
    )
    .join("");
}

/* ---- SEARCH ---- */
function handleAdminSearch(q) {
  if (!q.trim()) {
    renderDashResidents();
    return;
  }
  const filtered = DB.residents.filter((r) =>
    r.name.toLowerCase().includes(q.toLowerCase()),
  );
  renderDashResidents(filtered);
}

/* ---- FILTER RESIDENTS ---- */
function filterResidents(status) {
  const data = status
    ? DB.residents.filter((r) => r.status === status)
    : DB.residents;
  renderResidentTable(data);
}

/* ---- ADD RESIDENT ---- */
function openAddResidentModal() {
  document.getElementById("addResidentModal").classList.add("open");
}
function closeModal(id) {
  document.getElementById(id).classList.remove("open");
}
function saveNewResident() {
  const first = document.getElementById("newFirstName").value.trim();
  const last = document.getElementById("newLastName").value.trim();
  if (!first || !last) {
    showToast("Please fill in the name fields", "error");
    return;
  }
  const dob = document.getElementById("newDOB").value;
  const age = dob ? new Date().getFullYear() - new Date(dob).getFullYear() : 0;
  const r = {
    id: DB.residents.length + 1,
    name: `${first} ${last}`,
    gender: document.getElementById("newGender").value,
    age: age || "—",
    purok: document.getElementById("newPurok").value,
    civilStatus: document.getElementById("newCivil").value,
    status: "New",
    registered: new Date().toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }),
  };
  DB.residents.unshift(r);
  closeModal("addResidentModal");
  showToast(`Resident ${r.name} added successfully!`, "success");
  renderDashResidents();
  if (document.getElementById("sv-residents").classList.contains("active"))
    renderResidentTable();
}

function editResident(id) {
  showToast("Edit form coming soon!", "info");
}
function deleteResident(id) {
  if (confirm("Are you sure you want to remove this resident?")) {
    const i = DB.residents.findIndex((r) => r.id === id);
    if (i > -1) {
      DB.residents.splice(i, 1);
      renderResidentTable();
      showToast("Resident removed", "success");
    }
  }
}

const CERT_TEMPLATES = {
  clearance: {
    title: "BARANGAY CLEARANCE",
    body: (n, p) =>
      `This is to certify that <strong>${n}</strong>, of legal age, a bonafide resident of this barangay, is known to be a person of good moral character and has no derogatory record on file in this office. This certification is issued for <strong>${p || "employment and other legal purposes"}</strong>.`,
  },
  indigency: {
    title: "CERTIFICATE OF INDIGENCY",
    body: (n, p) =>
      `This is to certify that <strong>${n}</strong>, a resident of this barangay, belongs to the indigent sector and is known as one of the less fortunate residents in the community. This certification is issued upon the request of the above-named person for <strong>${p || "assistance and other legal purposes"}</strong>.`,
  },
  residency: {
    title: "CERTIFICATE OF RESIDENCY",
    body: (n, p) =>
      `This is to certify that <strong>${n}</strong> is a bonafide resident of Barangay San Jose, Lipa City, Batangas for more than six (6) months. This certification is issued upon request for <strong>${p || "school enrollment and other legal purposes"}</strong>.`,
  },
  good_moral: {
    title: "CERTIFICATE OF GOOD MORAL CHARACTER",
    body: (n, p) =>
      `This is to certify that <strong>${n}</strong>, a resident of this barangay, is of good moral character, good standing in the community, and has not been involved in any criminal or immoral activities while residing herein. This certification is issued for <strong>${p || "whatever legal purpose it may serve"}</strong>.`,
  },
  business: {
    title: "BARANGAY BUSINESS PERMIT",
    body: (n, p) =>
      `This is to certify that <strong>${n}</strong> has complied with all the requirements set forth by Barangay San Jose, Lipa City, Batangas and is hereby granted permission to operate a business within this barangay. Issued for the purpose of <strong>${p || "business operations"}</strong>.`,
  },
  solo_parent: {
    title: "SOLO PARENT CERTIFICATE",
    body: (n, p) =>
      `This is to certify that <strong>${n}</strong> is a registered solo parent under Republic Act No. 8972, also known as the Solo Parents' Welfare Act, and is entitled to the benefits and privileges thereof. This certification is issued for <strong>${p || "government assistance and other legal purposes"}</strong>.`,
  },
};

function updateCertPreview() {
  const type = document.getElementById("certType").value;
  const recipient = document.getElementById("certRecipient").value;
  const purpose = document.getElementById("certPurpose").value;
  const tmpl = CERT_TEMPLATES[type];
  if (!tmpl) return;

  const docNum =
    type.slice(0, 2).toUpperCase() +
    "-2026-" +
    String(Math.floor(Math.random() * 900) + 100).padStart(4, "0");
  const today = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  document.getElementById("certPreview").innerHTML = `
    <div class="certificate" id="printCert">
      <div class="cert-doc-num">Doc No: ${docNum}</div>
      <div class="cert-seal">🏛️</div>
      <div class="cert-header">
        <div class="cert-republic">Republic of the Philippines</div>
        <div class="cert-province">Province of Batangas · City of Lipa</div>
        <div class="cert-barangay">Barangay San Jose</div>
        <div class="cert-address">Barangay Hall, Lipa City, Batangas 4217</div>
      </div>
      <div class="cert-divider"></div>
      <div class="cert-type">${tmpl.title}</div>
      <div class="cert-subtitle">Official Document</div>
      <div class="cert-body">
        <p>TO WHOM IT MAY CONCERN:</p>
        <br/>
        <p>${tmpl.body(recipient, purpose)}</p>
        <br/>
        <p>This certification is issued this <strong>${today}</strong> at Barangay San Jose, Lipa City, Batangas.</p>
      </div>
      <div class="cert-footer">
        <div class="cert-sig">
          <div class="cert-sig-line"></div>
          <div class="cert-sig-name">Maria Reyes</div>
          <div class="cert-sig-title">Barangay Captain</div>
        </div>
        <div class="cert-sig">
          <div class="cert-sig-line"></div>
          <div class="cert-sig-name">${recipient}</div>
          <div class="cert-sig-title">Resident / Applicant</div>
        </div>
      </div>
      <div class="cert-date">Issued: ${today}</div>
    </div>`;
}

function printCert(type, recipient) {
  document.getElementById("certType").value = type;
  document.getElementById("certRecipient").value = recipient;
  adminSection("certificates", null);
  document.querySelectorAll("#page-admin .nav-item").forEach((n) => {
    if (n.textContent.includes("Certificates")) n.classList.add("active");
    else n.classList.remove("active");
  });
  setTimeout(updateCertPreview, 100);
}

/* ---- TRACK REQUEST ---- */
function trackRequest() {
  const num = document.getElementById("trackInput").value.trim().toUpperCase();
  const el = document.getElementById("trackResult");
  if (!num) {
    el.innerHTML =
      '<p style="color:var(--text-muted);font-size:13px;">Please enter a request number.</p>';
    return;
  }

  const statuses = {
    "BC-2026-0127": {
      status: "Issued",
      date: "Jun 2, 2026",
      type: "Barangay Clearance",
      color: "badge-green",
    },
    "BC-2026-0091": {
      status: "Processing",
      date: "Jun 6, 2026",
      type: "Barangay Clearance",
      color: "badge-gold",
    },
    "CI-2026-0043": {
      status: "Issued",
      date: "Apr 15, 2026",
      type: "Certificate of Indigency",
      color: "badge-green",
    },
    "CR-2026-0055": {
      status: "Issued",
      date: "Mar 8, 2026",
      type: "Certificate of Residency",
      color: "badge-green",
    },
  };

  const record = statuses[num];
  if (!record) {
    el.innerHTML = `<div style="padding:14px;background:var(--maroon-pale);border:1px solid rgba(123,28,46,.2);border-radius:8px;font-size:13px;color:var(--maroon);">❌ Request number <strong>${num}</strong> not found. Please check the number and try again.</div>`;
    return;
  }

  el.innerHTML = `
    <div style="padding:16px;background:var(--cream);border:1px solid var(--border);border-radius:8px;">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:12px;">
        <div>
          <div style="font-weight:700;font-size:14px;">${record.type}</div>
          <div style="font-size:12px;color:var(--text-muted);font-family:'Geist Mono',monospace;margin-top:2px;">${num}</div>
        </div>
        <span class="badge ${record.color}">${record.status}</span>
      </div>
      <div style="font-size:13px;color:var(--text-muted);">Last Updated: ${record.date}</div>
      ${record.status === "Issued" ? `<div style="margin-top:12px;padding:8px;background:var(--white);border-radius:6px;font-size:12.5px;color:#2e7d4f;">✅ Your document is ready for pickup at the Barangay Hall.</div>` : ""}
      ${record.status === "Processing" ? `<div style="margin-top:12px;padding:8px;background:var(--white);border-radius:6px;font-size:12.5px;color:#9a6900;">⏳ Your document is being processed. Estimated completion: 1–2 business days.</div>` : ""}
    </div>`;
}

/* ---- CLOSE MODAL ON OUTSIDE CLICK ---- */
document.querySelectorAll(".modal-overlay").forEach((overlay) => {
  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) overlay.classList.remove("open");
  });
});

/* ---- INIT ---- */
document.querySelectorAll(".page").forEach((p) => {
  if (!p.classList.contains("page-active")) p.style.display = "none";
});
