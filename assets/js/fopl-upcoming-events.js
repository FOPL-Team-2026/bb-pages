// Explorer request and rendering code generated with OpenAI Codex assistance.
(() => {
  const explorer = document.querySelector('#upcoming-events');
  const form = explorer.querySelector('form');
  const button = form.querySelector('button');
  const status = explorer.querySelector('#event-search-status');
  const results = explorer.querySelector('#event-search-results');
  const formatDate = new Intl.DateTimeFormat('en-US', {
    dateStyle: 'long',
    timeZone: 'UTC',
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (button.disabled) return;

    const params = new URLSearchParams(new FormData(form));
    button.disabled = true;
    results.replaceChildren();
    status.textContent = 'Loading events…';

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);
    try {
      const response = await fetch(`${window.FOPL_BACKEND}/api/fopl/events/upcoming?${params}`, {
        signal: controller.signal,
      });
      if (!response.ok) throw new Error(`Events request returned ${response.status}`);

      const events = await response.json();
      const cards = events.map((event) => {
        const card = document.createElement('article');
        const title = document.createElement('h3');
        const date = document.createElement('time');
        const dateLine = document.createElement('p');

        title.textContent = event.title;
        date.dateTime = event.date;
        date.textContent = formatDate.format(new Date(event.date));
        dateLine.append(date);
        card.append(title, dateLine);

        if (event.description) {
          const description = document.createElement('p');
          description.textContent = event.description;
          card.append(description);
        }
        return card;
      });
      results.replaceChildren(...cards);
      const count = cards.length;
      status.textContent = count
        ? `Found ${count} ${count === 1 ? 'event' : 'events'}.`
        : 'No upcoming events match your search.';
    } catch {
      status.textContent = 'Could not load events. Please try again.';
    } finally {
      clearTimeout(timeout);
      button.disabled = false;
    }
  });
})();
