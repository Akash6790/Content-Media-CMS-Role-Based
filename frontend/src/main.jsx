// frontend/src/main.jsx
import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import './index.css';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import AdminPanel from './pages/AdminPanel';
import EditPost from './pages/EditPost';
import { getToken } from './utils/auth';

function Protected({children, adminOnly=false}) {
  const token = getToken();
  const user = token ? JSON.parse(localStorage.getItem('user')) : null;
  if (!token) return <Navigate to="/login" />;
  if (adminOnly && user?.role !== 'admin') return <Navigate to="/" />;
  return children;
}

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Protected><Dashboard/></Protected>} />
        <Route path="/admin" element={<Protected adminOnly={true}><AdminPanel/></Protected>} />
        <Route path="/posts/:id/edit" element={<Protected><EditPost/></Protected>} />
        <Route path="/login" element={<Login/>} />
        <Route path="/register" element={<Register/>} />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>
);
