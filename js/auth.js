// ===== Page Inscription / Connexion =====
renderLayout();

// ---------- INSCRIPTION ----------
document.getElementById("registerForm").addEventListener("submit", e => {
  e.preventDefault();
  const form = e.target;
  clearErrors(form);

  const name  = document.getElementById("regName").value.trim();
  const email = document.getElementById("regEmail").value.trim();
  const phone = document.getElementById("regPhone").value.trim();
  const pass  = document.getElementById("regPass").value;
  const pass2 = document.getElementById("regPass2").value;
  const users = DB.get("users");
  let valid = true;

  if (name.length < 3)           valid = fail("regName", "Le nom doit contenir au moins 3 caractères.");
  if (!EMAIL_RE.test(email))     valid = fail("regEmail", "Email invalide.");
  else if (users.some(u => u.email === email)) valid = fail("regEmail", "Cet email est déjà utilisé.");
  if (!/^[0-9]{8}$/.test(phone)) valid = fail("regPhone", "Le téléphone doit contenir 8 chiffres.");
  if (pass.length < 6)           valid = fail("regPass", "Minimum 6 caractères.");
  if (pass2 !== pass)            valid = fail("regPass2", "Les mots de passe ne correspondent pas.");

  if (!valid) return;

  users.push({ id: Date.now(), name, email, phone, pass });
  DB.set("users", users);
  form.reset();
  showAlert("regAlert", "success", "Inscription réussie ! Tu peux maintenant te connecter.");
});

// ---------- CONNEXION ----------
document.getElementById("loginForm").addEventListener("submit", e => {
  e.preventDefault();
  clearErrors(e.target);

  const email = document.getElementById("logEmail").value.trim();
  const pass  = document.getElementById("logPass").value;
  let valid = true;

  if (!EMAIL_RE.test(email)) valid = fail("logEmail", "Email invalide.");
  if (pass === "")           valid = fail("logPass", "Mot de passe obligatoire.");
  if (!valid) return;

  const user = DB.get("users").find(u => u.email === email && u.pass === pass);
  if (!user) { showAlert("logAlert", "danger", "Email ou mot de passe incorrect."); return; }

  sessionStorage.setItem("currentUser", JSON.stringify({ name: user.name, email: user.email }));
  location.href = "voitures.html";
});
