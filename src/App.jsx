import { useEffect, useState } from "react";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { searchCity, getWeather, getAir, describeCode, describeAqi } from "./api.js";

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
  const [air, setAir] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

    useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");
    Promise.all([getWeather(city), getAir(city)])
      .then(([w, a]) => {
        if (cancelled) return;
        setWeather(w);
        setAir(a);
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

    // Convierte las 48 primeras horas en datos que entiende el gráfico
  const hourly = weather
    ? weather.hourly.time.slice(0, 48).map((t, i) => ({
        hora: new Date(t).toLocaleTimeString("es", { hour: "2-digit", minute: "2-digit" }),
        temp: weather.hourly.temperature_2m[i],
      }))
    : [];
  const aqi = air?.current?.european_aqi;
  const aqiInfo = describeAqi(aqi);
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
        <>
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

          <section className="panel">
            <h2>Próximas 48 horas</h2>
            <div className="chart">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={hourly}>
                  <defs>
                    <linearGradient id="t" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#0e7c86" stopOpacity={0.35} />
                      <stop offset="100%" stopColor="#0e7c86" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="hora" interval={7} tick={{ fontSize: 12 }} />
                  <YAxis unit="°" width={40} tick={{ fontSize: 12 }} />
                  <Tooltip formatter={(v) => [`${v}°`, "Temperatura"]} />
                  <Area
                    type="monotone"
                    dataKey="temp"
                    stroke="#0e7c86"
                    strokeWidth={2}
                    fill="url(#t)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </section>
                    <div className="two">
            <section className="panel">
              <h2>Calidad del aire</h2>
              <p className="aqi" style={{ color: aqiInfo.color }}>
                {aqi ?? "–"} <span>{aqiInfo.label}</span>
              </p>
              <dl className="pollutants">
                <div>
                  <dt>PM2.5</dt>
                  <dd>{air?.current?.pm2_5 ?? "–"} µg/m³</dd>
                </div>
                <div>
                  <dt>PM10</dt>
                  <dd>{air?.current?.pm10 ?? "–"} µg/m³</dd>
                </div>
                <div>
                  <dt>Ozono</dt>
                  <dd>{air?.current?.ozone ?? "–"} µg/m³</dd>
                </div>
                <div>
                  <dt>NO₂</dt>
                  <dd>{air?.current?.nitrogen_dioxide ?? "–"} µg/m³</dd>
                </div>
              </dl>
            </section>

            <section className="panel">
              <h2>Próximos 7 días</h2>
              <ul className="days">
                {weather.daily.time.map((d, i) => (
                  <li key={d}>
                    <span>
                      {new Date(d).toLocaleDateString("es", { weekday: "short", day: "numeric" })}
                    </span>
                    <span className="muted">{describeCode(weather.daily.weather_code[i])}</span>
                    <span>{weather.daily.precipitation_probability_max[i] ?? 0}%</span>
                    <strong>
                      {Math.round(weather.daily.temperature_2m_max[i])}° /{" "}
                      {Math.round(weather.daily.temperature_2m_min[i])}°
                    </strong>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </>
      )}
        <footer>
        Datos de <a href="https://open-meteo.com/">Open-Meteo</a>
      </footer>
    </main>
  );
}