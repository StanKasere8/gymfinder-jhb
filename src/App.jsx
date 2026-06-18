import { useState, useEffect, useRef } from 'react'
import { supabase } from './lib/supabase'
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import './App.css'

// Fix for default marker icons in Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Component to fly to selected gym - FIXED VERSION
function FlyTo({ center }) {
  const map = useMap();
  
  useEffect(() => {
    if (center && center.length === 2) {
      console.log('Flying to:', center);
      map.flyTo(center, 15, { duration: 1.5 });
    }
  }, [center, map]);
  
  return null;
}

function App() {
  const [gyms, setGyms] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [selectedSuburb, setSelectedSuburb] = useState('')
  const [suburbs, setSuburbs] = useState([])
  const [selectedGym, setSelectedGym] = useState(null)
  const [mapCenter, setMapCenter] = useState([-26.2041, 28.0473])
  const [mapKey, setMapKey] = useState(0) // Force map re-render

  // Default center: Johannesburg CBD
  const defaultCenter = [-26.2041, 28.0473]

  useEffect(() => {
    fetchGyms()
  }, [])

  async function fetchGyms() {
    setLoading(true)
    
    const { data, error } = await supabase
      .from('gyms')
      .select('*')
      .eq('validation_status', 'master')
      .order('confidence_score', { ascending: false })
      .limit(298)
    
    if (error) {
      console.error('Error:', error)
    } else {
      // Filter gyms that have coordinates
      const gymsWithCoords = (data || []).filter(g => g.lat && g.lng)
      setGyms(gymsWithCoords)
      
      const uniqueSuburbs = [...new Set(data.map(g => g.suburb).filter(Boolean))]
      setSuburbs(uniqueSuburbs)
    }
    setLoading(false)
  }

  // Handle card click - FLY TO GYM
  const handleGymClick = (gym) => {
    console.log('Clicked gym:', gym.name, gym.lat, gym.lng);
    setSelectedGym(gym);
    if (gym.lat && gym.lng) {
      setMapCenter([gym.lat, gym.lng]);
      setMapKey(prev => prev + 1); // Force map to update
    }
  }

  const filteredGyms = gyms.filter(gym => {
    const matchesSearch = search === '' || 
      (gym.name && gym.name.toLowerCase().includes(search.toLowerCase()))
    const matchesSuburb = selectedSuburb === '' || 
      gym.suburb === selectedSuburb
    return matchesSearch && matchesSuburb
  })

  return (
    <div className="app">
      <header className="header">
        <h1>🏋️ GymFinder JHB</h1>
        <p>Find the best gyms in Johannesburg</p>
        <div className="header-stats">
          {gyms.length} gyms loaded • {filteredGyms.length} visible
        </div>
      </header>

      <div className="filters">
        <input
          type="text"
          placeholder="🔍 Search gyms..."
          className="search-input"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        
        <select 
          className="suburb-select"
          value={selectedSuburb}
          onChange={(e) => setSelectedSuburb(e.target.value)}
        >
          <option value="">All Suburbs</option>
          {suburbs.map(suburb => (
            <option key={suburb} value={suburb}>{suburb}</option>
          ))}
        </select>
      </div>

      <div className="map-section">
        <h2>📍 Map View ({filteredGyms.length} gyms on map)</h2>
        <MapContainer 
          key={mapKey}
          center={mapCenter} 
          zoom={11} 
          style={{ height: '500px', width: '100%', borderRadius: '15px' }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          
          {filteredGyms.map(gym => (
            <Marker 
              key={gym.id} 
              position={[gym.lat, gym.lng]}
              eventHandlers={{
                click: () => {
                  console.log('Marker clicked:', gym.name);
                  setSelectedGym(gym);
                }
              }}
            >
              <Popup>
                <div className="popup-content">
                  <h3>{gym.name}</h3>
                  <p>📍 {gym.suburb || 'Johannesburg'}</p>
                  <p>🏷️ {gym.gym_type || 'Gym'}</p>
                  {gym.rating && <p>⭐ {gym.rating}/5</p>}
                  {gym.website && (
                    <a href={gym.website} target="_blank" rel="noopener noreferrer">
                      Visit Website →
                    </a>
                  )}
                </div>
              </Popup>
            </Marker>
          ))}

          {selectedGym && selectedGym.lat && selectedGym.lng && (
            <FlyTo center={[selectedGym.lat, selectedGym.lng]} />
          )}
        </MapContainer>
      </div>

      <div className="results-count">
        Found {filteredGyms.length} gyms
      </div>

      <div className="gym-grid">
        {filteredGyms.map(gym => (
          <div 
            key={gym.id} 
            className="gym-card"
            onClick={() => handleGymClick(gym)}
          >
            <div className="gym-icon">💪</div>
            <h3>{gym.name}</h3>
            <div className="gym-suburb">📍 {gym.suburb || 'Johannesburg'}</div>
            <div className="gym-type">🏷️ {gym.gym_type || 'Gym'}</div>
            {gym.rating && (
              <div className="gym-rating">⭐ {gym.rating} / 5</div>
            )}
            {gym.website && (
              <a href={gym.website} target="_blank" className="gym-link" onClick={e => e.stopPropagation()}>
                Visit Website →
              </a>
            )}
            <div className="gym-click-hint">📍 Click to see on map</div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default App