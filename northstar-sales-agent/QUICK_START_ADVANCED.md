# Quick Start Guide - Advanced Database & AI Features

## 🚀 Getting Started in 5 Minutes

### Step 1: Open the Application
1. Navigate to http://localhost:3000 in your web browser
2. You should see the "Northstar Sales Agent - Advanced Edition" interface with 4 tabs

### Step 2: Connect to a Database

#### Option A: SQLite (Recommended for Testing)
1. Click the **"Database Connection"** tab
2. Keep the default **"SQLite"** selection
3. Keep the **Database Path** as `:memory:` (in-memory database)
4. Click **"Test Connection"** (should show ✅ Connection successful!)
5. Click **"Connect"** to establish the connection

#### Option B: MySQL
1. Click the **"Database Connection"** tab
2. Select **"MySQL"** from the dropdown
3. Enter your connection details:
   - Host: `localhost` (or your MySQL server)
   - Port: `3306`
   - Username: Your MySQL username
   - Password: Your MySQL password
   - Database: Your database name
4. Click **"Test Connection"**
5. Click **"Connect"**

#### Option C: PostgreSQL
1. Click the **"Database Connection"** tab
2. Select **"PostgreSQL"** from the dropdown
3. Enter your connection details:
   - Host: `localhost` (or your PostgreSQL server)
   - Port: `5432`
   - Username: Your PostgreSQL username
   - Password: Your PostgreSQL password
   - Database: Your database name
4. Click **"Test Connection"**
5. Click **"Connect"**

### Step 3: Analyze Your Database Schema

1. Click the **"Schema Analysis"** tab
2. Click **"🔍 Analyze Schema"** button
3. Wait for the analysis to complete (you'll see a checkmark)
4. Review:
   - **Database Schema**: Shows all tables and their fields
   - **AI Schema Analysis**: Shows automatic field classification

#### What the AI Analysis Shows:
- **Names**: Fields containing customer/person names
- **Emails**: Email address fields
- **Phones**: Phone number fields
- **Dates**: Timestamp/date fields
- **Amounts**: Price/monetary fields
- **Addresses**: Location/address fields
- **Companies**: Organization names
- **Status**: State/status fields
- **And more...**

### Step 4: Generate an Intelligent Proposal

1. Click the **"Proposal Preview"** tab
2. Enter a **Client/Company Name** (e.g., "Acme Corporation")
3. Click **"📄 Generate Full Proposal"** button
4. Review the generated proposal which includes:
   - Executive Summary
   - Business Overview
   - Detailed Analysis (based on your real data)
   - Financial Terms
   - Strategic Recommendations
   - Timeline & Milestones
   - Key Metrics (ROI, Risk Level, Confidence)

### Step 5: Run the Sales Agent

1. Click the **"Sales Agent"** tab
2. Enter a company name (e.g., "Acme Corp", "Cyberdyne Systems", or "NewCo")
3. Click **"▶ Generate Proposal"**
4. Watch the **Agent Log** as it processes through the pipeline:
   - INTENT → CONTEXT_RETRIEVAL → LOGIC_GATES → DRAFTING → REVIEW
5. View the final proposal in the **Output** panel

---

## 📊 Example: Testing with Sample Data

If you don't have a database yet, here's how to create a test database:

### Create SQLite Test Database

**Using Python (if available):**
```python
import sqlite3

conn = sqlite3.connect('test_sales.db')
c = conn.cursor()

# Create customers table
c.execute('''CREATE TABLE customers (
    id INTEGER PRIMARY KEY,
    name TEXT,
    email TEXT,
    phone TEXT,
    company TEXT,
    status TEXT
)''')

# Create deals table
c.execute('''CREATE TABLE deals (
    id INTEGER PRIMARY KEY,
    customer_id INTEGER,
    amount REAL,
    due_date TEXT,
    description TEXT
)''')

# Insert sample data
c.execute("INSERT INTO customers VALUES (1, 'John Smith', 'john@acme.com', '555-0100', 'Acme Corp', 'active')")
c.execute("INSERT INTO deals VALUES (1, 1, 50000.00, '2024-02-01', 'Enterprise Software License')")

conn.commit()
conn.close()
```

Then connect using path: `./test_sales.db`

---

## 🎯 Features Explained

### Real-Time Database Connection
- Connect to any SQLite, MySQL, or PostgreSQL database
- Test connections before committing
- View connection status in real-time
- Disconnect safely when done

### AI-Powered Field Recognition (NER)
- Automatically detects field types and meanings
- Classifies fields into 12 semantic categories
- Scores field importance (0-100)
- Generates business intelligence summaries
- Works with any database schema naming convention

### Intelligent Proposal Generation
- Reads actual data from your database
- Generates professional proposals automatically
- Includes financial terms and calculations
- Creates project timelines with milestones
- Calculates ROI, risk assessment, and confidence metrics
- All based on YOUR real data

### Sales Agent Pipeline
- 5-stage processing pipeline
- Intent recognition
- Context retrieval from database
- Logic gate validation
- Intelligent drafting
- Human review stage

---

## 💡 Tips & Tricks

### Troubleshooting

**"Connection Failed"**
- Verify your database is running
- Check your credentials
- Ensure firewall allows the connection
- Check database logs for errors

**"No Fields Detected"**
- Confirm database has tables
- Check user has SELECT permissions
- Review database schema naming

**"Schema Analysis is Slow"**
- Large databases take longer to analyze
- Try with a smaller database first
- Check your database connection speed

### Best Practices

1. **Always Test Connection First** - Catches credential issues early
2. **Use Meaningful Column Names** - AI detection works better with clear naming
3. **Start Small** - Test with 1-2 tables before full database
4. **Save Proposals** - Copy proposal text and save locally
5. **Document Findings** - Take screenshots of AI analysis results

---

## 🔧 Advanced Usage

### Custom Database Paths (SQLite)

For file-based SQLite databases:
```
Database Path: D:/path/to/database.db
```

Or relative paths:
```
Database Path: ./data/sales.db
```

### Batch Operations

1. Connect to database
2. Analyze schema
3. Generate multiple proposals for different clients
4. Compare results

### Integration with Sales Workflow

1. Load client data from your CRM/database
2. Run schema analysis to understand available data
3. Generate tailored proposals automatically
4. Export and send to clients

---

## 📞 Getting Help

### Brain Log Tab
The agent log shows every step of processing:
- What data was retrieved
- What analysis was performed
- What proposal was generated
- Any errors or warnings

Scroll through to understand the agent's reasoning.

### Agent State Panel
Shows the current state of the sales agent:
- Current pipeline stage
- Data being processed
- Status messages

---

## 🎓 Learning Path

1. **Beginner**: Use SQLite with :memory: database
2. **Intermediate**: Connect to real MySQL/PostgreSQL database
3. **Advanced**: Customize proposal templates and field mappings
4. **Expert**: Integrate with your CRM system

---

## ✅ Checklist for First Run

- [ ] Server is running (http://localhost:3000)
- [ ] Can see all 4 tabs in UI
- [ ] Database connection tab shows form
- [ ] Successfully connected to database
- [ ] Schema analysis completed
- [ ] Proposal generated with real data
- [ ] Sales agent executed pipeline successfully

---

## 🚀 Next Steps

Once comfortable with the basic features:

1. **Export Proposals** - Copy and save to file
2. **Analyze Multiple Databases** - Compare different data sources
3. **Customize Fields** - Map database fields to proposal sections
4. **Test Edge Cases** - Try with different database structures
5. **Performance Testing** - Test with large databases

---

## 📚 Additional Resources

- See `ADVANCED_FEATURES.md` for complete feature documentation
- Check `IMPLEMENTATION.md` for technical architecture
- Review `README.md` for project overview
- Examine source code in `/tools/` for implementation details

**Happy proposing! 🎯**
