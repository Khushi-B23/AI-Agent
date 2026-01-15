# 🔌 Direct Database Connection Guide

## Overview

You can now connect directly to your MySQL or PostgreSQL database using your connection credentials. The system uses a backend API server to handle the actual database connections (browsers cannot connect directly to databases for security reasons).

## Quick Start

### Step 1: Install Database Drivers (Optional)

For MySQL:
```bash
npm install mysql2
```

For PostgreSQL:
```bash
npm install pg
```

**Note:** If you don't install these, the API server will still run but won't be able to connect to databases.

### Step 2: Start the API Server

In a separate terminal:
```bash
npm run api
```

This starts the API server on `http://localhost:3001`

### Step 3: Connect to Your Database

1. Open the application: `http://localhost:3000`
2. Go to **Database Connection** tab
3. Select your database type (MySQL or PostgreSQL)
4. Enter your connection details:
   - **Host:** Your database host (e.g., `localhost`, `db.example.com`)
   - **Port:** Database port (3306 for MySQL, 5432 for PostgreSQL)
   - **Username:** Your database username
   - **Password:** Your database password
   - **Database:** Database name
   - **API URL:** Leave empty (defaults to `http://localhost:3001`) or provide custom URL
5. Click **Test Connection** to verify API server is running
6. Click **Connect** to establish database connection

## Connection Flow

```
Browser → API Server (localhost:3001) → Your Database
```

1. Browser sends connection request to API server
2. API server establishes connection to your database
3. API server stores connection and returns connection ID
4. Browser uses connection ID for all queries
5. API server proxies queries to your database

## Security Notes

- **Credentials are sent to the API server** - Only use on trusted networks
- **API server runs on localhost by default** - Only accessible from your machine
- **For production:** Use HTTPS and proper authentication

## Troubleshooting

### "Cannot reach API server"
- Make sure API server is running: `npm run api`
- Check if port 3001 is available
- Verify firewall settings

### "Database driver not installed"
- Install MySQL driver: `npm install mysql2`
- Install PostgreSQL driver: `npm install pg`

### "Connection failed: Access denied"
- Verify your database credentials
- Check if database user has proper permissions
- Ensure database server is running

### "Connection timeout"
- Check if database host is reachable
- Verify network/firewall settings
- Check database server is running

## API Endpoints

The API server provides these endpoints:

- `GET /api/health` - Health check
- `POST /api/connect` - Establish database connection
- `GET /api/entities?connectionId=xxx` - Get database schema
- `POST /api/query` - Execute SQL queries
- `POST /api/disconnect` - Close connection

## Example Connection

**MySQL:**
```
Host: localhost
Port: 3306
Username: myuser
Password: mypassword
Database: mydatabase
API URL: (leave empty for default)
```

**PostgreSQL:**
```
Host: localhost
Port: 5432
Username: myuser
Password: mypassword
Database: mydatabase
API URL: (leave empty for default)
```

## What Happens After Connection

1. ✅ Schema is automatically analyzed
2. ✅ Tables are discovered
3. ✅ Sample data is fetched (customers, deals, emails)
4. ✅ Agent pipeline can use real data
5. ✅ Tools (CRM, Email, Graph) use real data

## Using Custom API Server

If you want to run the API server on a different machine:

1. Update API URL in connection form
2. Ensure API server is accessible from your browser
3. Configure CORS if needed (API server allows all origins by default)

---

**Ready to connect!** 🚀
