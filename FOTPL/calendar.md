---
layout: fopl-section
title: Library Events
permalink: /calendar
description: Find events and activities at Friends of the Poway Library.
fopl_section: calendar
fopl_nav_active: calendar
---

<link rel="stylesheet" href="{{ '/assets/css/fopl-calendar.css' | relative_url }}">

<div class="events-page" id="fopl-events">
  <header class="events-heading">
    <div>
      <p class="events-eyebrow">FRIENDS OF THE POWAY LIBRARY</p>
      <h1>Find your next library event.</h1>
      <p>Discover activities, book sales, and ways to connect.</p>
    </div>
    <button id="event-add" type="button" hidden>Add event</button>
  </header>

  <p class="events-notice">All event times are local to Poway, California.</p>

  <div class="events-layout">
    <aside class="events-filters" aria-labelledby="event-filter-title">
      <h2 id="event-filter-title">Find events</h2>
      <form id="event-filters">
        <label for="event-search">Search events</label>
        <input id="event-search" type="search" maxlength="100" placeholder="Title or description">

        <label for="event-from">From</label>
        <input id="event-from" type="date">

        <label for="event-until">Until</label>
        <input id="event-until" type="date">

        <label for="event-audience">Audience</label>
        <select id="event-audience">
          <option value="">All audiences</option>
          <option>All ages</option>
          <option>Kids</option>
          <option>Teens</option>
          <option>Adults</option>
        </select>

        <label for="event-type">Event type</label>
        <select id="event-type">
          <option value="">All types</option>
          <option>General</option>
          <option>Book sale</option>
          <option>Storytime</option>
          <option>Book club</option>
          <option>Workshop</option>
          <option>Community</option>
        </select>

        <div class="events-filter-actions">
          <button type="submit">Apply filters</button>
          <button type="button" id="event-reset" class="events-secondary">Clear filters</button>
        </div>
      </form>
    </aside>

    <section class="events-results" aria-label="Event results" aria-busy="true">
      <div class="events-results-heading">
        <h2>Upcoming events</h2>
        <button type="button" id="event-refresh" class="events-secondary">Refresh</button>
      </div>
      <p id="event-status" role="status" aria-live="polite">Loading events…</p>
      <div id="event-list" class="events-list"></div>
    </section>
  </div>
</div>

<dialog id="event-editor" class="events-editor" aria-labelledby="event-editor-title">
  <form id="event-form">
    <div class="events-editor-heading">
      <h2 id="event-editor-title">Add event</h2>
      <button type="button" id="event-close" class="events-secondary">Close</button>
    </div>
    <p>Times use Poway local time. End times must be later on the same day.</p>

    <label for="event-title">Event title</label>
    <input id="event-title" maxlength="255" required>

    <div class="events-form-grid">
      <div>
        <label for="event-date">Date</label>
        <input id="event-date" type="date" required>
      </div>
      <div>
        <label for="event-location">Location</label>
        <input id="event-location" maxlength="200" value="Poway Library" required>
      </div>
    </div>

    <label class="events-checkbox">
      <input id="event-all-day" type="checkbox"> All-day event
    </label>

    <div class="events-form-grid">
      <div>
        <label for="event-start">Start time</label>
        <input id="event-start" type="time" required>
      </div>
      <div>
        <label for="event-end">End time (optional)</label>
        <input id="event-end" type="time">
      </div>
      <div>
        <label for="event-edit-audience">Audience</label>
        <select id="event-edit-audience">
          <option>All ages</option>
          <option>Kids</option>
          <option>Teens</option>
          <option>Adults</option>
        </select>
      </div>
      <div>
        <label for="event-edit-type">Event type</label>
        <select id="event-edit-type">
          <option>General</option>
          <option>Book sale</option>
          <option>Storytime</option>
          <option>Book club</option>
          <option>Workshop</option>
          <option>Community</option>
        </select>
      </div>
    </div>

    <label for="event-description">Description</label>
    <textarea id="event-description" rows="4" maxlength="5000"></textarea>

    <p id="event-form-status" role="status" aria-live="polite"></p>

    <div class="events-editor-actions">
      <button type="button" id="event-cancel" class="events-secondary">Cancel</button>
      <button type="submit" id="event-save">Save event</button>
    </div>
  </form>
</dialog>

<script src="{{ '/assets/js/fopl-calendar.js' | relative_url }}" defer></script>
