export type GeoResult = {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
  admin1?: string;
  timezone?: string;
};

export type DailyForecast = {
  time: string[];
  weather_code: number[];
  temperature_2m_max: number[];
  temperature_2m_min: number[];
};

export type CurrentWeather = {
  time: string;
  temperature_2m: number;
  relative_humidity_2m: number;
  wind_speed_10m: number;
  weather_code: number;
};

export type ForecastResponse = {
  latitude: number;
  longitude: number;
  timezone: string;
  current: CurrentWeather;
  daily: DailyForecast;
};

const GEO_BASE = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_BASE = "https://api.open-meteo.com/v1/forecast";

function assertOk(res: Response) {
  if (!res.ok) throw new Error(`Request failed: ${res.status} ${res.statusText}`);
}

export async function searchCities(query: string, limit = 10): Promise<GeoResult[]> {
  const q = query.trim();
  if (!q) return [];
  const url = new URL(GEO_BASE);
  url.searchParams.set("name", q);
  url.searchParams.set("count", String(limit));
  url.searchParams.set("language", "en");
  url.searchParams.set("format", "json");

  const res = await fetch(url.toString());
  assertOk(res);
  const data: { results?: GeoResult[] } = await res.json();
  return data.results ?? [];
}

export async function getForecast(latitude: number, longitude: number): Promise<ForecastResponse> {
  const url = new URL(FORECAST_BASE);
  url.searchParams.set("latitude", String(latitude));
  url.searchParams.set("longitude", String(longitude));
  url.searchParams.set("current", "temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code");
  url.searchParams.set("daily", "weather_code,temperature_2m_max,temperature_2m_min");
  url.searchParams.set("timezone", "auto");

  const res = await fetch(url.toString());
  assertOk(res);
  return (await res.json()) as ForecastResponse;
}

export function formatPlaceLabel(place: Pick<GeoResult, "name" | "admin1" | "country">) {
  const parts = [place.name, place.admin1, place.country].filter(Boolean);
  return parts.join(", ");
}

// Open-Meteo weather code mapping (simplified).
export function describeWeatherCode(code: number): { label: string } {
  if (code === 0) return { label: "Clear" };
  if (code === 1 || code === 2) return { label: "Mostly clear" };
  if (code === 3) return { label: "Overcast" };
  if (code === 45 || code === 48) return { label: "Fog" };
  if (code === 51 || code === 53 || code === 55) return { label: "Drizzle" };
  if (code === 56 || code === 57) return { label: "Freezing drizzle" };
  if (code === 61 || code === 63 || code === 65) return { label: "Rain" };
  if (code === 66 || code === 67) return { label: "Freezing rain" };
  if (code === 71 || code === 73 || code === 75) return { label: "Snow" };
  if (code === 77) return { label: "Snow grains" };
  if (code === 80 || code === 81 || code === 82) return { label: "Rain showers" };
  if (code === 85 || code === 86) return { label: "Snow showers" };
  if (code === 95) return { label: "Thunderstorm" };
  if (code === 96 || code === 99) return { label: "Thunderstorm (hail)" };
  return { label: "Unknown" };
}

