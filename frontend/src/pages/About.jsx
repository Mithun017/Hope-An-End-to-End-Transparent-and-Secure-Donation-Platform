import { Link } from 'react-router-dom'

const About = () => {
  return (
    <div className="about-page">
      <header className="hero-section" style={{ background: 'var(--background-warm)', color: 'var(--gray-900)' }}>
        <div className="container">
          <h1 className="hero-title" style={{ color: 'var(--primary)' }}>Our Mission for Transparency</h1>
          <p className="hero-subtitle" style={{ color: 'var(--gray-800)', fontWeight: '500' }}>
            Hope was founded on a simple belief: that every donation should reach its destination with 100% clarity and zero friction.
          </p>
        </div>
      </header>

      <section className="features-section">
        <div className="container">
          <div className="detail-grid">
            <div className="detail-main">
              <div className="card" style={{ padding: '3rem' }}>
                <h2 className="content-title">Why Hope Exists</h2>
                <p className="content-text">
                  In the traditional donation landscape, donors often struggle with a lack of transparency. Who is receiving the money? How is it being spent? Hope leverages modern technology and rigorous NGO verification to bridge this gap.
                </p>
                <p className="content-text" style={{ marginTop: '1.5rem' }}>
                  Our platform serves as a secure bridge, connecting passionate individuals with verified non-profits who are making a real difference on the ground.
                </p>
              </div>

              <div className="card" style={{ padding: '3rem', background: 'var(--primary-light)', border: 'none' }}>
                <h2 className="content-title">The Hope Promise</h2>
                <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                  <li style={{ display: 'flex', gap: '1rem' }}>
                    <span style={{ fontSize: '1.5rem' }}>✅</span>
                    <div>
                      <h4 style={{ fontWeight: '800' }}>Vetted Organizations</h4>
                      <p style={{ fontSize: '0.875rem', color: 'var(--gray-700)' }}>Every NGO undergoes a 5-step verification process before they can post a campaign.</p>
                    </div>
                  </li>
                  <li style={{ display: 'flex', gap: '1rem' }}>
                    <span style={{ fontSize: '1.5rem' }}>🛡️</span>
                    <div>
                      <h4 style={{ fontWeight: '800' }}>Secure Infrastructure</h4>
                      <p style={{ fontSize: '0.875rem', color: 'var(--gray-700)' }}>Payments are handled via Stripe, ensuring your financial data never leaves the most secure environment.</p>
                    </div>
                  </li>
                  <li style={{ display: 'flex', gap: '1rem' }}>
                    <span style={{ fontSize: '1.5rem' }}>📈</span>
                    <div>
                      <h4 style={{ fontWeight: '800' }}>Real-time Reporting</h4>
                      <p style={{ fontSize: '0.875rem', color: 'var(--gray-700)' }}>Donors get instant feedback and can track campaign progress through their dedicated dashboards.</p>
                    </div>
                  </li>
                </ul>
              </div>
            </div>

            <aside>
              <div className="card" style={{ padding: '2rem', textAlign: 'center' }}>
                <h3 className="section-title" style={{ fontSize: '1.5rem' }}>Join the Movement</h3>
                <p style={{ color: 'var(--gray-800)', fontWeight: '500', margin: '1rem 0 2rem' }}>Whether you're a donor or an NGO, there's a place for you at Hope.</p>
                <Link to="/register" className="btn btn-primary" style={{ width: '100%' }}>Create an Account</Link>
                <Link to="/campaigns" className="btn btn-outline" style={{ width: '100%', marginTop: '1rem' }}>Explore Causes</Link>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </div>
  )
}

export default About
