import { type ReactNode, type JSX } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

import Login from './pages/login';
import Dashboard from './pages/dashboard';
import Customerspage from './pages/customers/customerspage';
import SupplierPage from './pages/supplier/supplierpage';
import ProductsPage from './pages/products/productspage';

import MainLayout from './layout/mainlayout';

import BillingHistoryPage from './pages/salesinvoices/billinghistorypage';
import CreateInvoicePage from './pages/salesinvoices/createinvoicepage';
import ViewInvoicePage from './pages/salesinvoices/viewinvoicepage';
import EditInvoicePage from './pages/salesinvoices/editinvoicepage';
import PrintInvoicePage from './pages/salesinvoices/printinvoicepage';


import ViewPurchaseInvoicePage from './pages/purchaseinvoices/ViewPurchaseInvoices';
import EditPurchaseInvoicePage from './pages/purchaseinvoices/EditPurchaseInvoice';
import PrintPurchaseInvoicePage from './pages/purchaseinvoices/printpurchaseinvoice';
import PurchaseHistoryPage from './pages/purchaseinvoices/purchasehistorypage';
import CreatePurchaseInvoicePage from './pages/purchaseinvoices/createpurchaseinvoicepage';
import CustomerLedgerPage from './pages/customer-ledger/customerledgerpage';
import SupplierLedgerPage from './pages/supplier-ledger/supplierledgerpage';
import ExpensesPage from './pages/expense/expensepage';

function ProtectedRoute({ children }: { children: ReactNode }): JSX.Element {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<Login />} />

          {/* Print pages - deliberately OUTSIDE MainLayout, so no sidebar renders at all */}
          <Route
            path="/sales-invoices/print/:id"
            element={
              <ProtectedRoute>
                <PrintInvoicePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/purchase-invoices/print/:id"
            element={
              <ProtectedRoute>
                <PrintPurchaseInvoicePage />
              </ProtectedRoute>
            }
          />

          {/* Main application - everything here gets the sidebar via MainLayout */}
          <Route
            element={
              <ProtectedRoute>
                <MainLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/customers" element={<Customerspage />} />
            <Route path="/customer-ledger" element={<CustomerLedgerPage />} />
            <Route path="/suppliers" element={<SupplierPage />} />
            <Route path="/supplier-ledger" element={<SupplierLedgerPage />} />
            <Route path="/products" element={<ProductsPage />} />
            <Route path="/expenses" element={<ExpensesPage />} />

            {/* Sales Invoice */}
            <Route path="/sales-invoices" element={<BillingHistoryPage />} />
            <Route path="/sales-invoices/create" element={<CreateInvoicePage />} />
            <Route path="/sales-invoices/:id" element={<ViewInvoicePage />} />
            <Route path="/sales-invoices/edit/:id" element={<EditInvoicePage />} />

            {/* Purchase Invoice */}
            <Route path="/purchase-invoices" element={<PurchaseHistoryPage />} />
            <Route path="/purchase-invoices/create" element={<CreatePurchaseInvoicePage />} />
            <Route path="/purchase-invoices/:id" element={<ViewPurchaseInvoicePage />} />
            <Route path="/purchase-invoices/edit/:id" element={<EditPurchaseInvoicePage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}