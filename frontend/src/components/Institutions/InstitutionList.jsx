import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import useGeolocation from '../../hooks/useGeolocation';
import api from '../../services/api';
import Loader from '../Common/Loader';
import { motion } from 'framer-motion';
import { FaMapMarkerAlt, FaStar, FaClock, FaUsers } from 'react-icons/fa';

const InstitutionList = () => {
  const [searchParams] = useSearchParams();
  const serviceId = searchParams.get('service_id');
  const navigate = useNavigate();
  const location = useGeolocation();
  
  const [institutions, setInstitutions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [radius, setRadius] = useState(10);
  const [viewMode, setViewMode] = useState('list'); // 'list' or 'map'

  useEffect(() => {
    const fetchInstitutions = async () => {
      if (!location.latitude || !location.longitude) return;
      
      try {
        setLoading(true);
        const url = `/institutions/nearby?lat=${location.latitude}&lon=${location.longitude}&radius=${radius}${serviceId ? `&service_id=${serviceId}` : ''}`;
        const response = await api.get(url);
        setInstitutions(response.data);
      } catch (error) {
        console.error('Error fetching institutions:', error);
      } finally {
        setLoading(false);
      }
    };

    if (!location.loading && location.latitude) {
      fetchInstitutions();
    }
  }, [location.latitude, location.longitude, radius, serviceId, location.loading]);

  if (location.loading || (loading && !institutions.length)) return <Loader />;

  if (location.error) {
    return (
      <div className="text-center p-10">
        <h2 className="text-2xl text-red-600">Location Access Required</h2>
        <p className="mt-2 text-gray-600">{location.error}</p>
        <p className="mt-4 text-sm">Please enable location services or enter your city manually (mock fallback).</p>
      </div>
    );
  }

  const getWaitTimeColor = (minutes) => {
    if (minutes < 15) return 'text-green-600 bg-green-50 border-green-200';
    if (minutes < 30) return 'text-blue-600 bg-blue-50 border-blue-200';
    if (minutes < 60) return 'text-yellow-600 bg-yellow-50 border-yellow-200';
    return 'text-red-600 bg-red-50 border-red-200';
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Nearby Institutions</h1>
            <p className="text-gray-500 mt-1">Showing options within {radius} km</p>
          </div>
          
          <div className="flex items-center gap-4 bg-white p-2 rounded-lg shadow-sm border border-gray-200">
            <span className="text-sm text-gray-600 font-medium px-2">Distance: {radius}km</span>
            <input 
              type="range" 
              min="1" 
              max="50" 
              value={radius} 
              onChange={(e) => setRadius(e.target.value)}
              className="w-32 accent-primary-600"
            />
          </div>
        </div>

        {institutions.length === 0 ? (
          <div className="bg-white rounded-xl p-10 text-center shadow-sm">
            <h3 className="text-xl font-medium text-gray-800">No institutions found</h3>
            <p className="text-gray-500 mt-2">Try increasing your scan radius.</p>
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            {institutions.map((inst, index) => (
              <motion.div 
                key={inst.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow flex flex-col md:flex-row"
              >
                <div className="p-6 flex-1">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">{inst.name}</h3>
                      <p className="text-gray-500 text-sm flex items-center mt-1">
                        <FaMapMarkerAlt className="mr-1 text-gray-400" />
                        {inst.address}, {inst.city} ({inst.distance_km} km away)
                      </p>
                    </div>
                    <div className="flex items-center bg-yellow-50 text-yellow-700 px-2 py-1 rounded text-sm font-semibold border border-yellow-200">
                      <FaStar className="mr-1 text-yellow-500" /> {inst.rating}
                    </div>
                  </div>
                  
                  <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className={`p-3 rounded-lg border flex flex-col items-center justify-center text-center ${getWaitTimeColor(inst.estimated_wait_minutes)}`}>
                      <FaClock className="mb-1 text-lg" />
                      <span className="text-2xl font-bold">{inst.estimated_wait_minutes}</span>
                      <span className="text-xs font-medium uppercase tracking-wider">Wait (Mins)</span>
                    </div>
                    
                    <div className="p-3 rounded-lg bg-gray-50 border border-gray-200 flex flex-col items-center justify-center text-center">
                      <FaUsers className="mb-1 text-lg text-gray-500" />
                      <span className="text-2xl font-bold text-gray-800">{inst.current_queue_length}</span>
                      <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">In Queue</span>
                    </div>

                    <div className="p-3 rounded-lg bg-gray-50 border border-gray-200 flex flex-col items-center justify-center text-center md:col-span-2">
                       <span className="text-sm font-medium text-gray-600">Hours</span>
                       <span className="text-base font-semibold text-gray-800 mt-1">{inst.opening_time.substring(0,5)} - {inst.closing_time.substring(0,5)}</span>
                    </div>
                  </div>
                </div>
                
                <div className="bg-gray-50 p-6 md:w-64 border-t md:border-t-0 md:border-l border-gray-200 flex flex-col justify-center items-center h-full min-h-[160px]">
                  <p className="text-sm text-gray-600 mb-4 text-center">
                    {inst.available_slots_today} slots remaining today
                  </p>
                  <button 
                    onClick={() => navigate(`/book?institution_id=${inst.id}&service_id=${serviceId}`)}
                    className="w-full bg-primary-600 hover:bg-primary-700 text-white font-medium py-3 px-4 rounded-lg transition-colors shadow-sm"
                  >
                    Select Location
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default InstitutionList;
