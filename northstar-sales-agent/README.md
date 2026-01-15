# 🧠 Northstar Sales Agent - Enterprise Edition

A fully functional AI-powered sales proposal agent with enterprise database integration, real-time pipeline orchestration, and intelligent schema analysis. Features automatic fallback to mock data when real APIs are unavailable.

## ✨ Key Features

### 🗄️ Enterprise Database Integration
- **Multi-Database Support**: SQLite, MySQL, PostgreSQL
- **Real-Time Connection**: Test and connect to live databases
- **Schema Introspection**: Automatic database structure analysis
- **Mock Data Fallback**: Seamless fallback when APIs unavailable
- **Connection Pooling**: Optimized database performance

### 🤖 AI-Powered Schema Analysis
- **12 Semantic Categories**: Intelligent field classification
- **Pattern-Based NER**: Named Entity Recognition without heavy ML
- **Field Importance Scoring**: 0-100 importance metrics
- **Business Intelligence**: Automatic insights generation
- **Foreign Key Detection**: Relationship inference

### 📝 Intelligent Proposal Generation
- **6-Section Proposals**: Executive summary, business overview, financial terms, recommendations, timeline, ROI
- **Real Data Integration**: Proposals generated from actual database records
- **Financial Calculations**: Automatic pricing and metrics
- **Timeline Visualization**: 5-phase project planning
- **Export Ready**: Professional formatting for clients

### 🔄 Real-Time Pipeline Orchestration
- **5 Pipeline Stages**: Intent → Context → Logic Gates → Drafting → Review
- **State Management**: Clear state transitions with logging
- **Error Recovery**: Graceful handling of failures
- **Live Brain Log**: Real-time agent reasoning display
- **Async/Await**: Non-blocking execution

### 🛡️ Mock Data Fallback System
- **Automatic Fallback**: Uses mock data when database unavailable
- **Transparent Logging**: Clear indication of data source (Database vs Mock)
- **Always Functional**: Never breaks even without backend
- **Development Friendly**: Works without database setup
- **Updated Data**: MockDB aligned with current schema structure

## 🚀 Quick Start

### Prerequisites
- Node.js v16+ (v20.17.0 tested)
- Modern web browser (Chrome, Firefox, Safari, Edge)
- Optional: MySQL/PostgreSQL database (or use SQLite/mock data)

### Local Development

```bash
# Navigate to the project
cd northstar-sales-agent

# Install dependencies (optional - for MySQL/PostgreSQL support)
npm install

# Start the server
npm start
# or
node server.js
```

Then open: **http://localhost:3000**

### Using Mock Data (No Database Required)

The application works immediately with mock data:
1. Open the application
2. Go to **Sales Agent** tab
3. Enter: `proposal for Acme Corp`
4. Watch the agent process the request using mock data

### Connecting to a Real Database

1. **Start API Server** (for MySQL/PostgreSQL):
   ```bash
   npm run api
   # or
   node apiServer.js
   ```

2. **In the Application**:
   - Go to **Database Connection** tab
   - Select database type (SQLite/MySQL/PostgreSQL)
   - Enter connection details
   - Click **Test Connection**
   - Click **Connect**

3. **Analyze Schema**:
   - Go to **Schema Analysis** tab
   - Click **Analyze Schema**
   - View AI-powered field classifications

4. **Generate Proposal**:
   - Go to **Proposal Preview** tab
   - Enter client name
   - Click **Generate Full Proposal**

## 📦 Deployment

### Vercel Deployment

The project includes Vercel configuration for easy deployment:

```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
cd northstar-sales-agent
vercel

# Production deployment
vercel --prod
```

**Configuration Files:**
- `vercel.json` - Vercel routing and caching configuration
- `.vercelignore` - Files excluded from deployment
- `VERCEL_DEPLOYMENT.md` - Detailed deployment guide

**Note**: The `apiServer.js` cannot run on Vercel as-is (requires long-running process). Options:
- Deploy API separately (Railway, Render, Heroku, etc.)
- Convert to Vercel serverless functions
- Use mock data (already works without API)

### Other Deployment Options

- **Static Hosting**: Netlify, GitHub Pages, AWS S3
- **Container**: Docker with Node.js server
- **Cloud Platforms**: AWS, Azure, GCP with appropriate services

## 📋 How to Use

### Basic Workflow

1. **Enter a command** in the Sales Agent tab:
   ```
   proposal for Acme Corp
   proposal for Cyberdyne Systems
   proposal for NewCo Inc
   ```

2. **Watch the agent process** through 5 pipeline stages:
   - **Intent Recognition**: Parse user input
   - **Context Retrieval**: Fetch CRM data and emails (database or mock)
   - **Logic Gates**: Check for missing data, ambiguities, or conflicts
   - **Drafting**: Generate proposal with pricing
   - **Review**: Present for approval

3. **Monitor the Brain Log** to see real-time agent thinking

4. **View outputs** in the Agent Output panel

### Database Workflow

1. **Connect to Database**:
   - Select database type
   - Enter credentials
   - Test connection
   - Connect

2. **Analyze Schema**:
   - View tables and fields
   - See AI-powered classifications
   - Review business intelligence

3. **Generate Proposals**:
   - Use real database data
   - Automatic financial calculations
   - Professional formatting

## 🏗️ Architecture

### Pipeline Flow

```
┌─────────────┐
│    INPUT    │
└──────┬──────┘
       ↓
┌──────────────────────┐
│ 1. INTENT STEP       │ → Recognize client name
└──────┬───────────────┘
       ↓
┌──────────────────────┐
│ 2. CONTEXT STEP      │ → Fetch CRM & emails
│    (Database/Mock)   │
└──────┬───────────────┘
       ↓
┌──────────────────────────────┐
│ 3. LOGIC GATE STEP           │ → Check constraints
│    - Missing data?           │
│    - Ambiguous (multi-deal)? │
│    - Conflicting discounts?  │
└──────┬───────────────────────┘
       ↓
┌──────────────────────┐
│ 4. DRAFTING STEP     │ → Generate proposal
└──────┬───────────────┘
       ↓
┌──────────────────────┐
│ 5. REVIEW STEP       │ → Await approval
└──────┬───────────────┘
       ↓
┌──────────────────────┐
│    ARTIFACT/ERROR    │ → Return result
└──────────────────────┘
```

### Data Flow

```
User Input
    ↓
Database Connector
    ├─→ Real Database (if available)
    └─→ Mock Data (fallback)
         ↓
    Tools (CRM, Email, Graph)
         ↓
    Pipeline Processing
         ↓
    Proposal Generation
```

## 📁 Project Structure

```
northstar-sales-agent/
├── index.html              # Modern 4-tab responsive UI
├── main.js                 # Application entry point
├── server.js               # HTTP server
├── apiServer.js            # Database API server (optional)
├── package.json            # Node.js configuration
├── vercel.json             # Vercel deployment config
├── .vercelignore           # Vercel ignore rules
│
├── core/
│   ├── agentRuntime.js     # Runtime state container
│   ├── agentLog.js         # Logging system
│   ├── agentMemory.js      # Memory management
│   ├── pipelineExecutor.js # Pipeline orchestration
│   └── stateManager.js     # State transitions
│
├── config/
│   └── agentStates.js      # State constants
│
├── pipeline/
│   ├── intentStep.js       # Intent recognition
│   ├── contextStep.js      # Data retrieval (DB/Mock)
│   ├── logicGateStep.js    # Constraint checking
│   ├── draftingStep.js     # Proposal generation
│   └── reviewStep.js       # Approval workflow
│
├── agent/
│   ├── intentRecognizer.js
│   ├── missingDataHandler.js
│   ├── ambiguityHandler.js
│   ├── conflictDetector.js
│   ├── draftGenerator.js
│   ├── revisionHandler.js
│   ├── approvalHandler.js
│   └── finalizer.js
│
├── tools/
│   ├── databaseConnector.js # Multi-database abstraction
│   ├── schemaAnalyzer.js   # AI/NER field classification
│   ├── proposalGenerator.js # Proposal generation engine
│   ├── crmTool.js          # CRM data access
│   ├── emailTool.js        # Email processing
│   └── GraphTool.js        # Graph queries
│
├── data/
│   └── mockDB.js           # Mock database (fallback)
│
├── safety/
│   └── safetyFilter.js     # Safety checks
│
└── ui/
    ├── renderer.js         # UI state rendering
    └── brainLogView.js     # Log display
```

## 🔧 Key Components

### Database Connector (`DatabaseConnector.js`)
- Multi-database support (SQLite, MySQL, PostgreSQL)
- Connection pooling and lifecycle management
- Schema introspection
- Query execution with parameter binding
- Automatic fallback to mock data

### Schema Analyzer (`SchemaAnalyzer.js`)
- 12-category field classification
- Pattern-based NER
- Field importance scoring
- Business intelligence generation
- Foreign key relationship inference

### Proposal Generator (`ProposalGenerator.js`)
- 6-section proposal structure
- Real data integration
- Financial calculations
- Timeline generation
- Professional formatting

### Mock Data Fallback (`mockDB.js`)
- Updated to match current schema
- Supports both legacy and database formats
- Automatic fallback when APIs unavailable
- Transparent data source indication

## 🎯 Test Scenarios

### Scenario 1: Happy Path with Database ✓
```
1. Connect to database
2. Input: "proposal for Acme Corp"
3. Expected:
   - Intent recognized
   - Account found in database
   - Deals retrieved
   - No conflicts
   - Proposal drafted from real data
   - Ready for approval
```

### Scenario 2: Happy Path with Mock Data ✓
```
1. No database connection
2. Input: "proposal for Acme Corp"
3. Expected:
   - Intent recognized
   - Account found in mock data
   - Deals retrieved from mock
   - No conflicts
   - Proposal drafted from mock data
   - Ready for approval
```

### Scenario 3: Ambiguity Handling ⚠️
```
Input: "proposal for Acme Corp" (multiple deals)
Expected:
- Multiple deals detected
- User prompted to choose
- Requires decision before proceeding
```

### Scenario 4: Error Handling ✗
```
Input: "proposal for Unknown Corp"
Expected:
- Account not found (database or mock)
- Clear error message
- Agent halts gracefully
```

## 🔄 State Diagram

```
IDLE
  ↓
INTENT → (error) → IDLE
  ↓
CONTEXT_GATHERING → (not found) → IDLE
  ↓
AMBIGUITY or MISSING_DATA or LOGIC_GATES
  ↓
CONFLICT → (user chooses) → DRAFTING
  ↓
DRAFTING
  ↓
HUMAN_REVIEW → (user approves) → FINALIZE
             → (user revises) → DRAFTING
             → (user rejects) → IDLE
```

## 📊 Real-Time Features

- ✅ **Live state updates**: UI updates on every state change
- ✅ **Brain log streaming**: See agent reasoning in real-time
- ✅ **Async/await pipeline**: Non-blocking execution
- ✅ **Error recovery**: Graceful handling of failures
- ✅ **Responsive design**: Works on desktop and tablet
- ✅ **Visual feedback**: Clear UI state indicators
- ✅ **Data source transparency**: Shows Database vs Mock Data
- ✅ **Connection status**: Real-time database connection state

## 🛠️ Development

### Add a new pipeline step:

1. Create `pipeline/newStep.js`:
```javascript
import { AgentRuntime } from '../core/agentRuntime.js';
import { setState } from '../core/stateManager.js';
import { AgentLog } from '../core/agentLog.js';

export async function newStep() {
  setState('NEW_STATE');
  AgentLog.log('NEW_STEP', 'Processing...');
  
  // Your logic here
  
  return false; // false = continue, true = pause
}
```

2. Register in `main.js`:
```javascript
AgentRuntime.pipeline.push('NEW_STEP');
AgentRuntime.stepHandlers['NEW_STEP'] = newStep;
```

### Modify mock data:
Edit `data/mockDB.js` to add companies, deals, or emails. The structure supports both legacy format (for tools) and database format (for connector).

### Add database support:
Extend `tools/databaseConnector.js` to add new database types following the existing pattern.

## 📚 Documentation

Comprehensive documentation available:

- **VERCEL_DEPLOYMENT.md** - Vercel deployment guide
- **VERCEL_ERROR_EXPLAINED.md** - Deployment troubleshooting
- **DATABASE_CONNECTION_GUIDE.md** - Database setup
- **MOCK_DATA_FALLBACK.md** - Fallback system details
- **README_ADVANCED.md** - Advanced features
- **QUICK_START_ADVANCED.md** - Detailed setup guide
- **ADVANCED_FEATURES.md** - Complete feature reference
- **IMPLEMENTATION_SUMMARY.md** - Technical architecture

## 🔐 Security & Privacy

- ✅ **No external data transmission**: All processing happens locally
- ✅ **Credential security**: Passwords only in memory during session
- ✅ **SQL injection prevention**: Parameterized queries
- ✅ **Input validation**: Throughout the application
- ✅ **Error messages**: Don't expose sensitive data

## 📝 License

MIT

## 🤝 Contributing

Improvements welcome! The codebase is clean, modular, and well-documented.

---

**Built for real-time, production-ready AI agent orchestration with enterprise database integration.**

**Version**: 2.0 Enterprise Edition  
**Last Updated**: 2024  
**Status**: Production Ready ✅
