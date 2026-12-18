const THEME_KEY = "theme";

function initTheme() {
  let theme = localStorage.getItem(THEME_KEY);

  if (!theme) {
    const isLight = matchMedia("(prefers-color-scheme: light)").matches;

    theme = isLight ? "light" : "dark";
  }

  toggleTheme(theme === "light");

  document
    .querySelector(".theme-toggler")
    .addEventListener("click", () => toggleTheme());
}

function toggleTheme(isLight) {
  let newTheme;

  if (isLight === undefined) {
    newTheme = document.documentElement.classList.contains("dark")
      ? "light"
      : "dark";
  } else {
    newTheme = isLight ? "light" : "dark";
  }

  localStorage.setItem(THEME_KEY, newTheme);
  document.documentElement.classList.toggle("dark", newTheme === "dark");
}

export { initTheme, toggleTheme };
