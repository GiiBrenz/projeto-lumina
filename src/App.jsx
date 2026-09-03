import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Login from './pages/Login';
import ResidentProfile from './pages/ResidentProfile';
import Medications from './pages/Medications';
import Occurrences from './pages/Occurrences';
import Agenda from './pages/Agenda';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        
        <Route element={<Layout />}>
          <Route path="/residentes" element={<ResidentProfile />} />
          <Route path="/medicacoes" element={<Medications />} />
          <Route path="/plantao" element={<Occurrences />} />
          <Route path="/agenda" element={<Agenda />} />
        </Route>

        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;