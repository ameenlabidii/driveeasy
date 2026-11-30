// ===== Espace Administration (bonus) =====
renderLayout();

const ADMIN_LOGIN = "admin";
const ADMIN_PASS  = "admin";    // identifiants fictifs

// Affiche soit le formulaire de connexion, soit le tableau de bord
function showView() {
  const isAdmin = sessionStorage.getItem("isAdmin") === "1";
  document.getElementById("adminLogin").classList.toggle("d-none", isAdmin);
  document.getElementById("dashboard").classList.toggle("d-none", !isAdmin);
  if (isAdmin) displayDashboard();
}

document.getElementById("adminForm").addEventListener("submit", e => {
  e.preventDefault();
  clearErrors(e.target);
  const login = document.getElementById("aLogin").value.trim();
  const pass  = document.getElementById("aPass").value;

  if (login === "") return fail("aLogin", "Identifiant obligatoire.");
  if (pass === "")  return fail("aPass", "Mot de passe obligatoire.");

  if (login === ADMIN_LOGIN && pass === ADMIN_PASS) {
    sessionStorage.setItem("isAdmin", "1");
    showView();
  } else {
    showAlert("adminAlert", "danger", "Identifiants incorrects.");
  }
});

function adminLogout() {
  sessionStorage.removeItem("isAdmin");
  showView();
}

function displayDashboard() {
  const messages     = DB.get("messages");
  const reservations = DB.get("reservations");
  const users        = DB.get("users");
  const revenue = reservations.reduce((sum, r) => sum + r.total, 0);

  // Statistiques
  const stat = (label, value) =>
    `<div class="col-6 col-md-3"><div class="card text-center shadow-sm"><div class="card-body">
       <div class="fs-3 fw-bold">${value}</div><small>${label}</small></div></div></div>`;
  document.getElementById("stats").innerHTML =
    stat("Messages", messages.length) + stat("Réservations", reservations.length) +
    stat("Clients", users.length) + stat("Chiffre d'affaires", revenue.toFixed(2) + " DT");

  // Messages
  document.getElementById("msgBody").innerHTML = messages.length === 0
    ? '<tr><td colspan="7" class="text-center">Aucun message.</td></tr>'
    : messages.map(m => `
      <tr>
        <td>${m.date}</td><td>${esc(m.name)}</td><td>${esc(m.email)}</td><td>${esc(m.phone)}</td>
        <td>${esc(m.subject)}</td><td>${esc(m.message)}</td>
        <td><button class="btn btn-sm btn-danger" onclick="deleteItem('messages', ${m.id})">✕</button></td>
      </tr>`).join("");

  // Réservations
  document.getElementById("resBody").innerHTML = reservations.length === 0
    ? '<tr><td colspan="6" class="text-center">Aucune réservation.</td></tr>'
    : reservations.map(r => `
      <tr>
        <td>${esc(r.userName)}<br><small>${esc(r.userEmail)}</small></td>
        <td>${esc(r.carName)}</td><td>${r.start} → ${r.end}</td>
        <td>${r.total.toFixed(2)} DT</td>
        <td>${r.returned ? '<span class="badge bg-success">Rendue</span>' : '<span class="badge bg-warning text-dark">En cours</span>'}</td>
        <td><button class="btn btn-sm btn-danger" onclick="deleteItem('reservations', ${r.id})">✕</button></td>
      </tr>`).join("");

  // Clients
  document.getElementById("userBody").innerHTML = users.length === 0
    ? '<tr><td colspan="3" class="text-center">Aucun client.</td></tr>'
    : users.map(u => `<tr><td>${esc(u.name)}</td><td>${esc(u.email)}</td><td>${esc(u.phone)}</td></tr>`).join("");
}

// Supprimer une ligne (message ou réservation)
function deleteItem(key, id) {
  if (!confirm("Supprimer cet élément ?")) return;
  DB.set(key, DB.get(key).filter(item => item.id !== id));
  displayDashboard();
}

// Filtrer un tableau selon le texte tapé
function filterTable(text, tbodyId) {
  text = text.toLowerCase();
  document.querySelectorAll("#" + tbodyId + " tr").forEach(row => {
    row.style.display = row.textContent.toLowerCase().includes(text) ? "" : "none";
  });
}

showView();
