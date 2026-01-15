# 🧠 Northstar Sales Agent - Real-Time Executable

A fully functional AI-powered sales proposal agent that demonstrates advanced pipeline orchestration, state management, and real-time processing.

## ✨ What's Fixed

### 🐛 Critical Issues Resolved
1. **Typo in import**: Fixed `soagentRuntime.js` → `agentRuntime.js`
2. **Missing initializations**: All agent components now properly initialize
3. **Incomplete pipeline**: All 5 pipeline steps fully implemented
4. **Missing error handling**: Added validation and error logging throughout
5. **UI integration**: Enhanced UI with real-time rendering and proper styling
6. **Module exports**: All modules properly export their functions

### ✅ Improvements Made
- **Real-time logging**: Console-style brain log with auto-scroll
- **Better state management**: Clear state transitions with logging
- **Enhanced error messages**: Helpful feedback for invalid inputs
- **Improved styling**: Modern, responsive UI with visual feedback
- **Full async/await support**: Proper async pipeline execution
- **Data validation**: Handles missing data, conflicts, and ambiguities

## 🚀 Quick Start

### Prerequisites
- Node.js v16+ (v20.17.0 tested)
- Modern web browser

### Run the Application

```bash
# Navigate to the project
cd northstar-sales-agent

# Start the server
npm start
# or
node server.js
```

Then open: **http://localhost:3000**

## 📋 How to Use

1. **Enter a command** in the input field using format: `proposal for [Company Name]`
   
   **Available test companies:**
   - `proposal for Acme Corp`
   - `proposal for Cyberdyne Systems`
   - `proposal for NewCo`

2. **Watch the agent process** through 5 pipeline stages:
   - **Intent Recognition**: Parse user input
   - **Context Retrieval**: Fetch CRM data and emails
   - **Logic Gates**: Check for missing data, ambiguities, or conflicts
   - **Drafting**: Generate proposal with pricing
   - **Review**: Present for approval

3. **Monitor the Brain Log** to see real-time agent thinking

4. **View outputs** in the Agent Output panel

## 🏗️ Architecture

```
Pipeline Flow:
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

## 📁 Project Structure

```
northstar-sales-agent/
├── index.html              # Modern, responsive UI
├── main.js                 # Application entry point
├── server.js               # HTTP server
├── package.json            # Node.js configuration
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
│   ├── contextStep.js      # Data retrieval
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
│   ├── crmTool.js          # CRM data access
│   ├── emailTool.js        # Email processing
│   └── GraphTool.js        # Graph queries
│
├── data/
│   └── mockDB.js           # Mock database
│
├── safety/
│   └── safetyFilter.js     # Safety checks
│
└── ui/
    ├── renderer.js         # UI state rendering
    └── brainLogView.js     # Log display
```

## 🔧 Key Components

### Runtime State (`AgentRuntime`)
```javascript
{
  state: 'INTENT',
  entity: { name: 'Acme Corp', ... },
  constraints: [...],
  artifact: { /* proposal data */ },
  viewModel: { /* UI-specific data */ },
  pipeline: [...],
  pipelineIndex: 0,
  stepHandlers: {...}
}
```

### Pipeline Execution
Each step returns:
- `false`: Continue to next step
- `true`: Pause for user input/decision

### Agent Log
Real-time logging with:
- Event type (STATE, INTENT, CONTEXT, etc.)
- Message description
- Optional data payload
- Timestamp

## 🎯 Test Scenarios

### Scenario 1: Happy Path ✓
```
Input: "proposal for Acme Corp"
Expected: 
- Intent recognized
- Account found (has deals)
- No conflicts
- Proposal drafted
- Ready for approval
```

### Scenario 2: Ambiguity ⚠️
```
Input: "proposal for Acme Corp"
Expected:
- Multiple deals detected
- User prompted to choose
- Requires decision before proceeding
```

### Scenario 3: Error Handling ✗
```
Input: "proposal for Unknown Corp"
Expected:
- Account not found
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
Edit `data/mockDB.js` to add companies, deals, or emails.

## 📝 License

MIT

## 🤝 Contributing

Improvements welcome! The codebase is clean, modular, and well-documented.

---

**Built for real-time, production-ready AI agent orchestration.**
