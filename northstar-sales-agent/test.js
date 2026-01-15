#!/usr/bin/env node
/**
 * Test script to validate all module exports and basic functionality
 */

import { AGENT_STATES } from './config/agentStates.js';
import { AgentRuntime } from './core/agentRuntime.js';
import { AgentLog } from './core/agentLog.js';
import { runPipeline } from './core/pipelineExecutor.js';
import { DB } from './data/mockDB.js';
import { CRMTool } from './tools/crmTool.js';
import { EmailTool } from './tools/emailTool.js';
import { GraphTool } from './tools/GraphTool.js';

console.log(`
╔════════════════════════════════════════════════════════════╗
║  🧪 Northstar Sales Agent - Module Validation              ║
╚════════════════════════════════════════════════════════════╝
`);

const tests = [
  {
    name: 'AGENT_STATES exports',
    fn: () => {
      const required = ['IDLE', 'INTENT', 'CONTEXT', 'DRAFTING', 'REVIEW'];
      const missing = required.filter(s => !AGENT_STATES[s]);
      if (missing.length) throw new Error(`Missing states: ${missing.join(', ')}`);
      return '✓ All states defined';
    }
  },
  {
    name: 'AgentRuntime initializes',
    fn: () => {
      if (!AgentRuntime.pipeline) throw new Error('Missing pipeline');
      if (!AgentRuntime.stepHandlers) throw new Error('Missing stepHandlers');
      return '✓ Runtime ready';
    }
  },
  {
    name: 'AgentLog functionality',
    fn: () => {
      AgentLog.clear();
      AgentLog.log('TEST', 'test message');
      if (AgentLog.entries.length !== 1) throw new Error('Log failed');
      return `✓ Logged: ${AgentLog.entries[0].message}`;
    }
  },
  {
    name: 'Database has data',
    fn: () => {
      if (!DB.crm || !DB.crm.length) throw new Error('No CRM data');
      if (!DB.emails || !DB.emails.length) throw new Error('No email data');
      return `✓ CRM: ${DB.crm.length} clients, Emails: ${DB.emails.length}`;
    }
  },
  {
    name: 'CRMTool queries',
    fn: () => {
      const client = CRMTool.findClient('Acme');
      if (!client) throw new Error('CRM query failed');
      return `✓ Found: ${client.name}`;
    }
  },
  {
    name: 'EmailTool extracts',
    fn: () => {
      const emails = EmailTool.getEmails('bob@cyberdyne.com');
      if (!emails.length) throw new Error('Email query failed');
      const discounts = EmailTool.extractDiscounts(emails);
      return `✓ Found ${discounts.length} discount offer(s)`;
    }
  },
  {
    name: 'GraphTool queries',
    fn: () => {
      const account = GraphTool.query('CRM_ACCOUNT', { name: 'Acme' });
      if (!account) throw new Error('Graph query failed');
      return `✓ GraphTool works`;
    }
  }
];

let passed = 0;
let failed = 0;

for (const test of tests) {
  try {
    const result = test.fn();
    console.log(`✅ ${test.name}`);
    console.log(`   ${result}\n`);
    passed++;
  } catch (error) {
    console.log(`❌ ${test.name}`);
    console.log(`   Error: ${error.message}\n`);
    failed++;
  }
}

console.log(`
╔════════════════════════════════════════════════════════════╗
║  📊 Results: ${passed} passed, ${failed} failed                        ║
╚════════════════════════════════════════════════════════════╝
`);

if (failed === 0) {
  console.log(`
✨ All modules validated! Application is ready to run.
🚀 Start with: npm start
`);
  process.exit(0);
} else {
  console.log(`
⚠️  Some tests failed. Please check the errors above.
`);
  process.exit(1);
}
