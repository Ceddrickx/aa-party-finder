const partyForm = document.getElementById("party-form");
const feedbackBox = document.getElementById("feedback-box");
const usernameInput = document.getElementById("roblox-username");
const modeSelect = document.getElementById("game-mode");
const sizeInput = document.getElementById("party-size");
const sizeHelp = document.getElementById("party-size-help");
const roleFieldset = document.querySelector(".role-fieldset");
const notesInput = document.getElementById("run-notes");
const roleRadios = document.querySelectorAll('input[name="preferredRole"]');

const defaultSizeHelp = sizeHelp.textContent.trim();
const usernameCharsRegex = /^[A-Za-z0-9_]+$/;

// Max players allowed per game mode
const modeLimits = {
  "Summer Hunt": 6,
  "Sky / Secret Portals": 6,
  "Misty Tower": 2,
  "Story Mode": 4,
  "Infinite Mode": 4,
  "Legend Stages": 4,
  "Challenges / Infinity Mansion": 4
};

function getPartyType(size, maxLimit) {
  if (size === 2) return "Duo";
  if (size === 3) return "Trio";
  if (size === 4) return maxLimit === 4 ? "Full Squad" : "Squad";
  if (size === 5) return "5-Player Party";
  if (size === 6) return "Full Party";
  return `${size}-Player Party`;
}

function getScrollBehavior() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ? "auto"
    : "smooth";
}

function clearInvalidStates() {
  usernameInput.removeAttribute("aria-invalid");
  modeSelect.removeAttribute("aria-invalid");
  sizeInput.removeAttribute("aria-invalid");
  roleFieldset.removeAttribute("aria-invalid");
}

function showError(title, message, invalidElement, focusTarget = invalidElement) {
  clearInvalidStates();

  feedbackBox.hidden = false;
  feedbackBox.className = "feedback-box feedback-error";
  feedbackBox.replaceChildren();

  const heading = document.createElement("h3");
  heading.textContent = title;

  const text = document.createElement("p");
  text.textContent = message;

  feedbackBox.appendChild(heading);
  feedbackBox.appendChild(text);

  if (invalidElement) {
    invalidElement.setAttribute("aria-invalid", "true");
  }

  if (focusTarget) {
    focusTarget.focus({ preventScroll: true });
  }

  feedbackBox.scrollIntoView({ behavior: getScrollBehavior(), block: "nearest" });
}

function showConfirmation(details) {
  clearInvalidStates();
  feedbackBox.hidden = false;
  feedbackBox.className = "feedback-box feedback-success";
  feedbackBox.replaceChildren();

  const heading = document.createElement("h3");
  heading.textContent = "Party Request Posted!";

  const intro = document.createElement("p");
  intro.textContent =
    "Your Anime Adventures squad listing is ready. Review your submitted details below:";

  const list = document.createElement("ul");
  list.className = "summary-list";

  const items = [
    ["Host Username", details.username],
    ["Game Mode", details.gameMode],
    [
      "Squad Size",
      `${details.partySize} / ${details.maxAllowed} players (${details.partyType})`
    ],
    ["Preferred Role", details.preferredRole]
  ];

  if (details.runNotes) {
    items.push(["Run Notes", details.runNotes]);
  }

  items.forEach(([label, value]) => {
    const li = document.createElement("li");
    const strong = document.createElement("strong");
    strong.textContent = `${label}: `;
    li.appendChild(strong);
    li.appendChild(document.createTextNode(value));
    list.appendChild(li);
  });

  feedbackBox.appendChild(heading);
  feedbackBox.appendChild(intro);
  feedbackBox.appendChild(list);
  feedbackBox.scrollIntoView({ behavior: getScrollBehavior(), block: "nearest" });
}

function handleModeChange() {
  const selectedMode = modeSelect.value;
  const maxLimit = modeLimits[selectedMode];

  if (!maxLimit) {
    sizeHelp.textContent = defaultSizeHelp;
    return;
  }

  sizeHelp.textContent =
    maxLimit === 2
      ? `${selectedMode} allows 2 players only (Duo).`
      : `${selectedMode} supports 2 to ${maxLimit} players.`;
}

function handleFieldClear(event) {
  const field = event.currentTarget;
  field.removeAttribute("aria-invalid");

  if (field.name === "preferredRole") {
    roleFieldset.removeAttribute("aria-invalid");
  }
}

function handleFormReset() {
  clearInvalidStates();
  feedbackBox.hidden = true;
  feedbackBox.className = "feedback-box";
  feedbackBox.replaceChildren();
  sizeHelp.textContent = defaultSizeHelp;
}

// Handles submit following the Input -> Validate -> Output flow
function handlePartySubmit(event) {
  event.preventDefault();

  const username = usernameInput.value.trim();
  const gameMode = modeSelect.value;
  const sizeText = sizeInput.value.trim();
  const selectedRoleEl = document.querySelector('input[name="preferredRole"]:checked');
  const runNotes = notesInput.value.trim();

  if (!username) {
    showError(
      "Missing Roblox Username",
      "Please enter your Roblox username before posting a party request.",
      usernameInput
    );
    return;
  }

  if (username.length < 3 || username.length > 20) {
    showError(
      "Invalid Username Length",
      "Roblox usernames must be 3 to 20 characters long.",
      usernameInput
    );
    return;
  }

  if (!usernameCharsRegex.test(username)) {
    showError(
      "Invalid Roblox Username",
      "Roblox usernames can only contain letters, numbers, and underscores.",
      usernameInput
    );
    return;
  }

  if (!gameMode || !modeLimits[gameMode]) {
    showError(
      "Select a Game Mode",
      "Please choose an Anime Adventures game mode before submitting your party request.",
      modeSelect
    );
    return;
  }

  const partySize = Number(sizeText);
  const maxAllowed = modeLimits[gameMode];

  if (sizeText === "" || !Number.isFinite(partySize) || !Number.isSafeInteger(partySize)) {
    showError(
      "Whole Number Required",
      "Please enter a whole number for Total Party Size (for example: 2, 3, or 4).",
      sizeInput
    );
    return;
  }

  // Party finder requires at least 2 players and stays within the selected mode limit
  if (partySize < 2) {
    showError(
      "Party Size Too Small",
      "A party request requires at least 2 players (Duo or larger). Update Total Party Size to 2 or more.",
      sizeInput
    );
    return;
  }

  if (partySize > maxAllowed) {
    const rangeText =
      maxAllowed === 2
        ? "exactly 2 players (Duo only)"
        : `between 2 and ${maxAllowed} players`;
    showError(
      "Party Limit Exceeded",
      `${gameMode} allows a maximum of ${maxAllowed} players in-game. Please change Total Party Size to ${rangeText}, or switch to a 6-player event mode like Summer Hunt.`,
      sizeInput
    );
    return;
  }

  if (!selectedRoleEl) {
    showError(
      "Select a Preferred Role",
      "Please choose a preferred role before posting your party request.",
      roleFieldset,
      document.getElementById("role-dps")
    );
    return;
  }

  const preferredRole = selectedRoleEl.value;
  const partyType = getPartyType(partySize, maxAllowed);

  showConfirmation({
    username,
    gameMode,
    partySize,
    maxAllowed,
    partyType,
    preferredRole,
    runNotes
  });
}

[usernameInput, modeSelect, sizeInput].forEach((field) => {
  field.addEventListener("input", handleFieldClear);
  field.addEventListener("change", handleFieldClear);
});

roleRadios.forEach((radio) => {
  radio.addEventListener("change", handleFieldClear);
});

modeSelect.addEventListener("change", handleModeChange);
partyForm.addEventListener("reset", handleFormReset);
partyForm.addEventListener("submit", handlePartySubmit);
