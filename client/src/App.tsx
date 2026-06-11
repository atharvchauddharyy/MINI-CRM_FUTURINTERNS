import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

interface Lead {
  _id: string;
  name: string;
  email: string;
  source: string;
  status: string;
  notes: string;
  createdAt: string;
}

function App() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('All');
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [noteText, setNoteText] = useState('');
  const [statusUpdate, setStatusUpdate] = useState('New');

  // Analytics Metrics State
  const [analytics, setAnalytics] = useState({
    totalLeads: 0,
    newLeads: 0,
    contactedLeads: 0,
    convertedLeads: 0,
  });

  const BACKEND_URL = 'http://localhost:5000/api';

  // Fetch Data from Node Backend APIs
  const fetchCRMData = async () => {
    try {
      const leadsRes = await axios.get(`${BACKEND_URL}/leads`);
      const data: Lead[] = leadsRes.data;
      setLeads(data);
      
      // Calculate real-time analytics
      const total = data.length;
      const nw = data.filter((l) => l.status === 'New').length;
      const ct = data.filter((l) => l.status === 'Contacted').length;
      const cv = data.filter((l) => l.status === 'Converted').length;

      setAnalytics({ totalLeads: total, newLeads: nw, contactedLeads: ct, convertedLeads: cv });
    } catch (err) {
      console.error("Data load karne me fail:", err);
    }
  };

  useEffect(() => {
    fetchCRMData();
    // Auto refresh data every 8 seconds
    const interval = setInterval(fetchCRMData, 8000);
    return () => clearInterval(interval);
  }, []);

  // Update Lead Status & Action Notes
  const handleUpdateLead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLead) return;

    try {
      await axios.put(`${BACKEND_URL}/leads/${selectedLead._id}`, {
        status: statusUpdate,
        notes: noteText
      });
      setSelectedLead(null);
      setNoteText('');
      fetchCRMData();
      alert("Lead tracking status updated successfully!");
    } catch (err) {
      alert("Status save karne me issue aaya.");
    }
  };

  // Add a Dummy Lead to Test Layout
  const handleAddDummyLead = async () => {
    const dummyNames = ["Rahul Sharma", "Amit Verma", "Priya Patel", "Vikram Singh", "Sneha Gupta"];
    const dummyEmails = ["rahul@test.com", "amit@business.io", "priya@startup.org", "vikram@agency.net", "sneha@client.com"];
    const randomIdx = Math.floor(Math.random() * dummyNames.length);

    try {
      await axios.post(`${BACKEND_URL}/leads`, {
        name: dummyNames[randomIdx],
        email: dummyEmails[randomIdx],
        source: 'Website Form'
      });
      fetchCRMData();
    } catch (err) {
      console.error("Dummy lead add karne me dikkat aayi:", err);
    }
  };

  // Filter and Search System logic
  const filteredLeads = leads.filter(lead => {
    const matchesSearch = lead.name.toLowerCase().includes(search.toLowerCase()) || 
                          lead.email.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filterStatus === 'All' || lead.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="crm-app">
      {/* HEADER NAVIGATION PANEL */}
      <nav className="crm-navbar">
        <div className="crm-logo">Atharv.CRM <span>Admin Panel</span></div>
        <button onClick={handleAddDummyLead} className="btn add-dummy-btn">+ Simulate Incoming Lead</button>
      </nav>

      <main className="crm-container">
        
        {/* 1. METRICS & ANALYTICS CARDS */}
        <section className="analytics-grid">
          <div className="metric-card total">
            <h3>Total Pipeline Leads</h3>
            <p className="metric-num">{analytics.totalLeads}</p>
          </div>
          <div className="metric-card new">
            <h3>New Inbound</h3>
            <p className="metric-num">{analytics.newLeads}</p>
          </div>
          <div className="metric-card contacted">
            <h3>In Discussion</h3>
            <p className="metric-num">{analytics.contactedLeads}</p>
          </div>
          <div className="metric-card converted">
            <h3>Closed & Converted</h3>
            <p className="metric-num">{analytics.convertedLeads}</p>
          </div>
        </section>

        {/* SEARCH AND FILTERS */}
        <section className="controls-row">
          <input 
            type="text" 
            placeholder="Search by client name or email..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="search-input"
          />
          <select 
            value={filterStatus} 
            onChange={(e) => setFilterStatus(e.target.value)}
            className="filter-dropdown"
          >
            <option value="All">All Lead Statuses</option>
            <option value="New">New</option>
            <option value="Contacted">Contacted</option>
            <option value="Converted">Converted</option>
          </select>
        </section>

        <div className="crm-workspace-layout">
          {/* 2. LEAD LISTING DATA TABLE */}
          <section className="leads-table-container">
            <table className="leads-table">
              <thead>
                <tr>
                  <th>Client Name</th>
                  <th>Email ID</th>
                  <th>Inbound Source</th>
                  <th>Current Status</th>
                  <th>Date Inbound</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredLeads.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', padding: '2rem', color: '#888' }}>
                      No incoming leads tracked yet. Click "+ Simulate Incoming Lead" to add test cases.
                    </td>
                  </tr>
                ) : (
                  filteredLeads.map((lead) => (
                    <tr key={lead._id}>
                      <td><strong>{lead.name}</strong></td>
                      <td>{lead.email}</td>
                      <td><span className="source-badge">{lead.source}</span></td>
                      <td>
                        <span className={`status-pill ${lead.status.toLowerCase()}`}>
                          {lead.status}
                        </span>
                      </td>
                      <td>{new Date(lead.createdAt).toLocaleDateString()}</td>
                      <td>
                        <button 
                          onClick={() => {
                            setSelectedLead(lead);
                            setStatusUpdate(lead.status);
                            setNoteText(lead.notes || '');
                          }} 
                          className="btn action-btn"
                        >
                          Manage Lead
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </section>

          {/* 3. MODAL ACTION CONTROL SYSTEM */}
          {selectedLead && (
            <div className="modal-overlay">
              <div className="crm-modal-card">
                <h3>Manage Profile & Pipeline: {selectedLead.name}</h3>
                <p className="modal-email">Email: {selectedLead.email}</p>
                
                <form onSubmit={handleUpdateLead} className="modal-form">
                  <div className="form-group">
                    <label>Pipeline Tracking Status:</label>
                    <select 
                      value={statusUpdate} 
                      onChange={(e) => setStatusUpdate(e.target.value)}
                    >
                      <option value="New">New</option>
                      <option value="Contacted">Contacted / Followed Up</option>
                      <option value="Converted">Converted to Client</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Internal Follow-up CRM Notes:</label>
                    <textarea 
                      rows={4} 
                      placeholder="Write progression logs or conversation details here..."
                      value={noteText}
                      onChange={(e) => setNoteText(e.target.value)}
                    ></textarea>
                  </div>

                  <div className="modal-actions-btn">
                    <button type="submit" className="btn save-btn">Save Upgrades</button>
                    <button type="button" onClick={() => setSelectedLead(null)} className="btn close-btn">Cancel</button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      </main>

      <footer className="crm-footer">
        <p>&copy; 2026 Atharv Chaudhary Mini CRM Dashboard Terminal | System Core Complete</p>
      </footer>
    </div>
  );
}

export default App;