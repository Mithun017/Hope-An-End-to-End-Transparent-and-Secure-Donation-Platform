import { Link } from 'react-router-dom'

function Profile({ user, onLogout }) {
  if (!user) return null

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    })
  }

  return (
    <div className="profile-page" style={{ background: 'var(--gray-25)', minHeight: 'calc(100vh - 160px)', padding: '4rem 0' }}>
      <div className="container" style={{ maxWidth: '800px' }}>
        <div className="card" style={{ padding: '3.5rem', border: 'none', boxShadow: 'var(--shadow-xl)', background: 'white', borderRadius: '2rem' }}>
          <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
            <div style={{ 
              width: '120px', 
              height: '120px', 
              borderRadius: '50%', 
              background: 'var(--primary-light)', 
              color: 'var(--primary)', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center', 
              fontSize: '3.5rem', 
              margin: '0 auto 1.5rem',
              fontWeight: '900',
              boxShadow: '0 0 0 8px var(--gray-50)'
            }}>
              {user.name.charAt(0).toUpperCase()}
            </div>
            <h1 style={{ fontSize: '2.5rem', fontWeight: '900', color: 'var(--gray-900)', marginBottom: '0.5rem' }}>Your Profile</h1>
            <p style={{ color: 'var(--gray-600)', fontWeight: '600' }}>Manage your account settings and information</p>
          </div>

          <div style={{ display: 'grid', gap: '2rem' }}>
            <div style={{ background: 'var(--gray-50)', padding: '2rem', borderRadius: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '150px 1fr', alignItems: 'center' }}>
                <span style={{ color: 'var(--gray-500)', fontWeight: '700', textTransform: 'uppercase', fontSize: '0.8rem', letterSpacing: '0.05em' }}>Full Name</span>
                <span style={{ color: 'var(--gray-900)', fontWeight: '800', fontSize: '1.1rem' }}>{user.name}</span>
              </div>
              <div style={{ height: '1px', background: 'var(--gray-200)' }}></div>
              <div style={{ display: 'grid', gridTemplateColumns: '150px 1fr', alignItems: 'center' }}>
                <span style={{ color: 'var(--gray-500)', fontWeight: '700', textTransform: 'uppercase', fontSize: '0.8rem', letterSpacing: '0.05em' }}>Email Address</span>
                <span style={{ color: 'var(--gray-900)', fontWeight: '800', fontSize: '1.1rem' }}>{user.email}</span>
              </div>
              <div style={{ height: '1px', background: 'var(--gray-200)' }}></div>
              <div style={{ display: 'grid', gridTemplateColumns: '150px 1fr', alignItems: 'center' }}>
                <span style={{ color: 'var(--gray-500)', fontWeight: '700', textTransform: 'uppercase', fontSize: '0.8rem', letterSpacing: '0.05em' }}>Account Role</span>
                <span style={{ 
                  color: 'var(--primary)', 
                  fontWeight: '900', 
                  fontSize: '0.9rem', 
                  textTransform: 'uppercase', 
                  background: 'var(--primary-light)', 
                  padding: '0.4rem 1rem', 
                  borderRadius: '100px',
                  display: 'inline-block',
                  width: 'fit-content'
                }}>
                  {user.role}
                </span>
              </div>
              {user.created_at && (
                <>
                  <div style={{ height: '1px', background: 'var(--gray-200)' }}></div>
                  <div style={{ display: 'grid', gridTemplateColumns: '150px 1fr', alignItems: 'center' }}>
                    <span style={{ color: 'var(--gray-500)', fontWeight: '700', textTransform: 'uppercase', fontSize: '0.8rem', letterSpacing: '0.05em' }}>Joined On</span>
                    <span style={{ color: 'var(--gray-800)', fontWeight: '700' }}>{formatDate(user.created_at)}</span>
                  </div>
                </>
              )}
            </div>

            <div style={{ display: 'flex', gap: '1.5rem', marginTop: '1rem', flexDirection: 'column' }}>
              <div style={{ display: 'flex', gap: '1.5rem' }}>
                <Link to="/dashboard" className="btn btn-outline" style={{ flex: 1, textAlign: 'center', padding: '1.25rem', fontWeight: '800' }}>
                  Back to Dashboard
                </Link>
                <button className="btn btn-primary" style={{ flex: 1, padding: '1.25rem', fontWeight: '800' }}>
                  Edit Settings
                </button>
              </div>
              <button onClick={onLogout} className="btn btn-outline" style={{ 
                width: '100%', 
                padding: '1.25rem', 
                fontWeight: '800', 
                color: 'var(--error, #f04438)', 
                borderColor: 'var(--error, #f04438)',
                marginTop: '1rem'
              }}>
                Logout from Account
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Profile
