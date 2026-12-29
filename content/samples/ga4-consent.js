window.dataLayer = [];
function gtag() { dataLayer.push(arguments); }

// Google's script is fetched only after a yes
document.querySelector("#agree").addEventListener("click", () => {
  gtag("js", new Date());
  gtag("config", "G-XXXXXXX");
  const js = document.createElement("script");
  const from = "https://www.googletagmanager.com/gtag/js";
  js.src = `${from}?id=G-XXXXXXX`;
  document.head.append(js);
}, { once: true });
