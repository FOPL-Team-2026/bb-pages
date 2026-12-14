---
layout: fopl
title: Friends of the Poway Library
permalink: /home
description: Discover books, events, and volunteer opportunities with Friends of the Poway Library.
fopl_nav_active: home
fopl_home: true
---

<main id="main-content" class="fopl-landing" tabindex="-1">
  <section class="fl-hero fl-container" aria-labelledby="fl-welcome">
    <div class="fl-hero-copy">
      <p class="fl-eyebrow">
        <span aria-hidden="true"></span> Community powered. Since 1978.
      </p>
      <h1 id="fl-welcome">Good books.<br><span>Great community.</span></h1>
      <p class="fl-hero-description">Find your next favorite and support the Poway Library. Every purchase makes a difference.</p>
      <div class="fl-actions">
        <a class="fl-button fl-button--primary" href="{{ "/bookstore" | relative_url }}">Visit the bookstore <span aria-hidden="true">↗</span></a>
        <a class="fl-text-link" href="{{ "/volunteer" | relative_url }}">Get involved <span aria-hidden="true">→</span></a>
      </div>
    </div>
    <figure class="fl-hero-art">
      <img src="{{ "/FOTPL/Images/fopllogo.png" | relative_url }}" alt="Friends of the Poway Library logo" width="474" height="288" fetchpriority="high">
    </figure>
  </section>

  <section class="fl-section fl-container" aria-labelledby="fl-explore-title">
    <div class="fl-section-heading">
      <h2 id="fl-explore-title">What brings you here?</h2>
      <p>A good place to start.</p>
    </div>

    <div class="fl-explore-grid">
      <a class="fl-explore-card" href="{{ "/bookstore" | relative_url }}">
        <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M8 20h32v22H8zm-3 0 5-13h28l5 13M16 42V28h16v14M5 20c0 6 8 6 8 0 0 6 8 6 8 0 0 6 8 6 8 0 0 6 8 6 8 0 0 6 6 6 6 0"/></svg>
        <div><h3>Bookstore</h3><p>Pre-loved books. New favorites. A good cause.</p></div>
        <span class="fl-card-link" aria-hidden="true">→</span>
      </a>

      <a class="fl-explore-card" href="{{ "/catalog" | relative_url }}">
        <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M24 12C17 7 9 8 4 10v29c7-3 14-2 20 2 6-4 13-5 20-2V10c-5-2-13-3-20 2Zm0 0v29M10 17h8m-8 7h8m12-7h8m-8 7h8"/></svg>
        <div><h3>Book catalog</h3><p>Find a title, author, or your next discovery.</p></div>
        <span class="fl-card-link" aria-hidden="true">→</span>
      </a>

      <a class="fl-explore-card" href="{{ "/calendar" | relative_url }}">
        <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="7" y="10" width="34" height="32" rx="3"/><path d="M7 20h34M16 5v10M32 5v10m-17 14h5m8 0h5m-18 7h5"/></svg>
        <div><h3>Events</h3><p>See what is happening at your library.</p></div>
        <span class="fl-card-link" aria-hidden="true">→</span>
      </a>

      <a class="fl-explore-card" href="{{ "/volunteer" | relative_url }}">
        <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M24 39S6 29 6 17a10 10 0 0 1 18-6 10 10 0 0 1 18 6c0 12-18 22-18 22Z"/><path d="M17 23h14m-7-7v14"/></svg>
        <div><h3>Volunteer</h3><p>A little of your time makes a difference.</p></div>
        <span class="fl-card-link" aria-hidden="true">→</span>
      </a>

      <a class="fl-explore-card" href="{{ "/news" | relative_url }}">
        <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="8" y="6" width="32" height="36" rx="2"/><path d="M15 14h18M15 21h18M15 28h7m5 0h6m-18 7h7m5 0h6"/></svg>
        <div><h3>Newsletters</h3><p>Library updates and stories from our community.</p></div>
        <span class="fl-card-link" aria-hidden="true">→</span>
      </a>

      <a class="fl-explore-card" href="{{ "/history" | relative_url }}">
        <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="24" cy="24" r="18"/><path d="M24 16v10l7 5M8 10 3 15m37-5 5 5"/></svg>
        <div><h3>Our story</h3><p>Neighbors supporting the Poway Library.</p></div>
        <span class="fl-card-link" aria-hidden="true">→</span>
      </a>
    </div>
  </section>
<div class="fl-container fl-events-wrap">
<a class="fl-text-link" href="{{ "/calendar" | relative_url }}">Explore upcoming events →</a>
</div>

<details class="fl-events">
<summary>Explore upcoming events</summary>
<section id="upcoming-events" aria-labelledby="upcoming-events-title">
      <h2 id="upcoming-events-title">Upcoming Events Explorer</h2>
      <form class="fopl-actions fopl-event-search">
        <label for="event-query">Search event titles
          <input id="event-query" type="search" name="query" maxlength="100" placeholder="e.g. book sale">
        </label>
        <label for="event-limit">Maximum events
          <select id="event-limit" name="limit">
            <option value="1">1</option>
            <option value="2">2</option>
            <option value="5" selected>5</option>
            <option value="10">10</option>
            <option value="20">20</option>
          </select>
        </label>
        <label class="fopl-event-window">
          <input type="checkbox" name="next_seven_days" value="true">
          Next 7 Days
        </label>
        <button class="fopl-button" type="submit">Find Events</button>
      </form>
      <p id="event-search-status" role="status"></p>
      <div id="event-search-results" class="fopl-resource-grid"></div>
      <p><a href="{{ '/calendar' | relative_url }}">View the full calendar →</a></p>
    </section>
</details>
</main>

<script defer src="{{ '/assets/js/fopl-upcoming-events.js' | relative_url }}"></script>
