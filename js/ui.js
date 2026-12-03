const cardEl = document.getElementById("planet-card");
const nameEl = document.getElementById("planet-name");
const enNameEl = document.getElementById("planet-en-name");
const distanceEl = document.getElementById("planet-distance");
const rotationEl = document.getElementById("planet-rotation");
const moonsEl = document.getElementById("planet-moons");
const summaryEl = document.getElementById("planet-summary");
const closeBtn = document.getElementById("close-card-btn");
const speedButtons = document.querySelectorAll(".speed-btn");

/**
 * Hiển thị card thông tin hành tinh
 */
export function showPlanetCard(planetData) {
  if (!planetData) return;

  nameEl.textContent = planetData.name;
  enNameEl.textContent = planetData.enName;
  distanceEl.textContent = planetData.distanceFromSun;
  rotationEl.textContent = planetData.rotationPeriod;
  moonsEl.textContent = planetData.moonsCount;
  summaryEl.textContent = planetData.summary;

  cardEl.classList.remove("hidden");
}

/**
 * Ẩn card thông tin hành tinh
 */
export function hidePlanetCard() {
  cardEl.classList.add("hidden");
}

/**
 * Cập nhật nút tốc độ đang active
 */
export function setActiveSpeedButton(targetSpeed) {
  speedButtons.forEach((btn) => {
    const btnSpeed = parseFloat(btn.dataset.speed);
    btn.classList.toggle("active", btnSpeed === targetSpeed);
  });
}

/**
 * Gắn các sự kiện UI (nút đóng card, các nút tốc độ)
 */
export function initUI({ onSpeedChange, onCloseCard }) {
  closeBtn.addEventListener("click", () => {
    hidePlanetCard();
    if (onCloseCard) onCloseCard();
  });

  speedButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const newSpeed = parseFloat(btn.dataset.speed);
      setActiveSpeedButton(newSpeed);
      if (onSpeedChange) onSpeedChange(newSpeed);
    });
  });
}