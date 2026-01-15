// import { AgentLog } from '../core/agentLog.js';

// export function generateDraft(client, deal, discount) {
//   AgentLog.log('DRAFT', 'Draft generated');

//   return {
//     client: client.name,
//     deal: deal.name,
//     base: deal.value,
//     discount,
//     final: deal.value * (1 - discount / 100)
//   };
// }
import { AgentLog } from '../core/agentLog.js';

export function generateDraft(client, deal, discount) {
  AgentLog.log('DRAFT', 'Generating proposal draft');

  return {
    meta: {
      clientId: client.id,
      dealId: deal.id,
      createdAt: new Date().toISOString()
    },
    sections: [
      {
        title: 'Executive Summary',
        content: `Proposal for ${client.name} – ${deal.name}`,
        source: 'CRM'
      },
      {
        title: 'Pricing',
        content: `Base price $${deal.value}, discount ${discount}%`,
        source: 'Email'
      }
    ],
    pricing: {
      base: deal.value,
      discount,
      final: deal.value * (1 - discount / 100)
    },
    status: 'DRAFT'
  };
}
