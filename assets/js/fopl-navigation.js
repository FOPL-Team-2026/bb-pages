
(function () {
  "use strict";

  const button = document.querySelector(".fl-menu-toggle");
  const navigation = document.getElementById("fl-navigation");
  if (!button || !navigation) return;

  const compact = window.matchMedia("(max-width: 1080px)");

  function setOpen(open, restoreFocus) {
    button.setAttribute("aria-expanded", String(open));
    navigation.classList.toggle("is-open", open);
    if (restoreFocus) button.focus();
  }

  function updateTextLayout() {
    const size = parseFloat(getComputedStyle(document.documentElement).fontSize);
    document.body.classList.toggle("fl-nav-compact", size > 20);
  }

  document.addEventListener("fopl:preferences-applied", updateTextLayout);
  updateTextLayout();

  button.hidden = false;
  document.body.classList.add("fl-nav-ready");

  button.addEventListener("click", function () {
    setOpen(button.getAttribute("aria-expanded") !== "true");
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && button.getAttribute("aria-expanded") === "true") {
      setOpen(false, true);
    }
  });

  document.addEventListener("click", function (event) {
    if (!event.target.closest(".fopl-nav")) setOpen(false);
  });

  compact.addEventListener("change", function () {
    setOpen(false);
  });

  navigation.addEventListener("click", function (event) {
    const link = event.target.closest("a");
    if (link && link.getAttribute("href") !== "#") setOpen(false);
  });
})();
