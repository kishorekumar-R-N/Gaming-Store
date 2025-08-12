import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ShoppingCart, User, LogOut, Gamepad2, Menu, X, Home, Package, Search, Bell } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';

const Header = () => {
  const navigate = useNavigate();
  const { user, logout, isAuthenticated } = useAuth();
  const { cartItems, getCartItemsCount } = useCart();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  
  const cartItemsCount = getCartItemsCount();

  const handleLogout = async () => {
    try {
      await logout();
      setSidebarOpen(false);
      navigate('/');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const closeSidebar = () => setSidebarOpen(false);

  return (
    <>
      {/* Professional Top Navigation Bar */}
      <header className="professional-navbar">
        <div className="navbar-container">
          {/* Left Section - Logo & Main Nav */}
          <div className="navbar-left">
            <div className="navbar-logo">
              <Gamepad2 className="logo-icon" />
              <span className="logo-text">GameStore</span>
              <span className="logo-badge">PRO</span>
            </div>
            
            {/* Desktop Navigation */}
            <nav className="desktop-nav">
              <Link to="/" className="nav-link active">
                <Home size={16} />
                <span>Store</span>
              </Link>
              {isAuthenticated && (
                <Link to="/orders" className="nav-link">
                  <Package size={16} />
                  <span>Orders</span>
                </Link>
              )}
              <Link to="/contact" className="nav-link">
                <span>Contact Us</span>
              </Link>
            </nav>
          </div>

          {/* Center Section - Search */}
          <div className={`navbar-search ${searchFocused ? 'focused' : ''}`}>
            <Search size={18} className="search-icon" />
            <input
              type="text"
              placeholder="Search games..."
              className="search-input"
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setSearchFocused(false)}
            />
          </div>

          {/* Right Section - User Actions */}
          <div className="navbar-right">
            {isAuthenticated ? (
              <>
                {/* Cart */}
                <button 
                  className="icon-button cart-button"
                  onClick={() => navigate('/cart')}
                >
                  <ShoppingCart size={18} />
                  {cartItemsCount > 0 && (
                    <span className="cart-badge">{cartItemsCount}</span>
                  )}
                </button>

                {/* User Menu with Logout */}
                <div className="user-menu">
                  <span className="user-name">{user?.username || user?.email || 'User'}</span>
                  <button 
                    className="btn-secondary ml-2"
                    onClick={handleLogout}
                  >
                    <LogOut size={16} />
                    Logout
                  </button>
                </div>
              </>
            ) : (
              <div className="auth-buttons">
                <button 
                  className="btn-secondary"
                  onClick={() => navigate('/login')}
                >
                  Login
                </button>
                <button 
                  className="btn-primary"
                  onClick={() => navigate('/register')}
                >
                  Register
                </button>
              </div>
            )}

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="mobile-menu-toggle"
            >
              {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="mobile-sidebar-overlay" 
          onClick={closeSidebar}
        />
      )}

      {/* Enhanced Mobile Sidebar */}
      <nav className={`mobile-sidebar ${sidebarOpen ? 'is-open' : ''}`}>
        <div className="sidebar-header">
          <div className="sidebar-logo">
            <Gamepad2 className="h-6 w-6 text-blue-400" />
            <span className="text-xl font-bold">GameStore</span>
          </div>
          <button onClick={closeSidebar} className="sidebar-close">
            <X size={20} />
          </button>
        </div>

        <div className="sidebar-content">
          {/* Search for mobile */}
          <div className="sidebar-search">
            <Search size={16} className="text-gray-400" />
            <input
              type="text"
              placeholder="Search games..."
              className="w-full bg-transparent outline-none text-white placeholder-gray-400"
            />
          </div>

          {/* Navigation Links */}
          <div className="sidebar-section">
            <div className="sidebar-label">Navigation</div>
            <Link to="/" className="sidebar-link active" onClick={closeSidebar}>
              <Home size={18} />
              <span>Store</span>
            </Link>
            {isAuthenticated && (
              <Link to="/orders" className="sidebar-link" onClick={closeSidebar}>
                <Package size={18} />
                <span>Orders</span>
              </Link>
            )}
            <Link to="/contact" className="sidebar-link" onClick={closeSidebar}>
              <span>Contact Us</span>
            </Link>
          </div>

          {/* User Section */}
          {isAuthenticated ? (
            <div className="sidebar-section">
              <div className="sidebar-label">Account</div>
              
              <div className="sidebar-user-info">
                <div className="user-avatar-large">
                  <User size={20} />
                </div>
                <div>
                  <div className="text-white font-medium">{user?.username || user?.email || 'User'}</div>
                </div>
              </div>

              <Link to="/cart" className="sidebar-link" onClick={closeSidebar}>
                <div className="relative">
                  <ShoppingCart size={18} />
                  {cartItemsCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-blue-500 text-white text-xs rounded-full h-4 w-4 flex items-center justify-center">
                      {cartItemsCount}
                    </span>
                  )}
                </div>
                <span>Cart</span>
              </Link>

              <button onClick={handleLogout} className="sidebar-link text-red-400 hover:text-red-300">
                <LogOut size={18} />
                <span>Logout</span>
              </button>
            </div>
          ) : (
            <div className="sidebar-section">
              <div className="sidebar-label">Authentication</div>
              <Link to="/login" className="sidebar-link" onClick={closeSidebar}>
                <User size={18} />
                <span>Login</span>
              </Link>
              <Link to="/register" className="sidebar-link" onClick={closeSidebar}>
                <User size={18} />
                <span>Register</span>
              </Link>
            </div>
          )}
        </div>
      </nav>

      <style jsx>{`
        /* Professional Navbar Styles */
        .professional-navbar {
          position: sticky;
          top: 0;
          z-index: 50;
          background: rgba(15, 15, 15, 0.95);
          backdrop-filter: blur(20px);
          border-bottom: 1px solid rgba(42, 42, 42, 0.8);
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
        }

        .navbar-container {
          display: flex;
          align-items: center;
          justify-content: space-between;
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 1.5rem;
          height: 70px;
        }

        .navbar-left {
          display: flex;
          align-items: center;
          gap: 2rem;
        }

        .navbar-logo {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          text-decoration: none;
          color: white;
        }

        .logo-icon {
          width: 32px;
          height: 32px;
          color: #0074e4;
        }

        .logo-text {
          font-size: 1.5rem;
          font-weight: 700;
          background: linear-gradient(135deg, #0074e4, #00a8ff);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .logo-badge {
          background: linear-gradient(135deg, #ff6b35, #f7931e);
          color: white;
          font-size: 0.6rem;
          font-weight: 700;
          padding: 0.125rem 0.375rem;
          border-radius: 4px;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .desktop-nav {
          display: none;
          align-items: center;
          gap: 0.5rem;
        }

        .nav-link {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          color: #cccccc;
          text-decoration: none;
          font-weight: 500;
          padding: 0.75rem 1rem;
          border-radius: 8px;
          transition: all 0.2s ease;
          position: relative;
        }

        .nav-link:hover, .nav-link.active {
          color: white;
          background: rgba(255, 255, 255, 0.05);
        }

        .nav-link.active::after {
          content: '';
          position: absolute;
          bottom: -1px;
          left: 50%;
          transform: translateX(-50%);
          width: 20px;
          height: 2px;
          background: #0074e4;
          border-radius: 1px;
        }

        .nav-badge {
          background: #ff6b35;
          color: white;
          font-size: 0.6rem;
          font-weight: 700;
          padding: 0.125rem 0.375rem;
          border-radius: 10px;
          text-transform: uppercase;
        }

        .navbar-search {
          display: none;
          align-items: center;
          background: rgba(26, 26, 26, 0.8);
          border: 1px solid rgba(51, 51, 51, 0.8);
          border-radius: 12px;
          padding: 0.75rem 1rem;
          gap: 0.75rem;
          width: 100%;
          max-width: 400px;
          transition: all 0.3s ease;
        }

        .navbar-search.focused {
          border-color: #0074e4;
          box-shadow: 0 0 0 3px rgba(0, 116, 228, 0.1);
          background: rgba(26, 26, 26, 0.95);
        }

        .search-icon {
          color: #666666;
          flex-shrink: 0;
        }

        .search-input {
          background: transparent;
          border: none;
          outline: none;
          color: white;
          width: 100%;
          font-size: 0.9rem;
        }

        .search-input::placeholder {
          color: #666666;
        }

        .search-shortcut {
          background: rgba(255, 255, 255, 0.1);
          color: #999999;
          font-size: 0.7rem;
          padding: 0.25rem 0.5rem;
          border-radius: 4px;
          font-family: monospace;
          flex-shrink: 0;
        }

        .navbar-right {
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .icon-button {
          position: relative;
          background: none;
          border: none;
          color: #cccccc;
          padding: 0.75rem;
          border-radius: 8px;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .icon-button:hover {
          color: white;
          background: rgba(255, 255, 255, 0.05);
        }

        .notification-dot {
          position: absolute;
          top: 8px;
          right: 8px;
          width: 8px;
          height: 8px;
          background: #ff6b35;
          border-radius: 50%;
          border: 2px solid #0f0f0f;
        }

        .cart-badge {
          position: absolute;
          top: 4px;
          right: 4px;
          background: #0074e4;
          color: white;
          font-size: 0.7rem;
          font-weight: 700;
          width: 18px;
          height: 18px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 2px solid #0f0f0f;
        }

        .user-menu {
          display: none;
        }

        .user-button {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          background: rgba(26, 26, 26, 0.8);
          border: 1px solid rgba(51, 51, 51, 0.8);
          border-radius: 12px;
          padding: 0.5rem 1rem;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .user-button:hover {
          background: rgba(26, 26, 26, 1);
          border-color: #0074e4;
        }

        .user-avatar {
          width: 32px;
          height: 32px;
          background: linear-gradient(135deg, #0074e4, #00a8ff);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
        }

        .user-info {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
        }

        .user-name {
          color: white;
          font-weight: 600;
          font-size: 0.9rem;
          line-height: 1.2;
        }

        .user-status {
          color: #00d4aa;
          font-size: 0.7rem;
          font-weight: 500;
        }

        .auth-buttons {
          display: none;
          align-items: center;
          gap: 0.75rem;
        }

        .btn-secondary {
          background: transparent;
          border: 1px solid rgba(255, 255, 255, 0.2);
          color: #cccccc;
          padding: 0.5rem 1rem;
          border-radius: 8px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .btn-secondary:hover {
          color: white;
          border-color: rgba(255, 255, 255, 0.4);
          background: rgba(255, 255, 255, 0.05);
        }

        .btn-primary {
          background: linear-gradient(135deg, #0074e4, #005bb8);
          border: none;
          color: white;
          padding: 0.5rem 1rem;
          border-radius: 8px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .btn-primary:hover {
          background: linear-gradient(135deg, #005bb8, #004799);
          transform: translateY(-1px);
        }

        .mobile-menu-toggle {
          display: flex;
          align-items: center;
          justify-content: center;
          background: none;
          border: none;
          color: #cccccc;
          padding: 0.5rem;
          border-radius: 6px;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .mobile-menu-toggle:hover {
          color: white;
          background: rgba(255, 255, 255, 0.05);
        }

        /* Mobile Sidebar */
        .mobile-sidebar-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.6);
          backdrop-filter: blur(4px);
          z-index: 40;
          animation: fadeIn 0.2s ease;
        }

        .mobile-sidebar {
          position: fixed;
          top: 0;
          right: 0;
          height: 100vh;
          width: 350px;
          max-width: 90vw;
          background: #111111;
          border-left: 1px solid rgba(42, 42, 42, 0.8);
          box-shadow: -4px 0 20px rgba(0, 0, 0, 0.3);
          z-index: 50;
          transform: translateX(100%);
          transition: transform 0.3s ease;
        }

        .mobile-sidebar.is-open {
          transform: translateX(0);
        }

        .sidebar-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 1.5rem;
          border-bottom: 1px solid rgba(42, 42, 42, 0.8);
        }

        .sidebar-logo {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          color: white;
          font-weight: 700;
        }

        .sidebar-close {
          background: none;
          border: none;
          color: #cccccc;
          padding: 0.5rem;
          border-radius: 6px;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .sidebar-close:hover {
          color: white;
          background: rgba(255, 255, 255, 0.05);
        }

        .sidebar-content {
          padding: 1.5rem;
          height: calc(100vh - 80px);
          overflow-y: auto;
          display: flex;
          flex-direction: column;
          gap: 2rem;
        }

        .sidebar-search {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          background: rgba(26, 26, 26, 0.8);
          border: 1px solid rgba(51, 51, 51, 0.8);
          border-radius: 8px;
          padding: 0.75rem 1rem;
        }

        .sidebar-section {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .sidebar-label {
          color: #666666;
          font-size: 0.75rem;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          margin-bottom: 0.5rem;
        }

        .sidebar-link {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          color: #cccccc;
          text-decoration: none;
          padding: 0.75rem;
          border-radius: 8px;
          font-weight: 500;
          transition: all 0.2s ease;
          border: none;
          background: none;
          cursor: pointer;
          width: 100%;
          text-align: left;
        }

        .sidebar-link:hover, .sidebar-link.active {
          color: white;
          background: rgba(255, 255, 255, 0.05);
          transform: translateX(4px);
        }

        .sidebar-link.active {
          color: #0074e4;
          background: rgba(0, 116, 228, 0.1);
        }

        .sidebar-user-info {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          background: rgba(26, 26, 26, 0.8);
          border: 1px solid rgba(51, 51, 51, 0.8);
          border-radius: 8px;
          padding: 1rem;
          margin-bottom: 0.5rem;
        }

        .user-avatar-large {
          width: 40px;
          height: 40px;
          background: linear-gradient(135deg, #0074e4, #00a8ff);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          flex-shrink: 0;
        }

        .sidebar-cta {
          background: linear-gradient(135deg, #0074e4, #005bb8);
          border: none;
          color: white;
          padding: 0.75rem 1rem;
          border-radius: 8px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
          width: 100%;
        }

        .sidebar-cta:hover {
          background: linear-gradient(135deg, #005bb8, #004799);
        }

        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        /* Responsive Design */
        @media (min-width: 640px) {
          .navbar-search {
            display: flex;
          }
          
          .mobile-menu-toggle {
            display: none;
          }
        }

        @media (min-width: 768px) {
          .desktop-nav {
            display: flex;
          }

          .user-menu {
            display: block;
          }

          .auth-buttons {
            display: flex;
          }
        }

        @media (min-width: 1024px) {
          .navbar-container {
            padding: 0 2rem;
          }
        }
      `}</style>
    </>
  );
};

export default Header;