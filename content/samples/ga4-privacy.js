window.dataLayer = [];
function gtag() { dataLayer.push(arguments); }

// Some browsers say: do not sell or share what I do here
if (!navigator.globalPrivacyControl) {
  gtag("js", new Date());
  gtag("config", "G-XXXXXXX", { allow_google_signals: false });
  const js = document.createElement("script");
  const from = "https://www.googletagmanager.com/gtag/js";
  js.src = `${from}?id=G-XXXXXXX`;
  document.head.append(js);
}
