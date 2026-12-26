const APP_ID = "4090239d69cdb3874de692fd18539299";
const THEME_KEY = "climaBV5_theme";

const containerEl = document.getElementById("container");
const spinnerEl = document.getElementById("spiner");
const errorAlert = document.getElementById("errorAlert");
const errorMessage = document.getElementById("errorMessage");
const weatherHeroIcon = document.getElementById("weatherHeroIcon");
const dayNightBadge = document.getElementById("dayNightBadge");

const searchForm = document.getElementById("searchForm");
const cityInput = document.getElementById("cityInput");
const geoBtn = document.getElementById("geoBtn");
const quickCities = document.getElementById("quickCities");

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
  return new Date().toLocaleDateString("es-MX", {
    weekday: "long",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatUnixTime(unixSeconds, timezoneOffset) {
  if (!unixSeconds) return "--:--";
  const date = new Date((unixSeconds + (timezoneOffset || 0)) * 1000);
  const h = String(date.getUTCHours()).padStart(2, "0");
  const m = String(date.getUTCMinutes()).padStart(2, "0");
  return `${h}:${m}`;
}

function getWeatherVisual(weatherId, iconCode) {
  const isNight = iconCode?.endsWith("n");
  if (weatherId >= 200 && weatherId < 300) {
    return { icon: "bi-cloud-lightning-rain-fill text-warning", bg: "bg-storm" };
  }
  if (weatherId >= 300 && weatherId < 600) {
    return { icon: "bi-cloud-rain-heavy-fill text-info", bg: "bg-rain" };
  }
  if (weatherId >= 600 && weatherId < 700) {
    return { icon: "bi-snow text-info", bg: "bg-snow" };
  }
  if (weatherId >= 700 && weatherId < 800) {
    return { icon: "bi-cloud-fog2-fill text-secondary", bg: "bg-clouds" };
  }
  if (weatherId === 800) {
    return isNight
      ? { icon: "bi-moon-stars-fill text-warning", bg: "bg-clear-night" }
      : { icon: "bi-sun-fill text-warning", bg: "bg-clear-day" };
  }
  if (weatherId === 801 || weatherId === 802) {
    return isNight
      ? { icon: "bi-cloud-moon-fill text-info", bg: "bg-clear-night" }
      : { icon: "bi-cloud-sun-fill text-warning", bg: "bg-clear-day" };
  }
  return { icon: "bi-clouds-fill text-secondary", bg: "bg-clouds" };
}

function setWeatherData(data) {
  if (!data || Number(data.cod) !== 200) {
    showError("No se encontró la ciudad. Intenta con otro nombre.");
    return;
  }

  const weatherId = data.weather?.[0]?.id ?? 800;
  const iconCode = data.weather?.[0]?.icon ?? "01d";
  const isNight = iconCode.endsWith("n");
  const visual = getWeatherVisual(weatherId, iconCode);

  weatherHeroIcon.className = `bi ${visual.icon}`;
  document.body.className = `weather-bg ${visual.bg} min-vh-100 d-flex flex-column`;
  dayNightBadge.innerHTML = isNight
    ? '<i class="bi bi-moon-stars-fill me-1"></i>Noche'
    : '<i class="bi bi-sun-fill me-1"></i>Día';

  const minTemp = Math.round(data.main?.temp_min ?? 0);
  const maxTemp = Math.round(data.main?.temp_max ?? 0);

  const weatherData = {
    location: `${data.name}${data.sys?.country ? `, ${data.sys.country}` : ""}`,
    description: data.weather?.[0]?.description || data.weather?.[0]?.main || "—",
    temperature: Math.round(data.main?.temp ?? 0),
    feelsLike: Math.round(data.main?.feels_like ?? 0),
    humidity: data.main?.humidity ?? "--",
    pressure: data.main?.pressure ?? "--",
    wind: Math.round((data.wind?.speed ?? 0) * 3.6),
    clouds: data.clouds?.all ?? 0,
    tempRange: `${minTemp}° / ${maxTemp}°`,
    sunrise: formatUnixTime(data.sys?.sunrise, data.timezone),
    sunset: formatUnixTime(data.sys?.sunset, data.timezone),
    date: getDate(),
  };

  Object.entries(weatherData).forEach(([key, value]) => {
    const el = document.getElementById(key);
    if (el) el.textContent = value;
  });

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
    showError("Permiso de ubicación denegado. Elige o busca una ciudad arriba.");
  });
}

searchForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const city = cityInput.value.trim();
  if (!city) return;
  fetchByCity(city);
});

quickCities.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-city]");
  if (!btn) return;
  cityInput.value = btn.dataset.city;
  fetchByCity(btn.dataset.city);
});

geoBtn.addEventListener("click", requestGeolocation);

themeToggle.addEventListener("click", () => {
  const current = document.documentElement.getAttribute("data-bs-theme") || "dark";
  applyTheme(current === "dark" ? "light" : "dark");
});

applyTheme(localStorage.getItem(THEME_KEY) || "dark");
requestGeolocation();
