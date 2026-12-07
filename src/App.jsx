import { useEffect, useState } from "react";
import { searchCity, getWeather, describeCode } from "./api.js";

const DEFAULT_CITY = {
  name: "Barcelona",
  country: "España",
  latitude: 41.3888,
  longitude: 2.159,
};

export default function App() {
  const [city, setCity] = useState(DEFAULT_CITY);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");
    getWeather(city)
      .then((data) => {
        if (!cancelled) setWeather(data);
      })
      .catch((e) => {
        if (!cancelled) setError(e.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [city]);

  async function onSearch(e) {
    e.preventDefault();
    if (!query.trim()) return;
    try {
      const found = await searchCity(query.trim());
      setResults(found);
      setError(found.length === 0 ? "No encontramos esa ciudad. Prueba con otro nombre." : "");
    } catch (err) {
      setError(err.message);
    }
  }

  function pick(c) {
    setCity(c);
    setResults([]);
    setQuery("");
  }

  return (
    <main className="app">
      <header className="top">
        <h1>Tiempo y aire</h1>
        <form onSubmit={onSearch} className="search">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Busca una ciudad"
            aria-label="Buscar ciudad"
          />
          <button type="submit">Buscar</button>
        </form>
      </header>

      {results.length > 0 && (
        <ul className="results">
          {results.map((r, i) => (
            <li key={i}>
              <button onClick={() => pick(r)}>
                {r.name}
                <span>{[r.admin, r.country].filter(Boolean).join(", ")}</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {loading && <p>Cargando datos de {city.name}…</p>}
      {error && <p className="error">{error}</p>}

      {weather && !loading && (
        <section className="hero">
          <p className="place">
            {city.name}
            {city.country ? `, ${city.country}` : ""}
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