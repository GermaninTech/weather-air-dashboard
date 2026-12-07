// Open-Meteo: gratis y sin clave de API.
const GEO = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST = "https://api.open-meteo.com/v1/forecast";
const AIR = "https://air-quality-api.open-meteo.com/v1/air-quality";

async function getJSON(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Error ${res.status} al consultar el servicio`);
  return res.json();
}

// Convierte un nombre de ciudad en coordenadas
export async function searchCity(name) {
  const data = await getJSON(`${GEO}?name=${encodeURIComponent(name)}&count=5&language=es`);
  return (data.results || []).map((r) => ({
    name: r.name,
    country: r.country,
    admin: r.admin1,
    latitude: r.latitude,
    longitude: r.longitude,
  }));
}

// Tiempo actual, temperatura por horas y previsión de 7 días
export async function getWeather({ latitude, longitude }) {
  const q =
    `latitude=${latitude}&longitude=${longitude}&timezone=auto&forecast_days=7` +
    `&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code` +
    `&hourly=temperature_2m` +
    `&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,weather_code`;
  return getJSON(`${FORECAST}?${q}`);
}

// Calidad del aire actual
export async function getAir({ latitude, longitude }) {
  const q =
    `latitude=${latitude}&longitude=${longitude}&timezone=auto` +
    `&current=european_aqi,pm10,pm2_5,ozone,nitrogen_dioxide`;
  return getJSON(`${AIR}?${q}`);
}

// Códigos WMO simplificados
export function describeCode(code) {
  if (code === 0) return "Despejado";
  if (code <= 3) return "Nuboso";
  if (code <= 48) return "Niebla";
  if (code <= 57) return "Llovizna";
  if (code <= 67) return "Lluvia";
  if (code <= 77) return "Nieve";
  if (code <= 82) return "Chubascos";
  if (code <= 86) return "Nevadas";
  return "Tormenta";
}

// Escala del índice europeo de calidad del aire
export function describeAqi(aqi) {
  if (aqi == null) return { label: "Sin datos", color: "#8896a3" };
  if (aqi <= 20) return { label: "Muy buena", color: "#1b998b" };
  if (aqi <= 40) return { label: "Buena", color: "#5aa469" };
  if (aqi <= 60) return { label: "Moderada", color: "#e0a800" };
  if (aqi <= 80) return { label: "Mala", color: "#e4572e" };
  if (aqi <= 100) return { label: "Muy mala", color: "#b5233a" };
  return { label: "Extremadamente mala", color: "#6b1d5c" };
}