(() => {
  const storageKey = "orvian-language";
  const languageToggle = document.querySelector(".language");
  const languageButtons = languageToggle.querySelectorAll("button");
  const localized = [...document.querySelectorAll("[data-alt-tr], [data-label-tr]")].map((element) => {
    const isImage = element.hasAttribute("data-alt-tr");
    const attribute = isImage ? "alt" : "aria-label";
    const turkish = isImage ? element.dataset.altTr : element.dataset.labelTr;
    return { element, attribute, turkish, english: element.getAttribute(attribute) };
  });
  const titles = {
    en: "ORVIAN STUDIO — Independent Mobile Game & App Studio",
    tr: "ORVIAN STUDIO — Bağımsız Mobil Oyun ve Uygulama Stüdyosu"
  };
  const viewer = document.querySelector(".lightbox");
  const fullImage = viewer.querySelector(".lightbox-image");
  const caption = viewer.querySelector(".lightbox-caption");
  let activeShots = [];
  let activeIndex = 0;
  let opener;

  function displayShot(index) {
    activeIndex = (index + activeShots.length) % activeShots.length;
    const shot = activeShots[activeIndex];
    const preview = shot.querySelector("img");
    fullImage.src = shot.href;
    fullImage.alt = preview.alt;
    fullImage.style.aspectRatio = `${preview.getAttribute("width")} / ${preview.getAttribute("height")}`;
    caption.textContent = `${activeIndex + 1} / ${activeShots.length} · ${preview.alt}`;
  }

  function setLanguage(language) {
    document.documentElement.lang = language;
    document.title = titles[language];
    for (const button of languageButtons) {
      button.setAttribute("aria-pressed", String(button.dataset.language === language));
    }
    for (const { element, attribute, turkish, english } of localized) {
      element.setAttribute(attribute, language === "tr" ? turkish : english);
    }
    if (viewer.open) displayShot(activeIndex);
  }

  let savedLanguage;
  try {
    savedLanguage = localStorage.getItem(storageKey);
  } catch {
    // Language switching works even when browser storage is unavailable.
  }
  const browserLanguage = (navigator.language || "").split("-")[0].toLowerCase();
  const automaticLanguage = browserLanguage === "tr" ? "tr" : "en";
  setLanguage(savedLanguage === "tr" || savedLanguage === "en" ? savedLanguage : automaticLanguage);
  languageToggle.hidden = false;

  for (const button of languageButtons) {
    button.addEventListener("click", () => {
      const language = button.dataset.language;
      setLanguage(language);
      try {
        localStorage.setItem(storageKey, language);
      } catch {
        // The selected language remains active for this page.
      }
    });
  }

  for (const gallery of document.querySelectorAll(".gallery")) {
    const strip = gallery.querySelector(".shot-strip");
    const controls = gallery.querySelector(".gallery-controls");
    const previous = controls.querySelector('[data-scroll="-1"]');
    const next = controls.querySelector('[data-scroll="1"]');
    const shots = [...strip.querySelectorAll(".shot")];

    function updateControls() {
      const distance = strip.scrollWidth - strip.clientWidth;
      controls.hidden = distance <= 2;
      previous.disabled = strip.scrollLeft <= 2;
      next.disabled = distance - strip.scrollLeft <= 2;
    }

    for (const button of [previous, next]) {
      button.addEventListener("click", () => {
        const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
        strip.scrollBy({
          left: Number(button.dataset.scroll) * strip.clientWidth * 0.76,
          behavior: reduceMotion ? "instant" : "smooth"
        });
      });
    }
    strip.addEventListener("scroll", updateControls, { passive: true });
    new ResizeObserver(updateControls).observe(strip);
    updateControls();

    for (const [index, shot] of shots.entries()) {
      shot.addEventListener("click", (event) => {
        if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || typeof viewer.showModal !== "function") return;
        event.preventDefault();
        opener = shot;
        activeShots = shots;
        displayShot(index);
        viewer.showModal();
      });
    }
  }

  viewer.querySelector(".lightbox-close").addEventListener("click", () => viewer.close());
  for (const button of viewer.querySelectorAll("[data-step]")) {
    button.addEventListener("click", () => displayShot(activeIndex + Number(button.dataset.step)));
  }
  viewer.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    displayShot(activeIndex + (event.key === "ArrowLeft" ? -1 : 1));
  });
  viewer.addEventListener("click", (event) => {
    if (event.target === viewer || event.target.classList.contains("lightbox-panel")) viewer.close();
  });
  viewer.addEventListener("close", () => {
    fullImage.removeAttribute("src");
    opener?.focus({ preventScroll: true });
  });
})();
