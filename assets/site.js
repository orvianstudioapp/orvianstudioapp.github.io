(() => {
  const storageKey = "orvian-language";
  const toggle = document.querySelector(".language");
  const buttons = toggle.querySelectorAll("button");
  const titles = {
    en: "ORVIAN STUDIO — Independent Mobile Game & App Studio",
    tr: "ORVIAN STUDIO — Bağımsız Mobil Oyun ve Uygulama Stüdyosu"
  };
  let savedLanguage;

  try {
    savedLanguage = localStorage.getItem(storageKey);
  } catch {
    // Language switching also works in browsers that block storage.
  }

  function setLanguage(language) {
    document.documentElement.lang = language;
    document.title = titles[language];
    for (const button of buttons) {
      button.setAttribute("aria-pressed", String(button.dataset.language === language));
    }
  }

  const browserLanguage = (navigator.language || "").split("-")[0].toLowerCase();
  const automaticLanguage = browserLanguage === "tr" ? "tr" : "en";
  setLanguage(savedLanguage === "tr" || savedLanguage === "en" ? savedLanguage : automaticLanguage);
  toggle.hidden = false;

  for (const button of buttons) {
    button.addEventListener("click", () => {
      const language = button.dataset.language;
      setLanguage(language);
      try {
        localStorage.setItem(storageKey, language);
      } catch {
        // Keep the current selection even if it cannot be saved.
      }
    });
  }
})();
