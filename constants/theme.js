// theme.js

// Global theme constants based on Tailwind configuration
export const Colors = {
  dark: "#1F1D2B",
  soft: "#252836",
  // blue_accent: "#12CDD9",
  blue_accent: "rgb(221, 204, 142)",
  green: "#22B07D",
  orange: "#FF8700",
  red: "#FB4141",
  black: "#171725",
  dark_gray: "#696974",
  grey: "#92929D",
  white_grey: "#EBEBEF",
  white: "#fff",
  line_dark: "#EAEAEA",
};

export const FontSizes = {
  h1: 28,
  h2: 24,
  h3: 18,
  h4: 16,
  h5: 14,
  h6: 12,
  h7: 10,
  body: 12,
};

export const FontFamilies = {
  sans: "Poppins",
  heading: "Open Sans",
  mono: "Fira Code",
};

// Common spacing values (based on Tailwind's 4px base unit)
export const Spacing = {
  xs: 4,   // 1 unit
  sm: 8,   // 2 units
  md: 12,  // 3 units
  lg: 16,  // 4 units
  xl: 20,  // 5 units
  xxl: 24, // 6 units
  xxxl: 32, // 8 units
};

// Common border radius values
export const BorderRadius = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  full: 50,
};