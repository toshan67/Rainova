import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Sun,
  Cloud,
  CloudRain,
  CloudLightning,
  CloudSnow,
  CloudFog,
  Moon,
  CloudSun,
  Droplets,
  Wind,
  Gauge,
  Eye,
  Sunrise,
  Sunset,
  Compass,
  CloudDrizzle,
  Thermometer,
} from "lucide-react";
import type { WeatherSnapshot, Condition } from "@/lib/weatherData";

function condIcon(c: Condition, className?: string) {
  const cls = className ?? "h-7 w-7";
  switch (c) {
    case "sunny":
      return <Sun className={cls} />;
    case "partly-cloudy":
      return <CloudSun className={cls} />;
    case "cloudy":
      return <Cloud className={cls} />;
    case "rain":
      return <CloudRain className={cls} />;
    case "thunderstorm":
      return <CloudLightning className={cls} />;
    case "snow":
      return <CloudSnow className={cls} />;
    case "fog":
      return <CloudFog className={cls} />;
    case "clear-night":
      return <Moon className={cls} />;
    default:
      return <Cloud className={cls} />;
  }
}

interface MetricProps {
  icon: React.ReactNode;
  title: string;
  value: string;
  sub?: string;
  description: string;
  progress: number;
  color: string;
  delay: number;
}

function Metric({ icon, title, value, sub, description, progress, color, delay }: MetricProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay, ease: "easeOut" }}
      whileHover={{ y: -2, transition: { duration: 0.15 } }}
      className="group relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-white/10 to-white/5 p-4 shadow-lg shadow-black/10 backdrop-blur-xl transition-all hover:border-white/20 hover:shadow-xl hover:shadow-black/20"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
            style={{ background: `${color}22`, color }}
          >
            {icon}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium uppercase tracking-wide text-cyan-100/60">{title}</p>
            <p className="text-lg font-bold leading-tight text-white">{value}</p>
          </div>
        </div>
        {sub && (
          <span className="shrink-0 rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-cyan-100/70">
            {sub}
          </span>
        )}
      </div>

      <p className="mt-2 text-[11px] leading-relaxed text-cyan-100/45">{description}</p>

      <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
          transition={{ duration: 0.8, delay: delay + 0.2, ease: "easeOut" }}
          className="h-full rounded-full"
          style={{ background: color }}
        />
      </div>
    </motion.div>
  );
}

interface CurrentWeatherProps {
  weather: WeatherSnapshot;
  unit: "C" | "F";
}

function CurrentWeather({ weather, unit }: CurrentWeatherProps) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const dateStr = now.toLocaleDateString([], {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const timeStr = now.toLocaleTimeString([], { hour: "numeric", minute: "2-digit", second: "2-digit" });

  const uvValue = weather.uv;
  const uvColor = uvValue <= 2 ? "#4ade80" : uvValue <= 5 ? "#facc15" : uvValue <= 7 ? "#fb923c" : "#ef4444";
  const aqiValue = weather.aqi;
  const aqiColor =
    aqiValue <= 20 ? "#4ade80" : aqiValue <= 40 ? "#a3e635" : aqiValue <= 60 ? "#facc15" : aqiValue <= 80 ? "#fb923c" : "#ef4444";

  const tempDisplay = unit === "F" ? Math.round((weather.temp * 9) / 5 + 32) : weather.temp;
  const feelsDisplay = unit === "F" ? Math.round((weather.feelsLike * 9) / 5 + 32) : weather.feelsLike;
  const dewDisplay = unit === "F" ? Math.round((weather.dewPoint * 9) / 5 + 32) : weather.dewPoint;
  const windDisplay = unit === "F" ? Math.round((weather.wind * 0.621371) * 10) / 10 : weather.wind;
  const gustDisplay = unit === "F" ? Math.round((weather.windGust * 0.621371) * 10) / 10 : weather.windGust;
  const windUnit = unit === "F" ? "mph" : "km/h";

  return (
    <div className="relative overflow-hidden rounded-3xl border border-white/15 bg-gradient-to-br from-white/10 to-white/5 p-6 shadow-2xl shadow-black/20 backdrop-blur-xl sm:p-8">
      <div className="absolute right-5 top-5 flex items-center gap-1.5 rounded-full bg-emerald-400/15 px-3 py-1 text-[11px] font-medium text-emerald-200">
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-300" />
        Live · Open-Meteo
      </div>

      <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-cyan-100/80">
            <Compass className="h-4 w-4 shrink-0" />
            <span className="truncate text-sm font-medium">
              {weather.city}
              {weather.country ? `, ${weather.country}` : ""}
            </span>
          </div>
          <p className="mt-1 text-xs text-cyan-100/50">
            {dateStr} · <span className="tabular-nums">{timeStr}</span>
          </p>
          <p className="mt-0.5 text-[11px] text-cyan-100/40">
            {weather.timezone} · {weather.lat.toFixed(2)}°, {weather.lon.toFixed(2)}°
          </p>

          <div className="mt-5 flex items-end gap-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.4 }}
              className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-cyan-200"
            >
              {condIcon(weather.condition, "h-9 w-9")}
            </motion.div>
            <div>
              <div className="flex items-start">
                <span className="font-serif text-6xl font-bold leading-none text-white sm:text-7xl">
                  {tempDisplay}
                </span>
                <span className="mt-1 text-2xl font-semibold text-cyan-200">°{unit}</span>
              </div>
              <p className="mt-1 text-sm text-cyan-100/70">Feels like {feelsDisplay}°{unit}</p>
            </div>
          </div>

          <p className="mt-3 text-lg font-medium text-white">{weather.description}</p>
          <p className="text-xs text-cyan-100/50">
            Dew point {dewDisplay}°{unit} · Gusts {gustDisplay} {windUnit}
          </p>
        </div>

        <div className="grid w-full grid-cols-2 gap-3 lg:w-80 lg:grid-cols-2">
          <Metric
            icon={<Droplets className="h-4 w-4" />}
            title="Humidity"
            value={`${weather.humidity}%`}
            description={weather.humidity > 70 ? "High moisture in the air" : weather.humidity < 30 ? "Dry conditions" : "Comfortable level"}
            progress={weather.humidity}
            color="#38bdf8"
            delay={0}
          />
          <Metric
            icon={<Wind className="h-4 w-4" />}
            title="Wind"
            value={`${windDisplay} ${windUnit}`}
            sub={weather.windDirText}
            description={`Gusts up to ${gustDisplay} ${windUnit}`}
            progress={Math.min(100, (weather.wind / 60) * 100)}
            color="#818cf8"
            delay={0.05}
          />
          <Metric
            icon={<Gauge className="h-4 w-4" />}
            title="Pressure"
            value={`${weather.pressure} hPa`}
            description={weather.pressure > 1015 ? "High pressure, stable" : weather.pressure < 1005 ? "Low pressure, unsettled" : "Normal range"}
            progress={Math.min(100, Math.max(0, ((weather.pressure - 980) / 60) * 100))}
            color="#a78bfa"
            delay={0.1}
          />
          <Metric
            icon={<Eye className="h-4 w-4" />}
            title="Visibility"
            value={`${weather.visibility} km`}
            description={weather.visibility > 8 ? "Excellent visibility" : weather.visibility > 4 ? "Moderate visibility" : "Reduced visibility"}
            progress={Math.min(100, (weather.visibility / 20) * 100)}
            color="#22d3ee"
            delay={0.15}
          />
          <Metric
            icon={<Sun className="h-4 w-4" />}
            title="UV Index"
            value={`${uvValue}`}
            description={uvValue <= 2 ? "Low risk, no protection needed" : uvValue <= 5 ? "Moderate, use sunscreen" : uvValue <= 7 ? "High, protect your skin" : "Very high, avoid exposure"}
            progress={Math.min(100, (uvValue / 11) * 100)}
            color={uvColor}
            delay={0.2}
          />
          <Metric
            icon={<Cloud className="h-4 w-4" />}
            title="Cloud Cover"
            value={`${weather.cloud}%`}
            description={`Low ${weather.cloudLow}% · Mid ${weather.cloudMid}% · High ${weather.cloudHigh}%`}
            progress={weather.cloud}
            color="#94a3b8"
            delay={0.25}
          />
          <Metric
            icon={<CloudDrizzle className="h-4 w-4" />}
            title="Rain Chance"
            value={`${weather.precipProb}%`}
            sub={weather.precipAmount > 0 ? `${weather.precipAmount.toFixed(1)} mm` : undefined}
            description={weather.precipProb > 60 ? "Rain likely, carry umbrella" : weather.precipProb > 30 ? "Possible showers" : "Low chance of rain"}
            progress={weather.precipProb}
            color="#60a5fa"
            delay={0.3}
          />
          <Metric
            icon={<Thermometer className="h-4 w-4" />}
            title="Air Quality"
            value={weather.aqiLabel}
            sub={weather.airQuality.available ? `EAQI ${aqiValue}` : "N/A"}
            description={
              weather.airQuality.available
                ? `PM2.5 ${weather.airQuality.pm25?.toFixed(0) ?? "—"} µg/m³ · PM10 ${weather.airQuality.pm10?.toFixed(0) ?? "—"} µg/m³`
                : "Air quality data unavailable for this location"
            }
            progress={Math.min(100, (aqiValue / 100) * 100)}
            color={aqiColor}
            delay={0.35}
          />
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4 text-sm">
        <div className="flex items-center gap-2 text-amber-200">
          <Sunrise className="h-4 w-4 shrink-0" />
          <span className="font-medium">{weather.sunrise}</span>
        </div>
        <div className="flex items-center gap-2 text-indigo-200">
          <Sunset className="h-4 w-4 shrink-0" />
          <span className="font-medium">{weather.sunset}</span>
        </div>
      </div>
    </div>
  );
}

export default CurrentWeather;