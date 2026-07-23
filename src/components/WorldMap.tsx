import { useEffect, useRef, useState } from "react";
import { MapPin, Loader2, AlertTriangle } from "lucide-react";
import type { PlaceResult } from "@/lib/weatherData";

interface Props {
  active: PlaceResult;
}

interface LMap {
  setView: (latlng: [number, number], zoom: number) => LMap;
  invalidateSize: () => void;
  remove: () => void;
  getContainer: () => HTMLElement;
}
interface LTileLayer {
  addTo: (map: LMap) => unknown;
  remove: () => void;
}
interface LMarker {
  setLatLng: (latlng: [number, number]) => LMarker;
  addTo: (map: LMap) => LMarker;
  bindPopup: (html: string) => LMarker;
  setIcon: (i: unknown) => void;
}
interface LeafletNS {
  map: (id: string | HTMLElement) => LMap;
  tileLayer: (url: string, opts: Record<string, unknown>) => LTileLayer;
  marker: (latlng: [number, number]) => LMarker;
  divIcon: (opts: {
    html: string;
    className: string;
    iconSize: [number, number];
    iconAnchor: [number, number];
  }) => unknown;
}

let leafletPromise: Promise<LeafletNS> | null = null;

function loadLeaflet(): Promise<LeafletNS> {
  if (leafletPromise) return leafletPromise;
  leafletPromise = new Promise((resolve, reject) => {
    const w = window as unknown as { L?: LeafletNS };
    if (w.L) {
      resolve(w.L);
      return;
    }
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
    document.head.appendChild(link);

    const script = document.createElement("script");
    script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
    script.async = true;
    script.onload = () => {
      const L = (window as unknown as { L: LeafletNS }).L;
      if (L) resolve(L);
      else reject(new Error("Leaflet failed to load"));
    };
    script.onerror = () => reject(new Error("Leaflet script error"));
    document.head.appendChild(script);
  });
  return leafletPromise;
}

function WorldMap({ active }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LMap | null>(null);
  const markerRef = useRef<LMarker | null>(null);
  const tileRef = useRef<LTileLayer | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const id = "leaflet-tf-style";
    if (document.getElementById(id)) return;
    const style = document.createElement("style");
    style.id = id;
    style.textContent = `
      @keyframes lf-ping {
        0% { transform: scale(1); opacity: 0.7; }
        75%, 100% { transform: scale(2.4); opacity: 0; }
      }
      .leaflet-container { background: #020617 !important; font-family: inherit; }
      .leaflet-popup-content-wrapper { background: #0f172a; color: #e2e8f0; border-radius: 12px; box-shadow: 0 8px 30px rgba(0,0,0,0.4); }
      .leaflet-popup-tip { background: #0f172a; }
      .leaflet-control-attribution { background: rgba(2,6,23,0.6) !important; color: #64748b !important; }
      .leaflet-control-attribution a { color: #38bdf8 !important; }
    `;
    document.head.appendChild(style);
  }, []);

  useEffect(() => {
    let cancelled = false;
    loadLeaflet()
      .then((L) => {
        if (cancelled || !containerRef.current || mapRef.current) return;
        const map = L.map(containerRef.current).setView([active.lat, active.lon], 5);
        const tl = L.tileLayer(
          "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
          {
            attribution: "© OpenStreetMap, © CARTO",
            maxZoom: 18,
            subdomains: "abcd",
          }
        );
        tl.addTo(map);
        tileRef.current = tl;
        mapRef.current = map;
        setLoading(false);
      })
      .catch(() => {
        if (!cancelled) setError(true);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    let cancelled = false;
    loadLeaflet().then((L) => {
      if (cancelled || !mapRef.current) return;
      mapRef.current.setView([active.lat, active.lon], 6);

      const popupHtml = `<div style="font-family:ui-sans-serif,system-ui;color:#e2e8f0;font-weight:600;font-size:13px;">${active.fullName}</div>`;

      if (markerRef.current) {
        markerRef.current.setLatLng([active.lat, active.lon]);
        markerRef.current.bindPopup(popupHtml);
      } else {
        const icon = L.divIcon({
          html: `<div style="position:relative;width:20px;height:20px;">
            <span style="position:absolute;inset:0;border-radius:9999px;background:rgba(103,232,249,0.35);animation:lf-ping 1.6s cubic-bezier(0,0,0.2,1) infinite;"></span>
            <span style="position:absolute;left:5px;top:5px;width:10px;height:10px;border-radius:9999px;background:#67e8f9;box-shadow:0 0 10px 2px rgba(103,232,249,0.8);"></span>
          </div>`,
          className: "lf-pin",
          iconSize: [20, 20],
          iconAnchor: [10, 10],
        });
        markerRef.current = L.marker([active.lat, active.lon]);
        markerRef.current.addTo(mapRef.current);
        markerRef.current.bindPopup(popupHtml);
        markerRef.current.setIcon(icon);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [active]);

  return (
    <div className="relative overflow-hidden rounded-3xl border border-white/15 bg-gradient-to-br from-white/10 to-white/5 p-4 shadow-2xl shadow-black/20 backdrop-blur-xl">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h3 className="font-serif text-base font-semibold text-white">Location Map</h3>
        <span className="flex max-w-[60%] items-center gap-1.5 truncate rounded-full bg-cyan-400/15 px-3 py-1 text-xs font-medium text-cyan-200">
          <MapPin className="h-3 w-3 shrink-0" />
          <span className="truncate">{active.fullName}</span>
        </span>
      </div>

      <div className="relative aspect-[2/1] w-full overflow-hidden rounded-2xl border border-white/10">
        <div ref={containerRef} className="absolute inset-0 h-full w-full" />

        {loading && !error && (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-950/80 text-sm text-cyan-200">
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Loading map…
          </div>
        )}
        {error && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-slate-950/90 text-center text-sm text-rose-200">
            <AlertTriangle className="h-5 w-5" />
            Map failed to load. Check your connection.
          </div>
        )}
      </div>

      <p className="mt-2 text-center text-[11px] text-cyan-100/50">
        {active.lat.toFixed(3)}°, {active.lon.toFixed(3)}° · Dark theme basemap by CARTO
      </p>
    </div>
  );
}

export default WorldMap;