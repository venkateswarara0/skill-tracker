const domainSelect = document.getElementById("domainSelect");
const searchInput = document.getElementById("searchInput");
const daysContainer = document.getElementById("daysContainer");
const selectedDomainName = document.getElementById("selectedDomainName");
const completedDays = document.getElementById("completedDays");
const progressPercent = document.getElementById("progressPercent");
const remainingDays = document.getElementById("remainingDays");
const progressFill = document.getElementById("progressFill");
const progressLabel = document.getElementById("progressLabel");
const motivationTitle = document.getElementById("motivationTitle");
const motivationText = document.getElementById("motivationText");
const resetDomainBtn = document.getElementById("resetDomainBtn");
const resetAllBtn = document.getElementById("resetAllBtn");

const STORAGE_KEY = "skillTrackerProgress";
let progressData = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};

function initializeProgress() {
  Object.keys(skillData).forEach((domain) => {
    if (!progressData[domain]) {
      progressData[domain] = new Array(skillData[domain].length).fill(false);
    }
  });
  saveProgress();
}

function saveProgress() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(progressData));
}

function populateDomains() {
  const domains = Object.keys(skillData);
  domainSelect.innerHTML = "";

  domains.forEach((domain) => {
    const option = document.createElement("option");
    option.value = domain;
    option.textContent = domain;
    domainSelect.appendChild(option);
  });
}

function getSelectedDomain() {
  return domainSelect.value;
}

function renderDays() {
  const domain = getSelectedDomain();
  const topics = skillData[domain];
  const searchTerm = searchInput.value.trim().toLowerCase();

  daysContainer.innerHTML = "";

  const filteredTopics = topics
    .map((topic, index) => ({ topic, index }))
    .filter(({ topic }) => topic.toLowerCase().includes(searchTerm));

  if (filteredTopics.length === 0) {
    daysContainer.innerHTML = `
      <div class="empty-state">
        <h3>No topics found</h3>
        <p>Try searching with another keyword.</p>
      </div>
    `;
    updateSummary();
    return;
  }

  filteredTopics.forEach(({ topic, index }) => {
    const isCompleted = progressData[domain][index];

    const card = document.createElement("div");
    card.className = `day-card ${isCompleted ? "completed" : ""}`;

    card.innerHTML = `
      <div class="day-top">
        <span class="day-badge">Day ${index + 1}</span>
        <span class="status-text">${isCompleted ? "Completed ✅" : "Pending ⏳"}</span>
      </div>

      <div class="day-topic">${topic}</div>

      <div class="day-actions">
        <small>${isCompleted ? "Great work. Keep moving." : "Complete this topic today."}</small>
        <button class="mark-btn" data-index="${index}">
          ${isCompleted ? "Mark as Incomplete" : "Mark as Complete"}
        </button>
      </div>
    `;

    daysContainer.appendChild(card);
  });

  attachButtonEvents();
  updateSummary();
}

function attachButtonEvents() {
  const buttons = document.querySelectorAll(".mark-btn");

  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      const domain = getSelectedDomain();
      const index = Number(button.dataset.index);

      progressData[domain][index] = !progressData[domain][index];
      saveProgress();
      renderDays();
    });
  });
}

function updateSummary() {
  const domain = getSelectedDomain();
  const topics = skillData[domain];
  const completed = progressData[domain].filter(Boolean).length;
  const total = topics.length;
  const percent = Math.round((completed / total) * 100);
  const remaining = total - completed;

  selectedDomainName.textContent = domain;
  completedDays.textContent = `${completed} / ${total}`;
  progressPercent.textContent = `${percent}%`;
  remainingDays.textContent = remaining;
  progressFill.style.width = `${percent}%`;
  progressLabel.textContent = `${percent}% completed`;

  updateMotivation(percent, completed, total);
}

function updateMotivation(percent, completed, total) {
  if (completed === 0) {
    motivationTitle.textContent = "Start Strong 🚀";
    motivationText.textContent = "Complete your first day and build momentum.";
  } else if (percent < 25) {
    motivationTitle.textContent = "Good Beginning 🌱";
    motivationText.textContent = `You've completed ${completed} out of ${total} days. Stay consistent.`;
  } else if (percent < 50) {
    motivationTitle.textContent = "Solid Progress 🔥";
    motivationText.textContent = "You're building real consistency now. Don't break the streak.";
  } else if (percent < 75) {
    motivationTitle.textContent = "Halfway to Mastery 💪";
    motivationText.textContent = "You're no longer starting. You're becoming skilled.";
  } else if (percent < 100) {
    motivationTitle.textContent = "Almost There 🏁";
    motivationText.textContent = "Finish strong. Your portfolio and earning phase are close.";
  } else {
    motivationTitle.textContent = "Domain Completed 👑";
    motivationText.textContent = "Excellent. Now turn this skill into projects, portfolio, and income.";
  }
}

function resetSelectedDomain() {
  const domain = getSelectedDomain();
  progressData[domain] = new Array(skillData[domain].length).fill(false);
  saveProgress();
  renderDays();
}

function resetAllProgress() {
  Object.keys(skillData).forEach((domain) => {
    progressData[domain] = new Array(skillData[domain].length).fill(false);
  });
  saveProgress();
  renderDays();
}

domainSelect.addEventListener("change", renderDays);
searchInput.addEventListener("input", renderDays);

resetDomainBtn.addEventListener("click", () => {
  const ok = confirm("Reset progress for selected domain?");
  if (ok) resetSelectedDomain();
});

resetAllBtn.addEventListener("click", () => {
  const ok = confirm("Reset ALL progress for all domains?");
  if (ok) resetAllProgress();
});

initializeProgress();
populateDomains();
renderDays();