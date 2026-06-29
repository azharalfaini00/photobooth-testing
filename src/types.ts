/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type CaptureMode = "single" | "strip" | "grid";

export interface PhotoFilter {
  id: string;
  name: string;
  class: string;
  style: {
    filter: string;
  };
}

export interface FrameTheme {
  id: string;
  name: string;
  bgColor: string;
  borderColor: string;
  textColor: string;
  fontFamily: string;
  backgroundImage?: string;
  borderStyle?: string;
}

export interface BackgroundPattern {
  id: string;
  name: string;
  class: string;
}

export interface Sticker {
  id: string;
  emoji: string;
  x: number; // percentage 0 - 100
  y: number; // percentage 0 - 100
  scale: number; // scaling factor
}

export interface AIAnalysisResult {
  aiGrade: string;
  comment: string;
  filterRecommendations: {
    brightness: number;
    contrast: number;
    saturation: number;
    sepia: number;
    hueRotate: number;
    blur: number;
  };
  caption: string;
}

export interface PrintSettings {
  paperSize: "strip" | "4x6" | "receipt";
  copies: number;
  density: "normal" | "dark" | "high-contrast";
  isBluetooth: boolean;
  bluetoothDeviceName?: string;
}
