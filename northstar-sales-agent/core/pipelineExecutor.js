// import { AgentRuntime } from './agentRuntime.js';
// import { setState } from './stateManager.js';
// import { AGENT_STATES } from '../config/agentStates.js';
// import { AgentRuntime } from './agentRuntime.js';


// export async function runPipeline(fromStep = 0) {
//   const pipeline = AgentRuntime.pipeline;

//   for (let i = fromStep; i < pipeline.length; i++) {
//     AgentRuntime.pipelineIndex = i;
//     const step = pipeline[i];

//     const shouldPause = await AgentRuntime.stepHandlers[step]();
//     if (shouldPause) return; // agent halted for user input
//   }
// }

import { AgentRuntime } from './agentRuntime.js';

export async function runPipeline(fromStep = 0) {
  const pipeline = AgentRuntime.pipeline;

  for (let i = fromStep; i < pipeline.length; i++) {
    AgentRuntime.pipelineIndex = i;
    const step = pipeline[i];

    const handler = AgentRuntime.stepHandlers[step];
    if (!handler) {
      throw new Error(`No handler registered for pipeline step: ${step}`);
    }

    const shouldPause = await handler();
    if (shouldPause) return; // agent halted for user input
  }
}
