// import { AgentLog } from '../core/agentLog.js';

// export function renderLog() {
//   document.getElementById('log').innerHTML =
//     AgentLog.entries.map(e => `[${e.type}] ${e.message}`).join('<br>');
// }


import { AgentLog } from '../core/agentLog.js';

export function renderLog() {
  const logEl = document.getElementById('log');
  if (!logEl) return;

  const html = AgentLog.entries
    .map(e => {
      const dataStr = e.data ? ` | ${JSON.stringify(e.data).substring(0, 100)}` : '';
      return `<div><strong>[${e.type}]</strong> ${e.message}${dataStr}</div>`;
    })
    .join('');

  logEl.innerHTML = html;
  
  // Auto-scroll to bottom
  logEl.scrollTop = logEl.scrollHeight;
}
