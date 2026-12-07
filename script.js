const partyForm = document.getElementById("party-form");
const feedbackBox = document.getElementById("feedback-box");
const usernameInput = document.getElementById("roblox-username");
const gameModeSelect = document.getElementById("game-mode");
const partySizeField = document.getElementById("party-size");

// Maximum allowed players per Anime Adventures game mode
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

function clearInvalidStates() {
  usernameInput.removeAttribute("aria-invalid");
  gameModeSelect.removeAttribute("aria-invalid");
  partySizeField.removeAttribute("aria-invalid");
}

function showError(title, message, invalidField) {
  clearInvalidStates();
  if (invalidField) {
    invalidField.setAttribute("aria-invalid", "true");
  }

  feedbackBox.hidden = false;
  feedbackBox.className = "feedback-box feedback-error";
  feedbackBox.innerHTML = "";

  const heading = document.createElement("h3");
  heading.textContent = title;

  const text = document.createElement("p");
  text.textContent = message;

  feedbackBox.appendChild(heading);
  feedbackBox.appendChild(text);
  feedbackBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function showConfirmation(details) {
  clearInvalidStates();
  feedbackBox.hidden = false;
  feedbackBox.className = "feedback-box feedback-success";
  feedbackBox.innerHTML = "";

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
  feedbackBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

// Clear field-level invalid marker as soon as the user updates an input
[usernameInput, gameModeSelect, partySizeField].forEach((field) => {
  field.addEventListener("input", () => field.removeAttribute("aria-invalid"));
  field.addEventListener("change", () => field.removeAttribute("aria-invalid"));
});

partyForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const username = usernameInput.value.trim();
  const gameMode = gameModeSelect.value;
  const partySizeInput = partySizeField.value.trim();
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
      gameModeSelect
    );
    return;
  }

  const partySize = Number(partySizeInput);
  const maxAllowed = modeLimits[gameMode];

  if (partySizeInput === "" || Number.isNaN(partySize) || !Number.isInteger(partySize)) {
    showError(
      "Whole Number Required",
      "Please enter a whole number for Total Party Size (for example: 2, 3, or 4).",
      partySizeField
    );
    return;
  }

  // Project-specific rule: party finder requires at least 2 players and respects each mode's max cap
  if (partySize < 2) {
    showError(
      "Party Size Too Small",
      "A party request requires at least 2 players (Duo or larger). Update Total Party Size to 2 or more.",
      partySizeField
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
      partySizeField
    );
    return;
  }

  const preferredRole = selectedRoleEl ? selectedRoleEl.value : "Flex / Any";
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
