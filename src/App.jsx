import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { LuminaProvider, useLumina } from './context/LuminaContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import ResidentsList from './pages/ResidentList';
import ResidentProfile from './pages/ResidentProfile';
import ResidentForm from './pages/ResidentForm';
import Medications from './pages/Medications';
import Occurrences from './pages/Occurrences';
import Agenda from './pages/Agenda';

const PrivateRoute = ({ children }) => {
  const { usuario } = useLumina();
  return usuario ? children : <Navigate to="/" replace />;
};

function App() {
  return (
    <LuminaProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/esqueci-senha" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />

          <Route
            element={
              <PrivateRoute>
                <Layout />
              </PrivateRoute>
            }
          >
            <Route path="/residentes" element={<ResidentsList />} />
            <Route path="/residentes/novo" element={<ResidentForm />} />
            <Route path="/residentes/:id" element={<ResidentProfile />} />
            <Route path="/residentes/:id/editar" element={<ResidentForm />} />
            <Route path="/medicacoes" element={<Medications />} />
            <Route path="/plantao" element={<Occurrences />} />
            <Route path="/agenda" element={<Agenda />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </LuminaProvider>
  );
}

export default App;