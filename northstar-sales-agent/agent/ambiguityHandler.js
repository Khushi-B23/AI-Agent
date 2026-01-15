// import { AgentLog } from '../core/agentLog.js';

// export function checkAmbiguity(client) {
//   if (client.deals.length > 1) {
//     AgentLog.log('AMBIGUITY', 'Multiple deals found', client.deals);
//     return true;
//   }
//   return false;
// }

import { AgentRuntime } from '../core/agentRuntime.js';
import { AgentLog } from '../core/agentLog.js';

export function handleAmbiguity(client) {
  if (client.deals.length <= 1) return false;

  AgentLog.log('AMBIGUITY', 'Multiple deals found', client.deals);

  AgentRuntime.viewModel = {
    type: 'AMBIGUITY',
    title: 'Multiple Deals Found',
    message: 'Please select which deal this proposal is for:',
    data: client.deals,
    actions: client.deals.map(d => ({
      label: d.name,
      value: d.id
    }))
  };

  return true;
}
