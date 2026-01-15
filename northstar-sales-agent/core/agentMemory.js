// import { AgentRuntime } from './agentRuntime.js';
// import { AgentLog } from './agentLog.js';

// export const AgentMemory = {
//   history: [],

//   snapshot() {
//     this.history.push(JSON.parse(JSON.stringify(AgentRuntime)));
//   },

//   undo() {
//     if (!this.history.length) return;
//     Object.assign(AgentRuntime, this.history.pop());
//     AgentLog.log('UNDO', 'Reverted to previous state');
//   }
// };



export const AgentMemory = {
  save() {
    localStorage.setItem('agent_runtime', JSON.stringify(AgentRuntime));
  },
  load() {
    const data = localStorage.getItem('agent_runtime');
    if (data) Object.assign(AgentRuntime, JSON.parse(data));
  }
};
