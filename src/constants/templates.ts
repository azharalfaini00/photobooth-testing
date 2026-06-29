/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { PhotoFilter, FrameTheme, BackgroundPattern } from "../types";

export const FILTERS: PhotoFilter[] = [
  {
    id: "normal",
    name: "Original 📸",
    class: "",
    style: { filter: "none" },
  },
  {
    id: "grayscale",
    name: "Classic B&W 🎛️",
    class: "",
    style: { filter: "grayscale(100%)" },
  },
  {
    id: "sepia",
    name: "Retro Sepia 🎞️",
    class: "",
    style: { filter: "sepia(100%) contrast(105%)" },
  },
  {
    id: "warm-retro",
    name: "Warm Vintage 🌸",
    class: "",
    style: { filter: "sepia(30%) brightness(105%) contrast(110%) saturate(125%)" },
  },
  {
    id: "cool-cyber",
    name: "Cyber Neon ⚡",
    class: "",
    style: { filter: "hue-rotate(140deg) saturate(160%) contrast(115%)" },
  },
  {
    id: "high-contrast",
    name: "Dramatic B&W 🖤",
    class: "",
    style: { filter: "grayscale(100%) contrast(160%) brightness(90%)" },
  },
  {
    id: "neon-dream",
    name: "Acid Dream 🪐",
    class: "",
    style: { filter: "saturate(210%) hue-rotate(280deg) contrast(110%)" },
  },
  {
    id: "golden-hour",
    name: "Golden Hour ☀️",
    class: "",
    style: { filter: "sepia(15%) saturate(150%) brightness(108%) contrast(98%)" },
  },
];

export const FRAMES: FrameTheme[] = [
  {
    id: "classic-white",
    name: "Classic White ☁️",
    bgColor: "#ffffff",
    borderColor: "#ffffff",
    textColor: "#262626",
    fontFamily: "font-sans",
  },
  {
    id: "midnight-noir",
    name: "Midnight Noir 🖤",
    bgColor: "#171717",
    borderColor: "#171717",
    textColor: "#f5f5f5",
    fontFamily: "font-mono",
  },
  {
    id: "retro-neon",
    name: "Retro Neon ⚡",
    bgColor: "#09090b",
    borderColor: "#ec4899",
    textColor: "#ec4899",
    fontFamily: "font-mono",
    borderStyle: "border-pink-500 shadow-[0_0_15px_rgba(236,72,153,0.5)]",
  },
  {
    id: "spring-bloom",
    name: "Spring Bloom 🌸",
    bgColor: "#fdf2f8",
    borderColor: "#fbcfe8",
    textColor: "#db2777",
    fontFamily: "font-sans",
  },
  {
    id: "pastel-dream",
    name: "Pastel Dream 🌈",
    bgColor: "#faf5ff",
    borderColor: "#e9d5ff",
    textColor: "#7c3aed",
    fontFamily: "font-sans",
  },
  {
    id: "birthday-bash",
    name: "Birthday Bash 🎈",
    bgColor: "#fffbeb",
    borderColor: "#fde047",
    textColor: "#b45309",
    fontFamily: "font-sans",
  },
  {
    id: "vintage-film",
    name: "Vintage Film 🎞️",
    bgColor: "#e7e5e4",
    borderColor: "#a8a29e",
    textColor: "#44403c",
    fontFamily: "font-mono",
  },
];

export const PATTERNS: BackgroundPattern[] = [
  { id: "solid-slate", name: "Slate Theme 🌑", class: "bg-slate-900 text-slate-100" },
  { id: "cosmic-glow", name: "Cosmic Glow ✨", class: "bg-gradient-to-tr from-indigo-950 via-slate-950 to-purple-950 text-slate-100" },
  { id: "retro-horizon", name: "Retro Sunset 🌇", class: "bg-gradient-to-b from-amber-500 via-pink-600 to-indigo-900 text-white" },
  { id: "sakura-breeze", name: "Sakura Breeze 🌸", class: "bg-gradient-to-r from-pink-200 via-rose-300 to-amber-100 text-neutral-800" },
  { id: "emerald-forest", name: "Emerald Forest 🌿", class: "bg-gradient-to-br from-teal-900 via-emerald-950 to-slate-950 text-emerald-100" },
  { id: "cyber-glow", name: "Cyber Neon 👾", class: "bg-gradient-to-r from-violet-900 via-fuchsia-950 to-black text-fuchsia-100" },
  { id: "cream-soft", name: "Warm Cream 🍦", class: "bg-stone-100 text-stone-800" },
];

export const STICKER_OPTIONS: string[] = [
  "⭐", "✨", "🔥", "💖", "🎉", "🎈", "🕶️", "👑", "🍕", "🍹", 
  "⚡", "🎨", "👾", "🧸", "🦄", "🌈", "🌸", "🍔", "😸", "🚀"
];
