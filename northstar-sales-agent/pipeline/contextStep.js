import { GraphTool } from '../tools/GraphTool.js';
import { AgentRuntime } from '../core/agentRuntime.js';
import { setState } from '../core/stateManager.js';
import { AGENT_STATES } from '../config/agentStates.js';
import { AgentLog } from '../core/agentLog.js';

export async function contextStep() {
  setState(AGENT_STATES.CONTEXT);

  // Try to fetch from connected database first
  let account = null;
  let constraints = [];
  
  // Check if database is connected and available
  if (window.currentConnector && window.currentConnector.connected) {
    try {
      console.log('[ContextStep] 🔍 Searching database for:', AgentRuntime.entity.name);
      
      // Try to query database
      const customers = await window.currentConnector.query('SELECT * FROM customers').catch(() => []);
      const deals = await window.currentConnector.query('SELECT * FROM deals').catch(() => []);
      const emails = await window.currentConnector.query('SELECT * FROM emails').catch(() => []);
      
      console.log(`[ContextStep] Database query results: ${customers.length} customers, ${deals.length} deals, ${emails.length} emails`);
      
      account = customers.find(c => 
        (c.name && c.name.toLowerCase().includes(AgentRuntime.entity.name.toLowerCase())) ||
        (c.company && c.company.toLowerCase().includes(AgentRuntime.entity.name.toLowerCase()))
      );
      
      if (account) {
        // Join deals with customer
        const customerDeals = deals.filter(d => d.customer_id === account.id).map(d => ({
          id: d.id,
          name: d.description || 'Deal',
          value: d.amount || 0
        }));
        
        // Transform to expected format
        account = {
          ...account,
          name: account.name || account.company,
          contact: account.email,
          deals: customerDeals
        };
        
        AgentLog.log('CONTEXT', '✓ Account found in database', account.name || account.company);
        console.log(`[ContextStep] ✅ Found account in database with ${customerDeals.length} deal(s)`);
        
        // Get email constraints
        const accountEmails = emails.filter(e => 
          e.from_address === account.email || e.from === account.email ||
          e.to_address === account.email || e.to === account.email
        );
        
        AgentRuntime.entity = account;
        AgentRuntime.constraints = accountEmails;
        AgentRuntime.usingDatabase = true;
        AgentRuntime.dbConnection = window.currentConnector;
        
        AgentLog.log('CONTEXT', `Found ${accountEmails.length} email constraint(s)`);
        return false;
      } else {
        console.warn('[ContextStep] ⚠️ Account not found in database, falling back to mock data');
      }
    } catch (err) {
      console.error('[ContextStep] ❌ Database lookup failed:', err);
      console.log('[ContextStep] 🔄 Falling back to mock data');
      AgentLog.log('WARNING', 'Database lookup error, using mock data:', err.message);
    }
  }

  // Fallback to GraphTool if database not available
  account = GraphTool.query('CRM_ACCOUNT', {
    name: AgentRuntime.entity.name
  });

  if (!account) {
    AgentLog.log('ERROR', 'Account not found', AgentRuntime.entity.name);
    AgentRuntime.viewModel = {
      type: 'ERROR',
      message: `Account "${AgentRuntime.entity.name}" not found. Please connect to database or check the name.`
    };
    return true;
  }

  AgentLog.log('CONTEXT', 'Account loaded from CRM', account.name);
  AgentRuntime.entity = account;
  AgentRuntime.constraints = GraphTool.query('MAIL_FROM_CONTACT', {
    email: account.contact
  });

  AgentLog.log('CONTEXT', `Found ${AgentRuntime.constraints.length} constraint(s)`);

  return false;
}
