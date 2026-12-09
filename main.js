// Mode Plein écran pour le jeu
function toggleFullscreen() {
  const gameBox = document.getElementById("game-box");
  if (!gameBox) return;

  if (!document.fullscreenElement) {
    if (gameBox.requestFullscreen) {
      gameBox.requestFullscreen();
    }
  } else {
    if (document.exitFullscreen) {
      document.exitFullscreen();
    }
  }
}

// Compte à rebours jusqu'au 4 mai 2027
const releaseDate = new Date("2027-05-04T00:00:00").getTime();

function updateCountdown() {
  const now = new Date().getTime();
  const distance = releaseDate - now;

  const daysEl = document.getElementById("days");
  const hoursEl = document.getElementById("hours");
  const minutesEl = document.getElementById("minutes");
  const secondsEl = document.getElementById("seconds");

  if (!daysEl || !hoursEl || !minutesEl || !secondsEl) return;

  if (distance <= 0) {
    daysEl.textContent = "00";
    hoursEl.textContent = "00";
    minutesEl.textContent = "00";
    secondsEl.textContent = "00";
    return;
  }

  const days = Math.floor(distance / (1000 * 60 * 60 * 24));
  const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((distance % (1000 * 60)) / 1000);

  daysEl.textContent = String(days).padStart(2, "0");
  hoursEl.textContent = String(hours).padStart(2, "0");
  minutesEl.textContent = String(minutes).padStart(2, "0");
  secondsEl.textContent = String(seconds).padStart(2, "0");
}

updateCountdown();
setInterval(updateCountdown, 1000);

// Inscription et Code à 6 chiffres (100% Local)
let generatedCode = "";
let userEmailTemp = "";
let userPasswordTemp = "";

const STORAGE_ACTIVE_USER = "warzone_active_founder";
const STORAGE_PLAYERS_LIST = "warzone_verified_players";

const signupForm = document.getElementById("preregister-form");
const codeForm = document.getElementById("code-verification-form");
const resendBtn = document.getElementById("resend-code-btn");
const codeInput = document.getElementById("verification-code");
const statusMsg = document.getElementById("form-status");
const confirmedBox = document.getElementById("founder-confirmed-box");
const confirmedEmailDisplay = document.getElementById("confirmed-email-display");
const resetBtn = document.getElementById("reset-registration-btn");

function generateSixDigitCode() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

function showAlreadyRegisteredUI(email) {
  if (signupForm) {
    signupForm.style.display = "none";
    signupForm.reset();
  }
  if (codeForm) {
    codeForm.style.display = "none";
    codeForm.reset();
  }
  if (statusMsg) {
    statusMsg.textContent = "";
  }
  if (confirmedEmailDisplay) {
    confirmedEmailDisplay.textContent = email ? "Joueur : " + email : "Statut Fondateur Validé";
  }
  if (confirmedBox) {
    confirmedBox.style.display = "block";
  }
}

function showSignupFormUI() {
  if (confirmedBox) {
    confirmedBox.style.display = "none";
  }
  if (codeForm) {
    codeForm.style.display = "none";
  }
  if (statusMsg) {
    statusMsg.textContent = "";
  }
  if (signupForm) {
    signupForm.style.display = "block";
    signupForm.reset();
  }
}

// Vérifie si le joueur est déjà inscrit
const savedFounder = JSON.parse(localStorage.getItem(STORAGE_ACTIVE_USER) || "null");
if (savedFounder && savedFounder.verified) {
  showAlreadyRegisteredUI(savedFounder.email);
}

if (signupForm) {
  signupForm.addEventListener("submit", function (e) {
    e.preventDefault();

    const emailInput = document.getElementById("player-email");
    const passwordInput = document.getElementById("player-password");
    const termsCheckbox = document.getElementById("accept-terms");

    if (!termsCheckbox || !termsCheckbox.checked) {
      if (statusMsg) {
        statusMsg.style.color = "#ff3b30";
        statusMsg.textContent = "Tu dois accepter les conditions pour continuer.";
      }
      return;
    }

    userEmailTemp = emailInput ? emailInput.value.trim() : "";
    userPasswordTemp = passwordInput ? passwordInput.value : "";

    generatedCode = generateSixDigitCode();
    alert("Code de vérification : " + generatedCode);

    signupForm.style.display = "none";
    if (codeForm) {
      codeForm.style.display = "block";
    }
    if (codeInput) {
      codeInput.value = "";
      codeInput.focus();
    }
    if (statusMsg) {
      statusMsg.style.color = "#9ec442";
      statusMsg.textContent = "Code généré pour " + userEmailTemp;
    }
  });
}

if (resendBtn) {
  resendBtn.addEventListener("click", function () {
    generatedCode = generateSixDigitCode();
    if (codeInput) {
      codeInput.value = "";
      codeInput.focus();
    }
    alert("Nouveau code de vérification : " + generatedCode);
    if (statusMsg) {
      statusMsg.style.color = "#4da3ff";
      statusMsg.textContent = "Nouveau code généré pour " + userEmailTemp;
    }
  });
}

if (codeForm) {
  codeForm.addEventListener("submit", function (e) {
    e.preventDefault();

    const enteredCode = codeInput ? codeInput.value.trim() : "";

    if (enteredCode === generatedCode) {
      const record = {
        email: userEmailTemp,
        hasPassword: Boolean(userPasswordTemp),
        termsAccepted: true,
        verified: true,
        verifiedAt: new Date().toISOString()
      };

      const verifiedPlayers = JSON.parse(localStorage.getItem(STORAGE_PLAYERS_LIST) || "[]");
      verifiedPlayers.push(record);
      localStorage.setItem(STORAGE_PLAYERS_LIST, JSON.stringify(verifiedPlayers));
      localStorage.setItem(STORAGE_ACTIVE_USER, JSON.stringify(record));

      userEmailTemp = "";
      userPasswordTemp = "";
      generatedCode = "";

      showAlreadyRegisteredUI(record.email);
    } else {
      if (statusMsg) {
        statusMsg.style.color = "#ff3b30";
        statusMsg.textContent = "Code incorrect. Vérifie les 6 chiffres et réessaie.";
      }
    }
  });
}

if (resetBtn) {
  resetBtn.addEventListener("click", function () {
    localStorage.removeItem(STORAGE_ACTIVE_USER);
    showSignupFormUI();
  });
}
