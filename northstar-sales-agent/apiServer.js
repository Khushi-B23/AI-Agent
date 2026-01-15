#!/usr/bin/env node
/**
 * Backend API Server for Database Connections
 * Handles direct MySQL/PostgreSQL connections using user credentials
 */

import http from 'http';
import url from 'url';

const API_PORT = 3001;
let activeConnections = new Map(); // Store connection configs by connectionId

// Database drivers (will be loaded dynamically)
let mysql = null;
let pg = null;

// Load database drivers
async function loadDrivers() {
  try {
    mysql = await import('mysql2/promise').catch(() => null);
    if (!mysql) console.warn('[API] mysql2 not installed - MySQL connections disabled');
  } catch (e) {
    console.warn('[API] mysql2 not installed - MySQL connections disabled');
  }

  try {
    pg = await import('pg').catch(() => null);
    if (!pg) console.warn('[API] pg not installed - PostgreSQL connections disabled');
  } catch (e) {
    console.warn('[API] pg not installed - PostgreSQL connections disabled');
  }
}

// Initialize drivers
loadDrivers();

const server = http.createServer(async (req, res) => {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  const parsedUrl = url.parse(req.url, true);
  const path = parsedUrl.pathname;

  // Health check
  if (path === '/api/health' && req.method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ connected: true, timestamp: new Date().toISOString() }));
    return;
  }

  // Store connection config
  if (path === '/api/connect' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => { body += chunk.toString(); });
    req.on('end', async () => {
      try {
        const config = JSON.parse(body);
        const connectionId = `conn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        
        // Test connection
        let connection = null;
        let connected = false;

        try {
          if (config.type === 'mysql' && mysql) {
            connection = await mysql.createConnection({
              host: config.host,
              port: config.port || 3306,
              user: config.user,
              password: config.password,
              database: config.database
            });
            await connection.ping();
            connected = true;
            console.log(`[API] MySQL connection established: ${config.host}:${config.port}/${config.database}`);
          } else if (config.type === 'postgresql' && pg) {
            const { Client } = pg;
            connection = new Client({
              host: config.host,
              port: config.port || 5432,
              user: config.user,
              password: config.password,
              database: config.database
            });
            await connection.connect();
            connected = true;
            console.log(`[API] PostgreSQL connection established: ${config.host}:${config.port}/${config.database}`);
          } else {
            throw new Error(`Database type ${config.type} not supported or driver not installed`);
          }

          // Store connection
          activeConnections.set(connectionId, { config, connection, type: config.type });
          
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ 
            success: true, 
            connectionId,
            message: `Connected to ${config.type} database`
          }));
        } catch (error) {
          if (connection) {
            try {
              if (config.type === 'mysql') {
                await connection.end();
              } else if (config.type === 'postgresql') {
                await connection.end();
              }
            } catch (e) {}
          }
          throw error;
        }
      } catch (error) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ 
          success: false, 
          error: error.message 
        }));
      }
    });
    return;
  }

  // Get schema
  if (path === '/api/entities' && req.method === 'GET') {
    const connectionId = parsedUrl.query.connectionId;
    
    if (!connectionId || !activeConnections.has(connectionId)) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Invalid or missing connection ID' }));
      return;
    }

    const { connection, type } = activeConnections.get(connectionId);

    try {
      let tables = [];

      if (type === 'mysql' && mysql) {
        // Get all tables
        const [tableRows] = await connection.execute(
          `SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_SCHEMA = ?`,
          [activeConnections.get(connectionId).config.database]
        );

        for (const row of tableRows) {
          const [columns] = await connection.execute(
            `SELECT COLUMN_NAME, COLUMN_TYPE, IS_NULLABLE, COLUMN_KEY 
             FROM INFORMATION_SCHEMA.COLUMNS 
             WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ?`,
            [activeConnections.get(connectionId).config.database, row.TABLE_NAME]
          );

          const [countRows] = await connection.execute(
            `SELECT COUNT(*) as count FROM \`${row.TABLE_NAME}\``
          );

          tables.push({
            name: row.TABLE_NAME,
            rowCount: countRows[0].count,
            columns: columns.map(col => ({
              name: col.COLUMN_NAME,
              type: col.COLUMN_TYPE,
              nullable: col.IS_NULLABLE === 'YES',
              primaryKey: col.COLUMN_KEY === 'PRI'
            }))
          });
        }
      } else if (type === 'postgresql' && pg) {
        // Get all tables
        const tableResult = await connection.query(
          `SELECT table_name FROM information_schema.tables WHERE table_schema = 'public'`
        );

        for (const row of tableResult.rows) {
          const colResult = await connection.query(
            `SELECT column_name, data_type, is_nullable, column_default
             FROM information_schema.columns 
             WHERE table_name = $1`,
            [row.table_name]
          );

          const countResult = await connection.query(
            `SELECT COUNT(*) as count FROM "${row.table_name}"`
          );

          tables.push({
            name: row.table_name,
            rowCount: parseInt(countResult.rows[0].count),
            columns: colResult.rows.map(col => ({
              name: col.column_name,
              type: col.data_type,
              nullable: col.is_nullable === 'YES',
              primaryKey: false // Would need to check constraints
            }))
          });
        }
      }

      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(tables));
    } catch (error) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: error.message }));
    }
    return;
  }

  // Execute query
  if (path === '/api/query' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => { body += chunk.toString(); });
    req.on('end', async () => {
      try {
        const { connectionId, sql, params = [] } = JSON.parse(body);
        
        if (!connectionId || !activeConnections.has(connectionId)) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Invalid or missing connection ID' }));
          return;
        }

        const { connection, type } = activeConnections.get(connectionId);
        let results = [];

        if (type === 'mysql' && mysql) {
          const [rows] = await connection.execute(sql, params);
          results = rows;
        } else if (type === 'postgresql' && pg) {
          const result = await connection.query(sql, params);
          results = result.rows;
        }

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(results));
      } catch (error) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: error.message }));
      }
    });
    return;
  }

  // Disconnect
  if (path === '/api/disconnect' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => { body += chunk.toString(); });
    req.on('end', async () => {
      try {
        const { connectionId } = JSON.parse(body);
        
        if (connectionId && activeConnections.has(connectionId)) {
          const { connection, type } = activeConnections.get(connectionId);
          
          if (type === 'mysql' && connection) {
            await connection.end();
          } else if (type === 'postgresql' && connection) {
            await connection.end();
          }
          
          activeConnections.delete(connectionId);
          console.log(`[API] Connection ${connectionId} closed`);
        }

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: true }));
      } catch (error) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: error.message }));
      }
    });
    return;
  }

  // 404
  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Not found' }));
});

server.listen(API_PORT, async () => {
  // Wait a bit for drivers to load
  await new Promise(resolve => setTimeout(resolve, 100));
  
  console.log(`
╔════════════════════════════════════════════════════════════╗
║  🔌 Database API Server - Running                         ║
║  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  ║
║                                                            ║
║  🌐 API Server: http://localhost:${API_PORT}              ║
║                                                            ║
║  📦 Available Drivers:                                    ║
║     MySQL: ${mysql ? '✅ Installed' : '❌ Not installed'}  ║
║     PostgreSQL: ${pg ? '✅ Installed' : '❌ Not installed'} ║
║                                                            ║
║  💡 Install drivers:                                      ║
║     npm install mysql2 (for MySQL)                        ║
║     npm install pg (for PostgreSQL)                      ║
║                                                            ║
╚════════════════════════════════════════════════════════════╝
  `);
});
