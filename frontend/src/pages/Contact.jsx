import { useState } from 'react'

const Contact = () => {
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = (e) => {
    e.preventDefault()
    setSubmitted(true)
  }

  return (
    <div className="contact-page">
      <header className="hero-section" style={{ background: 'var(--primary)', color: 'white' }}>
        <div className="container">
          <h1 className="hero-title">Get in Touch</h1>
          <p className="hero-subtitle">Have questions? We're here to help you make an impact.</p>
        </div>
      </header>

      <div className="container" style={{ marginTop: '-4rem', paddingBottom: '6rem' }}>
        <div className="detail-grid">
          <div className="card" style={{ padding: '3rem', boxShadow: 'var(--shadow-xl)' }}>
            {submitted ? (
              <div style={{ textAlign: 'center', padding: '3rem' }}>
                <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>📩</div>
                <h2 className="section-title">Message Sent!</h2>
                <p className="section-subtitle">Thank you for reaching out. Our team will get back to you within 24-48 hours.</p>
                <button onClick={() => setSubmitted(false)} className="btn btn-outline" style={{ marginTop: '2rem' }}>Send Another Message</button>
              </div>
            ) : (
              <form className="auth-form" onSubmit={handleSubmit}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                  <div className="form-group">
                    <label className="form-label">First Name</label>
                    <input type="text" className="form-input" placeholder="John" required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Last Name</label>
                    <input type="text" className="form-input" placeholder="Doe" required />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Email Address</label>
                  <input type="email" className="form-input" placeholder="john@example.com" required />
                </div>
                <div className="form-group">
                  <label className="form-label">Subject</label>
                  <select className="form-input" style={{ background: 'white' }}>
                    <option>General Inquiry</option>
                    <option>NGO Partnership</option>
                    <option>Donation Support</option>
                    <option>Technical Issue</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Your Message</label>
                  <textarea className="form-input" rows="5" placeholder="How can we help you?" required></textarea>
                </div>
                <button type="submit" className="btn btn-primary" style={{ padding: '1rem' }}>Send Message ✨</button>
              </form>
            )}
          </div>

          <aside className="detail-sidebar">
            <div className="card" style={{ padding: '2rem' }}>
              <h3 className="section-title" style={{ fontSize: '1.25rem', textAlign: 'left', marginBottom: '1.5rem' }}>Contact Info</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <div style={{ display: 'flex', gap: '1rem' }}>
                  <span style={{ fontSize: '1.25rem' }}>📍</span>
                  <p style={{ fontSize: '1rem', color: 'var(--gray-800)', fontWeight: '500' }}>123 Hope Lane, Trust City, HQ 56789</p>
                </div>
                <div style={{ display: 'flex', gap: '1rem' }}>
                  <span style={{ fontSize: '1.25rem' }}>📧</span>
                  <p style={{ fontSize: '1rem', color: 'var(--gray-800)', fontWeight: '500' }}>support@hope-donations.org</p>
                </div>
                <div style={{ display: 'flex', gap: '1rem' }}>
                  <span style={{ fontSize: '1.25rem' }}>📞</span>
                  <p style={{ fontSize: '1rem', color: 'var(--gray-800)', fontWeight: '500' }}>+1 (555) 123-4567</p>
                </div>
              </div>
            </div>

            <div className="card" style={{ padding: '2rem', background: 'var(--secondary)', border: 'none' }}>
              <h3 className="section-title" style={{ fontSize: '1.25rem', textAlign: 'left', marginBottom: '1rem', color: 'var(--gray-900)' }}>Are you an NGO?</h3>
              <p style={{ fontSize: '0.875rem', color: 'var(--gray-700)', marginBottom: '1.5rem' }}>
                We're always looking to partner with verified organizations. Start your onboarding process today.
              </p>
              <button className="btn btn-white" style={{ width: '100%' }}>Learn More</button>
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}

export default Contact
