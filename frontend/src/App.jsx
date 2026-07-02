import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import PrivateRoute from './components/common/PrivateRoute';
import Layout from './components/common/Layout';

import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';

import Departments from './pages/Departments';
import Nominators from './pages/Nominators';
import TrainingSchedules from './pages/TrainingSchedules';
import Nominate from './pages/Nominations';
import MyNominations from './pages/Nominations/MyNominations';
import Approval from './pages/Approval';
import Safety from './pages/Safety';
import Security from './pages/Security';
import Reports from './pages/Reports';
import Renewals from './pages/Renewals';
import MarkAttendancePage from './pages/Safety/MarkAttendancePage.jsx';
import PICMarksPage from './pages/Safety/PICMarksPage.jsx';
import HeadRenewals from "./pages/HeadRenewals/index.jsx";
import SecurityRenewals from "./pages/SecurityRenewals/index.jsx";
import InternalTrainers from "./pages/IntenralTrainers/index.jsx"; // new

function App() {
  return (
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />

            <Route path="/" element={
              <PrivateRoute>
                <Layout><Dashboard /></Layout>
              </PrivateRoute>
            } />

            <Route path="/departments" element={
              <PrivateRoute allowedRoles={['dept_head']}>
                <Layout><Departments /></Layout>
              </PrivateRoute>
            } />

            <Route path="/nominators" element={
              <PrivateRoute allowedRoles={['dept_head']}>
                <Layout><Nominators /></Layout>
              </PrivateRoute>
            } />

            <Route path="/renewals/head" element={
              <PrivateRoute allowedRoles={['dept_head']}>
                <Layout><HeadRenewals /></Layout>
              </PrivateRoute>
            } />
            <Route path="/renewals/security" element={
              <PrivateRoute allowedRoles={['security']}>
                <Layout><SecurityRenewals /></Layout>
              </PrivateRoute>
            } />

            <Route path="/training-schedules" element={
              <PrivateRoute allowedRoles={['trainer']}>
                <Layout><TrainingSchedules /></Layout>
              </PrivateRoute>
            } />

            <Route path="/nominate" element={
              <PrivateRoute allowedRoles={['nominator']}>
                <Layout><Nominate /></Layout>
              </PrivateRoute>
            } />

            <Route path="/my-nominations" element={
              <PrivateRoute allowedRoles={['nominator']}>
                <Layout><MyNominations /></Layout>
              </PrivateRoute>
            } />

            <Route path="/approve" element={
              <PrivateRoute allowedRoles={['dept_head']}>
                <Layout><Approval /></Layout>
              </PrivateRoute>
            } />

            <Route path="/safety" element={
              <PrivateRoute allowedRoles={['safety']}>
                <Layout><Safety /></Layout>
              </PrivateRoute>
            } />

            <Route path="/safety/attendance" element={
              <PrivateRoute allowedRoles={['safety']}>
                <Layout><MarkAttendancePage /></Layout>
              </PrivateRoute>
            } />

            <Route path="/safety/pic-marks" element={
              <PrivateRoute allowedRoles={['safety']}>
                <Layout><PICMarksPage /></Layout>
              </PrivateRoute>
            } />

            <Route path="/security" element={
              <PrivateRoute allowedRoles={['security']}>
                <Layout><Security /></Layout>
              </PrivateRoute>
            } />

            <Route path="/reports" element={
              <PrivateRoute allowedRoles={['dept_head', 'nominator']}>
                <Layout><Reports /></Layout>
              </PrivateRoute>
            } />

            <Route path="/renewals" element={
              <PrivateRoute allowedRoles={['internal_trainer']}>
                <Layout><Renewals /></Layout>
              </PrivateRoute>
            } />

            <Route path="/internal-trainers" element={
              <PrivateRoute allowedRoles={['dept_head']}>
                <Layout><InternalTrainers /></Layout>
              </PrivateRoute>
            } />

            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
  );
}

export default App;