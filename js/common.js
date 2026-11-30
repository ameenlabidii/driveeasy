// ===================================================
//  COMMON.JS : données + fonctions partagées par toutes les pages
// ===================================================

// ---- À MODIFIER : infos de la société et des créateurs ----
const CREATORS = ["Adem Moussi", "AmenAllah Labidi", "Baha Ayadi"];
const COMPANY = {
  name: "DriveEasy",
  address: "Béja, Tunisie",
  phone: "58 017 164",
  email: "contact@driveeasy.tn"
};

// ---- Liste des voitures ----
const CARS = [
  { id: 1, name: "Renault Clio",      type: "Citadine", price: 60,  image: "../images/clio.webp" },
  { id: 2, name: "Peugeot 208",       type: "Citadine", price: 65,  image: "../images/Peugeot208.webp" },
  { id: 3, name: "Toyota Corolla",    type: "Berline",  price: 90,  image: "../images/toyotacorolla.jpg" },
  { id: 4, name: "Mercedes Classe C", type: "Berline",  price: 150, image: "../images/ClasseC.jpg" },
  { id: 5, name: "Dacia Duster",      type: "SUV",      price: 100, image: "../images/DaciaDuster.jpg" },
  { id: 6, name: "Hyundai Tucson",    type: "SUV",      price: 120, image: "../images/HyundaiTucson.jpg" }
];

// ---- Accès au localStorage (tableaux JSON) ----
const DB = {
  get(key)        { return JSON.parse(localStorage.getItem(key)) || []; },
  set(key, value) { localStorage.setItem(key, JSON.stringify(value)); }
};

// Utilisateur connecté (gardé dans sessionStorage : disparaît à la fermeture de l'onglet)
function getUser() { return JSON.parse(sessionStorage.getItem("currentUser")); }

function logout() {
  sessionStorage.removeItem("currentUser");
  location.href = "index.html";
}

// Une voiture est "louée" si elle a une réservation non rendue
function isRented(carId) {
  return DB.get("reservations").some(r => r.carId === carId && !r.returned);
}

// Empêche l'injection de HTML (sécurité)
function esc(text) {
  const d = document.createElement("div");
  d.textContent = text;
  return d.innerHTML;
}

// ---- Validation : affichage des erreurs Bootstrap ----
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function clearErrors(form) {
  form.querySelectorAll(".is-invalid").forEach(el => el.classList.remove("is-invalid"));
}
// Marque un champ en rouge + écrit le message (dans le <div class="invalid-feedback"> juste après)
function fail(id, message) {
  const el = document.getElementById(id);
  el.classList.add("is-invalid");
  el.nextElementSibling.textContent = message;
  return false;
}
function showAlert(id, type, text) {
  document.getElementById(id).innerHTML =
    `<div class="alert alert-${type} mb-3">${text}</div>`;
}

// ---- Barre de navigation + pied de page (identiques sur toutes les pages) ----
function renderLayout() {
  const page = location.pathname.split("/").pop() || "index.html";
  const links = [
    ["index.html", "Accueil"], ["voitures.html", "Voitures"],
    ["reservation.html", "Réservation"], ["contact.html", "Contact"], ["admin.html", "Admin"]
  ];
  const user = getUser();

  const items = links.map(([href, label]) =>
    `<li class="nav-item"><a class="nav-link ${page === href ? "active" : ""}" href="${href}">${label}</a></li>`
  ).join("");

  const right = user
    ? `<span class="navbar-text me-2">Bonjour ${esc(user.name)}</span>
       <button class="btn btn-outline-warning btn-sm" onclick="logout()">Déconnexion</button>`
    : `<a class="btn btn-warning btn-sm" href="login.html">Connexion / Inscription</a>`;

  document.getElementById("navbar").innerHTML = `
    <nav class="navbar navbar-expand-lg navbar-dark bg-dark sticky-top">
      <div class="container">
        <a class="navbar-brand text-warning fw-bold" href="index.html">🚗 ${COMPANY.name}</a>
        <button class="navbar-toggler" data-bs-toggle="collapse" data-bs-target="#menu" aria-label="Menu">
          <span class="navbar-toggler-icon"></span>
        </button>
        <div class="collapse navbar-collapse" id="menu">
          <ul class="navbar-nav me-auto">${items}</ul>
          <div class="d-flex align-items-center">${right}</div>
        </div>
      </div>
    </nav>`;

  document.getElementById("footer").innerHTML = `
    <footer class="bg-dark text-light mt-5 py-4">
      <div class="container">
        <div class="row g-3">
          <div class="col-md-6">
            <h5 class="text-warning">${COMPANY.name}</h5>
            <p class="mb-1">📍 ${COMPANY.address}</p>
            <p class="mb-1">📞 ${COMPANY.phone}</p>
            <p class="mb-0">✉️ ${COMPANY.email}</p>
          </div>
          <div class="col-md-6">
            <h5 class="text-warning">Créateurs du site</h5>
            <p class="mb-1">${CREATORS.map(esc).join(" • ")}</p>
            <p class="mb-0 small">ISET Béja – Mini-projet Développement Web côté client – 2026/27</p>
          </div>
        </div>
      </div>
    </footer>`;
}
