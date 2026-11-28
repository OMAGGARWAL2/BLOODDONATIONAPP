import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import '../styles/DonorRegister.css'
import '../styles/Pages.css'

function DonorRegister() {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    blood_group: '',
    age: '',
    gender: '',
    location: '',
    contact_number: '',
    donation_center: ''
  })
  const [showThankYou, setShowThankYou] = useState(false)
  const [donorList, setDonorList] = useState([])
  const [bloodDrives, setBloodDrives] = useState([])

  // Load donors and blood drives on mount
  useEffect(() => {
    displayDonors()
    loadBloodDrives()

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

  // Load blood drives from database for dropdown
  const loadBloodDrives = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/drives')
      const data = await response.json()
      
      if (data.success && data.data.length > 0) {
        setBloodDrives(data.data)
      } else {
        // Fallback to localStorage
        const savedDrives = JSON.parse(localStorage.getItem('drives')) || []
        setBloodDrives(savedDrives)
      }
    } catch (error) {
      console.error('Error loading blood drives:', error)
      // Fallback to localStorage
      const savedDrives = JSON.parse(localStorage.getItem('drives')) || []
      setBloodDrives(savedDrives)
    }
  }

  const displayDonors = () => {
    const donors = JSON.parse(localStorage.getItem('donors')) || []
    // Show last 5 donors
    setDonorList(donors.slice(-5).reverse())
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    try {
      // Save to MySQL database
      const response = await fetch('http://localhost:5000/api/donors', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
      })

      const data = await response.json()

      if (data.success) {
        // Also save to localStorage for backward compatibility
        const existingDonors = JSON.parse(localStorage.getItem('donors')) || []
        const donorWithTimestamp = {
          ...formData,
          id: data.donorId || Date.now(),
          registeredAt: new Date().toISOString(),
          status: 'registered'
        }
        existingDonors.push(donorWithTimestamp)
        localStorage.setItem('donors', JSON.stringify(existingDonors))

        // Show success message
        setShowThankYou(true)
        
        // Reset form
        setFormData({
          name: '',
          email: '',
          blood_group: '',
          age: '',
          gender: '',
          location: '',
          contact_number: '',
          donation_center: ''
        })

        // Update donor list
        displayDonors()

        // Hide thank you message after 5 seconds
        setTimeout(() => {
          setShowThankYou(false)
        }, 5000)
      } else {
        alert(data.message || 'Failed to register. Please try again.')
      }
    } catch (error) {
      console.error('Registration error:', error)
      alert('Failed to register. Please try again.')
    }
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
        <div className="page-hero donor-register">
          <h1>Become a Blood Donor</h1>
          <p>Register as a donor and help save lives in your community</p>
        </div>

        <div className="content-section">
          <div className="registration-container">
            <div className="registration-form">
              <h2>Donor Registration</h2>
              <p>Fill out the form below to join our community of life-savers</p>

              {showThankYou && (
                <div className="success-message">
                  <i className="fa-solid fa-check-circle"></i>
                  <h3>Registration Successful!</h3>
                  <p>Thank you for registering as a blood donor. You're now part of our life-saving community!</p>
                </div>
              )}

              <form className="donor-form" onSubmit={handleSubmit}>
                <div className="form-row">
                  <div className="form-group">
                    <label className="required">Full Name</label>
                    <input
                      type="text"
                      name="name"
                      placeholder="Enter your full name"
                      value={formData.name}
                      onChange={handleInputChange}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="required">Email</label>
                    <input
                      type="email"
                      name="email"
                      placeholder="Enter your email"
                      value={formData.email}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="required">Blood Group</label>
                    <select
                      name="blood_group"
                      value={formData.blood_group}
                      onChange={handleInputChange}
                      required
                    >
                      <option value="">Select Blood Group</option>
                      <option>A+</option>
                      <option>A-</option>
                      <option>B+</option>
                      <option>B-</option>
                      <option>AB+</option>
                      <option>AB-</option>
                      <option>O+</option>
                      <option>O-</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="required">Age</label>
                    <input
                      type="number"
                      name="age"
                      placeholder="Enter your age"
                      value={formData.age}
                      onChange={handleInputChange}
                      required
                      min="18"
                      max="65"
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="required">Gender</label>
                    <select
                      name="gender"
                      value={formData.gender}
                      onChange={handleInputChange}
                      required
                    >
                      <option value="">Select Gender</option>
                      <option>Male</option>
                      <option>Female</option>
                      <option>Other</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="required">Contact Number</label>
                    <input
                      type="tel"
                      name="contact_number"
                      placeholder="Enter your mobile number"
                      value={formData.contact_number}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="required">Location</label>
                  <input
                    type="text"
                    name="location"
                    placeholder="Enter your city/location"
                    value={formData.location}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Select Blood Drive <span style={{color: '#666', fontSize: '12px'}}>(Optional)</span></label>
                  <select
                    name="donation_center"
                    value={formData.donation_center}
                    onChange={handleInputChange}
                  >
                    <option value="">Select a Blood Drive (Optional)</option>
                    {bloodDrives.length > 0 ? (
                      bloodDrives.map((drive, index) => {
                        const driveName = drive.org_name || drive.orgName || 'Unknown Organization'
                        const driveCity = drive.city || 'Location not specified'
                        const driveDate = drive.drive_date || drive.date || ''
                        const formattedDate = driveDate ? new Date(driveDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : ''
                        return (
                          <option key={drive.id || index} value={`${driveName} - ${driveCity}`}>
                            {driveName} - {driveCity} {formattedDate ? `(${formattedDate})` : ''}
                          </option>
                        )
                      })
                    ) : (
                      <option value="" disabled>No blood drives available yet</option>
                    )}
                  </select>
                  {bloodDrives.length === 0 && (
                    <p className="help-text" style={{ color: '#666', fontSize: '12px', marginTop: '5px' }}>
                      No blood drives available. <Link to="/" style={{ color: '#dc3545' }}>Host a blood drive</Link> first.
                    </p>
                  )}
                </div>

                <div className="form-actions">
                  <button type="submit" className="submit-btn">
                    <i className="fa-solid fa-heart"></i>
                    Register as Donor
                  </button>
                  <button type="button" className="secondary-btn" onClick={() => navigate('/eligibility-quiz')}>
                    <i className="fa-solid fa-clipboard-check"></i>
                    Check Eligibility First
                  </button>
                </div>
              </form>
            </div>

            {/* Recent Donors */}
            {donorList.length > 0 && (
              <div className="recent-donors">
                <h3>Recent Donors</h3>
                <p>Join these heroes who recently registered</p>
                <div className="donors-grid">
                  {donorList.map((donor, index) => (
                    <div key={index} className="donor-card">
                      <div className="donor-header">
                        <h4>{donor.name}</h4>
                        <span className="blood-badge">{donor.blood_group}</span>
                      </div>
                      <div className="donor-details">
                        <p><i className="fa-solid fa-location-dot"></i> {donor.location}</p>
                        <p><i className="fa-solid fa-calendar"></i> {donor.age} years old</p>
                        {donor.donation_center && (
                          <p><i className="fa-solid fa-hospital"></i> {donor.donation_center}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  )
}

export default DonorRegister
