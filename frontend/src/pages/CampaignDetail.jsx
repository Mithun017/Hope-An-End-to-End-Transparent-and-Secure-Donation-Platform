import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { campaignAPI, donationAPI } from '../services/api'

function CampaignDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [campaign, setCampaign] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [donationAmount, setDonationAmount] = useState('')
  const [processing, setProcessing] = useState(false)
  const user = JSON.parse(localStorage.getItem('user') || 'null')

  useEffect(() => {
    fetchCampaign()
  }, [id])

  const fetchCampaign = async () => {
    try {
      const response = await campaignAPI.getById(id)
      setCampaign(response.data)
    } catch (err) {
      setError('Failed to load campaign')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleDonate = async () => {
    if (!user) {
      navigate('/login')
      return
    }

    if (!donationAmount || parseFloat(donationAmount) <= 0) {
      alert('Please enter a valid donation amount')
      return
    }

    setProcessing(true)

    try {
      const response = await donationAPI.createCheckoutSession({
        campaign_id: parseInt(id),
        amount: parseFloat(donationAmount),
      })

      const { checkout_url } = response.data

      if (checkout_url) {
        window.location.href = checkout_url
      } else {
        throw new Error('No checkout URL received')
      }
    } catch (err) {
      console.error('Donation error:', err)
      alert('Failed to process donation. Please try again.')
    } finally {
      setProcessing(false)
    }
  }

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '10rem' }}>
        <div className="animate-spin" style={{ display: 'inline-block', width: '3rem', height: '3rem', border: '3px solid var(--primary)', borderTopColor: 'transparent', borderRadius: '50%' }}></div>
      </div>
    )
  }

  if (error || !campaign) {
    return (
      <div className="container" style={{ textAlign: 'center', padding: '5rem 0' }}>
        <div style={{ fontSize: '4rem', marginBottom: '1.5rem' }}>🔍</div>
        <h2 className="section-title">Campaign Not Found</h2>
        <p className="section-subtitle">The campaign you're looking for might have been removed or ended.</p>
        <Link to="/" className="btn btn-primary" style={{ marginTop: '2rem' }}>Back to Home</Link>
      </div>
    )
  }

  return (
    <div className="detail-page">
      <header className="detail-header">
        <div className="container">
           <nav className="breadcrumb">
             <Link to="/">Home</Link>
             <span>/</span>
             <span className="breadcrumb-active">Campaign Details</span>
           </nav>
           <h1 className="detail-title">{campaign.title}</h1>
        </div>
      </header>

      <div className="container">
        <div className="detail-grid">
          <div className="detail-main">
            <div className="detail-img-card">
              {campaign.image_url ? (
                <img src={campaign.image_url} alt={campaign.title} className="detail-img" />
              ) : (
                <div style={{ height: '400px', backgroundColor: 'var(--gray-200)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--gray-400)' }}>
                   <i>No Image Available</i>
                </div>
              )}
            </div>

            <div className="card detail-content-card">
              <h2 className="content-title"><span>📝</span> About this Campaign</h2>
              <div className="content-text">{campaign.description}</div>
            </div>

            <div className="ngo-info-card">
               <div className="ngo-icon-wrapper">🏢</div>
               <div>
                  <h3 className="ngo-name">Verified NGO Partner</h3>
                  <p className="ngo-id">ID: #{campaign.ngo_id}</p>
                  <p className="ngo-desc">This organization has been thoroughly vetted and verified by the Hope platform to ensure 100% transparency in fund utilization.</p>
               </div>
            </div>
          </div>

          <aside className="detail-sidebar">
            <div className="card donate-sidebar-card">
              <div style={{ marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'baseline' }}>
                  <span className="raised-big">₹{campaign.raised_amount.toLocaleString()}</span>
                  <span className="raised-label">raised</span>
                </div>
                <div className="goal-label-big">Goal: ₹{campaign.goal_amount.toLocaleString()}</div>
              </div>

              <div className="progress-wrapper">
                <div className="progress-bar-bg" style={{ height: '0.75rem' }}>
                  <div 
                    className="progress-bar-fill" 
                    style={{ width: `${Math.min(campaign.progress_percentage, 100)}%` }}
                  ></div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.5rem' }}>
                  <span style={{ fontWeight: '900', fontSize: '0.875rem' }}>{campaign.progress_percentage.toFixed(1)}%</span>
                  <span style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--gray-400)', textTransform: 'uppercase' }}>Funded</span>
                </div>
              </div>

              <div style={{ marginTop: '2rem', paddingTop: '2rem', borderTop: '1px solid var(--gray-50)' }}>
                {user && user.role === 'donor' ? (
                  <div className="auth-form" style={{ gap: '1rem' }}>
                    <h3 className="form-label" style={{ fontSize: '1rem' }}>Make a Donation</h3>
                    <div className="donation-input-wrapper">
                      <span className="currency-symbol">₹</span>
                      <input
                        type="number"
                        value={donationAmount}
                        onChange={(e) => setDonationAmount(e.target.value)}
                        placeholder="Amount"
                        className="donation-input"
                        min="1"
                      />
                    </div>
                    <button
                      onClick={handleDonate}
                      className="btn btn-primary"
                      style={{ width: '100%', padding: '1.25rem' }}
                      disabled={processing}
                    >
                      {processing ? 'Processing...' : 'Donate with Stripe ✨'}
                    </button>
                    <p style={{ textAlign: 'center', fontSize: '0.75rem', color: 'var(--gray-400)', marginTop: '0.5rem' }}>
                      🔒 Secured by Stripe. Instant receipt generation.
                    </p>
                  </div>
                ) : user ? (
                  <div style={{ backgroundColor: '#fff7ed', padding: '1.5rem', borderRadius: '1rem', border: '1px solid #ffedd5', textAlign: 'center' }}>
                     <p style={{ color: '#9a3412', fontWeight: '700' }}>NGO Account detected</p>
                     <p style={{ color: '#c2410c', fontSize: '0.875rem' }}>Please use a Donor account to contribute.</p>
                  </div>
                ) : (
                  <div style={{ textAlign: 'center', padding: '1.5rem', backgroundColor: 'var(--gray-50)', borderRadius: '1rem', border: '2px dashed var(--gray-200)' }}>
                    <p style={{ color: 'var(--gray-600)', fontWeight: '700', marginBottom: '1rem' }}>Login to support this cause</p>
                    <Link to="/login" className="btn btn-outline" style={{ width: '100%' }}>Sign In →</Link>
                  </div>
                )}
              </div>
            </div>

            <div className="card" style={{ padding: '1.5rem', display: 'flex', justifyContent: 'space-around' }}>
               <button title="Share on Facebook" style={{ fontSize: '1.5rem', color: 'var(--gray-400)' }}>🅕</button>
               <button title="Share on X" style={{ fontSize: '1.5rem', color: 'var(--gray-400)' }}>🆇</button>
               <button title="Share on WhatsApp" style={{ fontSize: '1.5rem', color: 'var(--gray-400)' }}>🆆</button>
               <button title="Copy Link" style={{ fontSize: '1.5rem', color: 'var(--gray-400)' }}>🔗</button>
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}

export default CampaignDetail
