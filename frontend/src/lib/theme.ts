export const THEME_KEY = "nutrition_theme";

// Runs in <head> before the page paints, so a saved dark theme shows without a light flash
export const themeScript = `try{if(localStorage.getItem("${THEME_KEY}")==="dark")document.documentElement.classList.add("dark")}catch(e){}`;

export function setDarkTheme(on: boolean) {
  document.documentElement.classList.toggle("dark", on);
  try {
    localStorage.setItem(THEME_KEY, on ? "dark" : "light");
  } catch {
    // not remembered, but still switched for this visit
  }
}
