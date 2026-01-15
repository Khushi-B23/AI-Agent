// import { AgentRuntime } from '../core/agentRuntime.js';

// export function render() {
//   document.getElementById('state').innerText = AgentRuntime.state;
//   document.getElementById('output').innerText =
//     JSON.stringify(AgentRuntime.draft, null, 2);
// }








// // v2
// import { AgentRuntime } from '../core/agentRuntime.js';

// export function render() {
//   document.getElementById('state').innerText = AgentRuntime.state;

//   const output = document.getElementById('output');

//   if (AgentRuntime.viewModel) {
//     output.innerText = JSON.stringify(AgentRuntime.viewModel, null, 2);
//     return;
//   }

//   if (AgentRuntime.draft) {
//     output.innerText = JSON.stringify(AgentRuntime.draft, null, 2);
//     return;
//   }

//   output.innerText = '';
// }





// v3
import { AgentRuntime } from '../core/agentRuntime.js';

export function render() {
  const stateEl = document.getElementById('state');
  const outputEl = document.getElementById('output');

  if (stateEl) {
    const state = AgentRuntime.state || 'IDLE';
    stateEl.innerText = `State: ${state}`;
  }

  if (outputEl) {
    if (AgentRuntime.viewModel) {
      outputEl.innerText = JSON.stringify(AgentRuntime.viewModel, null, 2);
    } else if (AgentRuntime.artifact) {
      outputEl.innerText = JSON.stringify(AgentRuntime.artifact, null, 2);
    } else if (AgentRuntime.entity) {
      outputEl.innerText = JSON.stringify(AgentRuntime.entity, null, 2);
    } else {
      outputEl.innerText = 'Ready to process input...';
    }
  }
}
