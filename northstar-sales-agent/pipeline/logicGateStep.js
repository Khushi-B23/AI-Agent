import { AgentRuntime } from '../core/agentRuntime.js';
import { setState } from '../core/stateManager.js';
import { AGENT_STATES } from '../config/agentStates.js';
import { AgentLog } from '../core/agentLog.js';

export async function logicGateStep() {
  // Check if entity exists
  if (!AgentRuntime.entity) {
    setState(AGENT_STATES.MISSING_DATA);
    AgentLog.log('LOGIC_GATE', 'No entity loaded');
    AgentRuntime.viewModel = {
      type: 'ERROR',
      message: 'No entity loaded. Please check your input and try again.'
    };
    return true;
  }

  // Check for missing data
  if (!AgentRuntime.entity.deals || AgentRuntime.entity.deals.length === 0) {
    setState(AGENT_STATES.MISSING_DATA);
    AgentLog.log('LOGIC_GATE', 'No deals found for this account');
    AgentRuntime.viewModel = {
      type: 'MISSING_DATA',
      message: `No deals found for ${AgentRuntime.entity.name || 'this account'}. Cannot proceed with proposal generation.`
    };
    return true;
  }

  // Check for ambiguity (multiple deals)
  if (AgentRuntime.entity.deals.length > 1) {
    setState(AGENT_STATES.AMBIGUITY);
    AgentLog.log('LOGIC_GATE', 'Multiple deals found - requiring user selection');
    AgentRuntime.viewModel = {
      type: 'CHOICE',
      message: 'Multiple deals found. Select one:',
      actions: AgentRuntime.entity.deals.map(d => ({
        label: `${d.name} ($${d.value})`,
        value: d
      }))
    };
    return true;
  }

  // Check for conflicting discount requests
  const discounts = (AgentRuntime.constraints || [])
    .map(e => {
      const match = e.body.match(/(\d+)%/);
      return match ? Number(match[1]) : null;
    })
    .filter(d => d !== null);

  const uniqueDiscounts = [...new Set(discounts)];

  if (uniqueDiscounts.length > 1) {
    setState(AGENT_STATES.CONFLICT);
    AgentLog.log('LOGIC_GATE', 'Conflicting discounts detected');
    AgentRuntime.viewModel = {
      type: 'CONFLICT',
      message: 'Conflicting discount requests found:',
      actions: uniqueDiscounts.map(d => ({
        label: `${d}% discount`,
        value: d
      }))
    };
    return true;
  }

  AgentLog.log('LOGIC_GATE', 'All checks passed');
  return false;
}
