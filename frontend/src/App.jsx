import { Navigate, Route, Routes } from 'react-router-dom'
import { Layout, LoadingState } from './components/ui'
import { homeFor, useAuth } from './auth'
import Login from './pages/Login'
import {
  StudentDashboard,
  NewRequest,
  MyRequests,
  StudentRequestDetail,
  TrackRequest,
  StudentProfile,
} from './pages/Student'
import StaffDashboard from './pages/StaffDashboard'
import StaffRequest from './pages/StaffRequest'
import TriageQueue from './pages/TriageQueue'
import { Clusters, ClusterDetail } from './pages/Clusters'
import Escalations from './pages/Escalations'
import DeanDashboard from './pages/Dean'
import Admin from './pages/Admin'

const STAFF = ['TRIAGE_AGENT', 'DEPARTMENT_STAFF', 'DEAN', 'ADMIN']

// UI-level guard. The backend independently enforces every rule; this only avoids showing dead ends.
function Guard({ roles, children }) {
  const { user, ready } = useAuth()
  if (!ready) return <LoadingState label="Checking session…" />
  if (!user) return <Navigate to="/login" replace />
  if (roles && !roles.includes(user.role)) return <Navigate to={homeFor(user.role)} replace />
  return <Layout>{children}</Layout>
}

export default function App() {
  const { user, ready } = useAuth()
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Login register />} />

      {/* Student Portal */}
      <Route path="/student/dashboard" element={<Guard roles={['STUDENT']}><StudentDashboard /></Guard>} />
      <Route path="/student/new-request" element={<Guard roles={['STUDENT']}><NewRequest /></Guard>} />
      <Route path="/student/requests" element={<Guard roles={['STUDENT']}><MyRequests /></Guard>} />
      <Route path="/student/requests/:id" element={<Guard roles={['STUDENT']}><StudentRequestDetail /></Guard>} />
      <Route path="/student/track" element={<Guard roles={['STUDENT']}><TrackRequest /></Guard>} />
      <Route path="/student/profile" element={<Guard roles={['STUDENT']}><StudentProfile /></Guard>} />

      {/* Staff & Triage */}
      <Route path="/staff/dashboard" element={<Guard roles={['TRIAGE_AGENT', 'DEPARTMENT_STAFF', 'ADMIN']}><StaffDashboard mode="dashboard" /></Guard>} />
      <Route path="/staff/incoming" element={<Guard roles={['TRIAGE_AGENT', 'DEPARTMENT_STAFF', 'ADMIN']}><StaffDashboard mode="incoming" /></Guard>} />
      <Route path="/staff/assigned" element={<Guard roles={['DEPARTMENT_STAFF', 'ADMIN']}><StaffDashboard mode="assigned" /></Guard>} />
      <Route path="/staff/requests/:id" element={<Guard roles={STAFF}><StaffRequest /></Guard>} />
      <Route path="/staff/triage" element={<Guard roles={['TRIAGE_AGENT', 'ADMIN']}><TriageQueue /></Guard>} />
      <Route path="/staff/clusters" element={<Guard roles={STAFF}><Clusters /></Guard>} />
      <Route path="/staff/clusters/:id" element={<Guard roles={STAFF}><ClusterDetail /></Guard>} />
      <Route path="/staff/escalations" element={<Guard roles={STAFF}><Escalations /></Guard>} />

      {/* Dean */}
      <Route path="/dean/dashboard" element={<Guard roles={['DEAN', 'ADMIN']}><DeanDashboard /></Guard>} />

      {/* Admin */}
      <Route path="/admin" element={<Guard roles={['ADMIN']}><Admin initialTab="overview" /></Guard>} />
      <Route path="/admin/departments" element={<Guard roles={['ADMIN']}><Admin initialTab="departments" /></Guard>} />
      <Route path="/admin/staff" element={<Guard roles={['ADMIN']}><Admin initialTab="staff" /></Guard>} />
      <Route path="/admin/analytics" element={<Guard roles={['ADMIN']}><Admin initialTab="analytics" /></Guard>} />

      <Route path="*" element={!ready ? null : <Navigate to={user ? homeFor(user.role) : '/login'} replace />} />
    </Routes>
  )
}
