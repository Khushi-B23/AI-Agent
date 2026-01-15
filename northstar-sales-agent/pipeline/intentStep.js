import { AgentRuntime } from '../core/agentRuntime.js';
import { setState } from '../core/stateManager.js';
import { AGENT_STATES } from '../config/agentStates.js';
import { AgentLog } from '../core/agentLog.js';

export async function intentStep() {
  setState(AGENT_STATES.INTENT);
  const inputEl = document.getElementById('userInput');
  const input = inputEl ? inputEl.value.trim() : '';

  if (!input) {
    AgentLog.log('ERROR', 'No input provided');
    return true;
  }

  // Try to match "proposal for CompanyName" format
  let match = input.match(/proposal for (.+)/i);
  let clientName;
  
  if (match) {
    clientName = match[1].trim();
  } else {
    // If no match, treat entire input as company name
    clientName = input;
  }

  AgentLog.log('INTENT', 'Intent recognized', clientName);
  AgentRuntime.entity = { name: clientName };
  return false;
}
