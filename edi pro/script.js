
const apiKey = "1ae11b5a6bf7a1695cc0e6f1168059b5"; // Replace with your OpenWeather key


const weatherDiv = document.getElementById("weather");
const forecastDiv = document.getElementById("forecast");
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const locationBtn = document.getElementById("locationBtn");


let isCelsius = true;


let favorites = JSON.parse(localStorage.getItem("favorites")) || [];


searchBtn.addEventListener("click", () => {
  const city = cityInput.value.trim();
  if (city) getWeather(city);
});


locationBtn.addEventListener("click", () => {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      (pos) => getWeatherByCoords(pos.coords.latitude, pos.coords.longitude),
      () => alert("Location access denied.")
    );
  } else {
    alert("Geolocation not supported.");
  }
});


async function getWeather(city) {
  try {
    const res = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=1ae11b5a6bf7a1695cc0e6f1168059b5`
    );
    const data = await res.json();

    if (data.cod !== 200) {
      weatherDiv.innerHTML = `<p>Error: ${data.message}</p>`;
      forecastDiv.innerHTML = "";
      return;
    }

    displayCurrentWeather(data);
    getForecast(data.coord.lat, data.coord.lon);
  } catch (error) {
    weatherDiv.innerHTML = `<p>Error fetching data</p>`;
  }
}


async function getWeatherByCoords(lat, lon) {
  try {
    const res = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=1ae11b5a6bf7a1695cc0e6f1168059b5`
    );
    const data = await res.json();

    displayCurrentWeather(data);
    getForecast(lat, lon);
  } catch (error) {
    weatherDiv.innerHTML = `<p>Error fetching data</p>`;
  }
}


function convertTemp(temp) {
  return isCelsius ? `${temp} °C` : `${(temp * 9) / 5 + 32} °F`;
}


function displayCurrentWeather(data) {
  const sunrise = new Date(data.sys.sunrise * 1000).toLocaleTimeString();
  const sunset = new Date(data.sys.sunset * 1000).toLocaleTimeString();

  weatherDiv.innerHTML = `
    <h2>${data.name}</h2>
    <p>Temperature: ${convertTemp(data.main.temp)}</p>
    <p>Humidity: ${data.main.humidity}%</p>
    <p>Wind Speed: ${data.wind.speed} m/s</p>
    <p>Condition: ${data.weather[0].description}</p>
    <p>🌅 Sunrise: ${sunrise}</p>
    <p>🌇 Sunset: ${sunset}</p>
    <button onclick="toggleUnit()">Switch to ${isCelsius ? "°F" : "°C"}</button>
    <button onclick="addFavorite('${data.name}')">⭐ Save to Favorites</button>
    <img src="http://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png">
  `;
}


async function getForecast(lat, lon) {
  try {
    const res = await fetch(
      `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=metric&appid=1ae11b5a6bf7a1695cc0e6f1168059b5`
    );
    const data = await res.json();

    forecastDiv.innerHTML = "<h3>5-Day Forecast</h3>";
    const dailyData = {};

    
    data.list.forEach((item) => {
      const date = item.dt_txt.split(" ")[0];
      if (!dailyData[date]) {
        dailyData[date] = item;
      }
    });

   
    const dates = Object.keys(dailyData).slice(0, 5);
    dates.forEach((date) => {
      const day = dailyData[date];
      forecastDiv.innerHTML += `
        <div class="day">
          <p>${new Date(date).toDateString()}</p>
          <p>Temp: ${convertTemp(day.main.temp)}</p>
          <p>${day.weather[0].description}</p>
          <img src="http://openweathermap.org/img/wn/${day.weather[0].icon}.png">
        </div>
      `;
    });
  } catch (error) {
    forecastDiv.innerHTML = `<p>Error loading forecast</p>`;
  }
}


function toggleUnit() {
  isCelsius = !isCelsius;
  const city = cityInput.value.trim();
  if (city) {
    getWeather(city);
  } else if (favorites.length > 0) {
    displayFavorites();
  }
}


function addFavorite(city) {
  if (!favorites.includes(city)) {
    favorites.push(city);
    localStorage.setItem("favorites", JSON.stringify(favorites));
    displayFavorites();
  }
}


function removeFavorite(city) {
  favorites = favorites.filter((c) => c !== city);
  localStorage.setItem("favorites", JSON.stringify(favorites));
  displayFavorites();
}


async function displayFavorites() {
  const favSection = document.getElementById("favorites");
  favSection.innerHTML = "<h3>⭐ Favorite Cities</h3>";

  for (let city of favorites) {
    try {
      const res = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${apiKey}`
      );
      const data = await res.json();

      favSection.innerHTML += `
        <div class="fav-card">
          <h4>${data.name}</h4>
          <p>${convertTemp(data.main.temp)}</p>
          <p>${data.weather[0].description}</p>
          <img src="http://openweathermap.org/img/wn/${data.weather[0].icon}.png">
          <button onclick="removeFavorite('${data.name}')">❌ Remove</button>
        </div>
      `;
    } catch (err) {
      favSection.innerHTML += `<p>Could not load ${city}</p>`;
    }
  }
}


function updateClock() {
  const now = new Date();
  document.querySelector("h1").innerText =
    "Weather Dashboard | " + now.toLocaleString();
}
setInterval(updateClock, 1000);
updateClock();


document.addEventListener("DOMContentLoaded", displayFavorites);
