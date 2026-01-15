/**
 * Database Connection Service - Browser-Safe Version
 * Works with sample data for demonstration
 * Can be extended with backend API calls
 */

export class DatabaseConnector {
  constructor(config) {
    this.config = config;
    this.connected = false;
    this.schema = null;
    this.data = {};
  }

  async connect() {
    try {
      if (!this.config || !this.config.type) {
        throw new Error('Database type is required');
      }

      // For SQLite with :memory:, we can use sample data
      if (this.config.type === 'sqlite' && (this.config.path === ':memory:' || !this.config.path)) {
        console.log(`[DB] Using in-memory sample data for SQLite`);
        this.connected = true;
        await this.initializeSampleSchema();
        return this;
      }

      // Determine API URL - use provided or default to localhost
      const apiUrl = this.config.apiUrl || 'http://localhost:3001';
      this.config.apiUrl = apiUrl;

      // For MySQL/PostgreSQL, connect via backend API
      if (this.config.type === 'mysql' || this.config.type === 'postgresql') {
        // Test API availability
        console.log(`[DB] Attempting connection via API: ${apiUrl}...`);
        let healthResponse;
        try {
          healthResponse = await fetch(`${apiUrl}/api/health`, {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' }
          });
        } catch (err) {
          throw new Error(`Cannot reach API server at ${apiUrl}. Make sure apiServer.js is running (npm run api)`);
        }

        if (!healthResponse.ok) {
          throw new Error(`API server returned ${healthResponse.status}`);
        }

        // Store connection via API
        const connectResponse = await fetch(`${apiUrl}/api/connect`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            type: this.config.type,
            host: this.config.host,
            port: this.config.port,
            user: this.config.user,
            password: this.config.password,
            database: this.config.database
          })
        });

        if (!connectResponse.ok) {
          const error = await connectResponse.json();
          throw new Error(error.error || 'Connection failed');
        }

        const connectResult = await connectResponse.json();
        this.connectionId = connectResult.connectionId;
        this.connected = true;
        console.log(`[DB] Successfully connected to ${this.config.type} database`);
        
        // Fetch real schema
        try {
          const schemaResponse = await fetch(`${apiUrl}/api/entities?connectionId=${this.connectionId}`);
          if (schemaResponse.ok) {
            const tables = await schemaResponse.json();
            this.schema = this.transformBackendSchema(tables);
            console.log(`[DB] Loaded schema with ${Object.keys(this.schema).length} tables`);
            
            // Also fetch sample data for queries
            await this.fetchSampleData();
          }
        } catch (err) {
          console.warn('[DB] Could not fetch schema, using sample data:', err.message);
          await this.initializeSampleSchema();
        }

        return this;
      }

      throw new Error(`Unsupported database type: ${this.config.type}`);
    } catch (error) {
      this.connected = false;
      throw new Error(`Connection failed: ${error.message}`);
    }
  }

  async fetchSampleData() {
    if (!this.connectionId || !this.config.apiUrl) {
      console.log('[DB] No API connection, using mock data');
      await this.initializeSampleSchema();
      return;
    }
    
    try {
      // Fetch customers
      try {
        const customersResponse = await fetch(`${this.config.apiUrl}/api/query`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            connectionId: this.connectionId,
            sql: 'SELECT * FROM customers LIMIT 100'
          })
        });
        if (customersResponse.ok) {
          const data = await customersResponse.json();
          if (data && data.length > 0) {
            this.data.customers = data;
            console.log(`[DB] ✅ Fetched ${data.length} customers from database`);
          } else {
            throw new Error('No customers found in database');
          }
        } else {
          throw new Error(`HTTP ${customersResponse.status}`);
        }
      } catch (err) {
        console.error('[DB] ❌ Failed to fetch customers from database:', err.message);
        console.log('[DB] 🔄 Falling back to mock customers data');
        if (!this.data.customers) {
          await this.initializeSampleSchema();
        }
      }

      // Fetch deals
      try {
        const dealsResponse = await fetch(`${this.config.apiUrl}/api/query`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            connectionId: this.connectionId,
            sql: 'SELECT * FROM deals LIMIT 100'
          })
        });
        if (dealsResponse.ok) {
          const data = await dealsResponse.json();
          if (data && data.length > 0) {
            this.data.deals = data;
            console.log(`[DB] ✅ Fetched ${data.length} deals from database`);
          } else {
            throw new Error('No deals found in database');
          }
        } else {
          throw new Error(`HTTP ${dealsResponse.status}`);
        }
      } catch (err) {
        console.error('[DB] ❌ Failed to fetch deals from database:', err.message);
        console.log('[DB] 🔄 Falling back to mock deals data');
        if (!this.data.deals) {
          await this.initializeSampleSchema();
        }
      }

      // Fetch emails
      try {
        const emailsResponse = await fetch(`${this.config.apiUrl}/api/query`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            connectionId: this.connectionId,
            sql: 'SELECT * FROM emails LIMIT 100'
          })
        });
        if (emailsResponse.ok) {
          const data = await emailsResponse.json();
          if (data && data.length > 0) {
            this.data.emails = data;
            console.log(`[DB] ✅ Fetched ${data.length} emails from database`);
          } else {
            throw new Error('No emails found in database');
          }
        } else {
          throw new Error(`HTTP ${emailsResponse.status}`);
        }
      } catch (err) {
        console.error('[DB] ❌ Failed to fetch emails from database:', err.message);
        console.log('[DB] 🔄 Falling back to mock emails data');
        if (!this.data.emails) {
          await this.initializeSampleSchema();
        }
      }
    } catch (err) {
      console.error('[DB] ❌ Error fetching sample data:', err.message);
      console.log('[DB] 🔄 Initializing mock data as fallback');
      await this.initializeSampleSchema();
    }
  }

  async initializeSampleSchema() {
    this.schema = {
      customers: {
        tableName: 'customers',
        rowCount: 3,
        columns: [
          { name: 'id', type: 'INTEGER' },
          { name: 'name', type: 'VARCHAR(255)' },
          { name: 'email', type: 'VARCHAR(255)' },
          { name: 'phone', type: 'VARCHAR(20)' },
          { name: 'company', type: 'VARCHAR(255)' },
          { name: 'status', type: 'VARCHAR(50)' }
        ]
      },
      deals: {
        tableName: 'deals',
        rowCount: 5,
        columns: [
          { name: 'id', type: 'INTEGER' },
          { name: 'customer_id', type: 'INTEGER' },
          { name: 'amount', type: 'DECIMAL(10,2)' },
          { name: 'due_date', type: 'DATE' },
          { name: 'description', type: 'TEXT' },
          { name: 'status', type: 'VARCHAR(50)' }
        ]
      },
      emails: {
        tableName: 'emails',
        rowCount: 4,
        columns: [
          { name: 'id', type: 'INTEGER' },
          { name: 'from_address', type: 'VARCHAR(255)' },
          { name: 'to_address', type: 'VARCHAR(255)' },
          { name: 'subject', type: 'VARCHAR(255)' },
          { name: 'body', type: 'TEXT' },
          { name: 'sent_date', type: 'DATETIME' }
        ]
      }
    };

    this.data = {
      customers: [
        { id: 1, name: 'John Smith', email: 'john@acme.com', phone: '555-0100', company: 'Acme Corp', status: 'active' },
        { id: 2, name: 'Jane Doe', email: 'jane@cyberdyne.com', phone: '555-0101', company: 'Cyberdyne Systems', status: 'active' },
        { id: 3, name: 'Bob Johnson', email: 'bob@newco.com', phone: '555-0102', company: 'NewCo Inc', status: 'prospect' }
      ],
      deals: [
        { id: 1, customer_id: 1, amount: 50000, due_date: '2024-02-01', description: 'Enterprise Software', status: 'negotiation' },
        { id: 2, customer_id: 1, amount: 25000, due_date: '2024-03-01', description: 'Support Package', status: 'pending' },
        { id: 3, customer_id: 2, amount: 75000, due_date: '2024-02-15', description: 'Security Suite', status: 'quoted' },
        { id: 4, customer_id: 3, amount: 15000, due_date: '2024-04-01', description: 'Initial Consultation', status: 'open' }
      ],
      emails: [
        { id: 1, from_address: 'john@acme.com', to_address: 'sales@company.com', subject: 'Interested in proposal', body: 'We would like to discuss pricing. Can we get a 10% discount?', sent_date: '2024-01-10 10:00:00' },
        { id: 2, from_address: 'jane@cyberdyne.com', to_address: 'sales@company.com', subject: 'Pricing discussion', body: 'Need 10% discount on the Security Suite package', sent_date: '2024-01-12 14:30:00' },
        { id: 3, from_address: 'bob@newco.com', to_address: 'sales@company.com', subject: 'Discount negotiation', body: 'Let us keep it at 5% discount for the consultation', sent_date: '2024-01-14 09:15:00' },
        { id: 4, from_address: 'john@acme.com', to_address: 'sales@company.com', subject: 'Follow-up on proposal', body: 'Following up on our proposal discussion. We need the Enterprise Software solution.', sent_date: '2024-01-15 16:45:00' }
      ]
    };
  }

  async getSchema() {
    if (!this.connected) {
      console.error('[DB] ❌ Not connected to database, using mock schema');
      // Still return mock schema
      if (!this.schema) {
        await this.initializeSampleSchema();
      }
      return this.schema;
    }
    
    // Try to fetch real schema from backend API if configured
    if (this.connectionId && this.config.apiUrl) {
      try {
        const response = await fetch(`${this.config.apiUrl}/api/entities?connectionId=${this.connectionId}`);
        if (response.ok) {
          const tables = await response.json();
          if (tables && tables.length > 0) {
            console.log(`[DB] ✅ Fetched schema with ${tables.length} tables from database`);
            // Transform backend response to schema format
            return this.transformBackendSchema(tables);
          } else {
            throw new Error('No tables found in database');
          }
        } else {
          throw new Error(`HTTP ${response.status}`);
        }
      } catch (err) {
        console.error('[DB] ❌ Failed to fetch schema from API:', err.message);
        console.log('[DB] 🔄 Falling back to mock schema');
        if (!this.schema) {
          await this.initializeSampleSchema();
        }
        return this.schema;
      }
    }
    
    // Return mock schema
    if (!this.schema) {
      await this.initializeSampleSchema();
    }
    return this.schema;
  }

  transformBackendSchema(tables) {
    const schema = {};
    
    tables.forEach(table => {
      schema[table.name] = {
        tableName: table.name,
        rowCount: table.rowCount || 0,
        columns: table.columns || this.getTableColumns(table.name)
      };
    });
    
    return schema;
  }

  getTableColumns(tableName) {
    // Map known tables to their columns from backend
    const columnMap = {
      'client': [
        { name: 'client_id', type: 'INTEGER PRIMARY KEY' },
        { name: 'name', type: 'VARCHAR(255)' },
        { name: 'email', type: 'VARCHAR(255)' },
        { name: 'phone', type: 'VARCHAR(20)' }
      ],
      'event': [
        { name: 'event_id', type: 'INTEGER PRIMARY KEY' },
        { name: 'name', type: 'VARCHAR(255)' },
        { name: 'type', type: 'VARCHAR(100)' },
        { name: 'start_ts', type: 'DATETIME' },
        { name: 'end_ts', type: 'DATETIME' },
        { name: 'client_id', type: 'INTEGER' },
        { name: 'venue_id', type: 'INTEGER' }
      ],
      'venue': [
        { name: 'venue_id', type: 'INTEGER PRIMARY KEY' },
        { name: 'name', type: 'VARCHAR(255)' },
        { name: 'address', type: 'TEXT' },
        { name: 'capacity', type: 'INTEGER' }
      ],
      'photographer': [
        { name: 'photographer_id', type: 'INTEGER PRIMARY KEY' },
        { name: 'name', type: 'VARCHAR(255)' },
        { name: 'specialization', type: 'VARCHAR(100)' },
        { name: 'contact', type: 'VARCHAR(255)' }
      ],
      'gear': [
        { name: 'gear_id', type: 'INTEGER PRIMARY KEY' },
        { name: 'serial_no', type: 'VARCHAR(100)' },
        { name: 'type', type: 'VARCHAR(100)' },
        { name: 'status', type: 'VARCHAR(50)' }
      ],
      'agreement': [
        { name: 'agreement_id', type: 'INTEGER PRIMARY KEY' },
        { name: 'type', type: 'VARCHAR(100)' },
        { name: 'total_amount', type: 'DECIMAL(10,2)' },
        { name: 'status', type: 'VARCHAR(50)' },
        { name: 'terms', type: 'TEXT' },
        { name: 'date_signed', type: 'DATE' },
        { name: 'due_date', type: 'DATE' },
        { name: 'client_id', type: 'INTEGER' }
      ],
      'payment': [
        { name: 'payment_id', type: 'INTEGER PRIMARY KEY' },
        { name: 'agreement_id', type: 'INTEGER' },
        { name: 'amount', type: 'DECIMAL(10,2)' },
        { name: 'date', type: 'DATE' }
      ]
    };
    
    return columnMap[tableName] || [];
  }

  async query(sql, params = []) {
    if (!this.connected) {
      console.error('[DB] ❌ Not connected to database, using mock data');
      // Still return mock data even if not connected
      return this.getMockDataForQuery(sql);
    }
    
    // If we have a connectionId, try API first
    if (this.connectionId && this.config.apiUrl) {
      try {
        const response = await fetch(`${this.config.apiUrl}/api/query`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            connectionId: this.connectionId,
            sql: sql,
            params: params
          })
        });

        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.error || `HTTP ${response.status}`);
        }

        const data = await response.json();
        if (data && data.length > 0) {
          console.log(`[DB] ✅ Query successful: ${data.length} rows returned`);
          return data;
        } else {
          console.warn('[DB] ⚠️ Query returned no results, falling back to mock data');
          return this.getMockDataForQuery(sql);
        }
      } catch (err) {
        console.error('[DB] ❌ Query failed:', err.message);
        console.log('[DB] 🔄 Falling back to mock data for query:', sql);
        return this.getMockDataForQuery(sql);
      }
    }
    
    // Fallback to local/mock data
    console.log('[DB] 🔄 Using mock data for query:', sql);
    return this.getMockDataForQuery(sql);
  }

  getMockDataForQuery(sql) {
    // Ensure mock data is initialized
    if (!this.data || !this.data.customers) {
      this.initializeSampleSchema();
    }
    
    const lower = sql.toLowerCase();
    if (lower.includes('select') && lower.includes('from customers')) {
      return this.data.customers || [];
    } else if (lower.includes('select') && lower.includes('from deals')) {
      return this.data.deals || [];
    } else if (lower.includes('select') && lower.includes('from emails')) {
      return this.data.emails || [];
    }
    
    return [];
  }

  async getStats(tableName) {
    if (!this.schema || !this.schema[tableName]) {
      return { rowCount: 0, columns: [] };
    }
    
    return {
      rowCount: this.schema[tableName].rowCount,
      columns: this.schema[tableName].columns.length
    };
  }

  async close() {
    if (this.connectionId && this.config.apiUrl) {
      try {
        await fetch(`${this.config.apiUrl}/api/disconnect`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ connectionId: this.connectionId })
        });
      } catch (err) {
        console.warn('[DB] Error disconnecting:', err.message);
      }
      this.connectionId = null;
    }
    
    this.connected = false;
    this.schema = null;
    this.data = {};
    console.log('[DB] Disconnected');
  }
}

export default DatabaseConnector;
