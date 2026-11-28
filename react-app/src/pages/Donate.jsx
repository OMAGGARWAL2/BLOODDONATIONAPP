import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import '../styles/Donate.css'
import '../styles/Pages.css'

function Donate() {
  const navigate = useNavigate()
  const [drives, setDrives] = useState([])
  const [loading, setLoading] = useState(true)

  // Load drives on mount
  useEffect(() => {
    loadDrives()

    // Mobile menu toggle
    const toggleBtn = document.getElementById('toggle-bnt')
    const menu = document.querySelector('.menu')
    
    const handleToggle = () => {
      menu?.classList.toggle('active')
    }

    if (toggleBtn && menu) {
      toggleBtn.addEventListener('click', handleToggle)
      return () => toggleBtn.removeEventListener('click', handleToggle)
    }
  }, [])

  const loadDrives = async () => {
    setLoading(true)
    try {
      // First try to fetch from MySQL database
      const response = await fetch('http://localhost:5000/api/drives')
      const data = await response.json()
      
      if (data.success && data.data.length > 0) {
        // Map database fields to frontend fields
        const dbDrives = data.data.map(drive => ({
          id: drive.id,
          orgName: drive.org_name,
          contactPerson: drive.contact_person,
          email: drive.email,
          phone: drive.phone,
          address: drive.address,
          city: drive.city,
          date: drive.drive_date,
          time: drive.drive_time,
          expected: drive.expected_donors,
          status: drive.status,
          createdAt: drive.created_at
        }))
        setDrives(dbDrives)
        // Also update localStorage for sync
        localStorage.setItem('drives', JSON.stringify(dbDrives))
      } else {
        // Fallback to localStorage if database is empty
        const savedDrives = JSON.parse(localStorage.getItem('drives')) || []
        setDrives(savedDrives)
      }
    } catch (error) {
      console.error('Error fetching drives from database:', error)
      // Fallback to localStorage on error
      const savedDrives = JSON.parse(localStorage.getItem('drives')) || []
      setDrives(savedDrives)
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dateString) => {
    if (!dateString) return 'Date not specified'
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  const formatTime = (timeString) => {
    if (!timeString) return 'Time not specified'
    return timeString
  }

  return (
    <>
      {/* Navigation Bar */}
      <nav className="navbar">
        <div className="logo">
          <span className="logoimg">
            <i className="fa-solid fa-heart"></i>
          </span>
          <span className="logotxt">SaveLife</span>
        </div>
        <div className="menu">
          <ul>
            <li><Link to="/">Home</Link></li>
            <li><Link to="/why-donate">Why Donate</Link></li>
            <li><Link to="/donate">Find a Drive</Link></li>
            <li><Link to="/about">About Us</Link></li>
            <li><Link to="/faqs">FAQs</Link></li>
            <li><Link to="/contact">Contact</Link></li>
          </ul>
        </div>
        <div className="auth">
          <Link to="/login" className="login">Login</Link>
          <Link to="/signup" className="signup">Sign Up</Link>
          <i className="fas fa-bars" style={{ cursor: 'pointer' }} id="toggle-bnt"></i>
        </div>
      </nav>

      <div className="page-container">
        <div className="page-hero donate">
          <h1>Find a Blood Drive</h1>
          <p>Join upcoming blood drives in your community</p>
        </div>

        <div className="content-section">
          {loading ? (
            <div className="loading-state">
              <i className="fa-solid fa-spinner fa-spin"></i>
              <p>Loading blood drives...</p>
            </div>
          ) : drives.length > 0 ? (
            <>
              <div className="drives-header">
                <h2>Upcoming Blood Drives</h2>
                <p>Find and join blood drives organized by community members</p>
              </div>
              
              <div className="drives-grid">
                {drives.map((drive, index) => (
                  <div key={drive.id || index} className="drive-card">
                    <div className="drive-header">
                      <h3 className="org-name">{drive.orgName || 'Organization'}</h3>
                      <div className="drive-date">
                        <i className="fa-solid fa-calendar"></i>
                        {formatDate(drive.date)}
                      </div>
                    </div>
                    
                    <div className="drive-details">
                      {drive.contactPerson && (
                        <div className="detail-item">
                          <i className="fa-solid fa-user"></i>
                          <span>Contact: {drive.contactPerson}</span>
                        </div>
                      )}
                      
                      {drive.time && (
                        <div className="detail-item">
                          <i className="fa-solid fa-clock"></i>
                          <span>{formatTime(drive.time)}</span>
                        </div>
                      )}
                      
                      {drive.address && (
                        <div className="detail-item">
                          <i className="fa-solid fa-location-dot"></i>
                          <span>{drive.address}{drive.city ? `, ${drive.city}` : ''}</span>
                        </div>
                      )}
                      
                      {drive.expected && (
                        <div className="detail-item">
                          <i className="fa-solid fa-users"></i>
                          <span>Expected donors: {drive.expected}</span>
                        </div>
                      )}
                      
                      {drive.email && (
                        <div className="detail-item">
                          <i className="fa-solid fa-envelope"></i>
                          <span>{drive.email}</span>
                        </div>
                      )}
                      
                      {drive.phone && (
                        <div className="detail-item">
                          <i className="fa-solid fa-phone"></i>
                          <span>{drive.phone}</span>
                        </div>
                      )}
                    </div>
                    
                    <div className="drive-actions">
                      <button className="btn-primary" onClick={() => navigate('/find-center')}>
                        <i className="fa-solid fa-map-marker-alt"></i>
                        Get Directions
                      </button>
                      <button className="btn-secondary" onClick={() => window.open(`mailto:${drive.email}`, '_blank')}>
                        <i className="fa-solid fa-envelope"></i>
                        Contact
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="no-drives">
              <div className="no-drives-icon">
                <i className="fa-solid fa-calendar-xmark"></i>
              </div>
              <h2>No upcoming drives yet</h2>
              <p>Be the first to organize a blood drive in your community!</p>
              <button className="btn-primary" onClick={() => navigate('/')}>
                <i className="fa-solid fa-plus"></i>
                Host a Blood Drive
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  )
}

export default Donate
