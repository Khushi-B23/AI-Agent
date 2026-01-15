// import { AgentLog } from '../core/agentLog.js';

// export function checkConflict(discounts) {
//   const unique = [...new Set(discounts.map(d => d.value))];
//   if (unique.length > 1) {
//     AgentLog.log('CONFLICT', 'Conflicting discounts', discounts);
//     return true;
//   }
//   return false;
// }
import { AgentRuntime } from '../core/agentRuntime.js';
import { AgentLog } from '../core/agentLog.js';

export function handleConflict(discounts) {
  const unique = [...new Set(discounts.map(d => d.value))];
  if (unique.length <= 1) return false;

  AgentLog.log('CONFLICT', 'Discount conflict detected', discounts);

  AgentRuntime.viewModel = {
    type: 'CONFLICT',
    title: 'Conflicting Discounts',
    message: 'Different discounts were mentioned. Please choose one.',
    data: discounts,
    actions: unique.map(v => ({
      label: `${v}%`,
      value: v
    }))
  };

  return true;
}
