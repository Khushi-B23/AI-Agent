/**
 * Proposal Generation Engine
 * Creates data-driven proposals from database information
 */

export class ProposalGenerator {
  constructor(connector, analysis) {
    this.connector = connector;
    this.analysis = analysis;
  }

  async generateProposal(clientName, context = {}) {
    try {
      console.log('[Proposal] Generating for:', clientName);
      
      // Fetch data - try database first, fallback to mock
      let customers = [];
      let deals = [];
      let dataSource = 'mock';
      
      if (this.connector && this.connector.connected) {
        try {
          customers = await this.connector.query('SELECT * FROM customers');
          deals = await this.connector.query('SELECT * FROM deals');
          
          if (customers.length > 0 || deals.length > 0) {
            dataSource = 'database';
            console.log(`[Proposal] ✅ Using database data: ${customers.length} customers, ${deals.length} deals`);
          } else {
            throw new Error('No data returned from database');
          }
        } catch (err) {
          console.error('[Proposal] ❌ Database query failed:', err.message);
          console.log('[Proposal] 🔄 Falling back to mock data');
          // Fallback to connector's mock data
          customers = this.connector.data?.customers || [];
          deals = this.connector.data?.deals || [];
        }
      } else {
        console.log('[Proposal] 🔄 No database connection, using mock data');
        // Use connector's mock data if available
        customers = this.connector?.data?.customers || [];
        deals = this.connector?.data?.deals || [];
      }
      
      // If still no data, initialize mock data
      if (customers.length === 0 && deals.length === 0) {
        console.warn('[Proposal] ⚠️ No data available, using default mock data');
        customers = [
          { id: 1, name: 'John Smith', email: 'john@acme.com', phone: '555-0100', company: 'Acme Corp', status: 'active' }
        ];
        deals = [
          { id: 1, customer_id: 1, amount: 50000, due_date: '2024-02-01', description: 'Enterprise Software', status: 'negotiation' }
        ];
      }
      
      // Find matching customer from REAL database data
      const customer = customers.find(c => 
        c.company && c.company.toLowerCase().includes(clientName.toLowerCase())
      ) || customers.find(c =>
        c.name && c.name.toLowerCase().includes(clientName.toLowerCase())
      );

      const proposal = {
        id: `PROP-${Date.now()}`,
        clientName: clientName,
        customer: customer,
        createdAt: new Date().toLocaleString(),
        dataSource: dataSource === 'database' ? 'Live Database' : 'Mock Data',
        executiveSummary: this.generateExecutiveSummary(customer, deals),
        businessOverview: this.generateBusinessOverview(customer),
        detailedAnalysis: this.generateDetailedAnalysis(customer, deals),
        financialTerms: this.generateFinancialTerms(customer, deals),
        recommendations: this.generateRecommendations(customer),
        timeline: this.generateTimeline(),
        metrics: this.generateMetrics(deals)
      };

      return proposal;
    } catch (error) {
      console.error('[Proposal] Error:', error);
      throw error;
    }
  }

  generateExecutiveSummary(customer, deals) {
    if (!customer) {
      return 'Proposal for prospect organization. Comprehensive enterprise solution tailored to business needs.';
    }
    
    const dealCount = deals ? deals.length : 0;
    const customerDeals = deals ? deals.filter(d => d.customer_id === customer.id) : [];
    const totalValue = customerDeals.reduce((sum, d) => sum + (d.amount || 0), 0);
    
    return `Executive Summary for ${customer.company || customer.name}:\n\n` +
           `Contact: ${customer.name} (${customer.email || 'N/A'})\n` +
           `Phone: ${customer.phone || 'N/A'}\n` +
           `Status: ${customer.status || 'N/A'}\n` +
           `Potential Deal Value: $${totalValue.toLocaleString()}\n` +
           `Number of Opportunities: ${customerDeals.length}\n\n` +
           `This proposal presents a comprehensive solution designed to address the strategic objectives ` +
           `of ${customer.company || customer.name}. Based on our analysis, we recommend a phased approach to implementation ` +
           `with measurable milestones and ROI tracking.`;
  }

  generateBusinessOverview(customer) {
    if (!customer) {
      return 'Business Overview: Understanding organizational structure and current challenges.';
    }
    
    return `Business Overview for ${customer.company || customer.name}:\n\n` +
           `Organization: ${customer.company || customer.name}\n` +
           `Primary Contact: ${customer.name}\n` +
           `Account Status: ${customer.status || 'N/A'}\n\n` +
           `${customer.company || customer.name} represents a significant opportunity for partnership and growth. ` +
           `The organization has demonstrated strong interest in our solutions and is actively ` +
           `evaluating options for improving operational efficiency and market competitiveness.`;
  }

  generateDetailedAnalysis(customer, deals) {
    if (!deals || deals.length === 0) {
      return 'Detailed Analysis: Initial engagement phase with opportunity assessment.';
    }
    
    const customerDeals = customer ? deals.filter(d => d.customer_id === customer.id) : deals;
    
    if (customerDeals.length === 0) {
      return 'Detailed Analysis: Initial engagement phase with opportunity assessment.';
    }
    
    let analysis = 'Detailed Analysis:\n\n';
    analysis += 'Deal Opportunities:\n';
    
    for (const deal of customerDeals) {
      analysis += `• ${deal.description || 'Deal'} - $${(deal.amount || 0).toLocaleString()} (${deal.status || 'N/A'})\n`;
    }
    
    const avgDealSize = customerDeals.reduce((sum, d) => sum + (d.amount || 0), 0) / customerDeals.length;
    analysis += `\nAverage Deal Size: $${avgDealSize.toLocaleString()}\n`;
    analysis += `Total Pipeline Value: $${customerDeals.reduce((sum, d) => sum + (d.amount || 0), 0).toLocaleString()}\n`;
    
    return analysis;
  }

  generateFinancialTerms(customer, deals) {
    let basePrice = 50000;
    let discount = 0;
    
    if (customer && customer.status === 'active') {
      discount = 10;
    }
    
    const customerDeals = customer && deals ? deals.filter(d => d.customer_id === customer.id) : [];
    if (customerDeals.length > 2) {
      discount += 5;
    }
    
    const discountAmount = Math.round(basePrice * (discount / 100));
    const finalPrice = basePrice - discountAmount;
    
    return {
      basePrice: basePrice,
      discountPercent: discount,
      discountAmount: discountAmount,
      finalPrice: finalPrice,
      paymentTerms: 'Net 30',
      implementation: 'Q1 2024'
    };
  }

  generateRecommendations(customer) {
    return [
      {
        priority: 1,
        title: 'Immediate Quick Wins',
        description: 'Implement core modules for rapid time-to-value within 4 weeks'
      },
      {
        priority: 2,
        title: 'Process Optimization',
        description: 'Streamline workflows to reduce operational overhead by 20-30%'
      },
      {
        priority: 3,
        title: 'Advanced Integration',
        description: 'Connect with existing enterprise systems for seamless data flow'
      },
      {
        priority: 4,
        title: 'Continuous Improvement',
        description: 'Implement feedback loops and quarterly business reviews'
      }
    ];
  }

  generateTimeline() {
    return {
      duration: '12-16 weeks',
      phases: [
        { number: 1, name: 'Discovery & Planning', duration: '2 weeks', startDate: 'Q1' },
        { number: 2, name: 'Design & Architecture', duration: '3 weeks', startDate: 'Q1' },
        { number: 3, name: 'Development & Testing', duration: '6 weeks', startDate: 'Q2' },
        { number: 4, name: 'Deployment & Training', duration: '3 weeks', startDate: 'Q2' },
        { number: 5, name: 'Optimization & Support', duration: '2 weeks', startDate: 'Q2' }
      ]
    };
  }

  generateMetrics(deals) {
    return {
      roi: '25-35%',
      paybackPeriod: '8-12 months',
      riskLevel: 'Low',
      confidence: '85%',
      estimatedSavings: deals && deals.length > 0 ? 
        `$${(deals.reduce((sum, d) => sum + (d.amount || 0), 0) * 0.25).toLocaleString()}` : 
        '$0'
    };
  }
}

export default ProposalGenerator;
