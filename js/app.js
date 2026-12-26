const APP_ID = "4090239d69cdb3874de692fd18539299";
const THEME_KEY = "climaBV5_theme";

const containerEl = document.getElementById("container");
const spinnerEl = document.getElementById("spiner");
const errorAlert = document.getElementById("errorAlert");
const errorMessage = document.getElementById("errorMessage");
const weatherIcon = document.getElementById("weatherIcon");

const searchForm = document.getElementById("searchForm");
const cityInput = document.getElementById("cityInput");
const geoBtn = document.getElementById("geoBtn");

const themeToggle = document.getElementById("themeToggle");
const themeIcon = document.getElementById("themeIcon");
const themeLabel = document.getElementById("themeLabel");

function applyTheme(theme) {
  document.documentElement.setAttribute("data-bs-theme", theme);
  localStorage.setItem(THEME_KEY, theme);
  const isDark = theme === "dark";
  themeIcon.className = isDark ? "bi bi-sun-fill" : "bi bi-moon-stars-fill";
  themeLabel.textContent = isDark ? "Claro" : "Oscuro";
}

function showLoading() {
  spinnerEl.classList.remove("d-none");
  containerEl.classList.add("d-none");
  errorAlert.classList.add("d-none");
}

function showError(msg) {
  spinnerEl.classList.add("d-none");
  errorMessage.textContent = msg;
  errorAlert.classList.remove("d-none");
}

function getDate() {
  const date = new Date();
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${day}-${month}-${date.getFullYear()}`;
}

function setWeatherData(data) {
  if (!data || Number(data.cod) !== 200) {
    showError("No se encontró la ciudad. Intenta con otro nombre.");
    return;
  }

  const weatherData = {
    location: `${data.name}${data.sys?.country ? `, ${data.sys.country}` : ""}`,
    description: data.weather?.[0]?.description || data.weather?.[0]?.main || "—",
    humidity: data.main?.humidity ?? "--",
    pressure: data.main?.pressure ?? "--",
    temperature: Math.round(data.main?.temp ?? 0),
    wind: Math.round((data.wind?.speed ?? 0) * 3.6),
    date: getDate(),
  };

  Object.entries(weatherData).forEach(([key, value]) => {
    const el = document.getElementById(key);
    if (el) el.textContent = value;
  });

  const iconCode = data.weather?.[0]?.icon;
  if (iconCode) {
    weatherIcon.src = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
  }

  spinnerEl.classList.add("d-none");
  errorAlert.classList.add("d-none");
  containerEl.classList.remove("d-none");
}

async function fetchWeather(url) {
  showLoading();
  try {
    const response = await fetch(url);
    const data = await response.json();
    setWeatherData(data);
  } catch {
    showError("Error de conexión al consultar el clima.");
  }
}

function fetchByCoords(position) {
  const { latitude, longitude } = position.coords;
  fetchWeather(
    `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&units=metric&lang=es&appid=${APP_ID}`
  );
}

function fetchByCity(city) {
  const query = encodeURIComponent(city.trim());
  fetchWeather(
    `https://api.openweathermap.org/data/2.5/weather?q=${query}&units=metric&lang=es&appid=${APP_ID}`
  );
}

function requestGeolocation() {
  if (!navigator.geolocation) {
    showError("Tu navegador no soporta geolocalización. Busca una ciudad arriba.");
    return;
  }
  showLoading();
  navigator.geolocation.getCurrentPosition(fetchByCoords, () => {
    showError("Permiso de ubicación denegado. Busca una ciudad manualmente arriba.");
  });
}

searchForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const city = cityInput.value.trim();
  if (!city) return;
  fetchByCity(city);
});

geoBtn.addEventListener("click", requestGeolocation);

themeToggle.addEventListener("click", () => {
  const current = document.documentElement.getAttribute("data-bs-theme") || "dark";
  applyTheme(current === "dark" ? "light" : "dark");
});

applyTheme(localStorage.getItem(THEME_KEY) || "dark");
requestGeolocation();
