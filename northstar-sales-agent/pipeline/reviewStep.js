import { AgentRuntime } from '../core/agentRuntime.js';
import { setState } from '../core/stateManager.js';
import { AGENT_STATES } from '../config/agentStates.js';
import { AgentLog } from '../core/agentLog.js';

export async function reviewStep() {
  setState(AGENT_STATES.REVIEW);
  
  AgentLog.log('REVIEW', 'Proposal ready for approval');

  AgentRuntime.viewModel = {
    type: 'APPROVAL',
    message: 'Review proposal and confirm:',
    actions: [
      { label: '✓ Approve', value: 'APPROVE' },
      { label: '✎ Revise', value: 'REVISE' },
      { label: '✕ Reject', value: 'REJECT' }
    ]
  };

  return true;
}
