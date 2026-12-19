// Kleurthema uit content.js. Staat in <head>, zodat de pagina meteen in de juiste kleuren verschijnt.
{
  const THEMES = {
    roze: {
      hue: 195,
      deep: "#4a1030", green: "#e0559a", "green-dark": "#9c2463", "green-light": "#f5a9cd",
      lime: "#ffc2de", mint: "#fde4ef", "mint-2": "#f9cfe2", cream: "#fffafc", ink: "#451029",
    },
    paars: {
      hue: 125,
      deep: "#2a1450", green: "#8a5cf0", "green-dark": "#5a35b0", "green-light": "#c6b0fa",
      lime: "#d9c9ff", mint: "#eee6ff", "mint-2": "#e0d3ff", cream: "#fcfaff", ink: "#261447",
    },
    blauw: {
      hue: 75,
      deep: "#0f2c4a", green: "#3d8fe0", "green-dark": "#1f5a9c", "green-light": "#a5cdf5",
      lime: "#b9dcff", mint: "#e2effc", "mint-2": "#cde3fa", cream: "#f9fcff", ink: "#12304d",
    },
    rood: {
      hue: 220,
      deep: "#4a0f14", green: "#e0464f", "green-dark": "#a3222b", "green-light": "#f5a3a8",
      lime: "#ffc9c4", mint: "#fde6e4", "mint-2": "#f9d2cf", cream: "#fffaf9", ink: "#45121a",
    },
  };
  const theme = THEMES[(window.CUPID || {}).theme];
  if (theme) {
    const root = document.documentElement.style;
    for (const [name, value] of Object.entries(theme)) {
      if (name === "hue") root.setProperty("--icon-filter", `hue-rotate(${value}deg)`);
      else root.setProperty(`--${name}`, value);
    }
  }
}
