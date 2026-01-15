import { DB } from '../data/mockDB.js';
import { AgentLog } from '../core/agentLog.js';

export const EmailTool = {
  getEmails(contact) {
    AgentLog.log('TOOL', 'Fetching emails', contact);
    return DB.emails.filter(e => e.from === contact);
  },

  extractDiscounts(emails) {
    return emails
      .map(e => {
        const m = e.body.match(/(\d+)%/);
        return m ? { value: +m[1], source: e.date } : null;
      })
      .filter(Boolean);
  }
};
