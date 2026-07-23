import { useMemo } from "react";
import { motion } from "framer-motion";
import type { Condition } from "@/lib/weatherData";

interface Props {
  condition: Condition;
  isNight: boolean;
}

function WeatherBackground({ condition, isNight }: Props) {
  const drops = useMemo(
    () =>
      Array.from({ length: 60 }).map((_, i) => ({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 2,
        duration: 0.6 + Math.random() * 0.8,
        opacity: 0.3 + Math.random() * 0.4,
      })),
    []
  );

  const flakes = useMemo(
    () =>
      Array.from({ length: 50 }).map((_, i) => ({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 5,
        duration: 6 + Math.random() * 8,
        size: 2 + Math.random() * 4,
        opacity: 0.5 + Math.random() * 0.5,
      })),
    []
  );

  const stars = useMemo(
    () =>
      Array.from({ length: 80 }).map((_, i) => ({
        id: i,
        top: Math.random() * 60,
        left: Math.random() * 100,
        delay: Math.random() * 3,
        size: 1 + Math.random() * 2,
      })),
    []
  );

  const fogBlobs = useMemo(
    () =>
      Array.from({ length: 5 }).map((_, i) => ({
        id: i,
        top: 20 + i * 15,
        delay: i * 2,
      })),
    []
  );

  const baseGradient = (() => {
    if (isNight) return "from-slate-950 via-indigo-950 to-slate-900";
    switch (condition) {
      case "sunny":
        return "from-sky-400 via-cyan-500 to-blue-600";
      case "partly-cloudy":
        return "from-sky-500 via-blue-500 to-indigo-600";
      case "cloudy":
        return "from-slate-500 via-slate-600 to-slate-700";
      case "rain":
        return "from-slate-600 via-blue-800 to-slate-900";
      case "thunderstorm":
        return "from-slate-800 via-purple-900 to-slate-950";
      case "snow":
        return "from-slate-300 via-slate-400 to-slate-500";
      case "fog":
        return "from-slate-400 via-slate-500 to-slate-600";
      default:
        return "from-sky-500 via-blue-600 to-indigo-700";
    }
  })();

  return (
    <div className="fixed inset-0 -z-10 overflow-hidden">
      <div className={`absolute inset-0 bg-gradient-to-b ${baseGradient} transition-colors duration-1000`} />

      {condition === "sunny" && !isNight && (
        <motion.div
          className="absolute right-10 top-10 h-64 w-64 rounded-full bg-yellow-200/30 blur-3xl"
          animate={{ scale: [1, 1.1, 1], opacity: [0.4, 0.6, 0.4] }}
          transition={{ duration: 8, repeat: Infinity }}
        />
      )}

      {isNight &&
        stars.map((s) => (
          <motion.div
            key={s.id}
            className="absolute rounded-full bg-white"
            style={{
              top: `${s.top}%`,
              left: `${s.left}%`,
              width: `${s.size}px`,
              height: `${s.size}px`,
            }}
            animate={{ opacity: [0.2, 1, 0.2] }}
            transition={{ duration: 2 + s.delay, repeat: Infinity, delay: s.delay }}
          />
        ))}

      {isNight && (condition === "clear-night" || condition === "sunny") && (
        <motion.div
          className="absolute right-12 top-12 h-32 w-32 rounded-full bg-gradient-to-br from-slate-100 to-slate-300 shadow-2xl shadow-indigo-500/30"
          animate={{ y: [0, -8, 0] }}
          transition={{ duration: 6, repeat: Infinity }}
        />
      )}

      {(condition === "rain" || condition === "thunderstorm") &&
        drops.map((d) => (
          <div
            key={d.id}
            className="absolute top-0 h-12 w-0.5 bg-gradient-to-b from-transparent via-blue-200 to-blue-300"
            style={{
              left: `${d.left}%`,
              opacity: d.opacity,
              animation: `rainfall ${d.duration}s linear ${d.delay}s infinite`,
            }}
          />
        ))}

      {condition === "thunderstorm" && (
        <motion.div
          className="absolute inset-0 bg-white"
          animate={{ opacity: [0, 0, 0, 0.6, 0, 0, 0, 0, 0.3, 0] }}
          transition={{ duration: 6, repeat: Infinity, times: [0, 0.3, 0.4, 0.42, 0.44, 0.5, 0.7, 0.8, 0.82, 1] }}
        />
      )}

      {condition === "snow" &&
        flakes.map((f) => (
          <motion.div
            key={f.id}
            className="absolute top-0 rounded-full bg-white"
            style={{
              left: `${f.left}%`,
              width: `${f.size}px`,
              height: `${f.size}px`,
              opacity: f.opacity,
            }}
            animate={{ y: ["0vh", "100vh"], x: [0, 20, -20, 0] }}
            transition={{ duration: f.duration, repeat: Infinity, delay: f.delay, ease: "linear" }}
          />
        ))}

      {condition === "fog" &&
        fogBlobs.map((f) => (
          <motion.div
            key={f.id}
            className="absolute h-32 w-150 rounded-full bg-slate-300/20 blur-3xl"
            style={{ top: `${f.top}%` }}
            animate={{ x: ["-20%", "120%", "-20%"] }}
            transition={{ duration: 20 + f.delay, repeat: Infinity, delay: f.delay, ease: "linear" }}
          />
        ))}

      {(condition === "cloudy" || condition === "partly-cloudy") && (
        <>
          <motion.div
            className="absolute left-0 top-1/4 h-40 w-96 rounded-full bg-white/10 blur-3xl"
            animate={{ x: ["-30%", "130%"] }}
            transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
          />
          <motion.div
            className="absolute left-0 top-1/2 h-32 w-80 rounded-full bg-white/10 blur-3xl"
            animate={{ x: ["-30%", "130%"] }}
            transition={{ duration: 50, repeat: Infinity, ease: "linear", delay: 5 }}
          />
        </>
      )}

      <style>{`
        @keyframes rainfall {
          0% { transform: translateY(-10vh); }
          100% { transform: translateY(110vh); }
        }
      `}</style>
    </div>
  );
}

export default WeatherBackground;