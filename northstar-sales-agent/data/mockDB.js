export const DB = {
  crm: [
    {
      id: 'C1',
      name: 'Acme Corp',
      contact: 'alice@acme.com',
      deals: [
        { id: 'D1', name: 'Cloud Migration', value: 50000 },
        { id: 'D2', name: 'Security Upgrade', value: 30000 }
      ]
    },
    {
      id: 'C2',
      name: 'Cyberdyne Systems',
      contact: 'bob@cyberdyne.com',
      deals: [{ id: 'D3', name: 'AI Platform', value: 80000 }]
    },
    {
      id: 'C3',
      name: 'NewCo',
      contact: 'founder@newco.com',
      deals: []
    }
  ],
  emails: [
    { from: 'bob@cyberdyne.com', date: 'Jan 12', body: 'Need 10% discount' },
    { from: 'bob@cyberdyne.com', date: 'Jan 14', body: 'Let us keep it 5%' }
  ]
};
