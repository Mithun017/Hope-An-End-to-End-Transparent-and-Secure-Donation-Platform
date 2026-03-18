import { Link } from 'react-router-dom'
import { useState } from 'react'

const Header = ({ user, onLogout }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  return (
    <header className="header-main">
      <div className="container header-container">
        <Link to="/" className="logo">
          <span className="logo-icon">❤️</span>
          <span className="logo-text">Hope</span>
        </Link>
        
        <button className="mobile-menu-btn" onClick={() => setIsMenuOpen(!isMenuOpen)}>
          {isMenuOpen ? '✕' : '☰'}
        </button>

        <nav className={`nav-menu ${isMenuOpen ? 'active' : ''}`}>
          <Link to="/" className="nav-link">Home</Link>
          <Link to="/campaigns" className="nav-link">Campaigns</Link>
          <Link to="/about" className="nav-link">About</Link>
          <Link to="/contact" className="nav-link">Contact</Link>
          
          {user ? (
            <div className="user-nav">
              <Link to="/dashboard" className="nav-link dashboard-link">Dashboard</Link>
              <Link to="/profile" className="profile-avatar-link" title="My Profile">
                <div className="profile-avatar-circle">
                  {user?.name?.charAt(0).toUpperCase() || '?'}
                </div>
              </Link>
            </div>
          ) : (
            <div className="auth-nav">
              <Link to="/login" className="nav-link login-link">Login</Link>
              <Link to="/register" className="btn btn-primary start-btn" style={{ padding: '0.5rem 1.25rem' }}>Get Started</Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  )
}

export default Header
