import { DB } from '../data/mockDB.js';
import { AgentLog } from '../core/agentLog.js';

export const CRMTool = {
  findClient(name) {
    AgentLog.log('TOOL', 'CRM lookup', name);
    return DB.crm.find(c =>
      c.name.toLowerCase().includes(name.toLowerCase())
    );
  }
};
