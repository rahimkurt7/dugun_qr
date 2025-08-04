import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import QRCodeGenerator from './components/QRCodeGenerator';
import PhotoUpload from './components/PhotoUpload';
import AdminPanel from './components/AdminPanel';
import './App.css';

function App() {
  return (
    <Router>
      <div className="App">
        <Toaster position="top-right" />
        <Routes>
          <Route path="/" element={<QRCodeGenerator />} />
          <Route path="/upload/:eventId" element={<PhotoUpload />} />
          <Route path="/admin/:eventId" element={<AdminPanel />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App; 