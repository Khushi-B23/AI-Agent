import { AgentRuntime } from '../core/agentRuntime.js';
import { setState } from '../core/stateManager.js';
import { AGENT_STATES } from '../config/agentStates.js';
import { AgentLog } from '../core/agentLog.js';
import { ProposalGenerator } from '../tools/proposalGenerator.js';

export async function draftingStep() {
  setState(AGENT_STATES.DRAFTING);

  // Check if we should use database-driven proposal generation
  if (AgentRuntime.dbConnection && AgentRuntime.dbConnection.connected) {
    try {
      AgentLog.log('DRAFTING', '📊 Generating data-driven proposal from connected database...');
      
      // Use database connector for proposal generation
      const generator = new ProposalGenerator(AgentRuntime.dbConnection, AgentRuntime.analysis);
      const clientName = AgentRuntime.entity.name || AgentRuntime.entity.company || 'Client';
      
      const proposal = await generator.generateProposal(clientName, {
        database: true,
        entity: AgentRuntime.entity
      });
      
      AgentRuntime.artifact = {
        ...proposal,
        status: 'DRAFT',
        dataSource: 'Live Database'
      };
      
      AgentLog.log('DRAFTING', '✅ Data-driven proposal generated from database');
      return false;
    } catch (err) {
      AgentLog.log('WARNING', 'Database proposal generation failed, using fallback:', err.message);
    }
  }

  // Fallback to simple drafting if database unavailable
  const selectedDeal = AgentRuntime.entity.deals && AgentRuntime.entity.deals[0] ? AgentRuntime.entity.deals[0] : { value: 50000, name: 'Service Package' };
  const discount = (AgentRuntime.constraints || [])
    .map(e => {
      const match = e.body.match(/(\d+)%/);
      return match ? Number(match[1]) : 0;
    })
    .reduce((max, val) => Math.max(max, val), 0);

  const finalPrice = selectedDeal.value * (1 - discount / 100);

  AgentRuntime.artifact = {
    title: `Sales Proposal: ${selectedDeal.name}`,
    clientName: AgentRuntime.entity.name || 'Client',
    dealName: selectedDeal.name,
    basePrice: selectedDeal.value,
    discountPercent: discount,
    finalPrice: Math.round(finalPrice),
    generatedAt: new Date().toLocaleString(),
    status: 'DRAFT',
    dataSource: 'Fallback'
  };

  AgentLog.log('DRAFTING', 'Fallback proposal generated', {
    price: finalPrice,
    discount: discount + '%'
  });

  return false;
}
