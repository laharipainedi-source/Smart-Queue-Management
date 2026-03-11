import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AiOutlineBank, AiOutlinePlus, AiOutlineCar, AiOutlineFileProtect } from 'react-icons/ai';
import { FaHospitalAlt, FaPassport } from 'react-icons/fa';
import api from '../../services/api';
import Loader from '../Common/Loader';
import { useAuth } from '../Auth/AuthContext';

const getIcon = (iconName) => {
  switch (iconName) {
    case 'bank': return <AiOutlineBank className="w-12 h-12 text-blue-500" />;
    case 'hospital': return <FaHospitalAlt className="w-12 h-12 text-red-500" />;
    case 'passport': return <FaPassport className="w-12 h-12 text-green-500" />;
    case 'loan': return <AiOutlinePlus className="w-12 h-12 text-yellow-500" />;
    case 'government': return <AiOutlineFileProtect className="w-12 h-12 text-purple-500" />;
    case 'public_service': return <AiOutlineCar className="w-12 h-12 text-indigo-500" />;
    default: return <AiOutlineBank className="w-12 h-12 text-gray-500" />;
  }
};

const ServiceSelection = () => {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    const fetchServices = async () => {
      try {
        const response = await api.get('/services/');
        setServices(response.data);
      } catch (error) {
        console.error('Error fetching services:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchServices();
  }, []);

  const filteredServices = services.filter(service => 
    service.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    service.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSelectService = (id) => {
    navigate(`/institutions?service_id=${id}`);
  };

  if (loading) return <Loader />;

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-extrabold text-gray-900 sm:text-5xl gradient-text">
            What service do you need today?
          </h1>
          <p className="mt-4 text-xl text-gray-500">
            Select a category to find nearby queuing options and save your time.
          </p>
        </div>

        <div className="max-w-xl mx-auto mb-10">
          <input
            type="text"
            className="w-full px-5 py-4 rounded-full border border-gray-300 shadow-sm focus:ring-primary-500 focus:border-primary-500 text-lg transition-shadow hover:shadow-md"
            placeholder="Search for a service..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredServices.map((service, index) => (
            <motion.div
              key={service.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              onClick={() => handleSelectService(service.id)}
              className="bg-white overflow-hidden shadow rounded-xl hover-card p-6 flex flex-col items-center text-center border border-gray-100"
            >
              <div className="p-4 bg-gray-50 rounded-full mb-4">
                {getIcon(service.icon)}
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">{service.name}</h3>
              <p className="text-gray-500 text-sm line-clamp-2">{service.description}</p>
            </motion.div>
          ))}
        </div>
        
        {filteredServices.length === 0 && (
          <div className="text-center text-gray-500 mt-10">
            No services found matching your search.
          </div>
        )}
      </div>
    </div>
  );
};

export default ServiceSelection;
