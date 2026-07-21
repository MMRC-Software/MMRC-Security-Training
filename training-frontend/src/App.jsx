import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Login from './pages/auth/Login';
import Layout from './components/layout/Layout';
import Dashboard from './pages/Dashboard';

// ... (Keep existing imports for Dept Head, Nominator, Trainer, Safety)
import ManageUsers from './pages/departmentHead/ManageUsers';
import Approvals from './pages/departmentHead/Approvals';
import Employees from './pages/departmentHead/Employees';
import NominateEmployees from './pages/nominator/NominateEmployees';
import MyNominations from './pages/nominator/MyNominations';
import CorrectionWindow from './pages/nominator/CorrectionWindow';
import Schedules from './pages/trainer/Schedules';
import MarkAttendance from './pages/trainer/MarkAttendance';
import PICMarks from './pages/safety/PICMarks';

// Security Pages
import IssueCards from './pages/security/IssueCards';
import SecurityCorrections from './pages/security/SecurityCorrections';
import DigitalCard from "./pages/public/DigitalCard.jsx";
import Renewals from "./pages/internalTrainer/Renewals.jsx";

function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <Routes>
                    <Route path="/login" element={<Login />} />
                    <Route path="/card/:coa" element={<DigitalCard />} />

                    <Route element={<Layout />}>
                        <Route path="/" element={<Dashboard />} />

                        {/* Department Head Routes */}
                        <Route path="/dept/nominators" element={<ManageUsers targetRole="Nominator" />} />
                        <Route path="/dept/trainers" element={<ManageUsers targetRole="Internal Trainer" />} />
                        <Route path="/dept/approvals" element={<Approvals />} />
                        <Route path="/dept/employees" element={<Employees />} />

                        {/* Nominator Routes */}
                        <Route path="/nominator/nominate" element={<NominateEmployees />} />
                        <Route path="/nominator/nominations" element={<MyNominations />} />
                        <Route path="/nominator/corrections" element={<CorrectionWindow />} />

                        {/* Trainer Routes */}
                        <Route path="/trainer/schedules" element={<Schedules />} />
                        <Route path="/trainer/attendance" element={<MarkAttendance />} />

                        {/* Safety Routes */}
                        <Route path="/safety/marks" element={<PICMarks />} />

                        {/* Security Routes */}
                        <Route path="/security/issue" element={<IssueCards />} />
                        <Route path="/security/corrections" element={<SecurityCorrections />} />

                        <Route path="*" element={<Navigate to="/" replace />} />

                        <Route path="/internal/renewals" element={<Renewals />} />
                    </Route>
                </Routes>
            </BrowserRouter>
        </AuthProvider>
    );
}

export default App;