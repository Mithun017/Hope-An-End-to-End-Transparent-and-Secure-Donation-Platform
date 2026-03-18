import { Link } from 'react-router-dom'

const Footer = () => {
  return (
    <footer className="footer-main">
      <div className="container footer-container">
        <div className="footer-grid">
          <div className="footer-brand">
            <Link to="/" className="logo footer-logo">
              <span className="logo-icon">❤️</span>
              <span className="logo-text">Hope</span>
            </Link>
            <p className="footer-tagline">Making the world a better place through transparent and secure donations.</p>
          </div>
          
          <div className="footer-links-col">
            <h4 className="footer-title">Platform</h4>
            <Link to="/campaigns">Browse Campaigns</Link>
            <Link to="/about">How it Works</Link>
            <Link to="/verify">NGO Verification</Link>
          </div>
          
          <div className="footer-links-col">
            <h4 className="footer-title">Support</h4>
            <Link to="/faq">Help Center</Link>
            <Link to="/contact">Contact Us</Link>
            <Link to="/privacy">Privacy Policy</Link>
          </div>
        </div>
        
        <div className="footer-bottom">
          <p>&copy; {new Date().getFullYear()} Hope Donation Platform. All rights reserved.</p>
          <div className="footer-socials">
            {/* Social icons could go here */}
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
