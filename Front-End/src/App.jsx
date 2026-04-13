import { useState } from "react";
import "./App.css";



function formatDate(dateStr) {
  const date = new Date(dateStr + "T12:00:00");
  return date.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
}

export default function App() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function fetchWeather() {
    if (!city.trim()) return;
    setLoading(true);
    setError("");
    setWeather(null);
    setForecast([]);

    try {
      const [weatherRes, forecastRes] = await Promise.all([
        fetch(`http://127.0.0.1:5000/weather?city=${city}`),
        fetch(`http://127.0.0.1:5000/forecast?city=${city}`)
      ]);

      const weatherData = await weatherRes.json();
      const forecastData = await forecastRes.json();

      if (!weatherRes.ok) throw new Error(weatherData.error);
      if (!forecastRes.ok) throw new Error(forecastData.error);

      setWeather(weatherData);
      setForecast(forecastData);
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  function handleEnterClick(e) {
    if (e.key === "Enter") fetchWeather();
  }

  return (
    <div className="app">
      <h1 className="title">Weather App</h1>

      <div className="search-bar">
        <input
          type="text"
          placeholder="Enter a city..."
          value={city}
          onChange={e => setCity(e.target.value)}
          onKeyDown={handleEnterClick}
        />
        <button onClick={fetchWeather}>Search</button>
      </div>

      {loading && <p className="status">Fetching weather...</p>}
      {error && <p className="status error">{error}</p>}

      {weather && (
        <div className="card">
          <div className="card-top">
            <div>
              <h2>{weather.city}, {weather.country}</h2>
              <p className="description">{weather.description}</p>
            </div>
          </div>
          <div className="stats">
            <div className="stat">
              <span className="label">Temperature</span>
              <span className="value">{Math.round(weather.temp)}°F</span>
            </div>
            <div className="stat">
              <span className="label">Feels like</span>
              <span className="value">{Math.round(weather.feels_like)}°F</span>
            </div>
            <div className="stat">
              <span className="label">Humidity</span>
              <span className="value">{weather.humidity}%</span>
            </div>
          </div>
        </div>
      )}

      {forecast.length > 0 && (
        <div className="forecast">
          <h3>5-Day Forecast</h3>
          <div className="forecast-grid">
            {forecast.map(day => (
              <div className="forecast-card" key={day.date}>
                <p className="forecast-date">{formatDate(day.date)}</p>
                <p className="forecast-temp">{Math.round(day.temp)}°F</p>
                <p className="forecast-desc">{day.description}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}