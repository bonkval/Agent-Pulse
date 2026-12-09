const $ = (id) => document.getElementById(id);
const compactTokens = new Intl.NumberFormat(undefined, { notation: 'compact', maximumFractionDigits: 1 });

function valueOrDash(value) {
  return value === null || value === undefined || value === '' ? '-' : value;
}

function renderStatus(status) {
  if (!status) return;
  document.body.dataset.theme = status.theme === 'light' ? 'light' : 'dark';
  $('primary-value').textContent = valueOrDash(status.primary);
  $('secondary-value').textContent = valueOrDash(status.secondary);
  const antigravity = status.antigravity;
  $('antigravity-value').textContent = valueOrDash(antigravity?.remaining);
  $('today-value').textContent = Number.isFinite(status.todayTokens) ? compactTokens.format(status.todayTokens) : '-';
  document.body.dataset.activity = status.activity?.state || 'idle';
  const activity = status.activity?.state === 'error'
    ? (status.activity.text || 'Offline')
    : status.activity?.state === 'working'
      ? (status.activity.text || 'Working')
      : 'Idle';
  const quota = antigravity ? `Antigravity: ${antigravity.remaining} · ${antigravity.group} · ${antigravity.name}` : 'Antigravity quota unavailable';
  $('taskbar-status').title = `Codex 5h: ${status.primary} | Week: ${status.secondary} | Today: ${status.today} | ${activity}\n${quota}`;
  $('taskbar-status').setAttribute('aria-label', $('taskbar-status').title + '. Open Agent Pulse');
}

$('taskbar-status').addEventListener('click', () => window.codexPulseTaskbar.show());
$('taskbar-status').addEventListener('keydown', (event) => {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    window.codexPulseTaskbar.show();
  }
});
window.codexPulseTaskbar.onStatus(renderStatus);
