// ===== Page Réservation : formulaire + facture + restitution =====
renderLayout();

const user = getUser();
const TVA = 0.19;            // 19 %
const INSURANCE_PRICE = 10;  // DT par jour
const today = new Date().toISOString().split("T")[0];   // "2026-11-29"

if (!user) {
  document.getElementById("loginNotice").classList.remove("d-none");
} else {
  document.getElementById("bookingArea").classList.remove("d-none");
  document.getElementById("startDate").min = today;
  document.getElementById("endDate").min = today;
  fillCarSelect();
  displayMyReservations();
}

// Remplit la liste déroulante avec les voitures disponibles
function fillCarSelect() {
  const wanted = Number(new URLSearchParams(location.search).get("car"));
  const select = document.getElementById("carSelect");
  select.innerHTML = '<option value="">-- Choisir une voiture --</option>' +
    CARS.filter(c => !isRented(c.id)).map(c =>
      `<option value="${c.id}" ${c.id === wanted ? "selected" : ""}>${c.name} (${c.price} DT/jour)</option>`
    ).join("");
}

// Valide le formulaire et calcule la facture. Retourne null si erreur.
function computeBill() {
  const form = document.getElementById("bookForm");
  clearErrors(form);

  const car    = CARS.find(c => c.id === Number(document.getElementById("carSelect").value));
  const start  = document.getElementById("startDate").value;
  const end    = document.getElementById("endDate").value;
  const permis = document.getElementById("permis").value.trim();
  const insurance = document.getElementById("insurance").checked;
  let valid = true;

  if (!car) valid = fail("carSelect", "Choisis une voiture.");
  if (!start) valid = fail("startDate", "Date obligatoire.");
  else if (start < today) valid = fail("startDate", "Date passée.");
  if (!end) valid = fail("endDate", "Date obligatoire.");
  else if (end < start) valid = fail("endDate", "Fin avant le début.");
  if (!/^[A-Za-z0-9]{6,12}$/.test(permis)) valid = fail("permis", "Permis invalide (6 à 12 caractères).");
  if (!valid) return null;

  // 1 jour = 86 400 000 ms ; minimum 1 jour
  const days = Math.max(1, Math.round((new Date(end) - new Date(start)) / 86400000));
  const subtotal = days * (car.price + (insurance ? INSURANCE_PRICE : 0));
  const tva = subtotal * TVA;
  const total = subtotal + tva;

  document.getElementById("bill").classList.remove("d-none");
  document.getElementById("bill").innerHTML = `
    <b>Facture</b><br>
    ${days} jour(s) × ${car.price} DT ${insurance ? "+ assurance " + INSURANCE_PRICE + " DT/jour" : ""}
    = ${subtotal.toFixed(2)} DT<br>
    TVA (19%) : ${tva.toFixed(2)} DT<br>
    <b>Total : ${total.toFixed(2)} DT</b>`;

  return { car, start, end, days, insurance, total };
}

document.getElementById("calcBtn").addEventListener("click", computeBill);

// Confirmer la réservation : enregistrement dans localStorage
document.getElementById("bookForm").addEventListener("submit", e => {
  e.preventDefault();
  const b = computeBill();
  if (!b) return;

  const reservations = DB.get("reservations");
  reservations.push({
    id: Date.now(),
    carId: b.car.id,
    carName: b.car.name,
    userEmail: user.email,
    userName: user.name,
    start: b.start,
    end: b.end,
    days: b.days,
    insurance: b.insurance,
    total: b.total,
    returned: false,
    returnDate: null
  });
  DB.set("reservations", reservations);

  e.target.reset();
  document.getElementById("bill").classList.add("d-none");
  showAlert("bookAlert", "success", "Réservation enregistrée avec succès !");
  fillCarSelect();
  displayMyReservations();
});

// Tableau de mes réservations + bouton de restitution
function displayMyReservations() {
  const mine = DB.get("reservations").filter(r => r.userEmail === user.email);
  const tbody = document.getElementById("myRes");

  if (mine.length === 0) {
    tbody.innerHTML = '<tr><td colspan="4" class="text-center">Aucune réservation.</td></tr>';
    return;
  }
  tbody.innerHTML = mine.map(r => `
    <tr>
      <td>${esc(r.carName)}</td>
      <td>${r.start} → ${r.end}</td>
      <td>${r.total.toFixed(2)} DT</td>
      <td>${r.returned
        ? `<span class="badge bg-success">Rendue le ${r.returnDate}</span>`
        : `<button class="btn btn-sm btn-outline-dark" onclick="returnCar(${r.id})">Restituer</button>`}</td>
    </tr>`).join("");
}

// Enregistrer la restitution du véhicule
function returnCar(id) {
  const reservations = DB.get("reservations");
  const r = reservations.find(x => x.id === id);
  r.returned = true;
  r.returnDate = today;
  DB.set("reservations", reservations);
  fillCarSelect();
  displayMyReservations();
}
