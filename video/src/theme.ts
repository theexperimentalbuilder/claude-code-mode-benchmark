import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";

export const INTER = loadInter("normal", { weights: ["400", "500", "600", "700", "800", "900"], subsets: ["latin"] }).fontFamily;
export const MONO = loadMono("normal", { weights: ["400", "500", "700"], subsets: ["latin"] }).fontFamily;

export const C = {
  bg: "#0B0D12",
  bg2: "#11141B",
  card: "#151922",
  card2: "#1B2030",
  border: "#262C38",
  text: "#E8EAF0",
  muted: "#8A93A6",
  dim: "#4A5263",
  on: "#E07B53", // Code Mode ON (Claude orange)
  off: "#7C8BA3", // Code Mode OFF (slate)
  green: "#3FB950",
  red: "#F85149",
  yellow: "#E3B341",
  blue: "#58A6FF",
};

export const FPS = 30;
export const W = 1920;
export const H = 1080;
