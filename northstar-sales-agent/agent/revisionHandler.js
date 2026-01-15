import { AgentLog } from '../core/agentLog.js';

export function applyRevision(draft, feedback) {
  AgentLog.log('REVISION', feedback);
  if (feedback.includes('5%')) {
    draft.discount = 5;
    draft.final = draft.base * 0.95;
  }
}
