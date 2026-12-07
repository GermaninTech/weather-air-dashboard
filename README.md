# Tiempo y aire

Panel web que muestra el tiempo actual, la previsión a 48 horas y 7 días, y la calidad del aire de cualquier ciudad del mundo.

**Demo:** _pega aquí el enlace de Vercel_

![Captura](docs/captura.png)

## Qué hace
- Búsqueda de ciudades con geocodificación
- Temperatura, sensación térmica, humedad y viento en tiempo real
- Gráfico de temperatura de las próximas 48 horas
- Previsión de 7 días con probabilidad de lluvia
- Índice europeo de calidad del aire y contaminantes (PM2.5, PM10, ozono, NO₂)
- Diseño responsive y modo oscuro automático

## Tecnologías
React 18, Vite, Recharts y la API gratuita de [Open-Meteo](https://open-meteo.com/) (sin clave).

## Cómo ejecutarlo
    git clone https://github.com/TU_USUARIO/weather-air-dashboard.git
    cd weather-air-dashboard
    npm install
    npm run dev

## Licencia
MIT