import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import {
  Sun,
  Cloud,
  CloudRain,
  CloudLightning,
  CloudSnow,
  CloudFog,
  Moon,
  CloudSun,
  ChevronDown,
  Sunrise,
  Sunset,
  Droplets,
  Wind,
  Zap,
  Clock,
} from "lucide-react";
import type { WeatherSnapshot, Condition } from "@/lib/weatherData";

function condIcon(c: Condition, className?: string) {
  const cls = className ?? "h-6 w-6";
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

interface ForecastProps {
  weather: WeatherSnapshot;
  unit: "C" | "F";
}

function Forecast({ weather, unit }: ForecastProps) {
  const [expanded, setExpanded] = useState<number | null>(null);

  const hourlyData = weather.hourly.map((h) => ({
    time: h.hour,
    temp: unit === "F" ? Math.round((h.temp * 9) / 5 + 32) : h.temp,
    apparentTemp: unit === "F" ? Math.round((h.apparentTemp * 9) / 5 + 32) : h.apparentTemp,
    precipProb: h.precipProb,
    precipAmount: h.precipAmount,
    wind: h.wind,
    humidity: h.humidity,
    condition: h.condition,
  }));

  return (
    <div className="flex flex-col gap-6">
      <div className="rounded-3xl border border-white/15 bg-gradient-to-br from-white/10 to-white/5 p-5 shadow-xl shadow-black/20 backdrop-blur-xl sm:p-6">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="font-serif text-xl font-bold text-white">Next 24 Hours</h2>
            <p className="text-xs text-cyan-100/50">Hourly temperature & precipitation · Open-Meteo</p>
          </div>
          <div className="flex items-center gap-3 text-xs text-cyan-100/60">
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-cyan-400" /> Temp °{unit}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-blue-400" /> Rain %
            </span>
          </div>
        </div>

        <div className="h-48 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={hourlyData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="tempGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#22d3ee" stopOpacity={0.5} />
                  <stop offset="100%" stopColor="#22d3ee" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="rainGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#60a5fa" stopOpacity={0.4} />
                  <stop offset="100%" stopColor="#60a5fa" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
              <XAxis
                dataKey="time"
                tick={{ fill: "rgba(207,250,254,0.6)", fontSize: 11 }}
                tickLine={false}
                axisLine={false}
                interval={3}
              />
              <YAxis
                tick={{ fill: "rgba(207,250,254,0.6)", fontSize: 11 }}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                contentStyle={{
                  background: "rgba(15,23,42,0.9)",
                  border: "1px solid rgba(255,255,255,0.15)",
                  borderRadius: "12px",
                  backdropFilter: "blur(8px)",
                  color: "#fff",
                  fontSize: "12px",
                }}
                labelStyle={{ color: "rgba(207,250,254,0.8)" }}
                formatter={(value, name) => {
                  if (value === undefined) return ["", String(name)];
                  if (name === "temp") return [`${value}°${unit}`, "Temperature"];
                  if (name === "precipProb") return [`${value}%`, "Rain chance"];
                  return [String(value), String(name)];
                }}
              />
              <Area
                type="monotone"
                dataKey="temp"
                stroke="#22d3ee"
                strokeWidth={2}
                fill="url(#tempGrad)"
                dot={false}
              />
              <Area
                type="monotone"
                dataKey="precipProb"
                stroke="#60a5fa"
                strokeWidth={1.5}
                fill="url(#rainGrad)"
                dot={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="mt-4 flex gap-2 overflow-x-auto pb-2">
          {weather.hourly.slice(0, 24).map((h, i) => (
            <div
              key={i}
              className="flex min-w-16 flex-col items-center gap-1 rounded-2xl border border-white/10 bg-white/5 px-3 py-2.5"
            >
              <span className="text-[11px] font-medium text-cyan-100/60">{h.hour}</span>
              <div className="text-cyan-200">{condIcon(h.condition, "h-5 w-5")}</div>
              <span className="text-sm font-bold text-white">
                {unit === "F" ? Math.round((h.temp * 9) / 5 + 32) : h.temp}°
              </span>
              <span className="text-[10px] text-blue-300">{h.precipProb}%</span>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-3xl border border-white/15 bg-gradient-to-br from-white/10 to-white/5 p-5 shadow-xl shadow-black/20 backdrop-blur-xl sm:p-6">
        <div className="mb-4">
          <h2 className="font-serif text-xl font-bold text-white">15-Day Forecast</h2>
          <p className="text-xs text-cyan-100/50">Tap a day for details · Open-Meteo</p>
        </div>

        <div className="flex flex-col gap-2">
          {weather.daily.map((d, i) => {
            const isOpen = expanded === i;
            const high = unit === "F" ? Math.round((d.high * 9) / 5 + 32) : d.high;
            const low = unit === "F" ? Math.round((d.low * 9) / 5 + 32) : d.low;
            const appHigh = unit === "F" ? Math.round((d.apparentHigh * 9) / 5 + 32) : d.apparentHigh;
            const appLow = unit === "F" ? Math.round((d.apparentLow * 9) / 5 + 32) : d.apparentLow;
            const windDisplay = unit === "F" ? Math.round(d.wind * 0.621371) : d.wind;
            const windUnit = unit === "F" ? "mph" : "km/h";
            const range = d.high - d.low || 1;
            const lowPct = ((d.low - (weather.daily[0]?.low ?? 0)) / range) * 100;

            return (
              <div
                key={i}
                className="overflow-hidden rounded-2xl border border-white/10 bg-white/5 transition-colors hover:border-white/20"
              >
                <button
                  onClick={() => setExpanded(isOpen ? null : i)}
                  className="flex w-full items-center gap-3 px-4 py-3 text-left"
                >
                  <div className="w-20 shrink-0">
                    <p className="text-sm font-semibold text-white">{d.dayName}</p>
                    <p className="text-[11px] text-cyan-100/50">{d.date}</p>
                  </div>

                  <div className="shrink-0 text-cyan-200">{condIcon(d.condition, "h-7 w-7")}</div>

                  <div className="hidden flex-1 sm:block">
                    <div className="relative h-1.5 w-full rounded-full bg-white/10">
                      <div
                        className="absolute h-full rounded-full bg-gradient-to-r from-cyan-400 to-amber-300"
                        style={{
                          left: `${Math.max(0, Math.min(80, lowPct))}%`,
                          width: `${Math.min(100, Math.max(20, (range / 20) * 100))}%`,
                        }}
                      />
                    </div>
                  </div>

                  <div className="ml-auto flex items-center gap-3">
                    <span className="flex items-center gap-1 text-xs text-blue-300">
                      <Droplets className="h-3 w-3" />
                      {d.precipProb}%
                    </span>
                    <span className="text-sm font-bold text-white">{high}°</span>
                    <span className="text-sm text-cyan-100/50">{low}°</span>
                    <ChevronDown
                      className={`h-4 w-4 text-cyan-100/40 transition-transform ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </div>
                </button>

                <AnimatePresence>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25 }}
                      className="overflow-hidden"
                    >
                      <div className="grid grid-cols-2 gap-3 border-t border-white/10 px-4 py-3 sm:grid-cols-4">
                        <Detail icon={<Wind className="h-4 w-4" />} label="Wind" value={`${windDisplay} ${windUnit}`} />
                        <Detail icon={<Zap className="h-4 w-4" />} label="Gusts" value={`${unit === "F" ? Math.round(d.windGust * 0.621371) : d.windGust} ${windUnit}`} />
                        <Detail icon={<Droplets className="h-4 w-4" />} label="Humidity" value={`${d.humidity}%`} />
                        <Detail icon={<CloudRain className="h-4 w-4" />} label="Precip" value={`${d.precipSum.toFixed(1)} mm`} />
                        <Detail icon={<Sunrise className="h-4 w-4" />} label="Sunrise" value={d.sunrise} />
                        <Detail icon={<Sunset className="h-4 w-4" />} label="Sunset" value={d.sunset} />
                        <Detail icon={<Clock className="h-4 w-4" />} label="Daylight" value={`${d.daylightHours} min`} />
                        <Detail icon={<Sun className="h-4 w-4" />} label="Feels like" value={`${appLow}°–${appHigh}°`} />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function Detail({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-2 rounded-xl bg-white/5 px-3 py-2">
      <span className="text-cyan-300">{icon}</span>
      <div>
        <p className="text-[10px] uppercase tracking-wide text-cyan-100/50">{label}</p>
        <p className="text-sm font-medium text-white">{value}</p>
      </div>
    </div>
  );
}

export default Forecast;
