import { AgentLog } from '../core/agentLog.js';

export function requestApproval(draft) {
  AgentLog.log('REVIEW', 'Awaiting approval', draft);
}
