// Convert a DoorDash store URL slug to a display name.
// e.g. "panda-express-123" -> "Panda Express 123"
function slugToName(url) {
  const match = url.match(/\/store\/([^/?#]+)/);
  if (!match) return 'Unknown Restaurant';
  return match[1]
    .split('-')
    .map(w => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

// Only accept genuine DoorDash store URLs.
function isValidUrl(url) {
  return (
    typeof url === 'string' &&
    /^https:\/\/www\.doordash\.com\/store\/[^/?#]/.test(url)
  );
}

document.addEventListener('DOMContentLoaded', () => {
  const countEl = document.getElementById('count');
  const listEl = document.getElementById('tab-list');
  const downloadBtn = document.getElementById('download-btn');
  const emptyState = document.getElementById('empty-state');

  // Query all open tabs and filter to DoorDash store pages.
  chrome.tabs.query({}, (tabs) => {
    const ddTabs = tabs
      .filter(t => isValidUrl(t.url))
      .map(t => ({ url: t.url, name: slugToName(t.url) }));

    if (ddTabs.length === 0) {
      emptyState.hidden = false;
      countEl.textContent = '';
      return;
    }

    const n = ddTabs.length;
    countEl.textContent = `Found ${n} DoorDash tab${n === 1 ? '' : 's'}`;

    ddTabs.forEach(tab => {
      const li = document.createElement('li');
      li.textContent = tab.name;
      listEl.appendChild(li);
    });

    downloadBtn.hidden = false;
    downloadBtn.addEventListener('click', () => {
      const html = generateHTML(ddTabs);
      const blob = new Blob([html], { type: 'text/html' });
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = 'dinner-options.html';
      a.click();
      URL.revokeObjectURL(blobUrl);
    });
  });
});

// Build the self-contained shareable HTML file.
function generateHTML(restaurants) {
  const count = restaurants.length;
  const timestamp = new Date().toLocaleString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });

  // Safely encode restaurant data for embedding in a <script> block.
  // JSON.stringify escapes special chars; the replace guards against </script> injection.
  const safeData = JSON.stringify(
    restaurants.map(r => ({ name: r.name, url: r.url }))
  ).replace(/<\//g, '<\\/');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Tonight's Options</title>
  <style>
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: #fff8f0;
      color: #2d2d2d;
      min-height: 100vh;
      padding: 24px 16px 48px;
    }

    .container {
      max-width: 680px;
      margin: 0 auto;
    }

    header {
      text-align: center;
      margin-bottom: 32px;
    }

    header h1 {
      font-size: 32px;
      font-weight: 800;
      color: #2d2d2d;
      margin-bottom: 6px;
      letter-spacing: -0.5px;
    }

    .subtitle {
      font-size: 16px;
      color: #666;
      margin-bottom: 4px;
    }

    .timestamp {
      font-size: 12px;
      color: #aaa;
      margin-bottom: 24px;
    }

    .open-all-wrap {
      display: inline-flex;
      flex-direction: column;
      align-items: center;
      gap: 6px;
    }

    .open-all-btn {
      background: #ff6b35;
      color: #fff;
      border: none;
      border-radius: 10px;
      padding: 12px 28px;
      font-size: 15px;
      font-weight: 700;
      cursor: pointer;
      transition: background 0.15s ease, transform 0.1s ease;
    }

    .open-all-btn:hover { background: #e85a24; }
    .open-all-btn:active { background: #d44d18; transform: scale(0.98); }

    .open-all-hint {
      font-size: 11px;
      color: #aaa;
    }

    .grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: 16px;
      margin-top: 32px;
    }

    @media (min-width: 480px) {
      .grid { grid-template-columns: 1fr 1fr; }
    }

    .card {
      background: #fff;
      border-radius: 12px;
      padding: 20px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.07), 0 0 1px rgba(0,0,0,0.04);
      display: flex;
      flex-direction: column;
      gap: 14px;
    }

    .card h2 {
      font-size: 17px;
      font-weight: 700;
      color: #2d2d2d;
      line-height: 1.3;
    }

    .view-btn {
      display: inline-block;
      background: #fff3ee;
      color: #ff6b35;
      text-decoration: none;
      font-size: 13px;
      font-weight: 600;
      padding: 8px 14px;
      border-radius: 8px;
      align-self: flex-start;
      transition: background 0.15s ease;
    }

    .view-btn:hover { background: #ffe4d6; }

    footer {
      text-align: center;
      margin-top: 48px;
      font-size: 11px;
      color: #ccc;
    }
  </style>
</head>
<body>
  <div class="container">
    <header>
      <h1>Tonight's Options</h1>
      <p class="subtitle">${count} restaurant${count === 1 ? '' : 's'} to choose from</p>
      <p class="timestamp">Shared on ${timestamp}</p>
      <div class="open-all-wrap">
        <button class="open-all-btn" id="open-all">Open All</button>
        <p class="open-all-hint">Opens ${count} tab${count === 1 ? '' : 's'}</p>
      </div>
    </header>

    <div class="grid" id="grid"></div>

    <footer>Made with Tab Roundup</footer>
  </div>

  <script>
    var RESTAURANTS = ${safeData};

    var grid = document.getElementById('grid');

    RESTAURANTS.forEach(function(r) {
      var card = document.createElement('div');
      card.className = 'card';

      var name = document.createElement('h2');
      name.textContent = r.name;

      var link = document.createElement('a');
      link.href = r.url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.className = 'view-btn';
      link.textContent = 'View on DoorDash';

      card.appendChild(name);
      card.appendChild(link);
      grid.appendChild(card);
    });

    document.getElementById('open-all').addEventListener('click', function() {
      RESTAURANTS.forEach(function(r) {
        window.open(r.url, '_blank', 'noopener,noreferrer');
      });
    });
  </script>
</body>
</html>`;
}
