import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { LanguageProvider } from './context/language.jsx'
import { AuthProvider } from './context/auth.jsx'
import MainLayout from './layouts/main-layout.jsx'
import Home from './pages/home.jsx'
import About from './pages/about.jsx'
import Manufacturers from './pages/manufacturers.jsx'
import ManufacturerProfile from './pages/manufacturer-profile.jsx'
import Products from './pages/products.jsx'
import ProductDetail from './pages/product-detail.jsx'
import Rfq from './pages/rfq.jsx'
import Investment from './pages/investment.jsx'
import Sheds from './pages/sheds.jsx'
import Contact from './pages/contact.jsx'
import Login from './pages/login.jsx'
import Dashboard from './pages/dashboard.jsx'
import FactorySite from './pages/factory/factory-site.jsx'
import Suppliers from './pages/suppliers.jsx'
import SupplierProfile from './pages/supplier-profile.jsx'
import EmptyState from './components/empty-state.jsx'

function NotFound() {
  return (
    <main className="container content-page">
      <EmptyState title="Page not found" text="The page you’re looking for doesn’t exist." />
      <Link to="/" className="text-link">Return home <ArrowRight size={15} /></Link>
    </main>
  )
}

export default function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/factory/:slug" element={<FactorySite />} />
            <Route element={<MainLayout />}>
              <Route path="/" element={<Home />} />
              <Route path="/about" element={<About />} />
              <Route path="/manufacturers" element={<Manufacturers />} />
              <Route path="/manufacturers/:id" element={<ManufacturerProfile />} />
              <Route path="/suppliers" element={<Suppliers />} />
              <Route path="/suppliers/:id" element={<SupplierProfile />} />
              <Route path="/products" element={<Products />} />
              <Route path="/products/:id" element={<ProductDetail />} />
              <Route path="/rfq" element={<Rfq />} />
              <Route path="/investment" element={<Investment />} />
              <Route path="/sheds" element={<Sheds />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/login" element={<Login />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/quote" element={<Navigate to="/rfq" replace />} />
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </LanguageProvider>
  )
}
