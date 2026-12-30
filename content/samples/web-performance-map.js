// The map is large: fetch it when a visitor comes near it
const place = document.querySelector("#map");

const watcher = new IntersectionObserver(async ([entry]) => {
  if (!entry.isIntersecting) return;
  watcher.disconnect();
  const { drawMap } = await import("./map.js");
  drawMap(place);
}, { rootMargin: "200px" });

watcher.observe(place);
