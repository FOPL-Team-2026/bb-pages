---
layout: fopl
title: Preferences | Friends of the Poway Library
permalink: /preferences
fopl_nav_active: preferences
---
<main id="main-content" class="fp-settings">
  <h1>Your preferences</h1>
  <p class="fp-intro">Choose how FOPL looks, reads, and responds. Preview changes before saving them.</p>
  <p id="fp-account" class="fp-note">Checking your account…</p>
  <div class="fp-tabs" role="tablist" aria-label="Preferences">
    <button type="button" id="fp-tab-appearance" role="tab" aria-selected="true" aria-controls="fp-appearance">Appearance</button>
    <button type="button" id="fp-tab-voice" role="tab" aria-selected="false" aria-controls="fp-voice" tabindex="-1">Language &amp; voice</button>
    <button type="button" id="fp-tab-tracking" role="tab" aria-selected="false" aria-controls="fp-tracking" tabindex="-1">Head tracking</button>
  </div>
  <form id="fp-form">
    <section id="fp-appearance" role="tabpanel" aria-labelledby="fp-tab-appearance">
      <div class="fp-grid"><div>
        <div class="fp-card"><h2>1. Pick a starting point</h2><div id="fp-presets" class="fp-presets"></div></div>
        <div class="fp-card"><h2>2. Fine-tune your theme</h2><div class="fp-fields">
          <label>Background<input type="color" name="bg"></label><label>Text<input type="color" name="text"></label>
          <label>Accent<input type="color" name="accent"></label><label>Selection highlight<input type="color" name="selectionColor"></label>
          <label>Font<select name="font"><option value="system-ui, sans-serif">System</option><option value="Georgia, serif">Georgia</option><option value="Arial, sans-serif">Arial</option><option value="monospace">Monospace</option></select></label>
          <label>Text size <output id="fp-size">16 px</output><input name="size" type="range" min="12" max="28" value="16"></label>
          <label>Button shape<select name="buttonStyle"><option value="rounded">Rounded</option><option value="square">Square</option><option value="pill">Pill</option></select></label>
        </div><p><label><input type="checkbox" name="reducedMotion"> Reduce animations</label></p></div>
      </div><aside class="fp-card"><h2>Live preview</h2><div id="fp-preview" class="fp-preview"><h3>Welcome to your library</h3><p>Discover books, explore events, and get involved in your community.</p><a href="{{ '/bookstore' | relative_url }}">Browse the catalog</a><p><button type="button">Sample button</button></p></div><p id="fp-contrast" class="fp-note" role="status"></p></aside></div>
    </section>
    <section id="fp-voice" role="tabpanel" aria-labelledby="fp-tab-voice" hidden>
      <div class="fp-card"><h2>Language &amp; voice</h2><div class="fp-fields">
        <label>Page language<select name="language" id="fp-language"></select></label>
        <label>Reading voice<select name="ttsVoice" id="fp-voices"><option value="">Device default</option></select></label>
        <label>Speaking speed<input name="ttsRate" type="range" min="0.5" max="2" step="0.1" value="1"></label>
        <label>Pitch<input name="ttsPitch" type="range" min="0" max="2" step="0.1" value="1"></label>
        <label>Volume<input name="ttsVolume" type="range" min="0" max="1" step="0.1" value="1"></label>
      </div><div class="fp-actions"><button id="fp-test-voice" type="button">Test voice</button><button id="fp-stop-voice" type="button">Stop reading</button></div>
      <p class="fp-note">Translation uses the existing Google Translate integration and requires internet access. Available voices depend on your device.</p></div>
    </section>
    <section id="fp-tracking" role="tabpanel" aria-labelledby="fp-tab-tracking" hidden>
      <div class="fp-card"><h2>Head tracking</h2><p>Move your head to steer a cursor. Blink once to activate the control under it. Use Center cursor while looking straight ahead. Press Escape or Stop camera to end tracking.</p>
      <label>Sensitivity<input name="headSensitivity" type="range" min="0.1" max="0.9" step="0.05" value="0.4"></label>
      <div class="fp-actions"><button type="button" id="fp-camera-start">Start camera</button><button type="button" id="fp-camera-center">Center cursor</button><button type="button" id="fp-camera-stop">Stop camera</button></div>
      <p id="fp-camera-status" role="status">Camera is off.</p><p class="fp-note">Camera frames are processed in this browser. The tracking model is downloaded from MediaPipe. Your camera is never started automatically; only sensitivity is saved to your account. HTTPS or localhost is required.</p></div>
    </section>
    <div class="fp-actions"><button type="submit" class="fp-primary" id="fp-save" disabled>Save preferences</button><button type="button" id="fp-reset" disabled>Reset preferences</button></div>
    <p id="fp-status" class="fp-status" role="status" aria-live="polite"></p>
  </form>
  <noscript>Enable JavaScript to change preferences.</noscript>
</main>
<script src="{{ '/assets/js/fopl-preferences-page.js' | relative_url }}" defer></script>
