import { AgentLog } from '../core/agentLog.js';

export function finalizeDraft(draft) {
  AgentLog.log('FINALIZE', 'Proposal finalized', draft);
  draft.status = 'FINALIZED';
}
