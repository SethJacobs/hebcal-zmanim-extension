// Utility to get saved settings
async function getSettings() {
  return new Promise(resolve => {
    chrome.storage.sync.get(
      {
        zip: '10033',
        candleOffset: 18,
        zmanMethod: 'MGA',            // 'MGA' or 'GRA'
        tzeitMethod: 'tzeit72min',    // 'tzeit72min' | 'tzeit50min' | 'tzeit42min' | 'tzeit'
        useGeolocation: false
      },
      resolve
    );
  });
}

function formatTime(value) {
  if (!value) return 'N/A';
  const d = new Date(value);
  if (isNaN(d.getTime())) return 'N/A';
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

// Safely pick the first key that exists
function pickTime(times, keys) {
  for (const k of keys) {
    if (times && Object.prototype.hasOwnProperty.call(times, k) && times[k]) {
      return times[k];
    }
  }
  return null;
}

// Compose URL for Hebcal request
function buildUrl({ zip, candleOffset, coords }) {
  const base = 'https://www.hebcal.com/zmanim?cfg=json';
  const b = `&b=${encodeURIComponent(String(candleOffset))}`;
  if (coords && Number.isFinite(coords.latitude) && Number.isFinite(coords.longitude)) {
    return `${base}&latitude=${encodeURIComponent(coords.latitude)}&longitude=${encodeURIComponent(coords.longitude)}${b}`;
  }
  return `${base}&zip=${encodeURIComponent(zip)}${b}`;
}

async function fetchZmanimWithFallback(settings) {
  const { useGeolocation } = settings;
  let coords = null;

  if (useGeolocation && navigator.geolocation) {
    try {
      coords = await new Promise((resolve, reject) => {
        const opts = { enableHighAccuracy: false, timeout: 4000, maximumAge: 300000 };
        navigator.geolocation.getCurrentPosition(
          (pos) => resolve({ latitude: pos.coords.latitude, longitude: pos.coords.longitude }),
          (err) => reject(err),
          opts
        );
      });
    } catch (e) {
      // Fall back to ZIP silently
      console.warn('Geolocation failed, falling back to ZIP:', e?.message || e);
      coords = null;
    }
  }

  const url = buildUrl({ ...settings, coords });
  const res = await fetch(url, { method: 'GET' });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const json = await res.json();
  return { data: json, coordsTried: coords };
}

function makeRow(label, valueIso) {
  const li = document.createElement('li');
  const l = document.createElement('span');
  l.className = 'label';
  l.textContent = label;

  const t = document.createElement('span');
  t.className = 'time';
  t.textContent = formatTime(valueIso);

  li.appendChild(l);
  li.appendChild(t);
  return li;
}

async function render() {
  const statusEl = document.getElementById('status');
  const metaEl   = document.getElementById('meta');
  const listEl   = document.getElementById('zmanim');
  const methodEl = document.getElementById('methodRow');
  const footerEl = document.getElementById('footer');

  listEl.innerHTML = '';
  metaEl.textContent = '';
  methodEl.textContent = '';
  footerEl.textContent = '';
  statusEl.textContent = 'Loading…';

  try {
    const settings = await getSettings();
    const { data, coordsTried } = await fetchZmanimWithFallback(settings);
    const times = data?.times || {};

    const where = data?.location?.title
      || (coordsTried ? `Lat ${coordsTried.latitude.toFixed(3)}, Lon ${coordsTried.longitude.toFixed(3)}` : `ZIP ${settings.zip}`);

    const today = new Date().toLocaleDateString([], { year: 'numeric', month: 'short', day: 'numeric' });
    metaEl.textContent = `${where} — ${today}`;

    const zmanMethod = (settings.zmanMethod || 'MGA').toUpperCase();
    const tzeitMethod = settings.tzeitMethod || 'tzeit72min';

    methodEl.innerHTML = `
      <span>Method: <strong>${zmanMethod}</strong></span>
      <span class="badge">Tzeit: ${tzeitMethod}</span>
      ${settings.useGeolocation ? '<span class="badge">Geo</span>' : ''}
    `;

    // Keys for Shma / Tefilah by method (be defensive about variants)
    const shmaKeys = zmanMethod === 'MGA'
      ? ['sofZmanShmaMGA', 'sofZmanShma_MGA', 'sofZmanShmaMogenAvraham']
      : ['sofZmanShmaGRA', 'sofZmanShmaGra', 'sofZmanShma'];

    const tefilaKeys = zmanMethod === 'MGA'
      ? ['sofZmanTfillaMGA', 'sofZmanTfilaMGA', 'sofZmanTefilaMGA', 'sofZmanTfilla'] // last is generic fallback
      : ['sofZmanTfillaGRA', 'sofZmanTfilaGRA', 'sofZmanTfilla'];

    // Tzeit options (try list, fall back to 'tzeit' generic if needed)
    const tzeitKeysMap = {
      'tzeit72min': ['tzeit72min', 'tzeit72'],
      'tzeit50min': ['tzeit50min'],
      'tzeit42min': ['tzeit42min'],
      'tzeit': ['tzeit', 'tzeit8_5deg', 'tzeit8_5Deg'] // common default on Hebcal is ~8.5°, but be flexible
    };
    const tzeitKeys = tzeitKeysMap[tzeitMethod] || tzeitKeysMap['tzeit'];

    // Build rows
    listEl.appendChild(makeRow('Netz (Sunrise)', times.sunrise));
    listEl.appendChild(makeRow(`Sof Zman Shema (${zmanMethod})`, pickTime(times, shmaKeys)));
    listEl.appendChild(makeRow(`Sof Zman Tefilah (${zmanMethod})`, pickTime(times, tefilaKeys)));
    listEl.appendChild(makeRow('Shkiah (Sunset)', times.sunset));
    listEl.appendChild(makeRow(`Tzeit (${tzeitMethod})`, pickTime(times, tzeitKeys)));

    statusEl.textContent = 'Ready';
    footerEl.textContent = `Updated at ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
  } catch (err) {
    statusEl.textContent = 'Error';
    const listEl = document.getElementById('zmanim');
    listEl.innerHTML = '';
    const li = document.createElement('li');
    li.textContent = 'Could not load zmanim. Check settings or network.';
    listEl.appendChild(li);
    console.error(err);
  }
}

document.getElementById('refresh').addEventListener('click', render);
render();
