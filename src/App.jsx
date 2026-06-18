import { useState, useEffect } from 'react'
import { supabase } from './lib/supabase'
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

import { 
  Search, MapPin, Star, ExternalLink, X, 
  Phone, Globe, Clock, Award, Dumbbell,
  Mail, MessageCircle,
  ChevronLeft, ChevronRight
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

// Fix Leaflet marker icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom gym icon
const gymIcon = L.divIcon({
  className: 'custom-gym-icon',
  html: '💪',
  iconSize: [30, 30],
  popupAnchor: [0, -15],
});

function FlyTo({ center }) {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.flyTo(center, 15, { duration: 1.5 });
    }
  }, [center, map]);
  return null;
}

// Gym Detail Modal Component
function GymDetail({ gym, onClose }) {
  if (!gym) return null;

  // Gym type emoji mapping
  const getGymEmoji = (type) => {
    const emojis = {
      'Commercial Gym': '🏋️',
      'CrossFit Gym': '🏋️‍♂️',
      'Boxing Gym': '🥊',
      'Bodybuilding Gym': '💪',
      'Yoga Studio': '🧘',
      'Pilates Studio': '🧘‍♀️',
      'Women-Only Gym': '👩',
      'Budget Gym': '💰',
      '24 Hour Gym': '🕐',
      'Outdoor Bootcamp': '🌳',
      'Martial Arts Gym': '🥋',
      'Powerlifting Gym': '🏋️‍♀️',
      'Functional Fitness Gym': '⚡',
      'Premium Commercial Gym': '⭐',
      'Boxing Academy': '🥊',
      'Township Gym': '🏙️',
      'Kasi Gym': '🏙️',
      'Postnatal Fitness Group': '👶',
      'Dance Fitness Studio': '💃',
      'Calisthenics Park': '🌳',
      'Boutique Boxing Studio': '🥊'
    };
    return emojis[type] || '💪';
  };

  // Get color based on gym type
  const getGymColor = (type) => {
    const colors = {
      'Commercial Gym': 'from-blue-500 to-blue-600',
      'CrossFit Gym': 'from-orange-500 to-red-600',
      'Boxing Gym': 'from-red-500 to-red-700',
      'Bodybuilding Gym': 'from-gray-700 to-gray-900',
      'Yoga Studio': 'from-purple-400 to-pink-500',
      'Pilates Studio': 'from-pink-400 to-purple-500',
      'Women-Only Gym': 'from-pink-500 to-rose-600',
      'Budget Gym': 'from-green-500 to-emerald-600',
      '24 Hour Gym': 'from-indigo-500 to-blue-600',
      'Premium Commercial Gym': 'from-yellow-500 to-amber-600'
    };
    return colors[type] || 'from-purple-500 to-indigo-600';
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, y: 50 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 50 }}
        className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header with gradient */}
        <div className={`bg-gradient-to-r ${getGymColor(gym.gym_type)} p-6 text-white rounded-t-2xl`}>
          <div className="flex items-start justify-between">
            <div>
              <div className="text-5xl mb-2">{getGymEmoji(gym.gym_type)}</div>
              <h2 className="text-2xl font-bold">{gym.name}</h2>
              <p className="text-white/80 text-sm flex items-center gap-1 mt-1">
                <MapPin className="w-4 h-4" /> {gym.suburb || 'Johannesburg'}
              </p>
            </div>
            <button
              onClick={onClose}
              className="bg-white/20 hover:bg-white/30 p-2 rounded-full transition"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-4">
          {/* Gym Type Badge */}
          <div className="flex flex-wrap gap-2">
            <span className="bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-sm font-medium">
              {gym.gym_type || 'Gym'}
            </span>
            {gym.validation_status === 'master' && (
              <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-medium flex items-center gap-1">
                <Award className="w-4 h-4" /> Verified
              </span>
            )}
          </div>

          {/* Rating */}
          {gym.rating && (
            <div className="flex items-center gap-2 bg-yellow-50 p-3 rounded-xl">
              <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
              <span className="font-bold text-lg">{gym.rating}</span>
              <span className="text-gray-500 text-sm">/ 5</span>
              {gym.review_count && (
                <span className="text-gray-400 text-sm ml-2">({gym.review_count} reviews)</span>
              )}
            </div>
          )}

          {/* Address */}
          {gym.address && (
            <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-xl">
              <MapPin className="w-5 h-5 text-purple-500 mt-0.5" />
              <div>
                <p className="font-medium text-gray-700">Address</p>
                <p className="text-gray-600 text-sm">{gym.address}</p>
              </div>
            </div>
          )}

          {/* Contact */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {gym.phone && (
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                <Phone className="w-5 h-5 text-green-500" />
                <div>
                  <p className="text-xs text-gray-400">Phone</p>
                  <a href={`tel:${gym.phone}`} className="text-gray-700 hover:text-purple-600">
                    {gym.phone}
                  </a>
                </div>
              </div>
            )}
            {gym.website && (
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                <Globe className="w-5 h-5 text-blue-500" />
                <div>
                  <p className="text-xs text-gray-400">Website</p>
                  <a href={gym.website} target="_blank" rel="noopener noreferrer" 
                     className="text-gray-700 hover:text-purple-600 text-sm truncate max-w-[150px] block">
                    {gym.website.replace('https://', '').replace('www.', '').slice(0, 30)}
                  </a>
                </div>
              </div>
            )}
          </div>

          {/* Amenities */}
          {gym.amenities && gym.amenities.length > 0 && (
            <div className="p-4 bg-gray-50 rounded-xl">
              <p className="font-medium text-gray-700 mb-2 flex items-center gap-2">
                <Dumbbell className="w-4 h-4" /> Amenities
              </p>
              <div className="flex flex-wrap gap-2">
                {gym.amenities.map((amenity, i) => (
                  <span key={i} className="bg-white px-3 py-1.5 rounded-full text-sm text-gray-700 shadow-sm border border-gray-100">
                    {amenity.replace('_', ' ')}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Opening Hours */}
          {gym.opening_hours && (
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
              <Clock className="w-5 h-5 text-purple-500" />
              <div>
                <p className="text-xs text-gray-400">Opening Hours</p>
                <p className="text-gray-700">{gym.opening_hours}</p>
              </div>
            </div>
          )}

          {/* Confidence Score */}
          {gym.confidence_score && (
            <div className="flex items-center gap-3 p-3 bg-green-50 rounded-xl">
              <Award className="w-5 h-5 text-green-500" />
              <div>
                <p className="text-xs text-gray-400">Data Confidence</p>
                <div className="flex items-center gap-2">
                  <div className="w-32 h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-green-500 rounded-full"
                      style={{ width: `${gym.confidence_score}%` }}
                    />
                  </div>
                  <span className="text-sm font-medium text-green-700">{gym.confidence_score}%</span>
                </div>
              </div>
            </div>
          )}

          {/* Social Links */}
          
          {gym.normalized_social && (
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
              <div className="flex items-center gap-2">
                
                {gym.normalized_social.includes('facebook') && (
                  <span className="text-blue-600 text-xl">📘</span>
                )}
                {gym.normalized_social.includes('twitter') && (
                  <span className="text-blue-400 text-xl">🐦</span>
                )}
                {gym.normalized_social.includes('tiktok') && (
                  <span className="text-black text-xl">🎵</span>
                )}
              </div>
              <div>
                <p className="text-xs text-gray-400">Social Media</p>
                <a href={gym.normalized_social} target="_blank" rel="noopener noreferrer"
                  className="text-gray-700 hover:text-purple-600 text-sm">
                  Follow on Social
                </a>
              </div>
            </div>
          )}

          {/* Agent Notes */}
          {gym.agent3_notes && (
            <div className="p-3 bg-yellow-50 rounded-xl border border-yellow-200">
              <p className="text-xs text-yellow-600 font-medium">📝 Note</p>
              <p className="text-sm text-gray-600">{gym.agent3_notes}</p>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3 pt-2">
            {gym.website && (
              <a href={gym.website} target="_blank" rel="noopener noreferrer"
                 className="flex-1 bg-purple-600 hover:bg-purple-700 text-white py-3 rounded-xl text-center font-medium transition flex items-center justify-center gap-2">
                <Globe className="w-5 h-5" /> Visit Website
              </a>
            )}
            {gym.phone && (
              <a href={`tel:${gym.phone}`}
                 className="flex-1 bg-green-600 hover:bg-green-700 text-white py-3 rounded-xl text-center font-medium transition flex items-center justify-center gap-2">
                <Phone className="w-5 h-5" /> Call Now
              </a>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

function App() {
  const [gyms, setGyms] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [selectedSuburb, setSelectedSuburb] = useState('')
  const [suburbs, setSuburbs] = useState([])
  const [selectedGym, setSelectedGym] = useState(null)
  const [showDetail, setShowDetail] = useState(false)
  const [mapCenter, setMapCenter] = useState([-26.2041, 28.0473])
  const [showMap, setShowMap] = useState(true)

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
      const gymsWithCoords = (data || []).filter(g => g.lat && g.lng)
      setGyms(gymsWithCoords)
      const uniqueSuburbs = [...new Set(data.map(g => g.suburb).filter(Boolean))]
      setSuburbs(uniqueSuburbs)
    }
    setLoading(false)
  }

  const handleGymClick = (gym) => {
    setSelectedGym(gym)
    setShowDetail(true)
    if (gym.lat && gym.lng) {
      setMapCenter([gym.lat, gym.lng])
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
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <header className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-xl sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-3">
              <div className="text-3xl">🏋️</div>
              <div>
                <h1 className="text-2xl font-bold">GymFinder JHB</h1>
                <p className="text-purple-200 text-xs">Find the best gyms in Johannesburg</p>
              </div>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <span className="bg-white/20 px-3 py-1.5 rounded-full text-xs">
                🎯 {filteredGyms.length} gyms
              </span>
              <button
                onClick={() => setShowMap(!showMap)}
                className="bg-white/20 hover:bg-white/30 px-3 py-1.5 rounded-full text-xs transition"
              >
                {showMap ? '📋 Hide Map' : '🗺️ Show Map'}
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search gyms..."
              className="w-full pl-9 pr-3 py-2.5 bg-white rounded-xl border border-gray-200 focus:border-purple-500 focus:ring-2 focus:ring-purple-200 outline-none transition shadow-sm text-sm"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            className="px-3 py-2.5 bg-white rounded-xl border border-gray-200 focus:border-purple-500 focus:ring-2 focus:ring-purple-200 outline-none transition shadow-sm min-w-[150px] text-sm"
            value={selectedSuburb}
            onChange={(e) => setSelectedSuburb(e.target.value)}
          >
            <option value="">📍 All Suburbs</option>
            {suburbs.map(suburb => (
              <option key={suburb} value={suburb}>{suburb}</option>
            ))}
          </select>
        </div>

        {/* Map */}
        {showMap && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 rounded-2xl overflow-hidden shadow-xl border-4 border-white"
          >
            <MapContainer
              center={mapCenter}
              zoom={12}
              style={{ height: '350px', width: '100%' }}
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              {filteredGyms.map(gym => (
                <Marker
                  key={gym.id}
                  position={[gym.lat, gym.lng]}
                  icon={gymIcon}
                  eventHandlers={{ 
                    click: () => handleGymClick(gym)
                  }}
                >
                  <Popup>
                    <div className="min-w-[180px] p-1">
                      <h3 className="font-bold text-base text-gray-800">{gym.name}</h3>
                      <p className="text-sm text-gray-600 flex items-center gap-1">
                        <MapPin className="w-3 h-3" /> {gym.suburb || 'Johannesburg'}
                      </p>
                      {gym.rating && (
                        <p className="text-sm text-yellow-500 flex items-center gap-1">
                          <Star className="w-3 h-3 fill-yellow-400" /> {gym.rating}/5
                        </p>
                      )}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleGymClick(gym);
                        }}
                        className="mt-2 text-purple-600 hover:text-purple-800 text-sm font-medium"
                      >
                        View Details →
                      </button>
                    </div>
                  </Popup>
                </Marker>
              ))}
              {selectedGym && (
                <FlyTo center={[selectedGym.lat, selectedGym.lng]} />
              )}
            </MapContainer>
          </motion.div>
        )}

        {/* Results count */}
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-bold text-gray-800">
            Found <span className="text-purple-600">{filteredGyms.length}</span> gyms
          </h2>
          {selectedGym && (
            <button
              onClick={() => setSelectedGym(null)}
              className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-700"
            >
              <X className="w-3 h-3" /> Clear selection
            </button>
          )}
        </div>

        {/* Gym Grid */}
        {loading ? (
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-10 w-10 border-4 border-purple-600 border-t-transparent"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            <AnimatePresence>
              {filteredGyms.map((gym, index) => (
                <motion.div
                  key={gym.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.01 }}
                  onClick={() => handleGymClick(gym)}
                  className={`
                    bg-white rounded-xl p-4 shadow-sm hover:shadow-lg 
                    border-2 transition-all duration-300 cursor-pointer
                    ${selectedGym?.id === gym.id 
                      ? 'border-purple-500 shadow-purple-100' 
                      : 'border-transparent hover:border-purple-200'
                    }
                  `}
                >
                  <div className="flex items-start justify-between">
                    <div className="text-2xl">💪</div>
                    {gym.rating && (
                      <div className="flex items-center gap-0.5 text-xs text-yellow-500 bg-yellow-50 px-1.5 py-0.5 rounded-full">
                        <Star className="w-3 h-3 fill-yellow-400" />
                        {gym.rating}
                      </div>
                    )}
                  </div>
                  <h3 className="font-bold text-gray-800 mt-1.5 text-sm line-clamp-1">{gym.name}</h3>
                  <p className="text-xs text-gray-500 flex items-center gap-0.5 mt-0.5">
                    <MapPin className="w-3 h-3" /> {gym.suburb || 'Johannesburg'}
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5">{gym.gym_type || 'Gym'}</p>
                  {gym.amenities && gym.amenities.length > 0 && (
                    <div className="flex flex-wrap gap-0.5 mt-1.5">
                      {gym.amenities.slice(0, 2).map((amenity, i) => (
                        <span key={i} className="text-[10px] bg-gray-100 px-1.5 py-0.5 rounded-full text-gray-600">
                          {amenity.replace('_', ' ')}
                        </span>
                      ))}
                      {gym.amenities.length > 2 && (
                        <span className="text-[10px] text-gray-400">+{gym.amenities.length - 2}</span>
                      )}
                    </div>
                  )}
                  <div className="mt-2 text-[10px] text-purple-500 font-medium">
                    Tap to view details →
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}

        {filteredGyms.length === 0 && !loading && (
          <div className="text-center py-16">
            <div className="text-5xl mb-3">🔍</div>
            <h3 className="text-lg font-semibold text-gray-700">No gyms found</h3>
            <p className="text-gray-500 text-sm">Try adjusting your search or filters</p>
          </div>
        )}
      </main>

      {/* Gym Detail Modal */}
      <AnimatePresence>
        {showDetail && selectedGym && (
          <GymDetail gym={selectedGym} onClose={() => setShowDetail(false)} />
        )}
      </AnimatePresence>
    </div>
  )
}

export default App