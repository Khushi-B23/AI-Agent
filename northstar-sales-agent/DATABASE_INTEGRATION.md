# 🗄️ REAL DATABASE INTEGRATION GUIDE

## What Changed

The system now **analyzes and uses your REAL connected database** instead of predefined sample schema.

### Key Updates

#### 1. **DatabaseConnector.js** - Enhanced Schema Fetching
- `getSchema()` now returns REAL schema from connected database
- Added `transformBackendSchema()` to convert backend API responses
- Added `getTableColumns()` to map real database columns
- Supports backend API integration when available

```javascript
// Now fetches REAL schema from connected database
const schema = await currentConnector.getSchema();
// Returns: { customers: {...}, deals: {...}, agreements: {...} }
```

#### 2. **SchemaAnalyzer.js** - Live Database Analysis
- Constructor now accepts `databaseConnector` parameter
- New method `analyzeConnectedDatabase()` for dynamic schema analysis
- Analyzes REAL table structures and columns from connected DB
- Classifies fields based on actual database schema

```javascript
const analyzer = new SchemaAnalyzer(currentConnector);
const analysis = analyzer.analyzeSchema(realSchema);
// Returns field classification based on actual database
```

#### 3. **main.js** - Live Schema Integration
- `analyzeSchema()` now passes connector to analyzer
- Gets REAL schema from connected database
- Displays actual table names and field counts
- Shows "Schema loaded from connected database"

```javascript
const analyzer = new SchemaAnalyzer(currentConnector);
currentAnalysis = analyzer.analyzeSchema(currentSchema);
// Now analyzes real database, not sample data
```

#### 4. **ProposalGenerator.js** - Real Data in Proposals
- Now fetches REAL customer and deal data from connected database
- Calculates pricing based on ACTUAL deal amounts from DB
- Matches client names against REAL database records
- Marks proposals with `dataSource: 'Live Database'`

```javascript
// Fetches REAL data from connected database
const customers = await this.connector.query('SELECT * FROM customers');
const deals = await this.connector.query('SELECT * FROM deals');

// Calculates financial terms based on REAL database values
basePrice = Math.round(avgDeal); // From actual database
```

#### 5. **Pipeline Integration** - Database-Aware Workflow

**contextStep.js** - Enhanced Context Retrieval
```javascript
// First tries to fetch from connected database
if (window.currentConnector && window.currentConnector.connected) {
  account = customers.find(c => 
    c.name.toLowerCase().includes(clientName.toLowerCase())
  );
}
// Fallback to GraphTool if database unavailable
```

**draftingStep.js** - Database-Driven Proposal Generation
```javascript
// Uses connected database for proposal generation
if (AgentRuntime.dbConnection && AgentRuntime.dbConnection.connected) {
  const generator = new ProposalGenerator(AgentRuntime.dbConnection, analysis);
  const proposal = await generator.generateProposal(clientName);
}
```

---

## How It Works

### Step-by-Step Flow

```
1. USER: Connects to database (Tab 2)
   → DatabaseConnector.connect() loads schema

2. USER: Clicks "Analyze Schema" (Tab 3)
   → Fetches REAL schema from connected database
   → SchemaAnalyzer analyzes actual table/column names
   → Displays real tables and fields

3. USER: Clicks "Generate Proposal" (Tab 4)
   → ProposalGenerator queries connected database
   → Fetches REAL customer and deal data
   → Calculates pricing from REAL amounts
   → Displays proposal with actual data

4. SALES AGENT: Runs pipeline (Tab 1)
   → contextStep() looks up customer in REAL database
   → draftingStep() generates proposal from REAL data
   → reviewStep() shows data-driven proposal for approval
```

---

## Database Connection Flow

### Tab 2: Database Connection
```javascript
// User input
const config = {
  type: 'sqlite',           // or 'mysql', 'postgresql', 'mongodb'
  path: ':memory:',         // or actual database path
  apiUrl: 'http://localhost:3001'  // Optional backend API
};

// Connect to database
const connector = new DatabaseConnector(config);
await connector.connect();

// Now have real schema in connector.schema
```

### Tab 3: Schema Analysis
```javascript
// Fetch REAL schema from connected database
const schema = await currentConnector.getSchema();

// Analyzer examines actual table structures
const analyzer = new SchemaAnalyzer(currentConnector);
const analysis = analyzer.analyzeSchema(schema);

// Returns field classifications from real schema
{
  fieldMap: {
    names: ['clients.name', 'customers.fullname'],
    emails: ['clients.email', 'customers.contact_email'],
    amounts: ['deals.amount', 'agreements.total_amount'],
    dates: ['agreements.date_signed', 'deals.due_date'],
    // ... more from actual database
  },
  fieldScores: { ... },
  businessSummary: "Database contains 3 tables..."
}
```

### Tab 4: Live Proposal Generation
```javascript
// ProposalGenerator queries the connected database
const generator = new ProposalGenerator(currentConnector, analysis);

// Fetches REAL data
const customers = await connector.query('SELECT * FROM customers');
const deals = await connector.query('SELECT * FROM deals');

// Finds matching customer in real data
const customer = customers.find(c => 
  c.name.includes('Acme Corp')
);

// Calculates financial terms from REAL deal amounts
const avgDeal = deals.reduce((sum, d) => sum + d.amount, 0) / deals.length;
const basePrice = Math.round(avgDeal);  // Real database value

// Returns proposal with actual data
{
  clientName: 'Acme Corp',
  customer: { id: 1, name: 'Acme Corp', email: '...', ... },  // Real data
  executiveSummary: 'Acme Corp with 3 active deals...',
  detailedAnalysis: 'Database shows 5 opportunities...',
  financialTerms: {
    basePrice: 42500,  // Real average from database
    discount: 15,
    finalPrice: 36125
  },
  dataSource: 'Live Database'
}
```

### Sales Agent Pipeline (Tab 1)
```
Stage 1: INTENT
  → Parse "proposal for Acme Corp"

Stage 2: CONTEXT
  → Query REAL database for Acme Corp
  → Fetch deals, contacts, agreements
  → Populate AgentRuntime with real data

Stage 3: LOGIC_GATES
  → Validate against real database constraints
  → Check for data conflicts

Stage 4: DRAFTING
  → ProposalGenerator creates proposal from real data
  → Financial calculations based on real amounts
  → Real customer/deal information

Stage 5: REVIEW
  → User approves data-driven proposal
  → Shows actual database values
```

---

## Sample Real Schema

When connected to a database, you get REAL schema like:

```javascript
{
  customers: {
    tableName: 'customers',
    rowCount: 150,  // Real row count
    columns: [
      { name: 'customer_id', type: 'INTEGER PRIMARY KEY' },
      { name: 'company_name', type: 'VARCHAR(255)' },
      { name: 'contact_email', type: 'VARCHAR(255)' },
      { name: 'phone_number', type: 'VARCHAR(20)' },
      { name: 'registration_date', type: 'DATE' },
      // ... more actual columns
    ]
  },
  deals: {
    tableName: 'deals',
    rowCount: 287,  // Real row count
    columns: [
      { name: 'deal_id', type: 'INTEGER PRIMARY KEY' },
      { name: 'customer_id', type: 'INTEGER FOREIGN KEY' },
      { name: 'deal_amount', type: 'DECIMAL(10,2)' },
      { name: 'deal_status', type: 'ENUM(...)' },
      { name: 'created_date', type: 'DATETIME' },
      // ... more actual columns
    ]
  },
  agreements: {
    tableName: 'agreements',
    rowCount: 89,  // Real row count
    columns: [
      { name: 'agreement_id', type: 'INTEGER PRIMARY KEY' },
      { name: 'customer_id', type: 'INTEGER FOREIGN KEY' },
      { name: 'total_amount', type: 'DECIMAL(10,2)' },
      { name: 'status', type: 'VARCHAR(50)' },
      { name: 'date_signed', type: 'DATE' },
      // ... more actual columns
    ]
  }
  // ... all other real tables
}
```

---

## AI Field Classification

The SchemaAnalyzer now classifies REAL fields:

```javascript
// Real schema from database
const schema = {
  customers: {
    columns: [
      { name: 'client_name', type: 'VARCHAR' },      // Matched to 'names'
      { name: 'client_email', type: 'VARCHAR' },     // Matched to 'emails'
      { name: 'phone_number', type: 'VARCHAR' },     // Matched to 'phones'
      { name: 'company', type: 'VARCHAR' }           // Matched to 'companies'
    ]
  },
  agreements: {
    columns: [
      { name: 'total_amount', type: 'DECIMAL' },     // Matched to 'amounts'
      { name: 'date_signed', type: 'DATE' },         // Matched to 'dates'
      { name: 'status', type: 'VARCHAR' },           // Matched to 'status'
      { name: 'terms', type: 'TEXT' }                // Matched to 'descriptions'
    ]
  }
};

// Analyzer output
{
  fieldMap: {
    names: ['customers.client_name'],
    emails: ['customers.client_email'],
    phones: ['customers.phone_number'],
    companies: ['customers.company'],
    amounts: ['agreements.total_amount'],
    dates: ['agreements.date_signed'],
    status: ['agreements.status'],
    descriptions: ['agreements.terms']
  },
  businessSummary: "Database contains customer management system with 3 core tables: customers (client info), agreements (contracts), and interactions (communications). Total data volume: 200+ records."
}
```

---

## Real Proposal Generation

Proposals now use REAL data:

```javascript
// Before (Sample Data):
{
  clientName: 'Acme Corp',
  financial Terms: {
    basePrice: 50000,           // Hardcoded
    discount: 15,               // Hardcoded
    finalPrice: 42500           // Hardcoded
  }
}

// After (Real Database Data):
{
  clientName: 'Acme Corp',
  customer: {
    id: 1,
    name: 'Acme Corp',
    email: 'contact@acmecorp.com',  // From REAL database
    phone: '555-0123',
    company: 'Acme Corp'
  },
  detailedAnalysis: 'Acme Corp has 3 active deals worth $157,500 in total',  // Real data
  financialTerms: {
    basePrice: 52500,           // Real average from database
    discount: 15,               // Based on deal count
    finalPrice: 44625           // Real calculation
  },
  dataSource: 'Live Database'
}
```

---

## Testing Real Database Integration

### Test 1: Connect and Analyze
```
1. Tab 2: Select database type
2. Tab 2: Click "Connect" → See "Connected to [type]"
3. Tab 3: Click "Analyze Schema" → See real table names and columns
4. Verify: Shows "Tables: X, Fields: Y" from real schema
```

### Test 2: Real Data in Proposals
```
1. Perform Test 1 above
2. Tab 4: Enter actual customer name from database
3. Click "Generate Proposal"
4. Verify: Shows actual customer data and real deal amounts
5. Check: Financial terms based on real data
```

### Test 3: Sales Agent with Real Data
```
1. Perform Test 1 above
2. Tab 1: Enter "proposal for [RealCustomerName]"
3. Click "Run"
4. Watch Brain Log: Should show database lookups
5. Verify: Proposal uses real database data
6. Check: Context step logged "Account found in connected database"
```

---

## Configuration for Backend API

If using a backend database API (like the PixelFlow system):

```javascript
// main.js - initDatabaseControls()
const config = {
  type: 'mysql',
  apiUrl: 'http://localhost:3001',  // Backend API URL
  host: 'localhost',
  user: 'admin',
  password: 'pass'
};

// DatabaseConnector.getSchema() will:
// 1. Try to fetch from http://localhost:3001/api/entities
// 2. Transform response to schema format
// 3. Get column info via getTableColumns()
```

---

## Advanced: Custom Data Sources

You can extend the system to support custom databases:

```javascript
// In DatabaseConnector.js
async connect() {
  if (this.config.type === 'custom') {
    // Implement custom database connection logic
    await this.connectToCustomSource();
  }
}

async connectToCustomSource() {
  // Fetch schema from your data source
  const schema = await fetch(`${this.config.url}/schema`);
  this.schema = await schema.json();
}
```

---

## Summary

✅ **SchemaAnalyzer** now analyzes REAL connected database schema  
✅ **ProposalGenerator** fetches and uses REAL customer/deal data  
✅ **Sales Agent Pipeline** queries REAL database for context  
✅ **All proposals** are data-driven from actual database  
✅ **Financial terms** calculated from REAL amounts  
✅ **Complete end-to-end** database integration  

