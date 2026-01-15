// // import { AgentRuntime } from './agentRuntime.js';
// // import { AgentLog } from './agentLog.js';

// // export function setState(state) {
// //   AgentRuntime.state = state;
// //   AgentLog.log('STATE', state);
// // }
// import { AgentRuntime } from './agentRuntime.js';
// import { AgentLog } from './agentLog.js';
// import { render } from '../ui/renderer.js';
// import { renderLog } from '../ui/brainLogView.js';

// export function setState(state) {
//   AgentRuntime.state = state;
//   AgentLog.log('STATE', state);

//   // 🔥 ALWAYS re-render on state change
//   render();
//   renderLog();
// }

import { AgentRuntime } from './agentRuntime.js';
import { AgentLog } from './agentLog.js';
import { render } from '../ui/renderer.js';
import { renderLog } from '../ui/brainLogView.js';

export function setState(state) {
  AgentRuntime.state = state;
  AgentLog.log('STATE', state);
  render();
  renderLog();
}
