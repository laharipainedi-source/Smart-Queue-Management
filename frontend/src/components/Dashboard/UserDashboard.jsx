import React, { useState, useEffect } from 'react';
import { useAuth } from '../Auth/AuthContext';
import { motion } from 'framer-motion';
import { FaTicketAlt, FaHistory, FaCheckCircle, FaTimesCircle, FaSignOutAlt } from 'react-icons/fa';
import api from '../../services/api';
import Loader from '../Common/Loader';
import { useNavigate } from 'react-router-dom';

const UserDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // In a real app, there would be an endpoint to get user's bookings.
    // Making a mock representation here until the backend supports getting me+bookings
    setTimeout(() => {
      setBookings([
          {
            id: 1,
            token_number: "SVC001-INST001-20260311-0042",
            service_name: "Banking Services",
            institution_name: "State Bank of India - MG Road",
            appointment_date: "2026-03-11",
            appointment_time: "10:30:00",
            status: "confirmed",
            predicted_wait_minutes: 15
          }
      ]);
      setLoading(false);
    }, 1000);
      
  }, []);

  const handleLogout = () => {
      logout();
      navigate('/login');
  }

  if (loading) return <Loader />;

  const upcoming = bookings.filter(b => b.status === 'confirmed');
  const past = bookings.filter(b => b.status !== 'confirmed');

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        
        {/* Header */}
        <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 mb-8 flex flex-col md:flex-row justify-between items-center">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900">Welcome, {user?.name.split(' ')[0]} 👋</h1>
            <p className="text-gray-500 mt-2">Manage your smart queue bookings and save time.</p>
          </div>
          <div className="mt-6 md:mt-0 flex gap-4">
            <button 
                onClick={() => navigate('/services')}
                className="bg-primary-600 hover:bg-primary-700 text-white px-6 py-3 rounded-xl font-medium shadow-md transition-colors"
            >
              New Booking
            </button>
            <button onClick={handleLogout} className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-6 py-3 rounded-xl font-medium transition-colors flex items-center">
                <FaSignOutAlt className="mr-2" /> Logout
            </button>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center">
                <div className="p-4 bg-blue-50 text-blue-600 rounded-xl mr-4"><FaTicketAlt size={24} /></div>
                <div><p className="text-gray-500 text-sm font-medium">Total Bookings</p><p className="text-2xl font-bold">{bookings.length}</p></div>
            </div>
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center">
                <div className="p-4 bg-green-50 text-green-600 rounded-xl mr-4"><FaCheckCircle size={24} /></div>
                <div><p className="text-gray-500 text-sm font-medium">Completed</p><p className="text-2xl font-bold">{past.filter(b=>b.status==='completed').length}</p></div>
            </div>
             <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center">
                <div className="p-4 bg-yellow-50 text-yellow-600 rounded-xl mr-4"><FaHistory size={24} /></div>
                <div><p className="text-gray-500 text-sm font-medium">Upcoming</p><p className="text-2xl font-bold">{upcoming.length}</p></div>
            </div>
             <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center">
                <div className="p-4 bg-red-50 text-red-600 rounded-xl mr-4"><FaTimesCircle size={24} /></div>
                <div><p className="text-gray-500 text-sm font-medium">Cancelled</p><p className="text-2xl font-bold">{past.filter(b=>b.status==='cancelled').length}</p></div>
            </div>
        </div>

        {/* Upcoming Bookings */}
        <h2 className="text-xl font-bold text-gray-900 mb-4 mt-10">Upcoming Appointments</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {upcoming.length === 0 ? (
                <div className="col-span-full bg-white p-8 rounded-2xl border border-dashed border-gray-300 text-center text-gray-500">
                    No upcoming appointments.
                </div>
            ) : upcoming.map(booking => (
                <motion.div key={booking.id} whileHover={{y:-5}} className="bg-white rounded-2xl p-6 shadow-md border border-gray-100 flex flex-col justify-between">
                    <div>
                        <div className="flex justify-between items-start mb-4">
                            <span className="bg-green-100 text-green-800 text-xs font-bold px-3 py-1 rounded-full uppercase">Confirmed</span>
                            <span className="text-primary-600 font-extrabold">{booking.token_number.split('-').pop()}</span>
                        </div>
                        <h3 className="font-bold text-lg text-gray-900">{booking.service_name}</h3>
                        <p className="text-gray-600">{booking.institution_name}</p>
                    </div>
                    
                    <div className="mt-6 pt-6 border-t border-gray-100 grid grid-cols-2 gap-4">
                         <div>
                            <p className="text-xs text-gray-500 uppercase font-semibold">Date</p>
                            <p className="font-bold">{booking.appointment_date}</p>
                        </div>
                         <div>
                            <p className="text-xs text-gray-500 uppercase font-semibold">Time</p>
                            <p className="font-bold">{booking.appointment_time.substring(0,5)}</p>
                        </div>
                    </div>
                </motion.div>
            ))}
        </div>

      </div>
    </div>
  );
};

export default UserDashboard;
