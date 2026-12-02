# Meridian Weather Intelligence

A responsive, modern Weather Intelligence web application built with **React**, **Vite**, **TypeScript**, and **Tailwind CSS**. It consumes public **Open-Meteo** REST APIs directly from the browser with zero private API keys or backend servers.

## Features

- **City Search & Quick Presets**: Search any city or region worldwide, automatically load the top match, or switch between up to 5 returned geocoding matches (`City, State/Region, Country`). Includes quick-select preset tabs (`Chennai`, `London`, `Tokyo`, `New York`, `Zurich`) and a `°C` / `°F` temperature unit toggle.
- **Current Weather Dashboard**: Displays location metadata (region, country, coordinates, local timezone), current temperature, apparent ("feels like") temperature, relative humidity (`%`), 10m wind speed (`km/h`), today's high/low span, and weather conditions mapped from WMO weather codes.
- **7-Day Forecast & Temperature Trend Visualization**:
  - Responsive 7-day forecast grid showing day of the week, weather icon/condition, precipitation probability (`%`), and normalized min–max thermal range bars.
  - Interactive SVG 7-day temperature trend chart comparing daily high and low curves with hover/focus/tap inspection across desktop and mobile viewports.
- **Smart Planning Recommendations**: Rule-based daily guidance derived dynamically from live atmospheric readings (such as umbrella advisories when precipitation probability exceeds 50%, hydration/sunscreen reminders above 32°C, wind-layer alerts above 25 km/h, thermal layering, and diurnal range tips).
- **Resilient Loading, Empty & Error States**: Displays loading indicators during API calls, a `"City not found. Please try another search."` empty state when geocoding returns no matches, and an error banner showing the exact request URL, underlying error message, retry button, and an opt-in offline sample fallback toggle if external APIs are blocked.

---

## API Integration

All requests are sent directly from the frontend as plain `GET` requests using `URLSearchParams` with no custom headers (avoiding unnecessary CORS preflight requests) and no API keys.

### 1. Open-Meteo Geocoding API

- **Endpoint**: `https://geocoding-api.open-meteo.com/v1/search`
- **Query Parameters**:
  - `name`: Encoded city or region search string
  - `count`: `5`
  - `language`: `en`
  - `format`: `json`

### 2. Open-Meteo Forecast API

- **Endpoint**: `https://api.open-meteo.com/v1/forecast`
- **Query Parameters**:
  - `latitude` & `longitude`: Coordinates from the selected geocoding result
  - `current`: `temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m`
  - `daily`: `weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max`
  - `timezone`: `auto`

---

## Local Setup

### Prerequisites

- **Node.js** 18+ (recommended 20 LTS or newer)
- **npm** 9+

### Installation & Development

1. Clone the repository and enter the project folder:
   ```bash
   git clone <your-github-repo-url>
   cd <repo-folder>
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the local Vite development server:
   ```bash
   npm run dev
   ```
4. Open the local URL shown in the terminal (by default `http://localhost:3000`).

### Production Build & Type Check

```bash
npm run lint
npm run build
```

The production static bundle is output to `dist/`.

---

## Deployment: Google AI Studio to GitHub & Cloudflare Pages

Follow these steps to push the project from Google AI Studio to GitHub and deploy it as a static site on Cloudflare Pages:

### Step 1: Connect Google AI Studio to GitHub

1. In Google AI Studio, open the project workspace and click the **Save to GitHub** / **GitHub** integration button in the top toolbar.
2. Authorize your GitHub account if prompted.
3. Choose an existing repository or create a new repository (for example, `meridian-weather-intelligence`), then commit and push the project files (`index.html`, `package.json`, `vite.config.ts`, `src/`, and `README.md`).

### Step 2: Deploy to Cloudflare Pages

1. Log in to the [Cloudflare Dashboard](https://dash.cloudflare.com/) and navigate to **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
2. Select your GitHub account and choose the repository you pushed from Google AI Studio.
3. Configure the build settings:
   - **Production branch**: `main` (or your repository's default branch)
   - **Framework preset**: `Vite` (or `None`)
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
4. Leave environment variables empty (no API keys or secrets are required).
5. Click **Save and Deploy**. Cloudflare Pages will install dependencies, run `npm run build`, publish the contents of `dist/`, and automatically redeploy on future pushes to your GitHub branch.

---

Weather data powered by [Open-Meteo Public API](https://open-meteo.com/).
