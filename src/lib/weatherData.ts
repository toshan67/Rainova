export type Condition =
  | "sunny"
  | "cloudy"
  | "partly-cloudy"
  | "rain"
  | "thunderstorm"
  | "snow"
  | "fog"
  | "clear-night";

export interface PlaceResult {
  id: string;
  name: string;
  fullName: string;
  country: string;
  lat: number;
  lon: number;
  type: string;
}

export interface HourlyPoint {
  time: string;
  hour: string;
  temp: number;
  apparentTemp: number;
  precipProb: number;
  precipAmount: number;
  wind: number;
  windGust: number;
  humidity: number;
  dewPoint: number;
  cloud: number;
  cloudLow: number;
  cloudMid: number;
  cloudHigh: number;
  visibility: number;
  uv: number;
  code: number;
  condition: Condition;
  isDay: boolean;
}

export interface DailyPoint {
  date: string;
  dayName: string;
  high: number;
  low: number;
  apparentHigh: number;
  apparentLow: number;
  precipProb: number;
  precipSum: number;
  precipHours: number;
  wind: number;
  windGust: number;
  humidity: number;
  sunrise: string;
  sunset: string;
  daylightHours: number;
  moonPhase: number;
  code: number;
  condition: Condition;
}

export interface AirQuality {
  available: boolean;
  europeanAqi: number | null;
  usAqi: number | null;
  pm10: number | null;
  pm25: number | null;
  ozone: number | null;
  no2: number | null;
  so2: number | null;
  co: number | null;
  label: string;
}

export interface WeatherSnapshot {
  available: boolean;
  city: string;
  country: string;
  lat: number;
  lon: number;
  timezone: string;
  utcOffsetSeconds: number;
  condition: Condition;
  description: string;
  temp: number;
  feelsLike: number;
  humidity: number;
  dewPoint: number;
  wind: number;
  windGust: number;
  windDir: number;
  windDirText: string;
  pressure: number;
  visibility: number;
  uv: number;
  cloud: number;
  cloudLow: number;
  cloudMid: number;
  cloudHigh: number;
  precipProb: number;
  precipAmount: number;
  aqi: number;
  aqiLabel: string;
  airQuality: AirQuality;
  sunrise: string;
  sunset: string;
  isNight: boolean;
  hourly: HourlyPoint[];
  daily: DailyPoint[];
  provider: string;
  updatedAt: string;
  updatedAtMs: number;
  confidence: number;
  station: string;
}

interface WmoInfo {
  condition: Condition;
  day: string;
  night: string;
}

const WMO: Record<number, WmoInfo> = {
  0: { condition: "sunny", day: "Clear sky", night: "Clear sky" },
  1: { condition: "sunny", day: "Mainly clear", night: "Mainly clear" },
  2: { condition: "partly-cloudy", day: "Partly cloudy", night: "Partly cloudy" },
  3: { condition: "cloudy", day: "Overcast", night: "Overcast" },
  45: { condition: "fog", day: "Fog", night: "Fog" },
  48: { condition: "fog", day: "Depositing rime fog", night: "Depositing rime fog" },
  51: { condition: "rain", day: "Light drizzle", night: "Light drizzle" },
  53: { condition: "rain", day: "Moderate drizzle", night: "Moderate drizzle" },
  55: { condition: "rain", day: "Dense drizzle", night: "Dense drizzle" },
  56: { condition: "rain", day: "Light freezing drizzle", night: "Light freezing drizzle" },
  57: { condition: "rain", day: "Dense freezing drizzle", night: "Dense freezing drizzle" },
  61: { condition: "rain", day: "Slight rain", night: "Slight rain" },
  63: { condition: "rain", day: "Moderate rain", night: "Moderate rain" },
  65: { condition: "rain", day: "Heavy rain", night: "Heavy rain" },
  66: { condition: "rain", day: "Light freezing rain", night: "Light freezing rain" },
  67: { condition: "rain", day: "Heavy freezing rain", night: "Heavy freezing rain" },
  71: { condition: "snow", day: "Slight snow fall", night: "Slight snow fall" },
  73: { condition: "snow", day: "Moderate snow fall", night: "Moderate snow fall" },
  75: { condition: "snow", day: "Heavy snow fall", night: "Heavy snow fall" },
  77: { condition: "snow", day: "Snow grains", night: "Snow grains" },
  80: { condition: "rain", day: "Slight rain showers", night: "Slight rain showers" },
  81: { condition: "rain", day: "Moderate rain showers", night: "Moderate rain showers" },
  82: { condition: "rain", day: "Violent rain showers", night: "Violent rain showers" },
  85: { condition: "snow", day: "Slight snow showers", night: "Slight snow showers" },
  86: { condition: "snow", day: "Heavy snow showers", night: "Heavy snow showers" },
  95: { condition: "thunderstorm", day: "Thunderstorm", night: "Thunderstorm" },
  96: { condition: "thunderstorm", day: "Thunderstorm with slight hail", night: "Thunderstorm with slight hail" },
  99: { condition: "thunderstorm", day: "Thunderstorm with heavy hail", night: "Thunderstorm with heavy hail" },
};

function wmoCondition(code: number, isNight: boolean): Condition {
  const info = WMO[code] ?? WMO[3];
  if (isNight && (info.condition === "sunny" || info.condition === "partly-cloudy")) {
    return "clear-night";
  }
  return info.condition;
}

function wmoDescription(code: number, isNight: boolean): string {
  const info = WMO[code] ?? WMO[3];
  return isNight && (info.condition === "sunny" || info.condition === "partly-cloudy")
    ? info.night
    : info.day;
}

function dirText(deg: number): string {
  const dirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  return dirs[Math.round(deg / 45) % 8];
}

function aqiLabelFromEaqi(v: number | null): string {
  if (v === null) return "Unknown";
  if (v <= 20) return "Good";
  if (v <= 40) return "Fair";
  if (v <= 60) return "Moderate";
  if (v <= 80) return "Poor";
  if (v <= 100) return "Very poor";
  return "Extremely poor";
}

function fmtTimeLocal(localIso: string): string {
  const [datePart, timePart] = localIso.split("T");
  if (!timePart) return localIso;
  const [h, m] = timePart.split(":");
  const hh = parseInt(h, 10);
  const mm = m ?? "00";
  const ampm = hh >= 12 ? "PM" : "AM";
  const h12 = hh % 12 === 0 ? 12 : hh % 12;
  return `${h12}:${mm} ${ampm}`;
}

function fmtHourLocal(localIso: string): string {
  const timePart = localIso.split("T")[1] ?? "00:00";
  const [h] = timePart.split(":");
  const hh = parseInt(h, 10);
  const ampm = hh >= 12 ? "PM" : "AM";
  const h12 = hh % 12 === 0 ? 12 : hh % 12;
  return `${h12} ${ampm}`;
}

function fmtDayLocal(localIso: string): string {
  const datePart = localIso.split("T")[0];
  const d = new Date(`${datePart}T00:00:00`);
  return d.toLocaleDateString([], { weekday: "short" });
}

export async function searchPlaces(q: string): Promise<PlaceResult[]> {
  const trimmed = q.trim();
  if (trimmed.length < 2) return [];

  const coordMatch = trimmed.match(/^(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)$/);
  if (coordMatch) {
    const lat = parseFloat(coordMatch[1]);
    const lon = parseFloat(coordMatch[2]);
    if (Math.abs(lat) <= 90 && Math.abs(lon) <= 180) {
      return [
        {
          id: `coord-${lat.toFixed(3)}-${lon.toFixed(3)}`,
          name: `${lat.toFixed(2)}, ${lon.toFixed(2)}`,
          fullName: `Coordinates ${lat.toFixed(2)}, ${lon.toFixed(2)}`,
          country: "",
          lat,
          lon,
          type: "coordinates",
        },
      ];
    }
  }

  const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
    trimmed
  )}&limit=8&addressdetails=1`;
  const res = await fetch(url, { headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error("Search failed");
  const data = (await res.json()) as Array<{
    place_id: number;
    lat: string;
    lon: string;
    display_name: string;
    name?: string;
    type?: string;
    address?: { country?: string };
  }>;

  return data.map((d) => {
    const parts = d.display_name.split(",");
    const name = (d.name || parts[0] || "").trim();
    const country = d.address?.country || parts[parts.length - 1]?.trim() || "";
    return {
      id: `place-${d.place_id}`,
      name,
      fullName: d.display_name,
      country,
      lat: parseFloat(d.lat),
      lon: parseFloat(d.lon),
      type: d.type || "place",
    };
  });
}

interface OpenMeteoResponse {
  timezone: string;
  utc_offset_seconds: number;
  current: {
    time: string;
    temperature_2m: number;
    relative_humidity_2m: number;
    apparent_temperature: number;
    is_day: number;
    weather_code: number;
    wind_speed_10m: number;
    wind_direction_10m: number;
    wind_gusts_10m: number;
    pressure_msl: number;
    surface_pressure: number;
    cloud_cover: number;
    dew_point_2m: number;
    precipitation: number;
  };
  hourly: {
    time: string[];
    temperature_2m: number[];
    apparent_temperature: number[];
    precipitation_probability: number[];
    precipitation: number[];
    weather_code: number[];
    wind_speed_10m: number[];
    wind_gusts_10m: number[];
    relative_humidity_2m: number[];
    dew_point_2m: number[];
    visibility: number[];
    uv_index: number[];
    cloud_cover: number[];
    cloud_cover_low: number[];
    cloud_cover_mid: number[];
    cloud_cover_high: number[];
    is_day: number[];
  };
  daily: {
    time: string[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    apparent_temperature_max: number[];
    apparent_temperature_min: number[];
    precipitation_probability_max: number[];
    precipitation_sum: number[];
    precipitation_hours: number[];
    wind_speed_10m_max: number[];
    wind_gusts_10m_max: number[];
    relative_humidity_2m_max: number[];
    sunrise: string[];
    sunset: string[];
    daylight_duration: number[];
  };
}

interface AirQualityResponse {
  current: {
    european_aqi: number | null;
    us_aqi: number | null;
    pm10: number | null;
    pm2_5: number | null;
    ozone: number | null;
    nitrogen_dioxide: number | null;
    sulphur_dioxide: number | null;
    carbon_monoxide: number | null;
  };
}

async function fetchAirQuality(lat: number, lon: number): Promise<AirQuality> {
  const params = new URLSearchParams({
    latitude: lat.toFixed(4),
    longitude: lon.toFixed(4),
    current:
      "european_aqi,us_aqi,pm10,pm2_5,ozone,nitrogen_dioxide,sulphur_dioxide,carbon_monoxide",
    timezone: "auto",
  });
  const url = `https://air-quality-api.open-meteo.com/v1/air-quality?${params.toString()}`;
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error("AQ fetch failed");
    const d = (await res.json()) as AirQualityResponse;
    const c = d.current;
    return {
      available: true,
      europeanAqi: c.european_aqi ?? null,
      usAqi: c.us_aqi ?? null,
      pm10: c.pm10 ?? null,
      pm25: c.pm2_5 ?? null,
      ozone: c.ozone ?? null,
      no2: c.nitrogen_dioxide ?? null,
      so2: c.sulphur_dioxide ?? null,
      co: c.carbon_monoxide ?? null,
      label: aqiLabelFromEaqi(c.european_aqi ?? c.us_aqi ?? null),
    };
  } catch {
    return {
      available: false,
      europeanAqi: null,
      usAqi: null,
      pm10: null,
      pm25: null,
      ozone: null,
      no2: null,
      so2: null,
      co: null,
      label: "Unavailable",
    };
  }
}

export async function fetchWeather(place: PlaceResult): Promise<WeatherSnapshot> {
  const { lat, lon } = place;

  const params = new URLSearchParams({
    latitude: lat.toFixed(4),
    longitude: lon.toFixed(4),
    current:
      "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m,wind_direction_10m,wind_gusts_10m,pressure_msl,surface_pressure,cloud_cover,dew_point_2m,precipitation",
    hourly:
      "temperature_2m,apparent_temperature,precipitation_probability,precipitation,weather_code,wind_speed_10m,wind_gusts_10m,relative_humidity_2m,dew_point_2m,visibility,uv_index,cloud_cover,cloud_cover_low,cloud_cover_mid,cloud_cover_high,is_day",
    daily:
      "weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,precipitation_probability_max,precipitation_sum,precipitation_hours,wind_speed_10m_max,wind_gusts_10m_max,relative_humidity_2m_max,sunrise,sunset,daylight_duration",
    timezone: "auto",
    forecast_days: "15",
    wind_speed_unit: "kmh",
    temperature_unit: "celsius",
    precipitation_unit: "mm",
  });

  const url = `https://api.open-meteo.com/v1/forecast?${params.toString()}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Weather fetch failed (${res.status})`);
  const d = (await res.json()) as OpenMeteoResponse;

  const cur = d.current;
  const hr = d.hourly;
  const dy = d.daily;
  const isDay = cur.is_day === 1;
  const isNight = !isDay;
  const code = cur.weather_code;
  const condition = wmoCondition(code, isNight);
  const description = wmoDescription(code, isNight);

  const currentHourLocal = cur.time.split("T")[1]?.slice(0, 5) ?? "00:00";
  const currentHourIdx = Math.max(
    0,
    hr.time.findIndex((t) => (t.split("T")[1]?.slice(0, 5) ?? "") === currentHourLocal)
  );

  const hourly: HourlyPoint[] = [];
  for (let i = currentHourIdx; i < hr.time.length && hourly.length < 24; i++) {
    const t = hr.time[i];
    const hourPart = t.split("T")[1] ?? "00:00";
    const hVal = parseInt(hourPart.slice(0, 2), 10);
    const dayFlag = hr.is_day[i] === 1;
    hourly.push({
      time: t,
      hour: fmtHourLocal(t),
      temp: Math.round(hr.temperature_2m[i]),
      apparentTemp: Math.round(hr.apparent_temperature[i]),
      precipProb: hr.precipitation_probability[i] ?? 0,
      precipAmount: hr.precipitation[i] ?? 0,
      wind: Math.round(hr.wind_speed_10m[i]),
      windGust: Math.round(hr.wind_gusts_10m[i]),
      humidity: hr.relative_humidity_2m[i],
      dewPoint: Math.round(hr.dew_point_2m[i]),
      cloud: hr.cloud_cover[i],
      cloudLow: hr.cloud_cover_low[i],
      cloudMid: hr.cloud_cover_mid[i],
      cloudHigh: hr.cloud_cover_high[i],
      visibility: hr.visibility[i] ? Math.round(hr.visibility[i] / 1000) : 0,
      uv: hr.uv_index[i] ?? 0,
      code: hr.weather_code[i],
      condition: wmoCondition(hr.weather_code[i], !dayFlag),
      isDay: dayFlag,
    });
  }

  const daily: DailyPoint[] = [];
  for (let i = 0; i < dy.time.length; i++) {
    daily.push({
      date: dy.time[i],
      dayName: i === 0 ? "Today" : i === 1 ? "Tomorrow" : fmtDayLocal(dy.time[i]),
      high: Math.round(dy.temperature_2m_max[i]),
      low: Math.round(dy.temperature_2m_min[i]),
      apparentHigh: Math.round(dy.apparent_temperature_max[i]),
      apparentLow: Math.round(dy.apparent_temperature_min[i]),
      precipProb: dy.precipitation_probability_max?.[i] ?? 0,
      precipSum: dy.precipitation_sum?.[i] ?? 0,
      precipHours: dy.precipitation_hours?.[i] ?? 0,
      wind: Math.round(dy.wind_speed_10m_max[i]),
      windGust: Math.round(dy.wind_gusts_10m_max?.[i] ?? 0),
      humidity: dy.relative_humidity_2m_max?.[i] ?? 0,
      sunrise: fmtTimeLocal(dy.sunrise[i]),
      sunset: fmtTimeLocal(dy.sunset[i]),
      daylightHours: Math.round((dy.daylight_duration?.[i] ?? 0) / 60),
      moonPhase: (i / 29.5) % 1,
      code: dy.weather_code[i],
      condition: wmoCondition(dy.weather_code[i], false),
    });
  }

  const airQuality = await fetchAirQuality(lat, lon);
  const aqiValue = airQuality.europeanAqi ?? airQuality.usAqi ?? 0;

  const visibilityNow = hr.visibility[currentHourIdx]
    ? Math.round(hr.visibility[currentHourIdx] / 1000)
    : 0;
  const uvNow = hr.uv_index[currentHourIdx] ?? 0;

  const expectedVars = 14;
  const gotVars = [
    cur.temperature_2m,
    cur.relative_humidity_2m,
    cur.apparent_temperature,
    cur.wind_speed_10m,
    cur.wind_direction_10m,
    cur.pressure_msl,
    cur.cloud_cover,
    cur.dew_point_2m,
    hr.visibility[currentHourIdx],
    hr.uv_index[currentHourIdx],
    dy.sunrise[0],
    dy.sunset[0],
    airQuality.europeanAqi,
    airQuality.pm25,
  ].filter((v) => v !== null && v !== undefined && !Number.isNaN(v)).length;
  const confidence = Math.min(99, Math.round((gotVars / expectedVars) * 100));

  const now = new Date();
  const station = `Open-Meteo · ${d.timezone} · ${lat.toFixed(2)}°N ${lon.toFixed(2)}°E`;

  return {
    available: true,
    city: place.name,
    country: place.country,
    lat,
    lon,
    timezone: d.timezone,
    utcOffsetSeconds: d.utc_offset_seconds,
    condition,
    description,
    temp: Math.round(cur.temperature_2m),
    feelsLike: Math.round(cur.apparent_temperature),
    humidity: cur.relative_humidity_2m,
    dewPoint: Math.round(cur.dew_point_2m),
    wind: Math.round(cur.wind_speed_10m),
    windGust: Math.round(cur.wind_gusts_10m),
    windDir: cur.wind_direction_10m,
    windDirText: dirText(cur.wind_direction_10m),
    pressure: Math.round(cur.pressure_msl),
    visibility: visibilityNow,
    uv: Math.round(uvNow),
    cloud: cur.cloud_cover,
    cloudLow: hr.cloud_cover_low[currentHourIdx] ?? 0,
    cloudMid: hr.cloud_cover_mid[currentHourIdx] ?? 0,
    cloudHigh: hr.cloud_cover_high[currentHourIdx] ?? 0,
    precipProb: hourly[0]?.precipProb ?? 0,
    precipAmount: cur.precipitation ?? 0,
    aqi: aqiValue,
    aqiLabel: airQuality.label,
    airQuality,
    sunrise: fmtTimeLocal(dy.sunrise[0]),
    sunset: fmtTimeLocal(dy.sunset[0]),
    isNight,
    hourly,
    daily,
    provider: "Open-Meteo",
    updatedAt: now.toLocaleString(),
    updatedAtMs: now.getTime(),
    confidence,
    station,
  };
}