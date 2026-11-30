// ===== Page Contact : validation + sauvegarde dans localStorage =====
renderLayout();

document.getElementById("contactForm").addEventListener("submit", e => {
  e.preventDefault();
  const form = e.target;
  clearErrors(form);

  const name    = document.getElementById("cName").value.trim();
  const email   = document.getElementById("cEmail").value.trim();
  const phone   = document.getElementById("cPhone").value.trim();
  const subject = document.getElementById("cSubject").value;
  const message = document.getElementById("cMessage").value.trim();
  let valid = true;

  if (name.length < 3)           valid = fail("cName", "Le nom doit contenir au moins 3 caractères.");
  if (!EMAIL_RE.test(email))     valid = fail("cEmail", "Email invalide.");
  if (!/^[0-9]{8}$/.test(phone)) valid = fail("cPhone", "Le téléphone doit contenir 8 chiffres.");
  if (subject === "")            valid = fail("cSubject", "Choisis un sujet.");
  if (message.length < 10)       valid = fail("cMessage", "Le message doit contenir au moins 10 caractères.");
  if (!valid) return;

  const messages = DB.get("messages");
  messages.push({
    id: Date.now(),
    date: new Date().toLocaleString("fr-FR"),
    name, email, phone, subject, message
  });
  DB.set("messages", messages);

  form.reset();
  showAlert("contactAlert", "success", "Merci " + esc(name) + " ! Votre message a bien été enregistré.");
});
