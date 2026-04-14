import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Print from './pages/Print';
import Orders from './pages/Orders';
import Contact from './pages/Contact';
import Login from './pages/Login';
import Signup from './pages/Signup';
import PrivateRoute from './components/PrivateRoute';

// Admin Imports
import AdminLayout from './components/AdminLayout';
import AdminDashboard from './pages/AdminDashboard';
import AdminOrders from './pages/AdminOrders';
import AdminUploads from './pages/AdminUploads';

// Firebase Auth
import { auth } from './firebase';
import { onAuthStateChanged } from 'firebase/auth';

const ProtectedAdminRoute = ({ children }) => {
  const isAdmin = true;
  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }
  return children;
};

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setIsAuthenticated(true);
        setUser(user);
      } else {
        setIsAuthenticated(false);
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const logout = () => {
    import('firebase/auth').then(({ signOut }) => {
      signOut(auth).then(() => {
        setIsAuthenticated(false);
        setUser(null);
      }).catch((error) => {
        console.error("Logout error:", error);
      });
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-primary flex items-center justify-center">
        <div className="text-white text-2xl font-black animate-pulse">Loading...</div>
      </div>
    );
  }

  return (
    <Router>
      <div className="flex flex-col min-h-screen">
        <Routes>
          <Route
            path="/*"
            element={
              <>
                <Navbar isAuthenticated={isAuthenticated} user={user} logout={logout} />
                <main className="flex-grow">
                  <Routes>
                    <Route path="/" element={<Home />} />
                    <Route 
                      path="/print" 
                      element={
                        <PrivateRoute isAuthenticated={isAuthenticated}>
                          <Print />
                        </PrivateRoute>
                      } 
                    />
                    <Route 
                      path="/orders" 
                      element={
                        <PrivateRoute isAuthenticated={isAuthenticated}>
                          <Orders />
                        </PrivateRoute>
                      } 
                    />
                    <Route path="/contact" element={<Contact />} />
                    <Route 
                      path="/login" 
                      element={
                        isAuthenticated ? <Navigate to="/" replace /> : <Login />
                      } 
                    />
                    <Route 
                      path="/signup" 
                      element={
                        isAuthenticated ? <Navigate to="/" replace /> : <Signup />
                      } 
                    />
                    <Route path="/settings" element={<div className="pt-32 pb-20 text-center font-black text-primary text-4xl uppercase tracking-tighter">Settings Page Coming Soon</div>} />
                  </Routes>
                </main>
                <Footer />
              </>
            }
          />

          {/* Admin Routes */}
          <Route
            path="/admin/*"
            element={
              <ProtectedAdminRoute>
                <Routes>
                  <Route element={<AdminLayout />}>
                    <Route index element={<AdminDashboard />} />
                    <Route path="orders" element={<AdminOrders />} />
                    <Route path="uploads" element={<AdminUploads />} />
                    <Route path="customers" element={<div className="p-8 text-center text-gray-400 font-black uppercase tracking-widest bg-white rounded-[2.5rem] border border-gray-100 shadow-xl">Customers Management Coming Soon</div>} />
                  </Route>
                </Routes>
              </ProtectedAdminRoute>
            }
          />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
