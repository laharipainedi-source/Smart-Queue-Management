import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './components/Auth/Login';
import Register from './components/Auth/Register';
import { AuthProvider } from './components/Auth/AuthContext';
import ProtectedRoute from './components/Common/ProtectedRoute';
import ServiceSelection from './components/Services/ServiceSelection';
import InstitutionList from './components/Institutions/InstitutionList';
import SlotSelection from './components/Booking/SlotSelection';
import TokenDisplay from './components/Booking/TokenDisplay';
import UserDashboard from './components/Dashboard/UserDashboard';
import { Toaster } from 'react-hot-toast';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster position="top-right" />
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          {/* Default redirect based on auth happens inside ProtectedRoute but here we can just map Root to dashboard authly */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />

          {/* Protected User Routes */}
          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<UserDashboard />} />
            <Route path="/services" element={<ServiceSelection />} />
            <Route path="/institutions" element={<InstitutionList />} />
            <Route path="/book" element={<SlotSelection />} />
            <Route path="/token" element={<TokenDisplay />} />
            
            {/* Admin Routes (Mocked route placeholder) */}
            <Route element={<ProtectedRoute adminOnly={true} />}>
                <Route path="/admin" element={<div className="p-10 text-center text-3xl font-bold">Admin Dashboard Coming Soon</div>} />
            </Route>
          </Route>
          
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
