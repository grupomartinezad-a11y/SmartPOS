import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { POSProvider } from './contexts/POSContext';
import { CompanyProvider } from './contexts/CompanyContext';
import { ProductProvider } from './contexts/ProductContext';
import { SaleProvider } from './contexts/SaleContext';
import { UserProvider } from './contexts/UserContext';
import { LayoutProvider, useLayout } from './contexts/LayoutContext';
import { LoginForm } from './components/auth/LoginForm';
import { UpdatePasswordForm } from './components/auth/UpdatePasswordForm';
import { Sidebar } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';
import { DashboardOverview } from './components/dashboard/DashboardOverview';
import { EnhancedPOSInterface } from './components/pos/EnhancedPOSInterface';
import { StoreManagement } from './components/stores/StoreManagement';
import { InventoryManagement } from './components/inventory/InventoryManagement';
import { ReportsPage } from './components/reports/ReportsPage';
import { SalesList } from './components/sales/SalesList';
import { UserManagement } from './components/users/UserManagement';

const AppLayout: React.FC = () => {
  const { isSidebarOpen, setSidebarOpen } = useLayout();
  return (
    <div className="min-h-screen bg-gray-900 flex">
      <Sidebar />
      {isSidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          aria-hidden="true"
        ></div>
      )}
      <div className="flex-1 lg:ml-64 flex flex-col">
        <Header />
        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

const ProtectedRoutes: React.FC = () => {
  const { session, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-white">Loading Application...</div>
      </div>
    );
  }

  if (!session) {
    return <Navigate to="/login" replace />;
  }

  return <AppLayout />;
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginForm />} />
          <Route path="/update-password" element={<UpdatePasswordForm />} />
          <Route element={
            <CompanyProvider>
              <ProductProvider>
                <SaleProvider>
                  <UserProvider>
                    <POSProvider>
                      <LayoutProvider>
                        <ProtectedRoutes />
                      </LayoutProvider>
                    </POSProvider>
                  </UserProvider>
                </SaleProvider>
              </ProductProvider>
            </CompanyProvider>
          }>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<DashboardOverview />} />
            <Route path="/pos" element={<EnhancedPOSInterface />} />
            <Route path="/stores" element={<StoreManagement />} />
            <Route path="/products" element={<InventoryManagement />} />
            <Route path="/sales" element={<SalesList />} />
            <Route path="/reports" element={<ReportsPage />} />
            <Route path="/users" element={<UserManagement />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;
