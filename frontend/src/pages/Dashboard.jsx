import { useState, useEffect } from 'react'
import { campaignAPI, donationAPI } from '../services/api'
import { Link } from 'react-router-dom'

function Dashboard({ user }) {
  const [campaigns, setCampaigns] = useState([])
  const [donations, setDonations] = useState([])
  const [loading, setLoading] = useState(true)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    goal_amount: '',
    image: null,
  })

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      if (user.role === 'ngo') {
        const campaignResponse = await campaignAPI.getMyCampaigns()
        setCampaigns(campaignResponse.data)
      } else {
        const donationResponse = await donationAPI.getMyDonations()
        setDonations(donationResponse.data)
      }
    } catch (err) {
      console.error('Failed to fetch data:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleCreateCampaign = async (e) => {
    e.preventDefault()

    const formDataObj = new FormData()
    formDataObj.append('title', formData.title)
    formDataObj.append('description', formData.description)
    formDataObj.append('goal_amount', parseFloat(formData.goal_amount))
    if (formData.image) {
      formDataObj.append('image', formData.image)
    }

    try {
      await campaignAPI.create(formDataObj)
      alert('Campaign created successfully!')
      setShowCreateForm(false)
      fetchData()
    } catch (err) {
      console.error('Failed to create campaign:', err)
      alert('Failed to create campaign')
    }
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData({ ...formData, [name]: value })
  }

  const handleFileChange = (e) => {
    setFormData({ ...formData, image: e.target.files[0] })
  }

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '10rem' }}>
        <div className="animate-spin" style={{ display: 'inline-block', width: '3rem', height: '3rem', border: '3px solid var(--primary)', borderTopColor: 'transparent', borderRadius: '50%' }}></div>
      </div>
    )
  }

  const totalRaised = campaigns.reduce((acc, c) => acc + c.raised_amount, 0)
  const totalDonated = donations.reduce((acc, d) => acc + d.amount, 0)

  return (
    <div className="dashboard-page" style={{ background: 'var(--gray-25)', minHeight: 'calc(100vh - 160px)', padding: '3rem 0' }}>
      <div className="container">
        {/* Dashboard Header */}
        <div className="card dash-header-card" style={{ background: 'white', border: 'none', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)', padding: '2.5rem' }}>
          <div>
            <h1 className="dash-title" style={{ fontSize: '2.5rem', fontWeight: '900', color: 'var(--gray-900)' }}>Dashboard</h1>
            <p className="dash-welcome" style={{ color: 'var(--gray-800)', fontWeight: '600', marginTop: '0.5rem', fontSize: '1.1rem' }}>
              Welcome back, <span style={{ color: 'var(--primary)', fontWeight: '900' }}>{user.name}</span>!
            </p>
          </div>
          {user.role === 'ngo' && (
            <button
              onClick={() => setShowCreateForm(!showCreateForm)}
              className={showCreateForm ? 'btn btn-outline' : 'btn btn-primary'}
              style={{ padding: '0.75rem 1.5rem', fontWeight: '700' }}
            >
              {showCreateForm ? '✕ Close Form' : '＋ New Campaign'}
            </button>
          )}
        </div>

        {/* Create Campaign Form */}
        {showCreateForm && user.role === 'ngo' && (
          <div className="card" style={{ padding: '3rem', marginBottom: '3rem', border: 'none', boxShadow: 'var(--shadow-xl)' }}>
            <h2 className="section-title" style={{ fontSize: '1.5rem', textAlign: 'left', marginBottom: '2rem' }}>Launch a New Campaign</h2>
            <form onSubmit={handleCreateCampaign} className="auth-form" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '3rem' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <div className="form-group">
                  <label className="form-label">Campaign Title</label>
                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    className="form-input"
                    placeholder="e.g., Support Rural Education"
                    style={{ background: 'var(--gray-25)' }}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Target Goal (₹)</label>
                  <input
                    type="number"
                    name="goal_amount"
                    value={formData.goal_amount}
                    onChange={handleInputChange}
                    className="form-input"
                    placeholder="100000"
                    style={{ background: 'var(--gray-25)' }}
                    min="1"
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Cover Image</label>
                  <input
                    type="file"
                    onChange={handleFileChange}
                    accept="image/*"
                    className="form-input"
                    style={{ padding: '0.5rem', background: 'var(--gray-25)' }}
                  />
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <div className="form-group">
                  <label className="form-label">Impact Description</label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    rows="8"
                    className="form-input"
                    placeholder="Describe how these funds will change lives..."
                    style={{ background: 'var(--gray-25)' }}
                    required
                  />
                </div>
                <button type="submit" className="btn btn-primary" style={{ padding: '1.25rem', fontWeight: '800' }}>
                   Start Fundraising ✨
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Overview Stats */}
        <div className="stats-grid" style={{ marginBottom: '3rem' }}>
           <div className="card stat-card" style={{ background: 'var(--primary)', color: 'white', border: 'none' }}>
              <div className="stat-label" style={{ color: 'rgba(255,255,255,0.7)' }}>Total {user.role === 'ngo' ? 'Raised' : 'Contributed'}</div>
              <div className="stat-value" style={{ fontSize: '2rem' }}>₹{(user.role === 'ngo' ? totalRaised : totalDonated).toLocaleString()}</div>
           </div>
           <div className="card stat-card" style={{ background: 'white', border: 'none' }}>
              <div className="stat-label">{user.role === 'ngo' ? 'Live Campaigns' : 'Impact Areas'}</div>
              <div className="stat-value" style={{ color: 'var(--gray-900)' }}>{user.role === 'ngo' ? campaigns.length : donations.length}</div>
           </div>
           <div className="card stat-card" style={{ background: 'var(--background-warm)', border: 'none' }}>
              <div className="stat-label">Verification Status</div>
              <div className="stat-value" style={{ color: 'var(--primary)', fontSize: '1.25rem', fontWeight: '900' }}>VERIFIED ✓</div>
           </div>
        </div>

        {/* Main Content Area */}
        <div className="detail-grid" style={{ alignItems: 'start' }}>
          <div className="detail-main">
            <div className="card dash-content-card" style={{ border: 'none', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
              <div className="dash-content-header" style={{ borderBottom: '1px solid var(--gray-50)', padding: '2rem' }}>
                 <h2 style={{ fontSize: '1.25rem', fontWeight: '900' }}>
                   {user.role === 'ngo' ? 'My Campaigns' : 'Recent Donations'}
                 </h2>
              </div>

              <div style={{ padding: '2rem' }}>
                {user.role === 'ngo' ? (
                  campaigns.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '5rem', background: 'var(--gray-50)', borderRadius: '1.5rem', border: '2px dashed var(--gray-200)' }}>
                      <div style={{ fontSize: '4rem', marginBottom: '1.5rem' }}>📭</div>
                      <h3 style={{ color: 'var(--gray-900)', fontWeight: '900', fontSize: '1.5rem' }}>No active campaigns</h3>
                      <p style={{ color: 'var(--gray-700)', fontWeight: '600', marginTop: '0.5rem' }}>Start making an impact today.</p>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                      {campaigns.map((campaign) => (
                        <div key={campaign.id} className="card" style={{ display: 'flex', padding: '1.5rem', gap: '1.5rem', alignItems: 'center', background: 'var(--gray-25)', border: 'none' }}>
                           <div style={{ width: '80px', height: '80px', borderRadius: '1rem', background: 'var(--primary-light)', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem' }}>📢</div>
                           <div style={{ flexGrow: 1 }}>
                              <h3 style={{ fontWeight: '800', marginBottom: '0.5rem' }}>{campaign.title}</h3>
                              <div className="progress-bar-bg" style={{ height: '6px' }}>
                                 <div className="progress-bar-fill" style={{ width: `${Math.min(campaign.progress_percentage, 100)}%` }}></div>
                              </div>
                              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.5rem', fontSize: '0.8rem', fontWeight: '700' }}>
                                 <span>₹{campaign.raised_amount.toLocaleString()} raised</span>
                                 <span style={{ color: 'var(--primary)' }}>{campaign.progress_percentage.toFixed(0)}%</span>
                              </div>
                           </div>
                           <Link to={`/campaign/${campaign.id}`} className="btn btn-outline" style={{ padding: '0.5rem 1rem', fontSize: '0.8rem' }}>Manage</Link>
                        </div>
                      ))}
                    </div>
                  )
                ) : (
                  donations.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '5rem', background: 'var(--gray-50)', borderRadius: '1.5rem', border: '2px dashed var(--gray-200)' }}>
                      <div style={{ fontSize: '4rem', marginBottom: '1.5rem' }}>❤️</div>
                      <h3 style={{ color: 'var(--gray-900)', fontWeight: '900', fontSize: '1.5rem' }}>No donations yet</h3>
                      <Link to="/campaigns" className="btn btn-primary" style={{ marginTop: '2rem', padding: '1rem 2rem' }}>Explore Campaigns</Link>
                    </div>
                  ) : (
                    <div className="table-wrapper">
                      <table className="dash-table">
                        <thead>
                          <tr>
                            <th>Recipient Campaign</th>
                            <th>Amount</th>
                            <th>Status</th>
                            <th style={{ textAlign: 'right' }}>Date</th>
                          </tr>
                        </thead>
                        <tbody>
                          {donations.map((donation) => (
                            <tr key={donation.id}>
                              <td style={{ fontWeight: '800' }}>Campaign #{donation.campaign_id}</td>
                              <td style={{ fontWeight: '900', color: 'var(--primary)' }}>₹{donation.amount.toLocaleString()}</td>
                               <td><span className={`status-badge status-${donation.status}`} style={{ fontWeight: '800', textTransform: 'uppercase' }}>{donation.status}</span></td>
                              <td style={{ textAlign: 'right', color: 'var(--gray-900)', fontWeight: '700', fontSize: '0.9rem' }}>{new Date(donation.created_at).toLocaleDateString()}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )
                )}
              </div>
            </div>
          </div>

          <aside className="detail-sidebar">
             <div className="card" style={{ padding: '2rem', border: 'none', background: 'white' }}>
                <h3 style={{ fontSize: '1rem', fontWeight: '900', marginBottom: '1.5rem' }}>Quick Actions</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                   <button className="btn btn-outline" style={{ width: '100%', textAlign: 'left', display: 'flex', gap: '0.75rem', justifyItems: 'center' }}>
                      <span>📄</span> Export Report
                   </button>
                   <button className="btn btn-outline" style={{ width: '100%', textAlign: 'left', display: 'flex', gap: '0.75rem', justifyItems: 'center' }}>
                      <span>⚙️</span> Account Settings
                   </button>
                   <button className="btn btn-outline" style={{ width: '100%', textAlign: 'left', display: 'flex', gap: '0.75rem', justifyItems: 'center' }}>
                      <span>❓</span> Help & Support
                   </button>
                </div>
             </div>

             <div className="card" style={{ padding: '2rem', border: 'none', background: 'var(--primary-light)', marginTop: '2rem' }}>
                <h3 style={{ fontSize: '1rem', fontWeight: '900', marginBottom: '1rem' }}>Support Hope</h3>
                <p style={{ fontSize: '0.8rem', color: 'var(--gray-700)', lineHeight: '1.6' }}>Share your impact with the world and help us grow the community of transparent givers.</p>
                <button className="btn btn-primary" style={{ width: '100%', marginTop: '1.5rem', background: 'var(--primary)' }}>Share Profile</button>
             </div>
          </aside>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
