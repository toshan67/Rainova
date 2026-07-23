import { Sun, Cloud, CloudRain, CloudLightning, CloudSnow, CloudFog, Moon } from "lucide-react";
import type { Condition } from "@/lib/weatherData";

interface Props {
  condition: Condition;
  className?: string;
}

export function ConditionIcon({ condition, className }: Props) {
  switch (condition) {
    case "sunny":
      return <Sun className={className} />;
    case "cloudy":
      return <Cloud className={className} />;
    case "rain":
      return <CloudRain className={className} />;
    case "thunderstorm":
      return <CloudLightning className={className} />;
    case "snow":
      return <CloudSnow className={className} />;
    case "fog":
      return <CloudFog className={className} />;
    case "clear-night":
      return <Moon className={className} />;
    default:
      return <Cloud className={className} />;
  }
}