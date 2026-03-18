import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { campaignAPI } from '../services/api'

const Home = () => {
  const [campaigns, setCampaigns] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchCampaigns()
  }, [])

  const fetchCampaigns = async () => {
    try {
      const response = await campaignAPI.getAll()
      setCampaigns(response.data.slice(0, 3)) // Show only 3 trending ones on home
    } catch (err) {
      console.error('Failed to fetch campaigns:', err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="container" style={{ position: 'relative', zIndex: 1 }}>
          <h1 className="hero-title">Empower Change Through <br/>Every Donation</h1>
          <p className="hero-subtitle">Hope is the world's most transparent donation platform, connecting you directly with verified causes that matter.</p>
          <div className="hero-actions">
            <Link to="/register" className="btn btn-white" style={{ padding: '1rem 2.5rem', color: 'var(--primary)', fontWeight: '900', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}>Start Donating</Link>
            <Link to="/campaigns" className="btn btn-outline" style={{ color: 'white', borderColor: 'white', borderWidth: '2px', padding: '1rem 2.5rem', background: 'rgba(255,255,255,0.2)', fontWeight: '800' }}>Browse Causes</Link>
          </div>
        </div>
      </section>

      {/* Impact Stats */}
      <section style={{ background: 'var(--background-warm)', padding: '4rem 0' }}>
        <div className="container">
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '2rem', textAlign: 'center' }}>
            <div>
              <div style={{ fontSize: '2.5rem', fontWeight: '900', color: 'var(--primary)' }}>₹25M+</div>
              <div style={{ color: 'var(--gray-800)', fontWeight: '700' }}>Total Raised</div>
            </div>
            <div>
              <div style={{ fontSize: '2.5rem', fontWeight: '900', color: 'var(--primary)' }}>150+</div>
              <div style={{ color: 'var(--gray-800)', fontWeight: '700' }}>Verified NGOs</div>
            </div>
            <div>
              <div style={{ fontSize: '2.5rem', fontWeight: '900', color: 'var(--primary)' }}>12k+</div>
              <div style={{ color: 'var(--gray-800)', fontWeight: '700' }}>Active Donors</div>
            </div>
            <div>
              <div style={{ fontSize: '2.5rem', fontWeight: '900', color: 'var(--primary)' }}>850</div>
              <div style={{ color: 'var(--gray-800)', fontWeight: '700' }}>Success Stories</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">The Hope Standard</h2>
            <p className="section-subtitle">We don't just process payments; we ensure your generosity creates real, measurable impact.</p>
          </div>
          <div className="features-grid">
            <div className="card feature-card">
              <span className="feature-icon" style={{ background: '#e0f2fe' }}>🛡️</span>
              <h3 className="feature-title">NGO Verification</h3>
              <p className="feature-desc">Rigorous vetting ensures all organizations are legitimate and impactful.</p>
            </div>
            <div className="card feature-card">
              <span className="feature-icon" style={{ background: '#fef3c7' }}>💳</span>
              <h3 className="feature-title">Secure Checkout</h3>
              <p className="feature-desc">Powered by Stripe for global, encrypted, and lightning-fast transactions.</p>
            </div>
            <div className="card feature-card">
              <span className="feature-icon" style={{ background: '#dcfce7' }}>📊</span>
              <h3 className="feature-title">Direct Transparency</h3>
              <p className="feature-desc">Get instant receipts and track fund utilization in real-time.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Campaigns Section */}
      <section className="campaigns-section" style={{ background: 'var(--gray-25)' }}>
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">Trending Now</h2>
            <p className="section-subtitle">Join thousands in supporting these urgent and high-impact campaigns.</p>
          </div>

          {loading ? (
            <div style={{ textAlign: 'center', padding: '4rem' }}>
              <div className="animate-spin" style={{ display: 'inline-block', width: '3rem', height: '3rem', border: '3px solid var(--primary)', borderTopColor: 'transparent', borderRadius: '50%' }}></div>
            </div>
          ) : (
            <>
              <div className="campaigns-grid">
                {campaigns.map((campaign) => (
                  <div key={campaign.id} className="campaign-card">
                    <div className="campaign-img-wrapper">
                      {campaign.image_url ? (
                        <img src={campaign.image_url} alt={campaign.title} className="campaign-img" />
                      ) : (
                        <div className="campaign-img" style={{ backgroundColor: 'var(--gray-200)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                           <span style={{ color: 'var(--gray-400)', fontStyle: 'italic' }}>No Image</span>
                        </div>
                      )}
                      <span className="campaign-badge">ACTIVE</span>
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
                        <span className="percent-success">{campaign.progress_percentage.toFixed(0)}% FUNDED</span>
                        <Link to={`/campaign/${campaign.id}`} className="details-btn">Donate →</Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div style={{ textAlign: 'center', marginTop: '4rem' }}>
                <Link to="/campaigns" className="btn btn-outline" style={{ padding: '0.8rem 2.5rem', fontWeight: '800' }}>View All Campaigns</Link>
              </div>
            </>
          )}
        </div>
      </section>

      {/* Success Stories / Testimonials */}
      <section style={{ padding: '6rem 0', background: 'var(--white)' }}>
        <div className="container">
           <div className="section-header">
              <h2 className="section-title">Success Stories</h2>
              <p className="section-subtitle">Real impact made possible by people like you.</p>
           </div>
           <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '3rem' }}>
              <div className="card" style={{ padding: '2.5rem', border: 'none', background: 'var(--gray-25)', boxShadow: 'var(--shadow)' }}>
                 <p style={{ fontStyle: 'italic', color: 'var(--gray-800)', fontWeight: '500', marginBottom: '1.5rem', lineHeight: '1.6' }}>"Thanks to Hope, we raised enough for our village's solar project in just 2 weeks. The transparency was the key."</p>
                 <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ width: '3rem', height: '3rem', borderRadius: '50%', background: 'var(--primary-light)' }}></div>
                    <div>
                       <div style={{ fontWeight: '800', color: 'var(--gray-900)' }}>Sarah Jenkins</div>
                       <div style={{ fontSize: '0.875rem', fontWeight: '600', color: 'var(--gray-600)' }}>GreenEarth NGO</div>
                    </div>
                 </div>
              </div>
              <div className="card" style={{ padding: '2.5rem', border: 'none', background: 'var(--gray-25)', boxShadow: 'var(--shadow)' }}>
                 <p style={{ fontStyle: 'italic', color: 'var(--gray-800)', fontWeight: '500', marginBottom: '1.5rem', lineHeight: '1.6' }}>"I love seeing exactly where my money goes. The dashboard and instant receipts give me total peace of mind."</p>
                 <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ width: '3rem', height: '3rem', borderRadius: '50%', background: 'var(--secondary)' }}></div>
                    <div>
                       <div style={{ fontWeight: '800', color: 'var(--gray-900)' }}>David Miller</div>
                       <div style={{ fontSize: '0.875rem', fontWeight: '600', color: 'var(--gray-600)' }}>Top Donor</div>
                    </div>
                 </div>
              </div>
           </div>
        </div>
      </section>

      {/* Partners Marquee Mockup */}
      <section style={{ padding: '3rem 0', borderTop: '1px solid var(--gray-100)', background: 'var(--white)' }}>
         <div className="container">
            <p style={{ textAlign: 'center', color: 'var(--gray-600)', fontWeight: '800', textTransform: 'uppercase', fontSize: '0.85rem', letterSpacing: '0.15em', marginBottom: '2.5rem' }}>Trusted by Global Organizations</p>
            <div style={{ display: 'flex', justifyContent: 'space-around', opacity: 0.3, flexWrap: 'wrap', gap: '2rem' }}>
               <h3 style={{ fontWeight: '900' }}>UNICEF</h3>
               <h3 style={{ fontWeight: '900' }}>RED CROSS</h3>
               <h3 style={{ fontWeight: '900' }}>OXFAM</h3>
               <h3 style={{ fontWeight: '900' }}>WWF</h3>
               <h3 style={{ fontWeight: '900' }}>AMNESTY</h3>
            </div>
         </div>
      </section>

      {/* CTA Section */}
      <section style={{ padding: '6rem 0', background: 'linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%)', color: 'white', textAlign: 'center' }}>
         <div className="container">
            <h2 className="hero-title" style={{ fontSize: '2.5rem' }}>Ready to make a difference?</h2>
            <p className="hero-subtitle">Join our community of verified NGOs and passionate donors today.</p>
            <div className="hero-actions" style={{ marginTop: '2.5rem' }}>
              <Link to="/register" className="btn btn-white" style={{ padding: '1rem 3rem' }}>Get Started Now</Link>
            </div>
         </div>
      </section>
    </div>
  )
}

export default Home
