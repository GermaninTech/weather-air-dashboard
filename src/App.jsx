import { useEffect, useState } from "react";
import { getWeather, describeCode } from "./api.js";

const DEFAULT_CITY = {
  name: "Barcelona",
  country: "España",
  latitude: 41.3888,
  longitude: 2.159,
};

export default function App() {
  const [city] = useState(DEFAULT_CITY);
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    setError("");
    getWeather(city)
      .then(setWeather)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [city]);

  return (
    <main className="app">
      <h1>Tiempo y aire</h1>

      {loading && <p>Cargando datos de {city.name}…</p>}
      {error && <p className="error">{error}</p>}

      {weather && !loading && (
        <section className="hero">
          <p className="place">
            {city.name}, {city.country}
          </p>
          <p className="temp">{Math.round(weather.current.temperature_2m)}°</p>
          <p className="desc">{describeCode(weather.current.weather_code)}</p>
          <p className="facts">
            Sensación {Math.round(weather.current.apparent_temperature)}° ·
            Humedad {weather.current.relative_humidity_2m}% ·
            Viento {Math.round(weather.current.wind_speed_10m)} km/h
          </p>
        </section>
      )}
    </main>
  );
}