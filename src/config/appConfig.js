export const screens = [
  "intro",
  "home",
  "ice",
  "solution",
  "balance",
  "liar-setup",
  "liar-game",
];

export const liarStages = [
  "pass",
  "shown",
  "handoff",
  "liar-ready",
  "liar-check",
  "liar-reveal",
  "keyword",
];

export const themeOptions = [
  { id: "shape", label: "Shape", icon: "category" },
  { id: "photo", label: "Photo", icon: "photo_camera" },
  { id: "illustration", label: "Illust", icon: "brush" },
  { id: "scenery", label: "Scenery", icon: "landscape" },
  { id: "cutout", label: "Cutout", icon: "content_cut" },
];

// Every locale the app knows about, named in its own language.
export const localeOptions = [
  { id: "ko", label: "한국어" },
  { id: "en", label: "English" },
  { id: "ja", label: "日本語" },
  { id: "zh-TW", label: "繁體中文" },
];

// Locales a user can get. Add a locale here once its UI text and cards are
// ready; the language picker appears in settings when there are two or more.
export const defaultLocale = "ko";
export const enabledLocales = ["ko", "en", "ja", "zh-TW"];

// Locales the device language may pick on its own. Keep a locale out of this
// list until the app launches in that language (cards are still in review), so
// only people who choose it in settings see it.
export const autoDetectLocales = ["ko"];

// Themes a user can get. The others stay in the code for later skins; with
// only one theme the settings hide the theme picker, and a saved theme that
// is not listed here falls back to the default.
export const enabledThemes = themeOptions.map(({ id }) => id);
export const pickableThemeOptions = themeOptions.filter(({ id }) => enabledThemes.includes(id));
export const themes = pickableThemeOptions.map(({ id }) => id);

export const storageKeys = {
  liarSession: "random-card-liar-session",
  preference: (name) => `random-card-${name}`,
  cardHistory: (locale, deckId) => `random-card-seen-${locale}-${deckId}`,
  // Before locales, history was stored per deck only; that history is Korean.
  legacyCardHistoryPrefix: "random-card-seen-",
};
