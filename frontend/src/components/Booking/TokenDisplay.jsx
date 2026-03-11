import React, { useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaDownload, FaShareAlt, FaCalendarPlus, FaArrowLeft } from 'react-icons/fa';

const TokenDisplay = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const tokenData = location.state?.tokenData;

  useEffect(() => {
    if (!tokenData) {
      navigate('/services');
    }
  }, [tokenData, navigate]);

  if (!tokenData) return null;

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8 flex justify-center items-center">
      <div className="max-w-md w-full">
        
        <Link to="/dashboard" className="inline-flex items-center text-sm font-medium text-gray-500 hover:text-gray-900 mb-6 transition-colors">
          <FaArrowLeft className="mr-2" /> Back to Dashboard
        </Link>
        
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5, type: 'spring' }}
          className="bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100 print:shadow-none print:border-black"
        >
          {/* Header */}
          <div className="bg-primary-600 text-white p-6 text-center print:bg-white print:text-black print:border-b-2">
            <h2 className="text-sm font-medium uppercase tracking-wider opacity-90">Digital Token</h2>
            <div className="mt-2 text-4xl font-extrabold tracking-tight">
              {tokenData.token_number.split('-').pop()}
            </div>
            <p className="mt-2 text-primary-100 text-sm">{tokenData.token_number}</p>
          </div>

          {/* User & Booking Info */}
          <div className="p-6">
            <div className="flex justify-between items-start mb-6">
              <div>
                <p className="text-sm text-gray-500 font-medium font-sans">Service</p>
                <p className="font-bold text-gray-900 mt-1">{tokenData.service_name}</p>
              </div>
              <div className="text-right">
                <span className="inline-flex py-1 px-3 rounded-full text-xs font-bold bg-green-100 text-green-800 border border-green-200">
                  Confirmed
                </span>
              </div>
            </div>

            <div className="mb-6">
              <p className="text-sm text-gray-500 font-medium">Institution</p>
              <p className="font-semibold text-gray-800 mt-1">{tokenData.institution_name}</p>
            </div>

            <div className="grid grid-cols-2 gap-4 bg-gray-50 p-4 rounded-xl border border-gray-100">
              <div>
                <p className="text-xs text-gray-500 font-medium">Date</p>
                <p className="font-bold text-gray-900 mt-1">{tokenData.appointment_date}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 font-medium">Time</p>
                <p className="font-bold text-gray-900 mt-1">{tokenData.appointment_time}</p>
              </div>
            </div>

            {/* QR and AI Wait Time */}
            <div className="mt-8 flex flex-col items-center">
              <div className="bg-white p-3 rounded-2xl shadow-sm border border-gray-200">
                 <img src={tokenData.qr_code} alt="QR Code" className="w-40 h-40" />
              </div>
              <p className="text-xs text-gray-400 mt-3 text-center">Scan at institution kiosk for check-in</p>
              
              <div className="mt-6 w-full p-4 rounded-xl bg-gradient-to-r from-blue-50 to-indigo-50 border border-indigo-100 flex items-center justify-between">
                <div>
                  <p className="text-xs text-indigo-600 font-bold uppercase tracking-wider">Estimated Wait</p>
                  <p className="text-xl font-extrabold text-indigo-900 mt-1">{tokenData.predicted_wait_minutes} mins</p>
                </div>
                <div className="h-10 w-10 bg-indigo-100 rounded-full flex items-center justify-center flex-shrink-0">
                   🤖
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Action Buttons */}
        <div className="mt-6 grid grid-cols-3 gap-3 print:hidden">
          <button className="flex flex-col items-center justify-center p-3 text-gray-600 bg-white hover:bg-gray-50 hover:text-primary-600 rounded-xl shadow-sm border border-gray-200 transition-colors" onClick={() => window.print()}>
            <FaDownload className="text-lg mb-1" />
            <span className="text-xs font-medium">Download</span>
          </button>
          <button className="flex flex-col items-center justify-center p-3 text-gray-600 bg-white hover:bg-gray-50 hover:text-green-600 rounded-xl shadow-sm border border-gray-200 transition-colors">
            <FaShareAlt className="text-lg mb-1" />
            <span className="text-xs font-medium">Share</span>
          </button>
          <button className="flex flex-col items-center justify-center p-3 text-gray-600 bg-white hover:bg-gray-50 hover:text-blue-600 rounded-xl shadow-sm border border-gray-200 transition-colors">
            <FaCalendarPlus className="text-lg mb-1" />
            <span className="text-xs font-medium">Calendar</span>
          </button>
        </div>
        
      </div>
    </div>
  );
};

export default TokenDisplay;
