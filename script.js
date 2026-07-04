const form = document.getElementById("weather-form");
const cityInput = document.getElementById("city");
const countryInput = document.getElementById("country");
const apiKeyInput = document.getElementById("apiKey");
const submitButton = document.getElementById("submit-button");
const formMessage = document.getElementById("form-message");
const weatherCard = document.getElementById("weather-card");
const emptyState = document.getElementById("empty-state");
const weatherResult = document.getElementById("weather-result");
const locationName = document.getElementById("location-name");
const weatherIcon = document.getElementById("weather-icon");
const temperature = document.getElementById("temperature");
const condition = document.getElementById("condition");
const conditionDetail = document.getElementById("condition-detail");
const humidity = document.getElementById("humidity");
const windSpeed = document.getElementById("wind-speed");

const API_BASE_URL = "https://api.openweathermap.org/data/2.5/weather";
const STORED_API_KEY = "weatherly-openweather-api-key";

hydrateSavedApiKey();

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const city = cityInput.value.trim();
  const country = countryInput.value.trim();
  const apiKey = apiKeyInput.value.trim();

  if (!city || !country || !apiKey) {
    setMessage("Enter a city, country, and API key before searching.", "error");
    return;
  }

  setLoadingState(true);
  setMessage("Fetching current weather...", "success");

  try {
    const weatherData = await getWeather(city, country, apiKey);
    persistApiKey(apiKey);
    renderWeather(weatherData);
    setMessage("Weather updated successfully.", "success");
  } catch (error) {
    renderErrorState();
    setMessage(error.message, "error");
  } finally {
    setLoadingState(false);
  }
});

async function getWeather(city, country, apiKey) {
  const query = `${city},${country}`;
  const url = new URL(API_BASE_URL);

  url.searchParams.set("q", query);
  url.searchParams.set("appid", apiKey);
  url.searchParams.set("units", "metric");

  const response = await fetch(url);

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error("The API key was rejected. Check your OpenWeatherMap key and try again.");
    }

    if (response.status === 404) {
      throw new Error("That location could not be found. Check the city and country values and try again.");
    }

    throw new Error("Weather data is unavailable right now. Please try again in a moment.");
  }

  return response.json();
}

function renderWeather(data) {
  const weather = data.weather?.[0];
  const iconCode = weather?.icon || "01d";
  const description = weather?.description || "No description available";

  locationName.textContent = `${data.name}, ${data.sys?.country || ""}`.replace(/,\s*$/, "");
  temperature.textContent = `${Math.round(data.main.temp)}°C`;
  condition.textContent = weather?.main || "Unknown";
  conditionDetail.textContent = toSentenceCase(description);
  humidity.textContent = `${data.main.humidity}%`;
  windSpeed.textContent = `${Math.round((data.wind?.speed || 0) * 3.6)} km/h`;
  weatherIcon.src = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
  weatherIcon.alt = description;

  emptyState.hidden = true;
  weatherResult.hidden = false;
  weatherCard.classList.remove("is-empty");
}

function renderErrorState() {
  weatherResult.hidden = true;
  emptyState.hidden = false;
  weatherCard.classList.add("is-empty");
}

function setMessage(message, state) {
  formMessage.textContent = message;
  formMessage.classList.remove("is-error", "is-success");

  if (state === "error") {
    formMessage.classList.add("is-error");
  }

  if (state === "success") {
    formMessage.classList.add("is-success");
  }
}

function setLoadingState(isLoading) {
  submitButton.disabled = isLoading;
  submitButton.textContent = isLoading ? "Loading..." : "Get Weather";
}

function toSentenceCase(value) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function hydrateSavedApiKey() {
  try {
    const savedKey = window.localStorage.getItem(STORED_API_KEY);

    if (savedKey) {
      apiKeyInput.value = savedKey;
    }
  } catch {
    setMessage("Local storage is unavailable, so the API key cannot be remembered.", "error");
  }
}

function persistApiKey(apiKey) {
  try {
    window.localStorage.setItem(STORED_API_KEY, apiKey);
  } catch {
    setMessage("The weather loaded, but the API key could not be saved locally.", "error");
  }
}
