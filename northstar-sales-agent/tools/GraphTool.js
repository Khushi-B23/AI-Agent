import { DB } from '../data/mockDB.js';
import { AgentLog } from '../core/agentLog.js';

export const GraphTool = {
  query(type, payload) {
    AgentLog.log('GRAPH_QUERY', type, payload);

    switch (type) {
      case 'CRM_ACCOUNT':
        return DB.crm.find(c =>
          c.name.toLowerCase().includes(payload.name.toLowerCase())
        );

      case 'MAIL_FROM_CONTACT':
        return DB.emails.filter(e => e.from === payload.email);

      default:
        throw new Error(`Unknown graph query: ${type}`);
    }
  }
};
