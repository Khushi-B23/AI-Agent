/**
 * Mock Database - Fallback Data Structure
 * 
 * This file provides mock data that serves as a fallback when:
 * - Real database APIs are not available
 * - Database connection fails
 * - API server is unavailable
 * 
 * The structure supports both:
 * 1. Legacy tool format (crm, emails arrays) for CRMTool, GraphTool, EmailTool
 * 2. Database connector format (customers, deals, emails tables)
 * 
 * Updated to match current database schema structure.
 */

export const DB = {
  // Legacy format for CRMTool and GraphTool compatibility
  crm: [
    {
      id: 'C1',
      name: 'Acme Corp',
      contact: 'john@acme.com',
      deals: [
        { id: 'D1', name: 'Enterprise Software', value: 50000 },
        { id: 'D2', name: 'Support Package', value: 25000 }
      ]
    },
    {
      id: 'C2',
      name: 'Cyberdyne Systems',
      contact: 'jane@cyberdyne.com',
      deals: [{ id: 'D3', name: 'Security Suite', value: 75000 }]
    },
    {
      id: 'C3',
      name: 'NewCo Inc',
      contact: 'bob@newco.com',
      deals: [{ id: 'D4', name: 'Initial Consultation', value: 15000 }]
    }
  ],
  
  // Legacy format for EmailTool compatibility (supports both 'from' and 'from_address')
  emails: [
    { 
      from: 'john@acme.com',
      from_address: 'john@acme.com', 
      date: 'Jan 10', 
      body: 'We would like to discuss pricing. Can we get a 10% discount?',
      to: 'sales@company.com',
      to_address: 'sales@company.com',
      subject: 'Interested in proposal'
    },
    { 
      from: 'jane@cyberdyne.com',
      from_address: 'jane@cyberdyne.com', 
      date: 'Jan 12', 
      body: 'Need 10% discount on the Security Suite package',
      to: 'sales@company.com',
      to_address: 'sales@company.com',
      subject: 'Pricing discussion'
    },
    { 
      from: 'bob@newco.com',
      from_address: 'bob@newco.com', 
      date: 'Jan 14', 
      body: 'Let us keep it at 5% discount for the consultation',
      to: 'sales@company.com',
      to_address: 'sales@company.com',
      subject: 'Discount negotiation'
    },
    {
      from: 'john@acme.com',
      from_address: 'john@acme.com',
      date: 'Jan 15',
      body: 'Following up on our proposal discussion. We need the Enterprise Software solution.',
      to: 'sales@company.com',
      to_address: 'sales@company.com',
      subject: 'Follow-up on proposal'
    }
  ],
  
  // Database connector format - matches initializeSampleSchema() structure
  // This is used by databaseConnector.getMockDataForQuery()
  customers: [
    { 
      id: 1, 
      name: 'John Smith', 
      email: 'john@acme.com', 
      phone: '555-0100', 
      company: 'Acme Corp', 
      status: 'active' 
    },
    { 
      id: 2, 
      name: 'Jane Doe', 
      email: 'jane@cyberdyne.com', 
      phone: '555-0101', 
      company: 'Cyberdyne Systems', 
      status: 'active' 
    },
    { 
      id: 3, 
      name: 'Bob Johnson', 
      email: 'bob@newco.com', 
      phone: '555-0102', 
      company: 'NewCo Inc', 
      status: 'prospect' 
    }
  ],
  
  deals: [
    { 
      id: 1, 
      customer_id: 1, 
      amount: 50000, 
      due_date: '2024-02-01', 
      description: 'Enterprise Software', 
      status: 'negotiation' 
    },
    { 
      id: 2, 
      customer_id: 1, 
      amount: 25000, 
      due_date: '2024-03-01', 
      description: 'Support Package', 
      status: 'pending' 
    },
    { 
      id: 3, 
      customer_id: 2, 
      amount: 75000, 
      due_date: '2024-02-15', 
      description: 'Security Suite', 
      status: 'quoted' 
    },
    { 
      id: 4, 
      customer_id: 3, 
      amount: 15000, 
      due_date: '2024-04-01', 
      description: 'Initial Consultation', 
      status: 'open' 
    }
  ],
  
  // Database format emails - matches database schema
  emails_db: [
    { 
      id: 1, 
      from_address: 'john@acme.com', 
      to_address: 'sales@company.com', 
      subject: 'Interested in proposal', 
      body: 'We would like to discuss pricing. Can we get a 10% discount?', 
      sent_date: '2024-01-10 10:00:00' 
    },
    { 
      id: 2, 
      from_address: 'jane@cyberdyne.com', 
      to_address: 'sales@company.com', 
      subject: 'Pricing discussion', 
      body: 'Need 10% discount on the Security Suite package', 
      sent_date: '2024-01-12 14:30:00' 
    },
    { 
      id: 3, 
      from_address: 'bob@newco.com', 
      to_address: 'sales@company.com', 
      subject: 'Discount negotiation', 
      body: 'Let us keep it at 5% discount for the consultation', 
      sent_date: '2024-01-14 09:15:00' 
    },
    { 
      id: 4, 
      from_address: 'john@acme.com', 
      to_address: 'sales@company.com', 
      subject: 'Follow-up on proposal', 
      body: 'Following up on our proposal discussion. We need the Enterprise Software solution.', 
      sent_date: '2024-01-15 16:45:00' 
    }
  ]
};
