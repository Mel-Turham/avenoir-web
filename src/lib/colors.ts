export type ColorKey =
  | "blue"
  | "purple"
  | "green"
  | "yellow"
  | "orange"
  | "pink"
  | "cyan"
  | "gray";

type ColorClasses = {
  soft: string;
  text: string;
  pill: string;
  card: string;
  dot: string;
  ring: string;
};

export const COLORS: Record<ColorKey, ColorClasses> = {
  blue: {
    soft: "bg-system-blue/12",
    text: "text-system-blue-text",
    pill: "border-system-blue/30 bg-system-blue/8 text-system-blue-text hover:bg-system-blue/14",
    card: "bg-system-blue/10 hover:bg-system-blue/15",
    dot: "bg-system-blue",
    ring: "bg-system-blue/15 text-system-blue-text",
  },
  purple: {
    soft: "bg-system-purple/12",
    text: "text-system-purple-text",
    pill: "border-system-purple/30 bg-system-purple/8 text-system-purple-text hover:bg-system-purple/14",
    card: "bg-system-purple/10 hover:bg-system-purple/15",
    dot: "bg-system-purple",
    ring: "bg-system-purple/15 text-system-purple-text",
  },
  green: {
    soft: "bg-system-green/14",
    text: "text-system-green-text",
    pill: "border-system-green/35 bg-system-green/10 text-system-green-text hover:bg-system-green/16",
    card: "bg-system-green/12 hover:bg-system-green/18",
    dot: "bg-system-green",
    ring: "bg-system-green/15 text-system-green-text",
  },
  yellow: {
    soft: "bg-system-yellow/18",
    text: "text-system-yellow-text",
    pill: "border-system-yellow/45 bg-system-yellow/14 text-system-yellow-text hover:bg-system-yellow/22",
    card: "bg-system-yellow/16 hover:bg-system-yellow/22",
    dot: "bg-system-yellow",
    ring: "bg-system-yellow/20 text-system-yellow-text",
  },
  orange: {
    soft: "bg-system-orange/14",
    text: "text-system-orange-text",
    pill: "border-system-orange/35 bg-system-orange/10 text-system-orange-text hover:bg-system-orange/16",
    card: "bg-system-orange/12 hover:bg-system-orange/18",
    dot: "bg-system-orange",
    ring: "bg-system-orange/15 text-system-orange-text",
  },
  pink: {
    soft: "bg-system-pink/12",
    text: "text-system-pink-text",
    pill: "border-system-pink/30 bg-system-pink/8 text-system-pink-text hover:bg-system-pink/14",
    card: "bg-system-pink/10 hover:bg-system-pink/15",
    dot: "bg-system-pink",
    ring: "bg-system-pink/15 text-system-pink-text",
  },
  cyan: {
    soft: "bg-system-cyan/14",
    text: "text-system-cyan-text",
    pill: "border-system-cyan/35 bg-system-cyan/10 text-system-cyan-text hover:bg-system-cyan/16",
    card: "bg-system-cyan/12 hover:bg-system-cyan/18",
    dot: "bg-system-cyan",
    ring: "bg-system-cyan/15 text-system-cyan-text",
  },
  gray: {
    soft: "bg-system-gray/14",
    text: "text-system-gray-text",
    pill: "border-system-gray/30 bg-system-gray/10 text-system-gray-text hover:bg-system-gray/16",
    card: "bg-system-gray/12 hover:bg-system-gray/18",
    dot: "bg-system-gray",
    ring: "bg-system-gray/15 text-system-gray-text",
  },
};

export const COLOR_OPTIONS: { value: ColorKey; label: string }[] = [
  { value: "blue", label: "Bleu" },
  { value: "purple", label: "Violet" },
  { value: "green", label: "Vert" },
  { value: "yellow", label: "Jaune" },
  { value: "orange", label: "Orange" },
  { value: "pink", label: "Rose" },
  { value: "cyan", label: "Cyan" },
  { value: "gray", label: "Gris" },
];
