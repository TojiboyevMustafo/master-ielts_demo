import { Route, Routes } from 'react-router-dom';
import { AdminAuthProvider } from '../../context/AdminAuth';
import AdminLayout from '../../layouts/AdminLayout';
import AdminLogin from './AdminLogin';
import Dashboard from './Dashboard';
import Applications from './Applications';
import ContentManager from './ContentManager';
import { CONFIGS } from './configs';

export default function AdminRoutes() {
  return (
    <AdminAuthProvider>
      <Routes>
        <Route path="login" element={<AdminLogin />} />
        <Route element={<AdminLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="applications" element={<Applications />} />
          {Object.entries(CONFIGS).map(([k, cfg]) => <Route key={k} path={k} element={<ContentManager key={k} cfg={cfg} />} />)}
        </Route>
      </Routes>
    </AdminAuthProvider>
  );
}
