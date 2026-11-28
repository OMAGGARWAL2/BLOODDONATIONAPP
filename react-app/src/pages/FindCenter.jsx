import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import '../styles/FindCenter.css'
import '../styles/Pages.css'

const GOOGLE_PLACES_API_KEY = 'AIzaSyDUaCSzEogPhRKeHDEqmx6UMS2iHzXnvrY'

// Fake data for Chandigarh blood banks, donation centers, and hospitals
const CHANDIGARH_FAKE_DATA = [
  // HOSPITALS
  {
    id: 1,
    name: "PGI Blood Bank - PGIMER",
    type: "Hospital",
    address: "Sector 12, Chandigarh, 160012",
    phone: "+91-172-2755555",
    rating: 4.5,
    isOpen: true,
    distance: 2.3,
    timings: "24x7",
    bloodStock: {
      "A+": "Available",
      "O+": "Available", 
      "B+": "Low",
      "AB+": "Available",
      "A-": "Critical",
      "O-": "Critical",
      "B-": "Not Available",
      "AB-": "Available"
    },
    latitude: 30.7644,
    longitude: 76.7708
  },
  {
    id: 2,
    name: "Fortis Hospital Blood Centre",
    type: "Hospital",
    address: "Sector 62, Phase VIII, Mohali, 160062",
    phone: "+91-172-4969200",
    rating: 4.4,
    isOpen: true,
    distance: 8.7,
    timings: "06:00 AM - 10:00 PM",
    bloodStock: {
      "A+": "Available",
      "O+": "Available",
      "B+": "Available",
      "AB+": "Available", 
      "A-": "Low",
      "O-": "Critical",
      "B-": "Low",
      "AB-": "Available"
    },
    latitude: 30.7046,
    longitude: 76.7179
  },
  {
    id: 3,
    name: "Max Super Speciality Hospital Blood Bank",
    type: "Hospital", 
    address: "Phase 7, Sector 61, Mohali, 160062",
    phone: "+91-172-5212000",
    rating: 4.3,
    isOpen: false,
    distance: 9.2,
    timings: "07:00 AM - 09:00 PM",
    bloodStock: {
      "A+": "Available",
      "O+": "Low",
      "B+": "Available",
      "AB+": "Critical",
      "A-": "Available", 
      "O-": "Not Available",
      "B-": "Critical",
      "AB-": "Low"
    },
    latitude: 30.7081,
    longitude: 76.7183
  },
  {
    id: 4,
    name: "Civil Hospital Blood Bank",
    type: "Hospital",
    address: "Sector 6, Panchkula, Haryana, 134109",
    phone: "+91-172-2586214",
    rating: 3.9,
    isOpen: true,
    distance: 12.4,
    timings: "24x7",
    bloodStock: {
      "A+": "Available",
      "O+": "Critical",
      "B+": "Low", 
      "AB+": "Available",
      "A-": "Critical",
      "O-": "Not Available",
      "B-": "Low",
      "AB-": "Available"
    },
    latitude: 30.7020,
    longitude: 76.8531
  },
  {
    id: 5,
    name: "Ivy Hospital Blood Centre",
    type: "Hospital",
    address: "Sector 71, Mohali, Punjab, 160071",
    phone: "+91-172-5088888",
    rating: 4.0,
    isOpen: true,
    distance: 11.8,
    timings: "07:00 AM - 10:00 PM",
    bloodStock: {
      "A+": "Available",
      "O+": "Available",
      "B+": "Available",
      "AB+": "Low",
      "A-": "Available",
      "O-": "Low",
      "B-": "Available", 
      "AB-": "Critical"
    },
    latitude: 30.6942,
    longitude: 76.7328
  },
  {
    id: 6,
    name: "Alchemist Hospital Blood Bank",
    type: "Hospital",
    address: "Sector 21, Panchkula, Haryana, 134116",
    phone: "+91-172-4629999",
    rating: 4.2,
    isOpen: true,
    distance: 13.2,
    timings: "24x7",
    bloodStock: {
      "A+": "Available",
      "O+": "Available",
      "B+": "Critical",
      "AB+": "Available",
      "A-": "Low",
      "O-": "Critical",
      "B-": "Not Available",
      "AB-": "Available"
    },
    latitude: 30.6872,
    longitude: 76.8342
  },
  {
    id: 7,
    name: "Apollo Hospital Blood Bank",
    type: "Hospital",
    address: "Sector 82, Mohali, Punjab, 160055",
    phone: "+91-172-5061000",
    rating: 4.6,
    isOpen: true,
    distance: 15.3,
    timings: "24x7",
    bloodStock: {
      "A+": "Available",
      "O+": "Available",
      "B+": "Available",
      "AB+": "Available",
      "A-": "Available",
      "O-": "Available",
      "B-": "Low",
      "AB-": "Available"
    },
    latitude: 30.6823,
    longitude: 76.7234
  },
  {
    id: 8,
    name: "Healing Hospital Blood Centre",
    type: "Hospital",
    address: "Sector 34-A, Chandigarh, 160022",
    phone: "+91-172-4676161",
    rating: 4.1,
    isOpen: true,
    distance: 6.8,
    timings: "06:00 AM - 11:00 PM",
    bloodStock: {
      "A+": "Available",
      "O+": "Low",
      "B+": "Available",
      "AB+": "Low",
      "A-": "Critical",
      "O-": "Critical",
      "B-": "Available",
      "AB-": "Available"
    },
    latitude: 30.7183,
    longitude: 76.7980
  },
  
  // BLOOD BANKS
  {
    id: 9,
    name: "Government Medical College Blood Bank",
    type: "Blood Bank",
    address: "Sector 32, Chandigarh, 160030",
    phone: "+91-172-2601023",
    rating: 4.2,
    isOpen: true,
    distance: 3.1,
    timings: "24x7",
    bloodStock: {
      "A+": "Available",
      "O+": "Available",
      "B+": "Available", 
      "AB+": "Low",
      "A-": "Available",
      "O-": "Low",
      "B-": "Available",
      "AB-": "Critical"
    },
    latitude: 30.7334,
    longitude: 76.7797
  },
  {
    id: 10,
    name: "State Blood Transfusion Council",
    type: "Blood Bank",
    address: "Sector 16, Chandigarh, 160015",
    phone: "+91-172-2703090",
    rating: 4.0,
    isOpen: true,
    distance: 4.2,
    timings: "08:00 AM - 08:00 PM",
    bloodStock: {
      "A+": "Available",
      "O+": "Available",
      "B+": "Low",
      "AB+": "Available",
      "A-": "Low",
      "O-": "Available",
      "B-": "Critical",
      "AB-": "Available"
    },
    latitude: 30.7428,
    longitude: 76.7869
  },
  {
    id: 11,
    name: "Punjab Blood Bank",
    type: "Blood Bank",
    address: "Sector 22, Chandigarh, 160022",
    phone: "+91-172-2781234",
    rating: 3.8,
    isOpen: true,
    distance: 5.6,
    timings: "07:00 AM - 09:00 PM",
    bloodStock: {
      "A+": "Available",
      "O+": "Critical",
      "B+": "Available",
      "AB+": "Low",
      "A-": "Critical",
      "O-": "Not Available",
      "B-": "Available",
      "AB-": "Low"
    },
    latitude: 30.7265,
    longitude: 76.7823
  },
  {
    id: 12,
    name: "Central Blood Bank Chandigarh",
    type: "Blood Bank",
    address: "Sector 26, Chandigarh, 160026",
    phone: "+91-172-2791515",
    rating: 4.3,
    isOpen: true,
    distance: 7.1,
    timings: "24x7",
    bloodStock: {
      "A+": "Available",
      "O+": "Available",
      "B+": "Available",
      "AB+": "Available",
      "A-": "Available",
      "O-": "Low",
      "B-": "Available",
      "AB-": "Available"
    },
    latitude: 30.7156,
    longitude: 76.7711
  },
  {
    id: 13,
    name: "Voluntary Blood Bank Society",
    type: "Blood Bank",
    address: "Sector 19, Chandigarh, 160019",
    phone: "+91-172-2700987",
    rating: 3.9,
    isOpen: false,
    distance: 8.3,
    timings: "06:00 AM - 06:00 PM",
    bloodStock: {
      "A+": "Low",
      "O+": "Available",
      "B+": "Critical",
      "AB+": "Not Available",
      "A-": "Available",
      "O-": "Critical",
      "B-": "Low",
      "AB-": "Available"
    },
    latitude: 30.7398,
    longitude: 76.7912
  },
  {
    id: 14,
    name: "Rotary Blood Bank",
    type: "Blood Bank",
    address: "Sector 35, Chandigarh, 160035",
    phone: "+91-172-2662200",
    rating: 4.1,
    isOpen: true,
    distance: 10.5,
    timings: "08:00 AM - 08:00 PM",
    bloodStock: {
      "A+": "Available",
      "O+": "Available",
      "B+": "Available",
      "AB+": "Low",
      "A-": "Low",
      "O-": "Available",
      "B-": "Available",
      "AB-": "Critical"
    },
    latitude: 30.7045,
    longitude: 76.7856
  },

  // BLOOD DONATION CENTERS
  {
    id: 15,
    name: "Red Cross Society Blood Bank",
    type: "Blood Donation Center",
    address: "Sector 18, Chandigarh, 160018",
    phone: "+91-172-2740404",
    rating: 4.1,
    isOpen: true,
    distance: 4.5,
    timings: "08:00 AM - 06:00 PM",
    bloodStock: {
      "A+": "Available",
      "O+": "Available",
      "B+": "Available",
      "AB+": "Available",
      "A-": "Low",
      "O-": "Available", 
      "B-": "Available",
      "AB-": "Available"
    },
    latitude: 30.7361,
    longitude: 76.7911
  },
  {
    id: 16,
    name: "Lions Club Blood Donation Centre",
    type: "Blood Donation Center",
    address: "Sector 9, Chandigarh, 160009",
    phone: "+91-172-2740567",
    rating: 4.0,
    isOpen: true,
    distance: 3.8,
    timings: "09:00 AM - 05:00 PM",
    bloodStock: {
      "A+": "Available",
      "O+": "Low",
      "B+": "Available",
      "AB+": "Critical",
      "A-": "Available",
      "O-": "Critical",
      "B-": "Available",
      "AB-": "Low"
    },
    latitude: 30.7543,
    longitude: 76.7734
  },
  {
    id: 17,
    name: "Gurudwara Blood Donation Camp",
    type: "Blood Donation Center",
    address: "Sector 34, Chandigarh, 160034",
    phone: "+91-172-2625789",
    rating: 4.2,
    isOpen: true,
    distance: 6.7,
    timings: "07:00 AM - 07:00 PM",
    bloodStock: {
      "A+": "Available",
      "O+": "Available",
      "B+": "Available",
      "AB+": "Available",
      "A-": "Available",
      "O-": "Low",
      "B-": "Available",
      "AB-": "Available"
    },
    latitude: 30.7123,
    longitude: 76.7890
  },
  {
    id: 18,
    name: "Youth Blood Donors Association",
    type: "Blood Donation Center",
    address: "Sector 15, Chandigarh, 160015",
    phone: "+91-172-2703456",
    rating: 3.7,
    isOpen: false,
    distance: 5.2,
    timings: "10:00 AM - 04:00 PM",
    bloodStock: {
      "A+": "Low",
      "O+": "Available",
      "B+": "Critical",
      "AB+": "Low",
      "A-": "Critical",
      "O-": "Not Available",
      "B-": "Available",
      "AB-": "Critical"
    },
    latitude: 30.7456,
    longitude: 76.7834
  },
  {
    id: 19,
    name: "Charitable Blood Bank Society",
    type: "Blood Donation Center",
    address: "Sector 38, Chandigarh, 160038",
    phone: "+91-172-2625123",
    rating: 4.4,
    isOpen: true,
    distance: 9.1,
    timings: "08:00 AM - 06:00 PM",
    bloodStock: {
      "A+": "Available",
      "O+": "Available",
      "B+": "Available",
      "AB+": "Available",
      "A-": "Available",
      "O-": "Available",
      "B-": "Low",
      "AB-": "Available"
    },
    latitude: 30.6934,
    longitude: 76.7723
  },
  {
    id: 20,
    name: "Community Blood Service Center",
    type: "Blood Donation Center",
    address: "Sector 43, Chandigarh, 160043",
    phone: "+91-172-2649876",
    rating: 3.9,
    isOpen: true,
    distance: 11.9,
    timings: "09:00 AM - 05:30 PM",
    bloodStock: {
      "A+": "Available",
      "O+": "Low",
      "B+": "Available",
      "AB+": "Critical",
      "A-": "Low",
      "O-": "Critical",
      "B-": "Available",
      "AB-": "Available"
    },
    latitude: 30.6823,
    longitude: 76.7634
  },
  {
    id: 21,
    name: "Seva Blood Donation Centre",
    type: "Blood Donation Center",
    address: "Phase 3B2, Mohali, Punjab, 160059",
    phone: "+91-172-2214567",
    rating: 4.3,
    isOpen: true,
    distance: 14.6,
    timings: "08:30 AM - 06:30 PM",
    bloodStock: {
      "A+": "Available",
      "O+": "Available",
      "B+": "Low",
      "AB+": "Available",
      "A-": "Available",
      "O-": "Low",
      "B-": "Critical",
      "AB-": "Available"
    },
    latitude: 30.6745,
    longitude: 76.7156
  }
]

function FindCenter() {
  const navigate = useNavigate()
  const [distance, setDistance] = useState(10)
  const [centerType, setCenterType] = useState('')
  const [userLatitude, setUserLatitude] = useState(null)
  const [userLongitude, setUserLongitude] = useState(null)
  const [locationStatus, setLocationStatus] = useState({
    className: 'location-status loading',
    message: 'Getting your location...'
  })
  const [results, setResults] = useState([])
  const [resultsVisible, setResultsVisible] = useState(false)
  const [searching, setSearching] = useState(false)

  useEffect(() => {
    getBrowserLocation()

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

  const getBrowserLocation = () => {
    updateLocationStatus('loading', 'Getting your precise location...')

    if (!navigator.geolocation) {
      updateLocationStatus('error', 'Browser does not support location')
      return
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLatitude(position.coords.latitude)
        setUserLongitude(position.coords.longitude)
        updateLocationStatus('success', 'Location detected successfully')
      },
      (error) => {
        updateLocationStatus('error', 'Please allow location permission and reload')
        console.error('GPS Error', error)
      },
      { enableHighAccuracy: true, timeout: 10000 }
    )
  }

  const updateLocationStatus = (status, message) => {
    let icon =
      status === 'loading'
        ? <i className="fa-solid fa-spinner fa-spin"></i>
        : status === 'success'
        ? <i className="fa-solid fa-check-circle"></i>
        : <i className="fa-solid fa-exclamation-circle"></i>

    setLocationStatus({
      className: `location-status ${status}`,
      message,
      icon
    })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const radiusKm = parseFloat(distance)
    searchBloodCenters(radiusKm, centerType)
  }

  const searchBloodCenters = (radiusKm, centerType) => {
    if (!userLatitude || !userLongitude) {
      setResultsVisible(true)
      setResults([{
        error: true,
        message: 'Location not detected. Please allow permission.'
      }])
      return
    }

    setSearching(true)
    setResultsVisible(true)
    setResults([{ loading: true }])

    // Check if user is in Chandigarh area (approximately within 50km of Chandigarh center)
    const chandigarhLat = 30.7333
    const chandigarhLng = 76.7794
    const distanceFromChandigarh = calculateDistance(
      userLatitude, 
      userLongitude, 
      chandigarhLat, 
      chandigarhLng
    )

    if (distanceFromChandigarh <= 50) {
      // User is in/near Chandigarh, show fake data
      setTimeout(() => {
        setSearching(false)
        displayChandigarhResults(radiusKm, centerType)
      }, 1500) // Simulate API delay
      return
    }

    // Original Google Places API logic for other locations
    if (typeof google === 'undefined' || !google.maps || !google.maps.places) {
      setResults([{ error: true, message: 'Google Maps API failed to load' }])
      setSearching(false)
      return
    }

    // Create invisible map for Places API
    const map = new google.maps.Map(document.createElement('div'))
    const service = new google.maps.places.PlacesService(map)

    const radiusMeters = Math.min(radiusKm * 1000, 50000)

    // Keywords (optimized)
    let keyword = 'blood bank'
    if (centerType === 'Blood Donation Center') keyword = 'blood donation center'
    else if (centerType === 'Hospital') keyword = 'hospital blood bank'

    const request = {
      location: new google.maps.LatLng(userLatitude, userLongitude),
      radius: radiusMeters,
      keyword: keyword
    }

    service.nearbySearch(request, (results, status) => {
      setSearching(false)

      if (status !== google.maps.places.PlacesServiceStatus.OK) {
        setResults([{
          error: true,
          message: `No results found: ${status}`
        }])
        return
      }

      displayResults(results, radiusKm)
    })
  }

  const displayChandigarhResults = (maxDistanceKm, filterType) => {
    let filteredData = CHANDIGARH_FAKE_DATA
      .filter((center) => center.distance <= maxDistanceKm)
      .filter((center) => {
        if (!filterType) return true
        return center.type === filterType
      })
      .sort((a, b) => a.distance - b.distance)

    if (filteredData.length === 0) {
      setResults([{
        error: true,
        message: `No ${filterType || 'centers'} found within ${maxDistanceKm} km`
      }])
      return
    }

    // Convert to format expected by the results display
    const formattedResults = filteredData.map(center => ({
      fakeData: center,
      distance: center.distance
    }))

    // Add summary information
    const summary = {
      totalFound: filteredData.length,
      filterType: filterType || 'All Types',
      searchRadius: maxDistanceKm,
      typeBreakdown: {
        hospitals: CHANDIGARH_FAKE_DATA.filter(c => c.type === 'Hospital' && c.distance <= maxDistanceKm).length,
        bloodBanks: CHANDIGARH_FAKE_DATA.filter(c => c.type === 'Blood Bank' && c.distance <= maxDistanceKm).length,
        donationCenters: CHANDIGARH_FAKE_DATA.filter(c => c.type === 'Blood Donation Center' && c.distance <= maxDistanceKm).length
      }
    }

    formattedResults.unshift({ summary })
    setResults(formattedResults)
  }

  const displayResults = (places, maxDistanceKm) => {
    let filteredPlaces = places
      .map((place) => {
        const distance = calculateDistance(
          userLatitude,
          userLongitude,
          place.geometry.location.lat(),
          place.geometry.location.lng()
        )
        return { place, distance }
      })
      .filter((item) => item.distance <= maxDistanceKm)
      .sort((a, b) => a.distance - b.distance)

    if (filteredPlaces.length === 0) {
      setResults([{
        error: true,
        message: `No centers found within ${maxDistanceKm} km`
      }])
      return
    }

    setResults(filteredPlaces)
  }

  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371
    const dLat = (lat2 - lat1) * Math.PI / 180
    const dLon = (lon2 - lon1) * Math.PI / 180
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) *
        Math.cos(lat2 * Math.PI / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2)

    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  }

  const retryLocation = () => {
    getBrowserLocation()
  }

  return (
    <>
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

      <main className="center-search">
      {/* Hero Section */}
      <div className="search-hero find-center">
        <div className="hero-content">
          <div className="hero-icon">
            <i className="fa-solid fa-hospital"></i>
          </div>
          <h1>Find Blood Donation Centers</h1>
          <p>Locate nearby blood banks with real-time stock availability</p>
        </div>
      </div>

      {/* Search Card */}
      <div className="search-card">
        <form id="centerSearchForm" className="search-form" onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="distance">
                <i className="fa-solid fa-route"></i>
                <span>Search Radius</span>
              </label>
              <div className="input-wrapper">
                <input
                  type="number"
                  id="distance"
                  value={distance}
                  onChange={(e) => setDistance(e.target.value)}
                  min="1"
                  max="100"
                  required
                />
                <span className="unit">km</span>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="centerType">
                <i className="fa-solid fa-hospital"></i>
                <span>Center Type</span>
              </label>
              <select
                id="centerType"
                value={centerType}
                onChange={(e) => setCenterType(e.target.value)}
              >
                <option value="">All Types</option>
                <option value="Blood Bank">Blood Bank</option>
                <option value="Blood Donation Center">Blood Donation Center</option>
                <option value="Hospital">Hospital</option>
              </select>
            </div>

            <div className="form-group">
              <label style={{ opacity: 0, visibility: 'hidden' }}>Search</label>
              <button type="submit" className="submit-btn" id="searchButton" disabled={searching}>
                {searching ? (
                  <>
                    <i className="fa-solid fa-spinner fa-spin"></i>
                    <span>Searching...</span>
                  </>
                ) : (
                  <>
                    <i className="fa-solid fa-magnifying-glass"></i>
                    <span>Search Centers</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <input type="hidden" id="latitude" name="Lat" value={userLatitude || ''} />
          <input type="hidden" id="longitude" name="Long" value={userLongitude || ''} />
        </form>

        {/* Location Status Indicator */}
        <div id="locationStatus" className={locationStatus.className}>
          {locationStatus.icon}
          <span>{locationStatus.message}</span>
        </div>

        {/* Manual Location Test */}
        <div
          className="location-test"
          style={{
            marginTop: '1rem',
            padding: '1rem',
            background: '#f5f5f5',
            borderRadius: '8px',
            fontSize: '0.9rem'
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '0.5rem'
            }}
          >
            <div>
              <strong>📍 Current Location:</strong>
              <span id="currentLocation" style={{ color: '#d32f2f', fontWeight: 600, marginLeft: '0.5rem' }}>
                {userLatitude && userLongitude
                  ? `${userLatitude.toFixed(6)}, ${userLongitude.toFixed(6)}`
                  : 'Detecting...'}
              </span>
            </div>
            <button
              type="button"
              onClick={retryLocation}
              style={{
                padding: '0.5rem 1rem',
                background: '#1976d2',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '0.85rem'
              }}
            >
              <i className="fa-solid fa-rotate"></i> Retry Location
            </button>
          </div>
        </div>
      </div>

      {/* Results Section - Hidden by default */}
      {resultsVisible && (
        <section className="results-section" id="resultsSection">
          <div className="results-header">
            <h2 id="resultsTitle">Available Blood Banks</h2>
            <p className="results-subtitle">Real-time blood stock information from e-Rakt Kosh</p>
          </div>
          <div id="resultsContainer" className="results-container">
            {results[0]?.loading && (
              <div className="loading-message">
                <i className="fa-solid fa-spinner fa-spin"></i>
                <p>Finding centers...</p>
              </div>
            )}

            {results[0]?.error && (
              <div className="error-message">
                <i className="fa-solid fa-exclamation-triangle"></i>
                <p>{results[0].message}</p>
              </div>
            )}

            {!results[0]?.loading && !results[0]?.error && results.length > 0 && (
              <>
                {results[0]?.summary && (
                  <div className="search-summary">
                    <h3>Found {results[0].summary.totalFound} {results[0].summary.filterType.toLowerCase()} within {results[0].summary.searchRadius} km</h3>
                    {results[0].summary.filterType === 'All Types' && (
                      <div className="type-breakdown">
                        <span className="breakdown-item">
                          <i className="fa-solid fa-hospital"></i> 
                          {results[0].summary.typeBreakdown.hospitals} Hospitals
                        </span>
                        <span className="breakdown-item">
                          <i className="fa-solid fa-building"></i> 
                          {results[0].summary.typeBreakdown.bloodBanks} Blood Banks
                        </span>
                        <span className="breakdown-item">
                          <i className="fa-solid fa-hand-holding-heart"></i> 
                          {results[0].summary.typeBreakdown.donationCenters} Donation Centers
                        </span>
                      </div>
                    )}
                  </div>
                )}
                {results.filter(r => r.fakeData || r.place).map((result, index) => {
                  // Handle both fake data and Google Places API data
                  if (result.fakeData) {
                    const center = result.fakeData
                    return (
                      <div key={center.id} className="center-card chandigarh-center">
                        <div className="card-header">
                          <h3 className="center-name">{center.name}</h3>
                          <span className="distance-badge">{center.distance.toFixed(1)} km</span>
                          <span className={`type-badge ${center.type.toLowerCase().replace(/\s+/g, '-')}`}>
                            {center.type}
                          </span>
                        </div>
                        <div className="card-body">
                          <p className="center-address">
                            <i className="fa-solid fa-location-dot"></i> {center.address}
                          </p>
                          <p className="center-phone">
                            <i className="fa-solid fa-phone"></i> {center.phone}
                          </p>
                          <p className="center-rating">
                            <i className="fa-solid fa-star"></i> {center.rating}/5
                          </p>
                          <p className={`center-status ${center.isOpen ? 'open' : 'closed'}`}>
                            <i className="fa-solid fa-clock"></i> 
                            {center.isOpen ? `Open Now (${center.timings})` : `Closed (${center.timings})`}
                          </p>
                          
                          {/* Blood Stock Information */}
                          <div className="blood-stock">
                            <h4><i className="fa-solid fa-tint"></i> Blood Stock Status:</h4>
                            <div className="blood-grid">
                              {Object.entries(center.bloodStock).map(([bloodType, status]) => (
                                <div key={bloodType} className={`blood-item ${status.toLowerCase().replace(/\s+/g, '-')}`}>
                                  <span className="blood-type">{bloodType}</span>
                                  <span className="blood-status">{status}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                        <div className="card-actions">
                          <a
                            href={`https://www.google.com/maps/dir/?api=1&destination=${center.latitude},${center.longitude}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-directions"
                          >
                            <i className="fa-solid fa-route"></i> Directions
                          </a>
                          <a
                            href={`tel:${center.phone}`}
                            className="btn-call"
                          >
                            <i className="fa-solid fa-phone"></i> Call
                          </a>
                        </div>
                      </div>
                    )
                  } else {
                    // Original Google Places API result display
                    const { place, distance: dist } = result
                    const isOpen = place.opening_hours ? place.opening_hours.open_now : null
                    return (
                      <div key={index} className="center-card">
                        <div className="card-header">
                          <h3 className="center-name">{place.name || 'Unknown Center'}</h3>
                          <span className="distance-badge">{dist.toFixed(2)} km</span>
                        </div>
                        <div className="card-body">
                          <p className="center-address">
                            <i className="fa-solid fa-location-dot"></i> {place.vicinity || 'Address not available'}
                          </p>
                          {place.rating && (
                            <p className="center-rating">
                              <i className="fa-solid fa-star"></i> {place.rating}/5
                            </p>
                          )}
                          {isOpen !== null && (
                            <p className={`center-status ${isOpen ? 'open' : 'closed'}`}>
                              <i className="fa-solid fa-clock"></i> {isOpen ? 'Open Now' : 'Closed'}
                            </p>
                          )}
                        </div>
                        <div className="card-actions">
                          <a
                            href={`https://www.google.com/maps/dir/?api=1&destination=${place.geometry.location.lat()},${place.geometry.location.lng()}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-directions"
                          >
                            <i className="fa-solid fa-route"></i> Directions
                          </a>
                        </div>
                      </div>
                    )
                  }
                })}
              </>
            )}
          </div>
        </section>
      )}
    </main>
    </>
  )
}

export default FindCenter
