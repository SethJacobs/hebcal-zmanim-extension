function load() {
  chrome.storage.sync.get(
    {
      zip: '10033',
      candleOffset: 18,
      zmanMethod: 'MGA',
      tzeitMethod: 'tzeit72min',
      useGeolocation: false
    },
    ({ zip, candleOffset, zmanMethod, tzeitMethod, useGeolocation }) => {
      document.getElementById('zip').value = String(zip ?? '');
      document.getElementById('candleOffset').value = String(candleOffset ?? 18);
      document.getElementById('zmanMethod').value = String(zmanMethod ?? 'MGA');
      document.getElementById('tzeitMethod').value = String(tzeitMethod ?? 'tzeit72min');
      document.getElementById('useGeolocation').checked = !!useGeolocation;
    }
  );
}

function save() {
  const zip = (document.getElementById('zip').value || '').trim();
  const candleOffset = parseInt(document.getElementById('candleOffset').value, 10);
  const zmanMethod = document.getElementById('zmanMethod').value;
  const tzeitMethod = document.getElementById('tzeitMethod').value;
  const useGeolocation = document.getElementById('useGeolocation').checked;

  const status = document.getElementById('status');
  if (!zip) {
    status.textContent = 'Please enter a ZIP code as a fallback.';
    return;
  }

  chrome.storage.sync.set(
    {
      zip,
      candleOffset: Number.isFinite(candleOffset) ? candleOffset : 18,
      zmanMethod: (zmanMethod === 'GRA') ? 'GRA' : 'MGA',
      tzeitMethod: ['tzeit72min','tzeit50min','tzeit42min','tzeit'].includes(tzeitMethod) ? tzeitMethod : 'tzeit72min',
      useGeolocation: !!useGeolocation
    },
    () => {
      status.textContent = 'Saved. You can close this tab.';
      setTimeout(() => (status.textContent = ''), 2500);
    }
  );
}

document.getElementById('save').addEventListener('click', save);
document.addEventListener('DOMContentLoaded', load);
