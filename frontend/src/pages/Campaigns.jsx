import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { campaignAPI } from '../services/api'

const Campaigns = () => {
  const [campaigns, setCampaigns] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    fetchCampaigns()
  }, [])

  const fetchCampaigns = async () => {
    try {
      const response = await campaignAPI.getAll()
      setCampaigns(response.data)
    } catch (err) {
      console.error('Failed to fetch campaigns:', err)
    } finally {
      setLoading(false)
    }
  }

  const filteredCampaigns = filter === 'all' 
    ? campaigns 
    : campaigns.filter(c => c.is_active === (filter === 'active'))

  return (
    <div className="campaigns-page">
      <header className="detail-header" style={{ background: 'var(--primary-light)', padding: '4rem 0' }}>
        <div className="container">
          <h1 className="detail-title">Browse Campaigns</h1>
          <p className="hero-subtitle" style={{ color: 'var(--gray-800)', fontWeight: '600', margin: '1rem 0 0' }}>
            Discover and support verified causes from across the globe.
          </p>
        </div>
      </header>

      <section className="campaigns-section">
        <div className="container">
          <div className="flex justify-between items-center" style={{ marginBottom: '3rem' }}>
            <div className="flex gap-4">
              <button 
                onClick={() => setFilter('all')}
                className={`btn ${filter === 'all' ? 'btn-primary' : 'btn-outline'}`}
              >
                All Campaigns
              </button>
              <button 
                onClick={() => setFilter('active')}
                className={`btn ${filter === 'active' ? 'btn-primary' : 'btn-outline'}`}
              >
                Active
              </button>
            </div>
            <p style={{ color: 'var(--gray-700)', fontWeight: '700' }}>Showing {filteredCampaigns.length} campaigns</p>
          </div>

          {loading ? (
            <div style={{ textAlign: 'center', padding: '10rem' }}>
              <div className="animate-spin" style={{ display: 'inline-block', width: '3rem', height: '3rem', border: '3px solid var(--primary)', borderTopColor: 'transparent', borderRadius: '50%' }}></div>
            </div>
          ) : (
            <div className="campaigns-grid">
              {filteredCampaigns.map((campaign) => (
                <div key={campaign.id} className="campaign-card">
                  <div className="campaign-img-wrapper">
                    {campaign.image_url ? (
                      <img src={campaign.image_url} alt={campaign.title} className="campaign-img" />
                    ) : (
                      <div className="campaign-img" style={{ backgroundColor: 'var(--gray-200)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                         <span style={{ color: 'var(--gray-400)', fontStyle: 'italic' }}>No Image</span>
                      </div>
                    )}
                    <span className="campaign-badge">NGO VERIFIED</span>
                  </div>
                  <div className="campaign-body">
                    <h3 className="campaign-title">{campaign.title}</h3>
                    <p className="campaign-desc">{campaign.description}</p>
                    
                    <div className="progress-wrapper">
                      <div className="progress-info">
                        <span className="amount-raised">₹{campaign.raised_amount.toLocaleString()}</span>
                        <span className="goal-amount">of ₹{campaign.goal_amount.toLocaleString()}</span>
                      </div>
                      <div className="progress-bar-bg">
                        <div 
                          className="progress-bar-fill" 
                          style={{ width: `${Math.min(campaign.progress_percentage, 100)}%` }}
                        ></div>
                      </div>
                    </div>
                    
                    <div className="campaign-stats-footer">
                      <span className="percent-success">{campaign.progress_percentage.toFixed(0)}% SUCCESS</span>
                      <Link to={`/campaign/${campaign.id}`} className="details-btn">View Details →</Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  )
}

export default Campaigns
