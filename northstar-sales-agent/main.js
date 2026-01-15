import { AgentRuntime } from './core/agentRuntime.js';
import { runPipeline } from './core/pipelineExecutor.js';
import { AGENT_STATES } from './config/agentStates.js';
import { AgentLog } from './core/agentLog.js';
import { render } from './ui/renderer.js';
import { renderLog } from './ui/brainLogView.js';

import { intentStep } from './pipeline/intentStep.js';
import { contextStep } from './pipeline/contextStep.js';
import { logicGateStep } from './pipeline/logicGateStep.js';
import { draftingStep } from './pipeline/draftingStep.js';
import { reviewStep } from './pipeline/reviewStep.js';

import { DatabaseConnector } from './tools/databaseConnector.js';
import { SchemaAnalyzer } from './tools/schemaAnalyzer.js';
import { ProposalGenerator } from './tools/proposalGenerator.js';
import { CRMTool } from './tools/crmTool.js';
import { EmailTool } from './tools/emailTool.js';
import { GraphTool } from './tools/GraphTool.js';

/* ===========================
   GLOBAL STATE FOR DATABASE
   =========================== */
let currentConnector = null;
let currentSchema = null;
let currentAnalysis = null;

/* ===========================
   TAB NAVIGATION
   =========================== */
document.addEventListener('DOMContentLoaded', () => {
  initTabs();
  initAgentControls();
  initDatabaseControls();
  initSchemaControls();
  initProposalControls();
  initCRMTool();
  initEmailTool();
  initGraphTool();
  setupPipeline();
  
  // Make connector globally available for pipeline steps
  window.currentConnector = null;
});

function initTabs() {
  const tabButtons = document.querySelectorAll('.tab-button');
  const tabContents = document.querySelectorAll('.tab-content');

  tabButtons.forEach(button => {
    button.addEventListener('click', (e) => {
      const tabName = e.target.getAttribute('data-tab');
      
      tabButtons.forEach(btn => btn.classList.remove('active'));
      tabContents.forEach(content => content.classList.remove('active'));

      e.target.classList.add('active');
      const targetTab = document.getElementById(tabName);
      if (targetTab) {
        targetTab.classList.add('active');
      }
    });
  });
}

function setupPipeline() {
  AgentRuntime.pipeline = [
    'INTENT',
    'CONTEXT_RETRIEVAL',
    'LOGIC_GATES',
    'DRAFTING',
    'REVIEW'
  ];

  AgentRuntime.stepHandlers = {
    INTENT: intentStep,
    CONTEXT_RETRIEVAL: contextStep,
    LOGIC_GATES: logicGateStep,
    DRAFTING: draftingStep,
    REVIEW: reviewStep
  };
}

/* ===========================
   AGENT CONTROLS (Tab 1)
   =========================== */
function initAgentControls() {
  const runBtn = document.getElementById('runBtn');
  const undoBtn = document.getElementById('undoBtn');
  const userInput = document.getElementById('userInput');

  if (runBtn) {
    runBtn.addEventListener('click', startAgent);
  }

  if (undoBtn) {
    undoBtn.addEventListener('click', resetAgent);
  }

  if (userInput) {
    userInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') startAgent();
    });
  }
}

async function startAgent() {
  const userInputEl = document.getElementById('userInput');
  if (!userInputEl) return;
  
  const userInput = userInputEl.value.trim();
  if (!userInput) {
    alert('Please enter a company name or entity');
    return;
  }

  AgentLog.clear();
  AgentRuntime.state = AGENT_STATES.IDLE;
  AgentRuntime.entity = null;
  AgentRuntime.artifact = null;
  AgentRuntime.viewModel = null;
  AgentRuntime.constraints = [];
  AgentRuntime.conflicts = [];
  AgentRuntime.pipelineIndex = 0;

  updateStatusBadge('processing', 'Running...');
  
  try {
    await runPipeline(0);
    updateStatusBadge('success', 'Complete');
  } catch (error) {
    console.error('Agent error:', error);
    AgentLog.log('ERROR', error.message);
    updateStatusBadge('error', 'Error');
  }
  
  render();
  renderLog();
}

function resetAgent() {
  AgentLog.clear();
  AgentRuntime.state = AGENT_STATES.IDLE;
  AgentRuntime.entity = null;
  AgentRuntime.artifact = null;
  AgentRuntime.viewModel = null;
  AgentRuntime.constraints = [];
  AgentRuntime.conflicts = [];
  AgentRuntime.pipelineIndex = 0;
  
  const userInputEl = document.getElementById('userInput');
  const outputEl = document.getElementById('output');
  const logEl = document.getElementById('log');
  const stateEl = document.getElementById('state');
  
  if (userInputEl) userInputEl.value = '';
  if (outputEl) outputEl.textContent = '';
  if (logEl) logEl.textContent = '';
  if (stateEl) stateEl.textContent = '';
  
  updateStatusBadge('processing', 'Ready');
  render();
  renderLog();
}

/* ===========================
   DATABASE CONTROLS (Tab 2)
   =========================== */
function initDatabaseControls() {
  const dbTypeSelect = document.getElementById('dbType');
  const testConnBtn = document.getElementById('testConnBtn');
  const connectBtn = document.getElementById('connectBtn');
  const disconnectBtn = document.getElementById('disconnectBtn');

  if (dbTypeSelect) {
    dbTypeSelect.addEventListener('change', (e) => {
      showDatabaseForm(e.target.value);
    });
  }

  if (testConnBtn) {
    testConnBtn.addEventListener('click', testDatabaseConnection);
  }

  if (connectBtn) {
    connectBtn.addEventListener('click', connectToDatabase);
  }

  if (disconnectBtn) {
    disconnectBtn.addEventListener('click', disconnectDatabase);
  }
}

function showDatabaseForm(dbType) {
  const forms = document.querySelectorAll('.db-form-section');
  forms.forEach(form => form.style.display = 'none');

  if (dbType === 'sqlite') {
    const sqliteForm = document.getElementById('sqlite-form');
    if (sqliteForm) sqliteForm.style.display = 'block';
  } else if (dbType === 'mysql' || dbType === 'postgresql' || dbType === 'mongodb') {
    const mysqlForm = document.getElementById('mysql-form');
    if (mysqlForm) mysqlForm.style.display = 'block';
  }
}

async function testDatabaseConnection() {
  const status = document.getElementById('connectionStatus');
  const statusText = document.getElementById('statusText');

  if (!status || !statusText) return;

  status.style.display = 'block';
  statusText.textContent = '⏳ Testing connection...';

  try {
    const config = getDatabaseConfig();
    if (!config) {
      throw new Error('Invalid database configuration');
    }
    
    // For SQLite with :memory:, allow test without API
    if (config.type === 'sqlite' && (config.path === ':memory:' || !config.path) && !config.apiUrl) {
      statusText.innerHTML = '✅ <strong>Sample data mode (no real connection needed)</strong>';
      status.style.borderLeft = '4px solid #28a745';
      status.style.background = '#d4edda';
      return;
    }
    
    // For MySQL/PostgreSQL, test API (use default localhost if not provided)
    if (config.type === 'mysql' || config.type === 'postgresql') {
      const apiUrl = config.apiUrl || 'http://localhost:3001';
      
      try {
        const response = await fetch(`${apiUrl}/api/health`, {
          method: 'GET',
          headers: { 'Content-Type': 'application/json' }
        });

        if (!response.ok) {
          throw new Error(`API server not available. Start it with: npm run api`);
        }

        const health = await response.json();
        if (!health.connected) {
          throw new Error('Database health check failed');
        }

        statusText.innerHTML = `✅ <strong>API server ready! (${apiUrl})</strong><br/><small>Click Connect to establish database connection</small>`;
        status.style.borderLeft = '4px solid #28a745';
        status.style.background = '#d4edda';
      } catch (error) {
        throw new Error(`Cannot reach API server at ${apiUrl}. Start it with: npm run api`);
      }
    } else {
      statusText.innerHTML = `✅ <strong>Sample data mode (no connection needed)</strong>`;
      status.style.borderLeft = '4px solid #28a745';
      status.style.background = '#d4edda';
    }
  } catch (error) {
    statusText.innerHTML = `❌ <strong>Connection failed:</strong> ${error.message}`;
    status.style.borderLeft = '4px solid #dc3545';
    status.style.background = '#f8d7da';
  }
}

async function connectToDatabase() {
  try {
    const dbType = document.getElementById('dbType')?.value;
    const config = getDatabaseConfig();
    
    if (!config) {
      alert('Please provide valid database configuration');
      return;
    }
    
    currentConnector = new DatabaseConnector(config);
    
    try {
      await currentConnector.connect();
      console.log('[Main] ✅ Database connection successful');
    } catch (error) {
      console.error('[Main] ❌ Database connection failed:', error.message);
      console.log('[Main] 🔄 Using mock data mode');
      // Still initialize with mock data
      if (!currentConnector.connected) {
        currentConnector.connected = true;
        await currentConnector.initializeSampleSchema();
      }
    }
    
    // Make globally available
    window.currentConnector = currentConnector;

    AgentLog.log('DATABASE', `Connected to ${dbType} database (or using mock data)`);
    
    const status = document.getElementById('connectionStatus');
    const statusText = document.getElementById('statusText');
    
    if (status && statusText) {
      status.style.display = 'block';
      const sourceInfo = (currentConnector.connectionId && config.apiUrl) 
        ? ` (via ${config.apiUrl})` 
        : ' (using mock data)';
      statusText.innerHTML = `✅ <strong>Ready: ${dbType}${sourceInfo}</strong>`;
      status.style.borderLeft = '4px solid #28a745';
      status.style.background = '#d4edda';
    }

    // Update tool source status
    updateToolSourceStatus();
    updateStatusBadge('success', 'Ready');
  } catch (error) {
    console.error('[Main] ❌ Connection error:', error);
    AgentLog.log('ERROR', `Connection error: ${error.message}`);
    // Still create connector with mock data
    try {
      const config = getDatabaseConfig();
      if (config) {
        currentConnector = new DatabaseConnector(config);
        currentConnector.connected = true;
        await currentConnector.initializeSampleSchema();
        window.currentConnector = currentConnector;
        console.log('[Main] 🔄 Initialized with mock data as fallback');
        alert(`Connection failed, but using mock data. Check console for details.\n\nError: ${error.message}`);
      }
    } catch (fallbackError) {
      console.error('[Main] ❌ Fallback initialization failed:', fallbackError);
      alert(`Connection failed: ${error.message}`);
      currentConnector = null;
      window.currentConnector = null;
    }
  }
}

async function disconnectDatabase() {
  if (currentConnector) {
    try {
      await currentConnector.close();
    } catch (error) {
      console.error('Error closing connection:', error);
    }
    
    currentConnector = null;
    window.currentConnector = null;
    currentSchema = null;
    currentAnalysis = null;

    AgentLog.log('DATABASE', 'Disconnected from database');
    
    const status = document.getElementById('connectionStatus');
    const statusText = document.getElementById('statusText');
    
    if (status && statusText) {
      status.style.display = 'block';
      statusText.innerHTML = '⏸ <strong>Disconnected</strong>';
      status.style.borderLeft = '4px solid #ffc107';
      status.style.background = '#fff3cd';
    }
    
    updateToolSourceStatus();
    updateStatusBadge('processing', 'Disconnected');
  }
}

function updateToolSourceStatus() {
  const crmStatus = document.getElementById('crmSourceStatus');
  const emailStatus = document.getElementById('emailSourceStatus');
  
  if (currentConnector && currentConnector.connected) {
    const source = currentConnector.config.apiUrl ? `Connected Database (${currentConnector.config.apiUrl})` : 'Sample Data';
    if (crmStatus) crmStatus.textContent = source;
    if (emailStatus) emailStatus.textContent = source;
  } else {
    if (crmStatus) crmStatus.textContent = 'Mock CRM Data';
    if (emailStatus) emailStatus.textContent = 'Mock Email Data';
  }
}

function getDatabaseConfig() {
  const dbTypeEl = document.getElementById('dbType');
  if (!dbTypeEl) return null;
  
  const dbType = dbTypeEl.value;
  const apiUrlEl = document.getElementById('apiUrl');
  const apiUrl = apiUrlEl ? apiUrlEl.value.trim() : '';

  if (dbType === 'sqlite') {
    const pathEl = document.getElementById('sqlitePath');
    const config = {
      type: 'sqlite',
      path: pathEl ? pathEl.value || ':memory:' : ':memory:'
    };
    if (apiUrl) {
      config.apiUrl = apiUrl;
    }
    return config;
  } else if (dbType === 'mysql') {
    const config = {
      type: 'mysql',
      host: document.getElementById('dbHost')?.value || 'localhost',
      port: parseInt(document.getElementById('dbPort')?.value || '3306'),
      user: document.getElementById('dbUser')?.value || '',
      password: document.getElementById('dbPass')?.value || '',
      database: document.getElementById('dbName')?.value || ''
    };
    // API URL is optional - defaults to localhost:3001
    if (apiUrl) {
      config.apiUrl = apiUrl;
    }
    return config;
  } else if (dbType === 'postgresql') {
    const config = {
      type: 'postgresql',
      host: document.getElementById('dbHost')?.value || 'localhost',
      port: parseInt(document.getElementById('dbPort')?.value || '5432'),
      user: document.getElementById('dbUser')?.value || '',
      password: document.getElementById('dbPass')?.value || '',
      database: document.getElementById('dbName')?.value || ''
    };
    // API URL is optional - defaults to localhost:3001
    if (apiUrl) {
      config.apiUrl = apiUrl;
    }
    return config;
  }

  return null;
}

/* ===========================
   SCHEMA ANALYSIS (Tab 3)
   =========================== */
function initSchemaControls() {
  const analyzeBtn = document.getElementById('analyzeSchemaBtn');

  if (analyzeBtn) {
    analyzeBtn.addEventListener('click', analyzeSchema);
  }
}

async function analyzeSchema() {
  // Always allow schema analysis - will use mock data if no connection
  if (!currentConnector) {
    console.warn('[Schema] ⚠️ No connector available, initializing with mock data');
    const config = { type: 'sqlite', path: ':memory:' };
    currentConnector = new DatabaseConnector(config);
    currentConnector.connected = true;
    await currentConnector.initializeSampleSchema();
    window.currentConnector = currentConnector;
  }

  try {
    const schemaInfo = document.getElementById('schemaInfo');
    if (schemaInfo) {
      schemaInfo.textContent = '⏳ Analyzing schema...';
    }

    // Try to fetch real schema, fallback to mock
    let schemaSource = 'mock';
    try {
      if (currentConnector.connected) {
        currentSchema = await currentConnector.getSchema();
        if (currentSchema && Object.keys(currentSchema).length > 0) {
          schemaSource = 'database';
          console.log('[Schema] ✅ Fetched schema from database:', Object.keys(currentSchema).length, 'tables');
        } else {
          throw new Error('Empty schema returned');
        }
      } else {
        throw new Error('Not connected');
      }
    } catch (err) {
      console.error('[Schema] ❌ Failed to fetch schema from database:', err.message);
      console.log('[Schema] 🔄 Using mock schema');
      if (!currentConnector.schema) {
        await currentConnector.initializeSampleSchema();
      }
      currentSchema = currentConnector.schema;
    }
    
    // Create analyzer
    const analyzer = new SchemaAnalyzer(currentConnector);
    
    // Analyze schema (real or mock)
    currentAnalysis = analyzer.analyzeSchema(currentSchema);
    console.log(`[Schema] ✅ Schema analyzed (source: ${schemaSource})`);

    if (schemaInfo) {
      schemaInfo.innerHTML = `
        <strong>✅ Schema loaded (${schemaSource === 'database' ? 'from database' : 'mock data'})</strong><br/>
        Tables: ${Object.keys(currentSchema).length}<br/>
        Fields: ${Object.values(currentSchema).reduce((sum, t) => sum + (t.columns ? t.columns.length : 0), 0)}
      `;
    }

    displaySchemaInfo();
    displayAIAnalysis();


    AgentLog.log('SCHEMA', 'Schema analyzed successfully');
  } catch (error) {
    alert(`Error analyzing schema: ${error.message}`);
    AgentLog.log('ERROR', `Schema analysis error: ${error.message}`);
  }
}

function displaySchemaInfo() {
  const schemaDisplay = document.getElementById('schemaDisplay');
  
  if (!schemaDisplay) return;
  
  if (!currentSchema) {
    schemaDisplay.innerHTML = '<p>No schema loaded</p>';
    return;
  }

  let html = '';
  
  for (const [tableName, tableInfo] of Object.entries(currentSchema)) {
    html += `
      <div class="table-info">
        <h4>📊 ${tableName}</h4>
        <div class="field-list">
          <strong>Rows:</strong> ${tableInfo.rowCount || 'unknown'}<br/>
          <strong>Fields:</strong>
          <ul>
    `;

    if (tableInfo.columns && Array.isArray(tableInfo.columns)) {
      tableInfo.columns.forEach(col => {
        html += `<li>• ${col.name} (${col.type || 'unknown'})</li>`;
      });
    }

    html += `
          </ul>
        </div>
      </div>
    `;
  }

  schemaDisplay.innerHTML = html;
}

function displayAIAnalysis() {
  const aiAnalysis = document.getElementById('aiAnalysis');
  
  if (!aiAnalysis) return;
  
  if (!currentAnalysis) {
    aiAnalysis.innerHTML = '<p>No analysis available</p>';
    return;
  }

  let html = '<strong>AI Field Classification:</strong><br/><br/>';

  if (currentAnalysis.fieldMap) {
    for (const [category, fields] of Object.entries(currentAnalysis.fieldMap)) {
      if (fields && fields.length > 0) {
        html += `<strong>${category}:</strong> ${fields.join(', ')}<br/>`;
      }
    }
  }

  html += '<br/><strong>Business Summary:</strong><br/>' + 
          (currentAnalysis.businessSummary || 'No summary available');

  aiAnalysis.innerHTML = html;
}

/* ===========================
   PROPOSAL GENERATION (Tab 4)
   =========================== */
function initProposalControls() {
  const generateProposalBtn = document.getElementById('generateProposalBtn');

  if (generateProposalBtn) {
    generateProposalBtn.addEventListener('click', generateProposal);
  }
}

async function generateProposal() {
  if (!currentConnector || !currentAnalysis) {
    alert('Please connect to database and analyze schema first');
    return;
  }

  const clientNameEl = document.getElementById('clientName');
  const clientName = clientNameEl ? clientNameEl.value || 'Client' : 'Client';
  const proposalPreview = document.getElementById('proposalPreview');

  if (!proposalPreview) return;

  try {
    proposalPreview.textContent = '⏳ Generating proposal...';

    const generator = new ProposalGenerator(currentConnector, currentAnalysis);
    const proposal = await generator.generateProposal(clientName, {
      database: currentSchema,
      analysis: currentAnalysis
    });

    let html = `<h4>📑 Proposal for ${clientName}</h4>`;
    html += `<strong>Generated:</strong> ${new Date().toLocaleString()}<br/><br/>`;

    if (proposal.executiveSummary) {
      html += `<strong>Executive Summary:</strong><br/>${proposal.executiveSummary}<br/><br/>`;
    }

    if (proposal.businessOverview) {
      html += `<strong>Business Overview:</strong><br/>${proposal.businessOverview}<br/><br/>`;
    }

    if (proposal.detailedAnalysis) {
      html += `<strong>Detailed Analysis:</strong><br/>${proposal.detailedAnalysis}<br/><br/>`;
    }

    if (proposal.financialTerms) {
      html += `<strong>Financial Terms:</strong><br/>`;
      if (proposal.financialTerms.basePrice !== undefined) {
        html += `Base Price: $${proposal.financialTerms.basePrice}<br/>`;
      }
      if (proposal.financialTerms.discountPercent !== undefined) {
        html += `Discount: ${proposal.financialTerms.discountPercent}%<br/>`;
      }
      if (proposal.financialTerms.finalPrice !== undefined) {
        html += `Final Price: $${proposal.financialTerms.finalPrice}<br/>`;
      }
      html += '<br/>';
    }

    if (proposal.recommendations && Array.isArray(proposal.recommendations) && proposal.recommendations.length > 0) {
      html += `<strong>Recommendations:</strong><br/>`;
      proposal.recommendations.forEach((rec, i) => {
        html += `${i + 1}. ${rec.title || rec.priority || ''}: ${rec.description || ''}<br/>`;
      });
      html += '<br/>';
    }

    if (proposal.timeline) {
      html += `<strong>Timeline:</strong> `;
      if (proposal.timeline.duration) {
        html += `${proposal.timeline.duration}<br/>`;
      }
      if (proposal.timeline.phases && Array.isArray(proposal.timeline.phases)) {
        proposal.timeline.phases.forEach((phase, i) => {
          html += `Phase ${i + 1}: ${phase.name || phase.phase || ''} (${phase.duration || ''})<br/>`;
        });
      }
      html += '<br/>';
    }

    if (proposal.metrics) {
      html += `<strong>Metrics:</strong><br/>`;
      if (proposal.metrics.roi) {
        html += `ROI: ${proposal.metrics.roi}<br/>`;
      }
      if (proposal.metrics.riskLevel) {
        html += `Risk Level: ${proposal.metrics.riskLevel}<br/>`;
      }
      if (proposal.metrics.confidence) {
        html += `Confidence: ${proposal.metrics.confidence}<br/>`;
      }
    }

    proposalPreview.innerHTML = html;
    AgentLog.log('PROPOSAL', 'Proposal generated successfully');
  } catch (error) {
    proposalPreview.innerHTML = `<p style="color: red;">Error: ${error.message}</p>`;
    AgentLog.log('ERROR', `Proposal generation error: ${error.message}`);
  }
}

/* ===========================
   UTILITY FUNCTIONS
   =========================== */
function updateStatusBadge(type, text) {
  const badge = document.getElementById('statusBadge');
  if (badge) {
    badge.textContent = text;
    badge.className = `status-badge ${type}`;
  }
}

/* ===========================
   CRM TOOL CONTROLS (Tab 4)
   =========================== */
function initCRMTool() {
  const searchBtn = document.getElementById('crmSearchBtn');
  const searchInput = document.getElementById('crmSearchInput');

  if (searchBtn) {
    searchBtn.addEventListener('click', searchCRM);
  }

  if (searchInput) {
    searchInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') searchCRM();
    });
  }

  updateToolSourceStatus();
}

async function searchCRM() {
  const input = document.getElementById('crmSearchInput');
  const results = document.getElementById('crmResults');
  
  if (!input || !results) return;
  
  const query = input.value.trim();
  if (!query) {
    results.innerHTML = '<p style="color:#f56565;">Please enter a client name</p>';
    return;
  }

  results.innerHTML = '<p>⏳ Searching...</p>';

  try {
    let client = null;
    let dataSource = 'mock';
    
    // Try database first
    if (currentConnector && currentConnector.connected) {
      try {
        const customers = await currentConnector.query('SELECT * FROM customers');
        if (customers && customers.length > 0) {
          client = customers.find(c => 
            (c.name && c.name.toLowerCase().includes(query.toLowerCase())) ||
            (c.company && c.company.toLowerCase().includes(query.toLowerCase()))
          );
          if (client) {
            dataSource = 'database';
            console.log('[CRM] ✅ Found client in database');
          }
        }
      } catch (dbError) {
        console.error('[CRM] ❌ Database query failed:', dbError.message);
        console.log('[CRM] 🔄 Falling back to mock data');
      }
    }
    
    // Fallback to CRM Tool (mock data)
    if (!client) {
      try {
        client = CRMTool.findClient(query);
        if (client) {
          dataSource = 'mock';
          console.log('[CRM] ✅ Found client in mock data');
        }
      } catch (mockError) {
        console.error('[CRM] ❌ Mock data lookup failed:', mockError.message);
      }
    }

    if (client) {
      let html = `<h4>✅ Found: ${client.name || client.company || 'Client'}</h4>`;
      html += `<p style="font-size:11px; color:#666;">Source: ${dataSource === 'database' ? 'Database' : 'Mock Data'}</p>`;
      html += `<pre style="background:white; padding:10px; border-radius:4px; overflow-x:auto;">${JSON.stringify(client, null, 2)}</pre>`;
      results.innerHTML = html;
      AgentLog.log('CRM_TOOL', `Found client: ${client.name || client.company} (${dataSource})`);
    } else {
      results.innerHTML = `<p style="color:#f56565;">❌ No client found matching "${query}"</p><p style="font-size:11px; color:#666;">Searched both database and mock data</p>`;
      AgentLog.log('CRM_TOOL', `No results for: ${query}`);
      console.warn('[CRM] ⚠️ No client found in database or mock data');
    }
  } catch (error) {
    console.error('[CRM] ❌ Search error:', error);
    results.innerHTML = `<p style="color:#f56565;">Error: ${error.message}</p><p style="font-size:11px; color:#666;">Check console for details</p>`;
    AgentLog.log('ERROR', `CRM search error: ${error.message}`);
  }
}

/* ===========================
   EMAIL TOOL CONTROLS (Tab 5)
   =========================== */
function initEmailTool() {
  const searchBtn = document.getElementById('emailSearchBtn');
  const searchInput = document.getElementById('emailSearchInput');
  const extractBtn = document.getElementById('extractDiscountsBtn');

  if (searchBtn) {
    searchBtn.addEventListener('click', searchEmails);
  }

  if (searchInput) {
    searchInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') searchEmails();
    });
  }

  if (extractBtn) {
    extractBtn.addEventListener('click', extractDiscounts);
  }

  updateToolSourceStatus();
}

async function searchEmails() {
  const input = document.getElementById('emailSearchInput');
  const results = document.getElementById('emailResults');
  
  if (!input || !results) return;
  
  const email = input.value.trim();
  if (!email) {
    results.innerHTML = '<p style="color:#f56565;">Please enter an email address</p>';
    return;
  }

  results.innerHTML = '<p>⏳ Searching...</p>';

  try {
    let emails = [];
    let dataSource = 'mock';
    
    // Try database first
    if (currentConnector && currentConnector.connected) {
      try {
        const dbEmails = await currentConnector.query('SELECT * FROM emails');
        if (dbEmails && dbEmails.length > 0) {
          emails = dbEmails.filter(e => 
            e.from_address === email || e.from === email || e.to_address === email || e.to === email
          );
          if (emails.length > 0) {
            dataSource = 'database';
            console.log(`[Email] ✅ Found ${emails.length} emails in database`);
          }
        }
      } catch (dbError) {
        console.error('[Email] ❌ Database query failed:', dbError.message);
        console.log('[Email] 🔄 Falling back to mock data');
      }
    }
    
    // Fallback to Email Tool (mock data)
    if (emails.length === 0) {
      try {
        emails = EmailTool.getEmails(email);
        if (emails.length > 0) {
          dataSource = 'mock';
          console.log(`[Email] ✅ Found ${emails.length} emails in mock data`);
        }
      } catch (mockError) {
        console.error('[Email] ❌ Mock data lookup failed:', mockError.message);
      }
    }

    if (emails.length > 0) {
      let html = `<h4>✅ Found ${emails.length} email(s)</h4>`;
      html += `<p style="font-size:11px; color:#666;">Source: ${dataSource === 'database' ? 'Database' : 'Mock Data'}</p>`;
      emails.forEach((emailItem, idx) => {
        html += `<div style="background:white; padding:10px; margin:10px 0; border-radius:4px; border-left:3px solid #667eea;">`;
        html += `<strong>Email ${idx + 1}:</strong><br/>`;
        html += `<pre style="margin-top:5px; font-size:11px; overflow-x:auto;">${JSON.stringify(emailItem, null, 2)}</pre>`;
        html += `</div>`;
      });
      results.innerHTML = html;
      AgentLog.log('EMAIL_TOOL', `Found ${emails.length} emails for ${email} (${dataSource})`);
    } else {
      results.innerHTML = `<p style="color:#f56565;">❌ No emails found for "${email}"</p><p style="font-size:11px; color:#666;">Searched both database and mock data</p>`;
      AgentLog.log('EMAIL_TOOL', `No emails found for: ${email}`);
      console.warn('[Email] ⚠️ No emails found in database or mock data');
    }
  } catch (error) {
    console.error('[Email] ❌ Search error:', error);
    results.innerHTML = `<p style="color:#f56565;">Error: ${error.message}</p><p style="font-size:11px; color:#666;">Check console for details</p>`;
    AgentLog.log('ERROR', `Email search error: ${error.message}`);
  }
}

async function extractDiscounts() {
  const input = document.getElementById('emailSearchInput');
  const results = document.getElementById('emailResults');
  
  if (!input || !results) return;
  
  const email = input.value.trim();
  if (!email) {
    results.innerHTML = '<p style="color:#f56565;">Please search emails first</p>';
    return;
  }

  try {
    let emails = [];
    let dataSource = 'mock';
    
    // Try database first
    if (currentConnector && currentConnector.connected) {
      try {
        const dbEmails = await currentConnector.query('SELECT * FROM emails');
        if (dbEmails && dbEmails.length > 0) {
          emails = dbEmails.filter(e => 
            e.from_address === email || e.from === email || e.to_address === email || e.to === email
          );
          if (emails.length > 0) {
            dataSource = 'database';
            console.log(`[Email] ✅ Using ${emails.length} emails from database for discount extraction`);
          }
        }
      } catch (dbError) {
        console.error('[Email] ❌ Database query failed:', dbError.message);
        console.log('[Email] 🔄 Falling back to mock data');
      }
    }
    
    // Fallback to Email Tool (mock data)
    if (emails.length === 0) {
      try {
        emails = EmailTool.getEmails(email);
        if (emails.length > 0) {
          dataSource = 'mock';
          console.log(`[Email] ✅ Using ${emails.length} emails from mock data for discount extraction`);
        }
      } catch (mockError) {
        console.error('[Email] ❌ Mock data lookup failed:', mockError.message);
      }
    }

    const discounts = EmailTool.extractDiscounts(emails);
    
    if (discounts.length > 0) {
      let html = `<h4>💰 Found ${discounts.length} discount(s)</h4>`;
      html += `<p style="font-size:11px; color:#666;">Source: ${dataSource === 'database' ? 'Database' : 'Mock Data'}</p>`;
      discounts.forEach((discount, idx) => {
        html += `<div style="background:white; padding:10px; margin:10px 0; border-radius:4px; border-left:3px solid #48bb78;">`;
        html += `<strong>Discount ${idx + 1}:</strong> ${discount.value}% (from ${discount.source || 'email'})`;
        html += `</div>`;
      });
      results.innerHTML = html;
      AgentLog.log('EMAIL_TOOL', `Extracted ${discounts.length} discounts (${dataSource})`);
    } else {
      results.innerHTML = `<p style="color:#f56565;">❌ No discounts found in emails</p><p style="font-size:11px; color:#666;">Searched both database and mock data</p>`;
      AgentLog.log('EMAIL_TOOL', 'No discounts found');
      console.warn('[Email] ⚠️ No discounts found in emails');
    }
  } catch (error) {
    console.error('[Email] ❌ Discount extraction error:', error);
    results.innerHTML = `<p style="color:#f56565;">Error: ${error.message}</p><p style="font-size:11px; color:#666;">Check console for details</p>`;
    AgentLog.log('ERROR', `Discount extraction error: ${error.message}`);
  }
}

/* ===========================
   GRAPH TOOL CONTROLS (Tab 6)
   =========================== */
function initGraphTool() {
  const queryBtn = document.getElementById('graphQueryBtn');

  if (queryBtn) {
    queryBtn.addEventListener('click', executeGraphQuery);
  }
}

async function executeGraphQuery() {
  const queryType = document.getElementById('graphQueryType');
  const queryParams = document.getElementById('graphQueryParams');
  const results = document.getElementById('graphResults');
  
  if (!queryType || !queryParams || !results) return;
  
  const type = queryType.value;
  let params;
  
  try {
    params = JSON.parse(queryParams.value || '{}');
  } catch (error) {
    console.error('[Graph] ❌ Invalid JSON:', error);
    results.innerHTML = `<p style="color:#f56565;">Invalid JSON: ${error.message}</p>`;
    return;
  }

  results.innerHTML = '<p>⏳ Executing query...</p>';

  try {
    let result = null;
    let dataSource = 'mock';
    
    // Try database first for CRM_ACCOUNT
    if (type === 'CRM_ACCOUNT' && currentConnector && currentConnector.connected) {
      try {
        const customers = await currentConnector.query('SELECT * FROM customers');
        if (customers && customers.length > 0) {
          result = customers.find(c => 
            (c.name && c.name.toLowerCase().includes((params.name || '').toLowerCase())) ||
            (c.company && c.company.toLowerCase().includes((params.name || '').toLowerCase()))
          );
          if (result) {
            dataSource = 'database';
            console.log('[Graph] ✅ Found result in database');
          }
        }
      } catch (dbError) {
        console.error('[Graph] ❌ Database query failed:', dbError.message);
        console.log('[Graph] 🔄 Falling back to mock data');
      }
    }
    
    // Fallback to GraphTool (mock data)
    if (!result) {
      try {
        result = GraphTool.query(type, params);
        if (result) {
          dataSource = 'mock';
          console.log('[Graph] ✅ Found result in mock data');
        }
      } catch (mockError) {
        console.error('[Graph] ❌ Mock data query failed:', mockError.message);
      }
    }

    if (result) {
      let html = `<h4>✅ Query Result</h4>`;
      html += `<p style="font-size:11px; color:#666;">Source: ${dataSource === 'database' ? 'Database' : 'Mock Data'}</p>`;
      html += `<pre style="background:white; padding:10px; border-radius:4px; overflow-x:auto;">${JSON.stringify(result, null, 2)}</pre>`;
      results.innerHTML = html;
      AgentLog.log('GRAPH_TOOL', `Query ${type} executed successfully (${dataSource})`);
    } else {
      results.innerHTML = `<p style="color:#f56565;">❌ No results found</p><p style="font-size:11px; color:#666;">Searched both database and mock data</p>`;
      AgentLog.log('GRAPH_TOOL', `No results for query ${type}`);
      console.warn('[Graph] ⚠️ No results found in database or mock data');
    }
  } catch (error) {
    console.error('[Graph] ❌ Query error:', error);
    results.innerHTML = `<p style="color:#f56565;">Error: ${error.message}</p><p style="font-size:11px; color:#666;">Check console for details</p>`;
    AgentLog.log('ERROR', `Graph query error: ${error.message}`);
  }
}

export { currentConnector, currentSchema, currentAnalysis };
