// import { AgentLog } from '../core/agentLog.js';

// export function checkMissingData(client) {
//   if (!client.deals.length) {
//     AgentLog.log('MISSING_DATA', 'No deals found', client.name);
//     return true;
//   }
//   return false;
// }

import { AgentRuntime } from '../core/agentRuntime.js';
import { AgentLog } from '../core/agentLog.js';

export function handleMissingData(client) {
  if (client.deals.length > 0) return false;

  AgentLog.log('MISSING_DATA', 'No deals found', client.name);

  AgentRuntime.viewModel = {
    type: 'MISSING_DATA',
    title: 'No Active Deals',
    message: 'How would you like to proceed?',
    actions: [
      { label: 'Create New Deal', value: 'CREATE_DEAL' },
      { label: 'Draft Generic Proposal', value: 'GENERIC' }
    ]
  };

  return true;
}
