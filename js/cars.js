// ===== Page Voitures : affichage + recherche =====
renderLayout();

// Si on vient de l'accueil avec ?type=SUV, on pré-sélectionne le type
const params = new URLSearchParams(location.search);
if (params.get("type")) document.getElementById("fType").value = params.get("type");

function displayCars() {
  const name = document.getElementById("fName").value.trim().toLowerCase();
  const type = document.getElementById("fType").value;
  const max  = Number(document.getElementById("fPrice").value);

  // filter() garde seulement les voitures qui correspondent
  const result = CARS.filter(c =>
    c.name.toLowerCase().includes(name) &&
    (type === "" || c.type === type) &&
    (!max || c.price <= max)
  );

  const list = document.getElementById("carList");
  if (result.length === 0) {
    list.innerHTML = '<p class="text-center">Aucune voiture trouvée.</p>';
    return;
  }

  list.innerHTML = result.map(c => {
    const free = !isRented(c.id);
    return `
      <div class="col">
        <div class="card h-100 shadow-sm">
          <img src="${c.image}" class="car-img card-img-top" alt="${c.name}">
          <div class="card-body">
            <h5 class="card-title">${c.name}</h5>
            <p class="mb-1">Type : ${c.type}</p>
            <p class="mb-2"><b>${c.price} DT</b> / jour</p>
            <span class="badge ${free ? "bg-success" : "bg-danger"}">${free ? "Disponible" : "Louée"}</span>
          </div>
          <div class="card-footer bg-white border-0">
            ${free
              ? `<a href="reservation.html?car=${c.id}" class="btn btn-warning w-100">Réserver</a>`
              : `<button class="btn btn-secondary w-100" disabled>Indisponible</button>`}
          </div>
        </div>
      </div>`;
  }).join("");
}

document.getElementById("filterForm").addEventListener("submit", e => {
  e.preventDefault();
  displayCars();
});
displayCars();
