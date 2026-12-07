const partyForm = document.getElementById("party-form");
const feedbackBox = document.getElementById("feedback-box");
const usernameInput = document.getElementById("roblox-username");
const modeSelect = document.getElementById("game-mode");
const sizeInput = document.getElementById("party-size");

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
  return size + "-Player Party";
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
}

function showError(title, message, invalidField) {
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

  if (invalidField) {
    invalidField.setAttribute("aria-invalid", "true");
    invalidField.focus({ preventScroll: true });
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
    strong.textContent = label + ": ";
    li.appendChild(strong);
    li.appendChild(document.createTextNode(value));
    list.appendChild(li);
  });

  feedbackBox.appendChild(heading);
  feedbackBox.appendChild(intro);
  feedbackBox.appendChild(list);
  feedbackBox.scrollIntoView({ behavior: getScrollBehavior(), block: "nearest" });
}

// Clear the invalid state once the user changes an input
[usernameInput, modeSelect, sizeInput].forEach((field) => {
  field.addEventListener("input", () => field.removeAttribute("aria-invalid"));
  field.addEventListener("change", () => field.removeAttribute("aria-invalid"));
});

partyForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const username = usernameInput.value.trim();
  const gameMode = modeSelect.value;
  const sizeText = sizeInput.value.trim();
  const selectedRoleEl = document.querySelector('input[name="preferredRole"]:checked');
  const runNotes = document.getElementById("run-notes").value.trim();

  if (!username) {
    showError(
      "Invalid Roblox Username",
      "Please enter a valid Roblox username without leaving it blank.",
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

  if (sizeText === "" || Number.isNaN(partySize) || !Number.isSafeInteger(partySize)) {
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
});
