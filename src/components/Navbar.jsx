import { Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import logo from '../assets/COMPASS PRINTZ.png';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <nav className="fixed top-0 left-0 w-full bg-primary/95 backdrop-blur-md shadow-lg z-50 border-b border-primary-light/50">
      <div className="px-4 sm:px-6 lg:px-12">
        <div className="flex justify-between items-center h-20">
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-3 group">
              <img src={logo} alt="COMPASS PRINTZ" className="w-12 h-12 object-contain group-hover:scale-110 transition-transform duration-300" />
              <span className="text-2xl font-black tracking-tight text-white group-hover:text-secondary transition-colors">
                COMPASS PRINTZ
              </span>
            </Link>
          </div>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-8">
            <Link to="/" className="nav-link">Home</Link>
            <Link to="/print" className="nav-link">Print</Link>
            <Link to="/orders" className="nav-link">Orders</Link>
            <Link to="/contact" className="nav-link">Contact</Link>
            
            <div className="h-6 w-px bg-primary-light mx-2" />
            
            <Link to="/login" className="text-white hover:text-secondary transition-colors font-bold">Login</Link>
            <Link to="/signup" className="btn-primary py-2 px-6">Sign Up</Link>
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="text-white hover:text-secondary p-2 transition-colors"
            >
              {isOpen ? <X className="w-8 h-8" /> : <Menu className="w-8 h-8" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden bg-primary border-t border-primary-light">
          <div className="px-4 pt-4 pb-8 space-y-4">
            <Link
              to="/"
              className="block py-2 text-gray-300 hover:text-secondary text-lg font-medium"
              onClick={() => setIsOpen(false)}
            >
              Home
            </Link>
            <Link
              to="/print"
              className="block py-2 text-gray-300 hover:text-secondary text-lg font-medium"
              onClick={() => setIsOpen(false)}
            >
              Print
            </Link>
            <Link
              to="/orders"
              className="block py-2 text-gray-300 hover:text-secondary text-lg font-medium"
              onClick={() => setIsOpen(false)}
            >
              Orders
            </Link>
            <Link
              to="/contact"
              className="block py-2 text-gray-300 hover:text-secondary text-lg font-medium"
              onClick={() => setIsOpen(false)}
            >
              Contact
            </Link>
            
            <div className="border-t border-primary-light pt-4 space-y-4">
              <Link
                to="/login"
                className="block py-2 text-white font-bold text-lg hover:text-secondary transition-colors"
                onClick={() => setIsOpen(false)}
              >
                Login
              </Link>
              <Link
                to="/signup"
                className="btn-primary w-full text-center block text-lg"
                onClick={() => setIsOpen(false)}
              >
                Sign Up
              </Link>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
