import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { addDays, format } from 'date-fns';
import { motion } from 'framer-motion';
import { FaCalendarAlt, FaRobot } from 'react-icons/fa';
import api from '../../services/api';
import Loader from '../Common/Loader';
import { toast } from 'react-hot-toast';

const SlotSelection = () => {
  const [searchParams] = useSearchParams();
  const institutionId = searchParams.get('institution_id');
  const serviceId = searchParams.get('service_id');
  const navigate = useNavigate();

  const [selectedDate, setSelectedDate] = useState(new Date());
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [bookingLoading, setBookingLoading] = useState(false);

  // Generate next 7 days
  const dates = Array.from({ length: 7 }).map((_, i) => addDays(new Date(), i));

  useEffect(() => {
    const fetchSlots = async () => {
      try {
        setLoading(true);
        const formattedDate = format(selectedDate, 'yyyy-MM-dd');
        const response = await api.get(`/bookings/slots?institution_id=${institutionId}&service_id=${serviceId}&slot_date=${formattedDate}`);
        setSlots(response.data);
      } catch (error) {
        console.error('Error fetching slots', error);
      } finally {
        setLoading(false);
      }
    };
    
    if (institutionId && serviceId) {
      fetchSlots();
      setSelectedSlot(null);
    }
  }, [institutionId, serviceId, selectedDate]);

  const getSlotColor = (recommendation) => {
    switch(recommendation) {
      case 'best': return 'bg-green-50 border-green-500 hover:bg-green-100 text-green-800';
      case 'good': return 'bg-blue-50 border-blue-500 hover:bg-blue-100 text-blue-800';
      case 'busy': return 'bg-yellow-50 border-yellow-500 hover:bg-yellow-100 text-yellow-800';
      case 'peak': return 'bg-red-50 border-red-500 hover:bg-red-100 text-red-800';
      default: return 'bg-gray-50 border-gray-300 hover:bg-gray-100 text-gray-800';
    }
  };

  const bestSlot = slots.find(s => s.recommendation === 'best');

  const handleConfirm = async () => {
    if (!selectedSlot) return;
    
    setBookingLoading(true);
    try {
      const response = await api.post('/bookings/create', {
        institution_id: parseInt(institutionId),
        service_id: parseInt(serviceId),
        slot_id: selectedSlot.id,
        booking_date: format(selectedDate, 'yyyy-MM-dd')
      });
      
      toast.success('Booking Confirmed!');
      // Navigate to token display, passing state
      navigate('/token', { state: { tokenData: response.data } });
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Booking failed');
      setBookingLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-extrabold text-gray-900 mb-8 flex items-center">
          <FaCalendarAlt className="mr-3 text-primary-600" /> 
          Select Date & Time
        </h1>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden mb-8">
          <div className="p-6 border-b border-gray-100 bg-gray-50/50">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Choose a Date</h3>
            <div className="flex gap-4 overflow-x-auto pb-4 hide-scrollbar">
              {dates.map((date, i) => {
                const isSelected = format(date, 'yyyy-MM-dd') === format(selectedDate, 'yyyy-MM-dd');
                return (
                  <button
                    key={i}
                    onClick={() => setSelectedDate(date)}
                    className={`flex flex-col items-center justify-center p-4 rounded-xl min-w-[80px] transition-all border ${
                      isSelected 
                        ? 'bg-primary-600 border-primary-600 text-white shadow-md' 
                        : 'bg-white border-gray-200 text-gray-600 hover:border-primary-300 hover:bg-primary-50'
                    }`}
                  >
                    <span className="text-xs font-semibold uppercase">{format(date, 'EEE')}</span>
                    <span className="text-2xl font-bold mt-1">{format(date, 'dd')}</span>
                    <span className="text-xs mt-1">{format(date, 'MMM')}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Available Time Slots</h3>
            
            {loading ? (
              <div className="py-12 flex justify-center"><Loader /></div>
            ) : slots.length === 0 ? (
              <div className="text-center py-10 bg-gray-50 rounded-lg border border-gray-200 border-dashed">
                <p className="text-gray-500">No time slots available for this date.</p>
              </div>
            ) : (
              <>
                {bestSlot && (
                  <div className="mb-6 bg-green-50 border border-green-200 rounded-lg p-4 flex items-start">
                    <FaRobot className="text-green-600 text-xl mt-1 mr-3 flex-shrink-0" />
                    <div>
                      <h4 className="text-sm font-semibold text-green-900">AI Recommendation</h4>
                      <p className="text-sm text-green-700 mt-1">
                        We recommend booking around <strong>{bestSlot.start_time.substring(0,5)}</strong>. 
                        It has the shortest predicted wait time ({bestSlot.predicted_wait_minutes} mins).
                      </p>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                  {slots.map((slot) => {
                    const availableCapacity = slot.max_capacity - slot.booked_count;
                    const isFull = availableCapacity <= 0;
                    const isSelected = selectedSlot?.id === slot.id;
                    
                    return (
                      <button
                        key={slot.id}
                        disabled={isFull}
                        onClick={() => setSelectedSlot(slot)}
                        className={`relative rounded-xl border p-4 text-left transition-all ${
                          isFull 
                            ? 'opacity-50 cursor-not-allowed border-gray-200 bg-gray-50' 
                            : isSelected 
                              ? `ring-2 ring-offset-2 shadow-md ${getSlotColor(slot.recommendation).split(' ')[1]}`
                              : getSlotColor(slot.recommendation)
                        } ${isSelected ? 'scale-105' : ''}`}
                      >
                        {isSelected && (
                          <span className="absolute -top-2 -right-2 bg-primary-600 text-white w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shadow-sm">✓</span>
                        )}
                        <div className="font-bold text-lg mb-1">{slot.start_time.substring(0, 5)}</div>
                        <div className="text-xs font-medium mb-2 opacity-80">
                          Wait: {slot.predicted_wait_minutes}m
                        </div>
                        <div className="mt-2 text-xs font-semibold px-2 py-1 rounded bg-white/50 inline-block border border-black/5">
                          {isFull ? 'Full' : `${availableCapacity} left`}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        </div>

        {selectedSlot && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white p-6 rounded-2xl shadow-lg border border-primary-100 flex flex-col sm:flex-row justify-between items-center gap-6"
          >
            <div>
              <p className="text-sm text-gray-500 font-medium">Selected Slot</p>
              <p className="text-xl font-bold text-gray-900 mt-1">
                {format(selectedDate, 'MMMM d, yyyy')} | {selectedSlot.start_time.substring(0, 5)}
              </p>
              <p className="text-sm mt-1 text-primary-700 font-medium">Est. Wait: {selectedSlot.predicted_wait_minutes} minutes</p>
            </div>
            
            <button
              onClick={handleConfirm}
              disabled={bookingLoading}
              className="w-full sm:w-auto px-8 py-4 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-xl shadow-md transition-colors disabled:opacity-70"
            >
              {bookingLoading ? 'Confirming...' : 'Confirm Booking'}
            </button>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default SlotSelection;
