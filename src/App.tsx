import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Loader2,
  AlertTriangle,
  MapPin,
  X,
  Star,
  Settings,
  RefreshCw,
} from "lucide-react";
const Input = (props: React.InputHTMLAttributes<HTMLInputElement>) => (
  <input {...props} className={`px-3 py-2 border rounded-md w-full text-black ${props.className || ''}`} />
);
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: string;
  size?: string;
}

const Button = ({ variant: _variant, size: _size, ...props }: ButtonProps) => (
  <button {...props} className={`px-4 py-2 bg-slate-900 text-white rounded-md ${props.className || ''}`} />
);
import {
  searchPlaces,
  fetchWeather,
  type PlaceResult,
  type WeatherSnapshot,
} from "@/lib/weatherData";
import WeatherBackground from "@/components/WeatherBackground";
import CurrentWeather from "@/components/CurrentWeather";
import Forecast from "@/components/Forecast";
import WorldMap from "@/components/WorldMap";

const DEFAULT_PLACE: PlaceResult = {
  id: "default-kathmandu",
  name: "Kathmandu",
  fullName: "Kathmandu, Nepal",
  country: "Nepal",
  lat: 27.7172,
  lon: 85.324,
  type: "city",
};

const REFRESH_INTERVAL_MS = 10 * 60 * 1000;

type Status = "idle" | "loading" | "ready" | "error";

export default function App() {
  const [place, setPlace] = useState<PlaceResult>(DEFAULT_PLACE);
  const [weather, setWeather] = useState<WeatherSnapshot | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);

  const [query, setQuery] = useState("");
  const [results, setResults] = useState<PlaceResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [highlight, setHighlight] = useState(0);

  const [favorites, setFavorites] = useState<PlaceResult[]>([]);
  const [showSettings, setShowSettings] = useState(false);
  const [unit, setUnit] = useState<"C" | "F">("C");
  const [refreshing, setRefreshing] = useState(false);
  const [secondsUntilRefresh, setSecondsUntilRefresh] = useState(REFRESH_INTERVAL_MS / 1000);

  const searchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const blurTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const refreshTimer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("toshan-favorites");
      if (saved) {
        const parsed = JSON.parse(saved) as PlaceResult[];
        if (Array.isArray(parsed)) setFavorites(parsed);
      }
      const savedUnit = localStorage.getItem("toshan-unit");
      if (savedUnit === "C" || savedUnit === "F") setUnit(savedUnit);
      const savedPlace = localStorage.getItem("toshan-last-place");
      if (savedPlace) {
        const parsed = JSON.parse(savedPlace) as PlaceResult;
        if (parsed && typeof parsed.lat === "number") setPlace(parsed);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("toshan-favorites", JSON.stringify(favorites));
    } catch {
      // ignore
    }
  }, [favorites]);

  useEffect(() => {
    try {
      localStorage.setItem("toshan-unit", unit);
    } catch {
      // ignore
    }
  }, [unit]);

  useEffect(() => {
    try {
      localStorage.setItem("toshan-last-place", JSON.stringify(place));
    } catch {
      // ignore
    }
  }, [place]);

  const loadWeather = useCallback(async (p: PlaceResult, isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setStatus("loading");
    }
    setError(null);
    try {
      const data = await fetchWeather(p);
      if (!data) throw new Error("No weather data returned");
      setWeather(data);
      setStatus("ready");
      setSecondsUntilRefresh(REFRESH_INTERVAL_MS / 1000);
    } catch (e) {
      console.error("Weather fetch error:", e);
      setError(e instanceof Error ? e.message : "Failed to load weather data");
      if (!isRefresh) {
        setWeather(null);
        setStatus("error");
      }
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadWeather(place);
  }, [place, loadWeather]);

  useEffect(() => {
    if (status !== "ready") return;
    refreshTimer.current = setInterval(() => {
      setSecondsUntilRefresh((s) => {
        if (s <= 1) {
          loadWeather(place, true);
          return REFRESH_INTERVAL_MS / 1000;
        }
        return s - 1;
      });
    }, 1000);
    return () => {
      if (refreshTimer.current) clearInterval(refreshTimer.current);
    };
  }, [status, place, loadWeather]);

  useEffect(() => {
    if (searchTimer.current) clearTimeout(searchTimer.current);
    const q = query.trim();
    if (q.length < 2) {
      setResults([]);
      setSearching(false);
      return;
    }
    setSearching(true);
    searchTimer.current = setTimeout(async () => {
      try {
        const r = await searchPlaces(q);
        setResults(r);
        setHighlight(0);
        setShowResults(true);
      } catch (err) {
        console.error("Search error:", err);
        setResults([]);
      } finally {
        setSearching(false);
      }
    }, 350);
    return () => {
      if (searchTimer.current) clearTimeout(searchTimer.current);
    };
  }, [query]);

  const selectPlace = (p: PlaceResult) => {
    setPlace(p);
    setQuery("");
    setResults([]);
    setShowResults(false);
  };

  const isFav = favorites.some((f) => f.id === place.id);
  const toggleFav = () => {
    if (isFav) {
      setFavorites((prev) => prev.filter((f) => f.id !== place.id));
    } else {
      setFavorites((prev) => [...prev, place]);
    }
  };

  const onSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!showResults || results.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlight((h) => Math.min(h + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlight((h) => Math.max(h - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      selectPlace(results[highlight]);
    } else if (e.key === "Escape") {
      setShowResults(false);
    }
  };

  const condition = weather?.condition ?? "sunny";
  const isNight = weather?.isNight ?? false;
  const minutesUntilRefresh = Math.floor(secondsUntilRefresh / 60);
  const secondsPart = secondsUntilRefresh % 60;

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden font-sans text-white">
      <WeatherBackground condition={condition} isNight={isNight} />

      <div className="relative z-10 mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/20 bg-gradient-to-br from-cyan-400/30 to-indigo-500/30 shadow-lg backdrop-blur-xl">
              <MapPin className="h-5 w-5 text-cyan-200" />
            </div>
            <div>
              <h1 className="font-serif text-2xl font-bold leading-tight tracking-tight sm:text-3xl">
                Rainova
              </h1>
              <p className="text-xs text-cyan-100/60">Fast. Accurate. Beautiful. Weather Everywhere.</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleFav}
              className="gap-1.5 rounded-full border border-white/15 bg-white/5 text-cyan-100 hover:bg-white/10 hover:text-white"
            >
              <Star className={`h-4 w-4 ${isFav ? "fill-amber-300 text-amber-300" : ""}`} />
              <span className="hidden sm:inline">{isFav ? "Saved" : "Save"}</span>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowSettings((s) => !s)}
              className="gap-1.5 rounded-full border border-white/15 bg-white/5 text-cyan-100 hover:bg-white/10 hover:text-white"
            >
              <Settings className="h-4 w-4" />
              <span className="hidden sm:inline">Settings</span>
            </Button>
          </div>
        </header>

        <AnimatePresence>
          {showSettings && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-4 overflow-hidden"
            >
              <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-xl">
                <span className="text-sm font-medium text-cyan-100/80">Temperature unit:</span>
                <div className="flex gap-1 rounded-full bg-white/5 p-1">
                  {(["C", "F"] as const).map((u) => (
                    <button
                      key={u}
                      onClick={() => setUnit(u)}
                      className={`rounded-full px-3 py-1 text-sm font-medium transition ${
                        unit === u ? "bg-cyan-400/30 text-white" : "text-cyan-100/60 hover:text-white"
                      }`}
                    >
                      °{u}
                    </button>
                  ))}
                </div>
                {favorites.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-medium text-cyan-100/80">Favorites:</span>
                    {favorites.map((f) => (
                      <button
                        key={f.id}
                        onClick={() => {
                          selectPlace(f);
                          setShowSettings(false);
                        }}
                        className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-cyan-100 hover:bg-white/10"
                      >
                        ⭐ {f.name}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="relative mb-6">
          <div className="relative">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-cyan-100/50" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={onSearchKeyDown}
              onFocus={() => results.length > 0 && setShowResults(true)}
              onBlur={() => {
                blurTimer.current = setTimeout(() => setShowResults(false), 150);
              }}
              placeholder="Search city, country, or coordinates (lat, lon)…"
              className="h-12 rounded-2xl border-white/15 bg-white/10 pl-11 pr-11 text-base text-white placeholder:text-cyan-100/40 backdrop-blur-xl"
            />
            {searching && (
              <Loader2 className="absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-cyan-200" />
            )}
            {query && !searching && (
              <button
                onClick={() => {
                  setQuery("");
                  setResults([]);
                }}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-cyan-100/50 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <AnimatePresence>
            {showResults && results.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                className="absolute z-30 mt-2 w-full overflow-hidden rounded-2xl border border-white/15 bg-slate-900/90 shadow-2xl backdrop-blur-2xl"
              >
                <ul className="max-h-72 overflow-y-auto py-1">
                  {results.map((r, i) => (
                    <li key={r.id}>
                      <button
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => selectPlace(r)}
                        className={`flex w-full items-center gap-3 px-4 py-2.5 text-left transition ${
                          i === highlight ? "bg-white/10" : "hover:bg-white/5"
                        }`}
                      >
                        <MapPin className="h-4 w-4 shrink-0 text-cyan-300" />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-white">{r.name}</p>
                          <p className="truncate text-xs text-cyan-100/50">{r.fullName}</p>
                        </div>
                      </button>
                    </li>
                  ))}
                </ul>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {status === "loading" && <LoadingState />}
        {status === "error" && <ErrorState message={error} onRetry={() => loadWeather(place)} />}
        {status === "ready" && weather && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="flex flex-col gap-6"
          >
            <CurrentWeather weather={weather} unit={unit} />
            <WorldMap active={place} />
            <Forecast weather={weather} unit={unit} />
          </motion.div>
        )}

        <footer className="mt-10 flex flex-col items-center gap-1 text-center text-xs text-cyan-100/40">
  <p className="flex items-center gap-2">
    <span className="flex items-center gap-1.5">
      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
      Live data from Open-Meteo
    </span>

    <span className="text-cyan-100/30">·</span>

    <button
      onClick={() => loadWeather(place, true)}
      disabled={refreshing}
      className="inline-flex items-center gap-1 text-cyan-100/60 hover:text-cyan-100 disabled:opacity-50"
    >
      <RefreshCw
        className={`h-3 w-3 ${refreshing ? "animate-spin" : ""}`}
      />
      {refreshing ? "Refreshing…" : "Refresh now"}
    </button>
  </p>

  <p>
    Auto-refresh in {minutesUntilRefresh}:
    {secondsPart.toString().padStart(2, "0")} · Updated{" "}
    {weather?.updatedAt ?? "—"}
  </p>

  <p>
    Confidence {weather?.confidence ?? "—"}% ·{" "}
    {weather?.station ?? "—"} · Built with React + Tailwind
  </p>

  <p className="mt-3 text-cyan-100/50">
    Created by{" "}
    <span className="font-semibold text-cyan-100/80">
      Mr. Toshan
    </span>{" "}
    —{" "}
    <span className="bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text font-semibold text-transparent">
      Rainova
    </span>
  </p>
</footer>

      </div>
    </div>
  );
}

function LoadingState() {
  return (
    <div className="flex min-h-64 flex-col items-center justify-center gap-4 rounded-3xl border border-white/10 bg-white/5 p-8 backdrop-blur-xl">
      <Loader2 className="h-8 w-8 animate-spin text-cyan-300" />
      <p className="text-sm text-cyan-100/70">
        Fetching latest weather data from Open-Meteo…
      </p>
    </div>
  );
}

function ErrorState({ message, onRetry }: { message: string | null; onRetry: () => void }) {
  return (
    <div className="flex min-h-64 flex-col items-center justify-center gap-4 rounded-3xl border border-rose-400/20 bg-rose-500/5 p-8 text-center backdrop-blur-xl">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-400/15">
        <AlertTriangle className="h-6 w-6 text-rose-300" />
      </div>
      <div>
        <p className="font-medium text-white">Unable to load weather</p>
        <p className="mt-1 text-sm text-cyan-100/60">{message ?? "Unknown error"}</p>
      </div>
      <Button
        onClick={onRetry}
        className="rounded-full bg-cyan-400/20 text-cyan-100 hover:bg-cyan-400/30"
      >
        Try again
      </Button>
    </div>
  );
}
