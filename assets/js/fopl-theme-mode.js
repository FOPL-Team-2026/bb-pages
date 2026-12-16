/* Appearance works independently of account syncing. */
(() => {
  "use strict";
  const P = window.FOPLPreferences;
  const engine = window.SitePreferences;
  if (!P || !engine) return;
  const root = document.documentElement;
  const originalApply = engine.applyPreferences;
  let raw = P.current || P.saved || P.defaults;
  let lastPaint = null, frame = null, transientMode = null;

  const readMode = () => {
    try { return localStorage.getItem("fopl_dark"); }
    catch (_) { return null; }
  };
  const rgb = hex => hex.slice(1).match(/../g).map(v => parseInt(v,16));

  function mix(a,b,amount) {
    return "#" + rgb(a).map((n,i) =>
      Math.round(n+(rgb(b)[i]-n)*amount).toString(16).padStart(2,"0")
    ).join("");
  }
  function shift(hex,amount) {
    return "#" + rgb(hex).map(n =>
      Math.max(0,Math.min(255,n+amount)).toString(16).padStart(2,"0")
    ).join("");
  }
  function bestText(bg) {
    return P.contrast(bg,"#ffffff") >= P.contrast(bg,"#000000")
      ? "#ffffff" : "#000000";
  }
  function readable(color,backgrounds,target=4.5) {
    const score = c => Math.min(...backgrounds.map(bg => P.contrast(c,bg)));
    if (score(color) >= target) return color;
    const end = score("#ffffff") >= score("#000000") ? "#ffffff" : "#000000";
    for (let step=1; step<=40; step++) {
      const candidate = mix(color,end,step/40);
      if (score(candidate) >= target) return candidate;
    }
    return end;
  }
  function palette(p) {
    const base = P.normalize(p) || {...P.defaults};
    const naturalDark =
      P.contrast(base.bg,"#000000") < P.contrast(base.bg,"#ffffff");
    const mode = transientMode ?? readMode();
    const dark = mode === "1" ? true : mode === "0" ? false : naturalDark;
    const bg = dark === naturalDark ? base.bg
      : dark ? "#101b16" : "#f7faf8";
    const channels = rgb(bg);
    const engineLight =
      (.299*channels[0]+.587*channels[1]+.114*channels[2])/255 > .5;
    const panel = mix(bg,dark ? "#ffffff" : "#000000",.07);
    const backgrounds = [bg,panel,shift(bg,engineLight ? -25 : 25)];
    const text = readable(base.text,backgrounds);
    const accent = readable(base.accent,backgrounds);
    return {
      dark,panel,text,accent,bg,
      muted:readable(mix(text,bg,.25),backgrounds),
      border:readable(mix(text,bg,.7),[bg,panel],3),
      prefs:{...base,bg,text,accent}
    };
  }
  function tokens(theme) {
    lastPaint = theme;
    root.style.setProperty("--panel",theme.panel);
    root.style.setProperty("--text-muted",theme.muted);
    root.style.setProperty("--ui-border",theme.border);
    root.style.setProperty("--fp-on-accent",bestText(theme.accent));
    root.style.setProperty("--fp-on-selection",bestText(theme.prefs.selectionColor));
    root.style.colorScheme = theme.dark ? "dark" : "light";
    root.dataset.foplMode = theme.dark ? "dark" : "light";
    document.body.classList.toggle("fopl-dark",theme.dark);
    const toggle = document.getElementById("fopl-dark-toggle");
    if (toggle) {
      const label = theme.dark ? "Switch to light mode" : "Switch to dark mode";
      toggle.setAttribute("aria-pressed",String(theme.dark));
      toggle.setAttribute("aria-label",label);
      toggle.title = label;
    }
    scheduleContrast();
  }
  function paint(p) {
    root.classList.add("fopl-theme-changing");
    const next = P.normalize(p) || {...P.defaults};
    if (next.bg !== raw.bg) transientMode = null;
    raw = next;
    const theme = palette(raw);
    originalApply(theme.prefs);
    tokens(theme);
    requestAnimationFrame(() =>
      requestAnimationFrame(() => root.classList.remove("fopl-theme-changing"))
    );
  }
  engine.applyPreferences = paint;

  document.addEventListener("fopl:preferences-applied",event => {
    if (event.detail) {
      raw = P.normalize(event.detail) || {...P.defaults};
      tokens(palette(raw));
    } else {
      paint(P.defaults);
    }
  });
  document.addEventListener("fopl:mode-changed",event => {
    transientMode = event.detail.dark ? "1" : "0";
    paint(raw);
  });
  window.addEventListener("storage",event => {
    if (event.key === "fopl_dark") {
      transientMode = null;
      paint(raw);
    }
  });

  function colorHex(css) {
    const parts = css.match(/[\d.]+/g)?.map(Number);
    if (!parts || parts.length < 3 ||
        (parts.length > 3 && parts[3] < .999)) return null;
    return "#" + parts.slice(0,3).map(n =>
      Math.round(n).toString(16).padStart(2,"0")
    ).join("");
  }
  function updateContrast() {
    frame = null;
    if (!lastPaint) return;
    const nodes = document.querySelectorAll(
      "a, button, [role=button], .fl-explore-card"
    );
    for (const node of nodes) {
      const bg = colorHex(getComputedStyle(node).backgroundColor);
      const filled = bg && bg !== lastPaint.bg && bg !== lastPaint.panel;
      if (filled) {
        node.setAttribute("data-fopl-contrast-surface","");
        node.style.setProperty("--fopl-surface-on",bestText(bg));
      } else {
        node.removeAttribute("data-fopl-contrast-surface");
        node.style.removeProperty("--fopl-surface-on");
      }
    }
  }
  function scheduleContrast() {
    if (frame === null) frame = requestAnimationFrame(updateContrast);
  }
  new MutationObserver(scheduleContrast).observe(
    document.body,{childList:true,subtree:true}
  );
  for (const event of ["pointerover","pointerout","focusin","focusout"]) {
    document.addEventListener(event,scheduleContrast);
  }
  paint(raw);
})();
