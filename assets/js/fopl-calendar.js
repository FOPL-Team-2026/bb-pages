(() => {
  "use strict";
  const root = document.getElementById("fopl-events");
  if (!root) return;

  const $ = id => document.getElementById(id);
  const base = (window.FOPL_BACKEND ||
    (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)
      ? "http://localhost:8321"
      : "https://fopl-flask.opencodingsociety.com")).replace(/\/$/, "");

  const api = base + "/api/fopl/events";
  const dialog = $("event-editor");
  let events = [], admin = false, editId = null;
  let color = "#24583b", busy = false, loadError = "";

  function today() {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: "America/Los_Angeles",
      year: "numeric", month: "2-digit", day: "2-digit"
    }).formatToParts(new Date());
    const part = type => parts.find(p => p.type === type).value;
    return `${part("year")}-${part("month")}-${part("day")}`;
  }

  function dateObject(value) {
    return new Date(value + "T12:00:00Z");
  }

  function dateLabel(value, options) {
    return dateObject(value).toLocaleDateString("en-US", {
      ...options, timeZone: "UTC"
    });
  }

  function timeLabel(value) {
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(value || "")) return "";
    const [hour, minute] = value.split(":").map(Number);
    return `${hour % 12 || 12}:${String(minute).padStart(2,"0")} ${hour >= 12 ? "PM" : "AM"}`;
  }

  function schedule(event) {
    if (event.all_day) return "All day";
    const start = timeLabel(event.start_time);
    const end = timeLabel(event.end_time);
    return start
      ? start + (end ? " – " + end : "")
      : "Time to be announced";
  }

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function button(text, handler) {
    const node = element("button", "events-secondary", text);
    node.type = "button";
    node.addEventListener("click", handler);
    return node;
  }

  const PAGE_SIZE = 12;
  let currentPage = 1;
  const pagination = document.createElement("nav");
  pagination.className = "events-pagination";
  pagination.setAttribute("aria-label", "Event result pages");
  pagination.hidden = true;
  $("event-list").after(pagination);

  function render(resetPage = true) {
    if (resetPage) currentPage = 1;
    pagination.replaceChildren();
    pagination.hidden = true;
    $("event-list").replaceChildren();
    if (loadError) {
      $("event-status").textContent = loadError;
      return;
    }

    const from = $("event-from").value;
    const until = $("event-until").value;
    if (from && until && until < from) {
      $("event-status").textContent =
        "Choose an Until date on or after the From date.";
      return;
    }

    const query = $("event-search").value.trim().toLocaleLowerCase();
    const audience = $("event-audience").value;
    const type = $("event-type").value;

    const shown = events.filter(e =>
      (!from || e.date >= from) &&
      (!until || e.date <= until) &&
      (!query || `${e.title} ${e.description || ""}`.toLocaleLowerCase().includes(query)) &&
      (!audience || e.audience === audience || e.audience === "All ages") &&
      (!type || e.event_type === type)
    );

    const sortKey = e =>
      `${e.date}|${e.all_day ? "00:00" : e.start_time || "99:99"}`;

    shown.sort((a,b) =>
      sortKey(a).localeCompare(sortKey(b)) || a.id - b.id
    );

    const totalPages = Math.max(1, Math.ceil(shown.length / PAGE_SIZE));
    currentPage = Math.min(currentPage, totalPages);
    const first = (currentPage - 1) * PAGE_SIZE;
    const pageEvents = shown.slice(first, first + PAGE_SIZE);
    renderPagination(totalPages);

    $("event-status").textContent = shown.length
      ? `Showing ${first + 1}–${first + pageEvents.length} of ${shown.length} events · Page ${currentPage} of ${totalPages}`
      : "No events match these filters. Try another date or clear the filters.";

    for (const event of pageEvents) {
      const card = element("article", "events-card");
      const badge = element("div", "events-date-badge");
      badge.setAttribute("aria-hidden", "true");
      badge.append(
        element("span", "", dateLabel(event.date, {month:"short"})),
        element("strong", "", dateLabel(event.date, {day:"numeric"}))
      );

      const body = element("div", "events-card-body");
      body.append(element("h3", "", event.title));

      const when = element("time", "events-when",
        dateLabel(event.date, {
          weekday:"long", month:"long", day:"numeric", year:"numeric"
        }) + " · " + schedule(event)
      );
      when.dateTime = event.date;
      body.append(
        when,
        element("p", "events-location", event.location || "Poway Library")
      );

      if (event.description) {
        body.append(element("p", "events-description", event.description));
      }

      const tags = element("div", "events-tags");
      tags.append(
        element("span", "", event.event_type || "General"),
        element("span", "", event.audience || "All ages")
      );
      body.append(tags);

      if (admin) {
        const actions = element("div", "events-card-actions");
        actions.append(
          button("Edit event", () => openEditor(event)),
          button("Delete event", () => removeEvent(event))
        );
        body.append(actions);
      }

      card.append(badge, body);
      $("event-list").append(card);
    }
  }

  function renderPagination(totalPages) {
    pagination.hidden = totalPages <= 1;
    if (totalPages <= 1) return;

    function pageButton(label, page, disabled = false) {
      const control = button(label, () => {
        currentPage = page;
        render(false);

        const heading = root.querySelector(".events-results-heading h2");
        heading.tabIndex = -1;
        heading.focus({preventScroll: true});
        heading.scrollIntoView({block: "start", behavior: "auto"});
      });
      control.disabled = disabled;
      return control;
    }

    pagination.append(pageButton("← Previous", currentPage - 1, currentPage === 1));

    for (let page = 1; page <= totalPages; page++) {
      const control = pageButton(String(page), page);
      control.setAttribute("aria-label", "Page " + page);
      if (page === currentPage) {
        control.setAttribute("aria-current", "page");
      }
      pagination.append(control);
    }

    pagination.append(pageButton("Next →", currentPage + 1, currentPage === totalPages));
  }

  async function request(url, options = {}) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    try {
      const response = await fetch(url, {
        credentials:"include", ...options, signal:controller.signal
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(response.status === 401
          ? "Sign in again to manage events."
          : data?.message || `Request failed (${response.status}).`);
      }
      return data;
    } finally {
      clearTimeout(timer);
    }
  }

  async function load() {
    const results = root.querySelector(".events-results");
    results.setAttribute("aria-busy", "true");
    $("event-refresh").disabled = true;
    $("event-status").textContent = "Loading events…";
    loadError = "";

    try {
      const data = await request(api);
      if (!Array.isArray(data)) {
        throw new Error("The events service returned an unexpected response.");
      }

      events = data.filter(e =>
        e && Number.isInteger(e.id) &&
        typeof e.title === "string" &&
        /^\d{4}-\d{2}-\d{2}$/.test(e.date) &&
        !isNaN(dateObject(e.date))
      ).map(e => ({
        ...e,
        audience: e.audience || "All ages",
        event_type: e.event_type || "General"
      }));
    } catch (error) {
      events = [];
      loadError = "Could not load events. " + error.message;
    } finally {
      results.setAttribute("aria-busy", "false");
      $("event-refresh").disabled = false;
      render();
    }
  }

  function toggleTimes() {
    const all = $("event-all-day").checked;
    for (const id of ["event-start", "event-end"]) $(id).disabled = all;
    $("event-start").required = !all;
  }

  function openEditor(event = null) {
    editId = event?.id ?? null;
    color = /^#[0-9a-f]{6}$/i.test(event?.color || "")
      ? event.color : "#24583b";

    $("event-form").reset();
    $("event-form-status").textContent = "";
    $("event-editor-title").textContent = event ? "Edit event" : "Add event";

    const values = {
      "event-title": event?.title || "",
      "event-date": event?.date || today(),
      "event-location": event?.location || "Poway Library",
      "event-start": event?.start_time || "",
      "event-end": event?.end_time || "",
      "event-edit-audience": event?.audience || "All ages",
      "event-edit-type": event?.event_type || "General",
      "event-description": event?.description || ""
    };
    for (const [id, value] of Object.entries(values)) $(id).value = value;

    $("event-all-day").checked = event?.all_day === true;
    toggleTimes();
    dialog.showModal();
    $("event-title").focus();
  }

  $("event-form").addEventListener("submit", async event => {
    event.preventDefault();
    if (busy) return;

    const all = $("event-all-day").checked;
    const start = all ? null : $("event-start").value;
    const end = all ? null : $("event-end").value || null;

    if (end && (!start || end <= start)) {
      $("event-form-status").textContent =
        "End time must be after start time on the same day.";
      return;
    }

    const body = {
      title: $("event-title").value.trim(),
      date: $("event-date").value,
      description: $("event-description").value.trim(),
      color,
      all_day: all,
      start_time: start,
      end_time: end,
      location: $("event-location").value.trim(),
      audience: $("event-edit-audience").value,
      event_type: $("event-edit-type").value
    };

    busy = true;
    $("event-save").disabled = true;
    $("event-form-status").textContent = "Saving…";

    try {
      const saved = await request(
        api + (editId === null ? "" : "/" + editId),
        {
          method: editId === null ? "POST" : "PUT",
          headers: {"Content-Type":"application/json"},
          body: JSON.stringify(body)
        }
      );
      if (!saved || !("start_time" in saved) || !("all_day" in saved)) {
        throw new Error(
          "The backend needs the event-times update. The basic event may have saved; refresh before trying again."
        );
      }
      dialog.close();
      await load();
    } catch (error) {
      $("event-form-status").textContent = error.message;
    } finally {
      busy = false;
      $("event-save").disabled = false;
    }
  });

  async function removeEvent(event) {
    if (!confirm(`Delete “${event.title}”?`)) return;
    try {
      await request(api + "/" + event.id, {method:"DELETE"});
      await load();
    } catch (error) {
      $("event-status").textContent = error.message;
    }
  }

  $("event-filters").addEventListener("submit", event => {
    event.preventDefault();
    render();
  });

  $("event-reset").addEventListener("click", () => {
    $("event-filters").reset();
    render();
  });

  $("event-refresh").addEventListener("click", load);
  $("event-add").addEventListener("click", () => openEditor());
  $("event-all-day").addEventListener("change", toggleTimes);

  for (const id of ["event-close", "event-cancel"]) {
    $(id).addEventListener("click", () => {
      if (!busy) dialog.close();
    });
  }

  dialog.addEventListener("cancel", event => {
    if (busy) event.preventDefault();
  });

  $("event-from").value = today();

  request(base + "/api/fopl/me").then(user => {
    admin = user?.role === "Admin";
    $("event-add").hidden = !admin;
    if (root.querySelector(".events-results").getAttribute("aria-busy") === "false") {
      render();
    }
  }).catch(() => {});

  load();
})();
