import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { ShoppingCart, User, LogOut, Gamepad2, Menu, X, Home, Package, Search, Bell } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useSearch } from '../../context/SearchContext';

const Header = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout, isAuthenticated } = useAuth();
  const { cartItems, getCartItemsCount } = useCart();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const [navigating, setNavigating] = useState(false);
  const [activeRoute, setActiveRoute] = useState(location.pathname);
  const { searchTerm, updateSearch } = useSearch();
  const [localSearch, setLocalSearch] = useState(searchTerm);

  // Debounce & sync search term to context
  useEffect(() => {
    const h = setTimeout(() => {
      updateSearch(localSearch.trim());
    }, 400);
    return () => clearTimeout(h);
  }, [localSearch, updateSearch]);
  
  const cartItemsCount = getCartItemsCount();

  // Helper function to check if a path is active
  const isActivePath = (path) => {
    if (path === '/') {
      return location.pathname === '/';
    }
    return location.pathname.startsWith(path);
  };

  // Enhanced navigation with animation
  const handleNavigation = (path) => {
    if (location.pathname === path) return; // Don't navigate if already on the page
    
    setNavigating(true);
    setActiveRoute(path);
    
    // Add a small delay for visual feedback
    setTimeout(() => {
      navigate(path);
      setTimeout(() => {
        setNavigating(false);
      }, 300);
    }, 150);
  };

  const handleLogout = async () => {
    try {
      setNavigating(true);
      await logout();
      setSidebarOpen(false);
      setTimeout(() => {
        navigate('/');
        setTimeout(() => {
          setNavigating(false);
        }, 300);
      }, 150);
    } catch (error) {
      console.error('Logout failed:', error);
      setNavigating(false);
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
              <button 
                onClick={() => handleNavigation('/')} 
                className={`nav-link ${isActivePath('/') ? 'active' : ''} ${navigating && activeRoute === '/' ? 'navigating' : ''}`}
              >
                <Home size={16} />
                <span>Store</span>
                {navigating && activeRoute === '/' && <div className="nav-loader"></div>}
              </button>
              {isAuthenticated && (
                <button 
                  onClick={() => handleNavigation('/orders')} 
                  className={`nav-link ${isActivePath('/orders') ? 'active' : ''} ${navigating && activeRoute === '/orders' ? 'navigating' : ''}`}
                >
                  <Package size={16} />
                  <span>Orders</span>
                  {navigating && activeRoute === '/orders' && <div className="nav-loader"></div>}
                </button>
              )}
              <button 
                onClick={() => handleNavigation('/contact')} 
                className={`nav-link ${isActivePath('/contact') ? 'active' : ''} ${navigating && activeRoute === '/contact' ? 'navigating' : ''}`}
              >
                <span>Contact Us</span>
                {navigating && activeRoute === '/contact' && <div className="nav-loader"></div>}
              </button>
            </nav>
          </div>

          {/* Center Section - Search */}
          <div className={`navbar-search ${searchFocused ? 'focused' : ''}`}>
            <Search size={18} className="search-icon" />
            <input
              type="text"
              placeholder="Search games..."
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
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
                  className={`icon-button cart-button ${navigating && activeRoute === '/cart' ? 'navigating' : ''}`}
                  onClick={() => handleNavigation('/cart')}
                >
                  <ShoppingCart size={18} />
                  {cartItemsCount > 0 && (
                    <span className="cart-badge">{cartItemsCount}</span>
                  )}
                  {navigating && activeRoute === '/cart' && <div className="button-loader"></div>}
                </button>

                {/* Username */}
                <div className="user-menu">
                  <span className="user-name">{user?.username || user?.email || 'User'}</span>
                </div>

                {/* Logout */}
                <button 
                  className="btn-secondary logout-button"
                  onClick={handleLogout}
                >
                  <LogOut size={16} />
                  <span className="logout-text">Logout</span>
                </button>
              </>
            ) : (
              <div className="auth-buttons">
                <button 
                  className={`btn-secondary ${navigating ? 'navigating' : ''}`}
                  onClick={() => handleNavigation('/login')}
                  disabled={navigating}
                >
                  Login
                  {navigating && activeRoute === '/login' && <div className="button-loader"></div>}
                </button>
                <button 
                  className={`btn-primary ${navigating ? 'navigating' : ''}`}
                  onClick={() => handleNavigation('/register')}
                  disabled={navigating}
                >
                  Register
                  {navigating && activeRoute === '/register' && <div className="button-loader"></div>}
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
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              className="w-full bg-transparent outline-none text-white placeholder-gray-400"
            />
          </div>

          {/* Navigation Links */}
          <div className="sidebar-section">
            <div className="sidebar-label">Navigation</div>
            <button 
              onClick={() => { handleNavigation('/'); closeSidebar(); }} 
              className={`sidebar-link ${isActivePath('/') ? 'active' : ''} ${navigating && activeRoute === '/' ? 'navigating' : ''}`}
            >
              <Home size={18} />
              <span>Store</span>
              {navigating && activeRoute === '/' && <div className="nav-loader"></div>}
            </button>
            {isAuthenticated && (
              <button 
                onClick={() => { handleNavigation('/orders'); closeSidebar(); }} 
                className={`sidebar-link ${isActivePath('/orders') ? 'active' : ''} ${navigating && activeRoute === '/orders' ? 'navigating' : ''}`}
              >
                <Package size={18} />
                <span>Orders</span>
                {navigating && activeRoute === '/orders' && <div className="nav-loader"></div>}
              </button>
            )}
            <button 
              onClick={() => { handleNavigation('/contact'); closeSidebar(); }} 
              className={`sidebar-link ${isActivePath('/contact') ? 'active' : ''} ${navigating && activeRoute === '/contact' ? 'navigating' : ''}`}
            >
              <span>Contact us</span>
              {navigating && activeRoute === '/contact' && <div className="nav-loader"></div>}
            </button>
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

              <button 
                onClick={() => { handleNavigation('/cart'); closeSidebar(); }} 
                className={`sidebar-link ${navigating && activeRoute === '/cart' ? 'navigating' : ''}`}
              >
                <div className="relative">
                  <ShoppingCart size={18} />
                  {cartItemsCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-blue-500 text-white text-xs rounded-full h-4 w-4 flex items-center justify-center">
                      {cartItemsCount}
                    </span>
                  )}
                </div>
                <span>Cart</span>
                {navigating && activeRoute === '/cart' && <div className="nav-loader"></div>}
              </button>

              <button onClick={handleLogout} className="sidebar-link text-red-400 hover:text-red-300">
                <LogOut size={18} />
                <span>Logout</span>
              </button>
            </div>
          ) : (
            <div className="sidebar-section">
              <div className="sidebar-label">Authentication</div>
              <button 
                onClick={() => { handleNavigation('/login'); closeSidebar(); }} 
                className={`sidebar-link ${navigating && activeRoute === '/login' ? 'navigating' : ''}`}
              >
                <User size={18} />
                <span>Login</span>
                {navigating && activeRoute === '/login' && <div className="nav-loader"></div>}
              </button>
              <button 
                onClick={() => { handleNavigation('/register'); closeSidebar(); }} 
                className={`sidebar-link ${navigating && activeRoute === '/register' ? 'navigating' : ''}`}
              >
                <User size={18} />
                <span>Register</span>
                {navigating && activeRoute === '/register' && <div className="nav-loader"></div>}
              </button>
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
          max-width: 1320px;
          margin: 0 auto;
          padding: 0 1.5rem;
          height: 70px;
          gap: 1rem;
        }

        .navbar-left {
          display: flex;
          align-items: center;
          gap: 2rem;
          flex: 0 0 auto;
          min-width: 0;
        }

        .navbar-logo {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          text-decoration: none;
          color: white;
          flex-shrink: 0;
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
          flex-wrap: nowrap;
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
          transition: all 0.3s ease;
          position: relative;
          height: 46px;
          white-space: nowrap;
          border: none;
          background: none;
          cursor: pointer;
          font-family: inherit;
          font-size: inherit;
        }

        .nav-link:hover, .nav-link.active {
          color: white;
          background: rgba(255, 255, 255, 0.05);
          transform: translateY(-1px);
        }

        .nav-link.navigating {
          color: #0074e4;
          background: rgba(0, 116, 228, 0.1);
          transform: scale(0.98);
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
          animation: slideIn 0.3s ease;
        }

        @keyframes slideIn {
          from {
            width: 0;
            opacity: 0;
          }
          to {
            width: 20px;
            opacity: 1;
          }
        }

        .nav-loader {
          position: absolute;
          top: 50%;
          right: 8px;
          transform: translateY(-50%);
          width: 12px;
          height: 12px;
          border: 2px solid transparent;
          border-top: 2px solid #0074e4;
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }

        .button-loader {
          position: absolute;
          top: 50%;
          right: 8px;
          transform: translateY(-50%);
          width: 12px;
          height: 12px;
          border: 2px solid transparent;
          border-top: 2px solid #ffffff;
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          0% { transform: translateY(-50%) rotate(0deg); }
          100% { transform: translateY(-50%) rotate(360deg); }
        }

        .navbar-search {
          display: none;
          align-items: center;
          background: rgba(26, 26, 26, 0.8);
          border: 1px solid rgba(51, 51, 51, 0.8);
          border-radius: 12px;
          padding: 0.65rem 0.9rem;
          gap: 0.65rem;
          width: 100%;
          max-width: 400px;
          transition: all 0.3s ease;
          flex: 0 1 400px;
          min-width: 200px;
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

        .navbar-right {
          display: flex;
          align-items: center;
          gap: 1rem;
          justify-content: flex-end;
          flex: 0 1 auto;
          min-width: 0;
        }

        .icon-button {
          position: relative;
          background: none;
          border: none;
          color: #cccccc;
          padding: 0.75rem;
          border-radius: 8px;
          cursor: pointer;
          transition: all 0.3s ease;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .icon-button:hover {
          color: white;
          background: rgba(255, 255, 255, 0.05);
          transform: translateY(-1px);
        }

        .icon-button.navigating {
          color: #0074e4;
          background: rgba(0, 116, 228, 0.1);
          transform: scale(0.95);
        }

        .icon-button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
          transform: none;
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
          align-items: center;
          font-size: 0.85rem;
          font-weight: 500;
          color: #ffffffcc;
          white-space: nowrap;
        }

        .user-name {
          background: linear-gradient(135deg, #00a8ff, #0074e4);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          font-weight: 600;
          letter-spacing: 0.5px;
        }

        .auth-buttons {
          display: none;
          align-items: center;
          gap: 0.75rem;
          white-space: nowrap;
        }

        .btn-secondary {
          background: transparent;
          border: 1px solid rgba(255, 255, 255, 0.2);
          color: #cccccc;
          padding: 0.5rem 1rem;
          border-radius: 8px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.3s ease;
          display: flex;
          align-items: center;
          gap: 0.5rem;
          white-space: nowrap;
          position: relative;
        }

        .btn-secondary:hover:not(:disabled) {
          color: white;
          border-color: rgba(255, 255, 255, 0.4);
          background: rgba(255, 255, 255, 0.05);
          transform: translateY(-1px);
        }

        .btn-secondary.navigating {
          color: #0074e4;
          border-color: #0074e4;
          background: rgba(0, 116, 228, 0.1);
        }

        .btn-secondary:disabled {
          opacity: 0.6;
          cursor: not-allowed;
          transform: none;
        }

        .btn-primary {
          background: linear-gradient(135deg, #0074e4, #005bb8);
          border: none;
          color: white;
          padding: 0.5rem 1rem;
          border-radius: 8px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          white-space: nowrap;
          position: relative;
        }

        .btn-primary:hover:not(:disabled) {
          background: linear-gradient(135deg, #005bb8, #004799);
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0, 116, 228, 0.3);
        }

        .btn-primary.navigating {
          background: linear-gradient(135deg, #00a8ff, #0074e4);
          transform: scale(0.98);
        }

        .btn-primary:disabled {
          opacity: 0.6;
          cursor: not-allowed;
          transform: none;
        }

        .logout-button {
          display: flex;
          align-items: center;
          gap: 0.4rem;
          padding: 0.5rem 0.9rem;
          line-height: 1;
        }

        .logout-text {
          display: none;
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
          transition: all 0.3s ease;
          border: none;
          background: none;
          cursor: pointer;
          width: 100%;
          text-align: left;
          font-family: inherit;
          font-size: inherit;
          position: relative;
        }

        .sidebar-link:hover, .sidebar-link.active {
          color: white;
          background: rgba(255, 255, 255, 0.05);
          transform: translateX(4px);
        }

        .sidebar-link.navigating {
          color: #0074e4;
          background: rgba(0, 116, 228, 0.1);
          transform: translateX(8px) scale(0.98);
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
            display: flex;
          }

          .auth-buttons {
            display: flex;
          }

          .logout-text {
            display: inline;
          }
        }

        @media (min-width: 900px) {
          .navbar-container {
            gap: 1.5rem;
          }
          
          .navbar-left { 
            flex: 0 0 auto;
            min-width: 400px;
          }
          
          .navbar-search { 
            flex: 1 1 auto;
            max-width: 450px;
            min-width: 250px;
          }
          
          .navbar-right { 
            flex: 0 0 auto;
            min-width: 250px;
          }
        }

        @media (min-width: 1024px) {
          .navbar-container {
            padding: 0 2rem;
            gap: 2rem;
          }
          
          .navbar-search {
            max-width: 500px;
          }
        }

        @media (min-width: 1200px) {
          .navbar-left {
            min-width: 450px;
          }
          
          .navbar-search {
            max-width: 550px;
          }
          
          .navbar-right {
            min-width: 300px;
          }
        }

        @media (min-width: 1400px) {
          .navbar-container { 
            max-width: 1440px; 
          }
          
          .navbar-search { 
            max-width: 600px; 
          }
        }
      `}</style>
    </>
  );
};

export default Header;