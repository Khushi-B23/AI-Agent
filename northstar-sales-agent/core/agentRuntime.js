// import { AGENT_STATES } from '../config/agentStates.js';

// export const AgentRuntime = {
//   state: AGENT_STATES.IDLE,
//   context: {},
//   draft: null
// };




// v2
// 



// v3
// import { AGENT_STATES } from '../config/agentStates.js';

// export const AgentRuntime = {
//   state: AGENT_STATES.IDLE,

//   // generic, not sales-specific
//   entity: null,
//   constraints: [],
//   conflicts: [],
//   artifact: null,

//   viewModel: null,

//   pipeline: [],
//   pipelineIndex: 0,
//   stepHandlers: {}
// };


// v4
import { AGENT_STATES } from '../config/agentStates.js';

export const AgentRuntime = {
  state: AGENT_STATES.IDLE,

  // content-independent runtime
  entity: null,
  constraints: [],
  conflicts: [],

  artifact: null,
  viewModel: null,

  pipeline: [],
  pipelineIndex: 0,
  stepHandlers: {}
};
