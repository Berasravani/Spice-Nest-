import React, { useState, useEffect } from 'react';
import {
  INITIAL_MASALAS,
  IMAGE_PRESETS,
  INITIAL_FEEDBACK,
  INITIAL_ORDERS
} from './data.js';

export default function SpiceNestApp() {
  // Persistent State for Products, Feedback, Registered Clients, Orders, Auth, Cart, and Wishlist
  const [products, setProducts] = useState(() => {
    try {
      const saved = localStorage.getItem('spicenest_products_v2');
      return saved ? JSON.parse(saved) : INITIAL_MASALAS;
    } catch (e) {
      return INITIAL_MASALAS;
    }
  });

  const [feedbackList, setFeedbackList] = useState(() => {
    try {
      const saved = localStorage.getItem('spicenest_feedback');
      return saved ? JSON.parse(saved) : INITIAL_FEEDBACK;
    } catch (e) {
      return INITIAL_FEEDBACK;
    }
  });

  const [registeredClients, setRegisteredClients] = useState(() => {
    try {
      const saved = localStorage.getItem('spicenest_registered_clients');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  const [orders, setOrders] = useState(() => {
    try {
      const saved = localStorage.getItem('spicenest_orders');
      return saved ? JSON.parse(saved) : INITIAL_ORDERS;
    } catch (e) {
      return INITIAL_ORDERS;
    }
  });

  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('spicenest_user');
      return saved ? JSON.parse(saved) : null;
    } catch (e) {
      return null;
    }
  });

  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem('spicenest_cart');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  // Per-user wishlist storage mapped by user email (or 'guest' when signed out)
  const getWishlistStorageKey = (currentUser) => {
    const ownerKey = currentUser?.email ? currentUser.email.trim().toLowerCase() : 'guest';
    return `spicenest_wishlist_${ownerKey}`;
  };

  const loadUserWishlist = (currentUser) => {
    try {
      const key = getWishlistStorageKey(currentUser);
      const saved = localStorage.getItem(key);
      if (saved !== null) {
        const parsed = JSON.parse(saved);
        return Array.isArray(parsed) ? parsed.map((id) => Number(id)) : [];
      }
      return [];
    } catch (e) {
      return [];
    }
  };

  const [wishlistIds, setWishlistIds] = useState(() => loadUserWishlist(user));

  // Active Page Navigation State
  const [activePage, setActivePage] = useState(() => {
    try {
      const savedUser = localStorage.getItem('spicenest_user');
      if (savedUser) {
        const parsed = JSON.parse(savedUser);
        return parsed.role === 'admin' ? 'admin-orders' : 'home';
      }
    } catch (e) {}
    return 'home';
  });

  // Toast Notification State
  const [toastMsg, setToastMsg] = useState('');

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem('spicenest_products_v2', JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem('spicenest_feedback', JSON.stringify(feedbackList));
  }, [feedbackList]);

  useEffect(() => {
    localStorage.setItem('spicenest_registered_clients', JSON.stringify(registeredClients));
  }, [registeredClients]);

  useEffect(() => {
    localStorage.setItem('spicenest_orders', JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    if (user) {
      localStorage.setItem('spicenest_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('spicenest_user');
    }
  }, [user]);

  useEffect(() => {
    localStorage.setItem('spicenest_cart', JSON.stringify(cart));
  }, [cart]);

  // Reload user-specific wishlist whenever active user changes (login, register, logout)
  useEffect(() => {
    setWishlistIds(loadUserWishlist(user));
  }, [user?.email]);

  useEffect(() => {
    const key = getWishlistStorageKey(user);
    localStorage.setItem(key, JSON.stringify(wishlistIds));
  }, [wishlistIds, user?.email]);

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3200);
  };

  // Register New Client Account Handler
  const handleRegisterClient = (newAccount) => {
    setRegisteredClients((prev) => [...prev, newAccount]);
    localStorage.setItem(`spicenest_wishlist_${newAccount.email.trim().toLowerCase()}`, JSON.stringify([]));
    const loggedInSession = {
      name: newAccount.name,
      email: newAccount.email,
      phone: newAccount.phone || '',
      address: newAccount.address || '',
      role: 'client',
      loginTime: new Date().toLocaleString()
    };
    setUser(loggedInSession);
    setActivePage('profile');
    showToast(`Account created! Welcome to SpiceNest, ${newAccount.name}.`);
  };

  // Auth Login Handler
  const handleLogin = (loggedInUser) => {
    const sessionUser = {
      ...loggedInUser,
      loginTime: new Date().toLocaleString()
    };
    setUser(sessionUser);
    if (loggedInUser.role === 'admin') {
      setActivePage('admin-orders');
      showToast('Admin authenticated! Welcome to the Admin Command Center.');
    } else {
      setActivePage('profile');
      showToast(`Signed in successfully! Welcome back, ${loggedInUser.name}.`);
    }
  };

  const handleLogout = () => {
    setUser(null);
    setActivePage('home');
    showToast('You have been logged out.');
  };

  // Wishlist Toggle Handler (Strict Number ID matching)
  const toggleWishlist = (product) => {
    const targetId = Number(product.id);
    setWishlistIds((prev) => {
      const normalizedPrev = prev.map((id) => Number(id));
      const exists = normalizedPrev.includes(targetId);
      if (exists) {
        showToast(`Removed ${product.name} from your Wishlist.`);
        return normalizedPrev.filter((id) => id !== targetId);
      } else {
        showToast(`Saved ${product.name} to your Wishlist!`);
        return [...normalizedPrev, targetId];
      }
    });
  };

  // Cart Handlers
  const addToCart = (product, weightGrams, unitPrice) => {
    if (!user) {
      showToast('Please sign in or create an account first to order masalas.');
      setActivePage('login');
      return;
    }
    setCart((prev) => {
      const key = `${product.id}-${weightGrams}`;
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key ? { ...item, qty: item.qty + 1 } : item
        );
      }
      return [
        ...prev,
        {
          key,
          id: product.id,
          name: product.name,
          image: product.image,
          weight: weightGrams,
          price: unitPrice,
          qty: 1
        }
      ];
    });
    showToast(`Added ${product.name} (${weightGrams}g) to cart!`);
  };

  const updateCartQty = (key, delta) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, qty: item.qty + delta } : item
        )
        .filter((item) => item.qty > 0)
    );
  };

  const clearCart = () => setCart([]);

  // Place Order Handler
  const handlePlaceOrder = (newOrder) => {
    setOrders((prev) => [newOrder, ...prev]);
    clearCart();
  };

  // Admin Update Order Status Handler
  const handleUpdateOrderStatus = (orderId, newStatus) => {
    setOrders((prev) =>
      prev.map((ord) =>
        ord.orderId === orderId ? { ...ord, status: newStatus } : ord
      )
    );
    showToast(`Order #${orderId} status updated to "${newStatus}".`);
  };

  // Client Cancel Own Order Handler
  const handleClientCancelOrder = (orderId) => {
    setOrders((prev) =>
      prev.map((ord) =>
        ord.orderId === orderId ? { ...ord, status: 'Cancelled' } : ord
      )
    );
    showToast(`Order #${orderId} has been cancelled.`);
  };

  // Admin Product Handlers
  const handleAddProduct = (newProduct) => {
    setProducts((prev) => [newProduct, ...prev]);
    showToast(`"${newProduct.name}" is now live on the Storefront!`);
  };

  const handleUpdateProduct = (updatedProduct) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === updatedProduct.id ? updatedProduct : p))
    );
    showToast(`Updated "${updatedProduct.name}" successfully!`);
  };

  const handleDeleteProduct = (id) => {
    const targetId = Number(id);
    setProducts((prev) => prev.filter((p) => Number(p.id) !== targetId));
    setWishlistIds((prev) => prev.filter((wId) => Number(wId) !== targetId));
    showToast('Product removed from inventory.');
  };

  // Client Contact & Feedback Handler
  const handleAddFeedback = (entry) => {
    setFeedbackList((prev) => [entry, ...prev]);
    showToast('Thank you! Your message & feedback have been sent to our team.');
  };

  const totalCartItems = cart.reduce((sum, item) => sum + item.qty, 0);
  const wishlistProducts = products.filter((p) =>
    wishlistIds.map((id) => Number(id)).includes(Number(p.id))
  );
  const isAdmin = user?.role === 'admin';
  const pendingOrdersCount = orders.filter(
    (o) => o.status === 'Order Placed' || o.status === 'Packed' || o.status === 'Shipped'
  ).length;

  // Dynamic Page-Specific Atmospheric Background Class
  const getPageBackgroundClass = () => {
    if (isAdmin) return 'bg-page-admin';
    switch (activePage) {
      case 'home':
        return 'bg-page-home';
      case 'shop':
        return 'bg-page-shop';
      case 'about':
        return 'bg-page-about';
      case 'wishlist':
        return 'bg-page-wishlist';
      case 'contact':
        return 'bg-page-contact';
      case 'profile':
      case 'checkout':
        return 'bg-page-profile';
      case 'login':
        return 'bg-page-login';
      default:
        return 'bg-page-home';
    }
  };

  return (
    <div className={`app-shell d-flex flex-column min-vh-100 ${getPageBackgroundClass()}`}>
      {/* Top Role-Based Navigation Bar */}
      <Navbar
        user={user}
        activePage={activePage}
        setActivePage={setActivePage}
        totalCartItems={totalCartItems}
        wishlistCount={wishlistProducts.length}
        pendingOrdersCount={pendingOrdersCount}
        onLogout={handleLogout}
      />

      {/* Floating Toast Alert */}
      {toastMsg && (
        <div
          className="position-fixed bottom-0 end-0 m-3 px-4 py-3 rounded-4 shadow-lg text-white d-flex align-items-center gap-2 animate-pop"
          style={{ background: '#291d16', zIndex: 1080 }}
        >
          <i className="bi bi-check-circle-fill text-warning"></i>
          <span className="fw-medium">{toastMsg}</span>
        </div>
      )}

      {/* Main Routed Content */}
      <main className="container my-4 flex-grow-1">
        {activePage === 'home' && !isAdmin && (
          <HomePage
            products={products}
            setActivePage={setActivePage}
            onAddToCart={addToCart}
            wishlistIds={wishlistIds}
            onToggleWishlist={toggleWishlist}
          />
        )}

        {activePage === 'shop' && !isAdmin && (
          <ShopPage
            products={products}
            onAddToCart={addToCart}
            wishlistIds={wishlistIds}
            onToggleWishlist={toggleWishlist}
          />
        )}

        {activePage === 'about' && !isAdmin && (
          <AboutPage setActivePage={setActivePage} />
        )}

        {activePage === 'wishlist' && !isAdmin && (
          <WishlistPage
            wishlistProducts={wishlistProducts}
            onAddToCart={addToCart}
            onToggleWishlist={toggleWishlist}
            setActivePage={setActivePage}
          />
        )}

        {activePage === 'contact' && !isAdmin && (
          <ContactPage
            user={user}
            products={products}
            onAddFeedback={handleAddFeedback}
          />
        )}

        {activePage === 'profile' && !isAdmin && (
          <MyProfilePage
            user={user}
            orders={orders}
            wishlistCount={wishlistProducts.length}
            onCancelOrder={handleClientCancelOrder}
            onLogout={handleLogout}
            setActivePage={setActivePage}
          />
        )}

        {activePage === 'checkout' && user?.role === 'client' && (
          <CheckoutPage
            cart={cart}
            user={user}
            updateCartQty={updateCartQty}
            onPlaceOrder={handlePlaceOrder}
            setActivePage={setActivePage}
          />
        )}

        {activePage === 'login' && !user && (
          <LoginPage
            registeredClients={registeredClients}
            onLogin={handleLogin}
            onRegister={handleRegisterClient}
          />
        )}

        {/* Strict Admin Role Guard */}
        {activePage === 'admin-orders' && isAdmin && (
          <AdminOrdersPage
            orders={orders}
            onUpdateOrderStatus={handleUpdateOrderStatus}
          />
        )}

        {activePage === 'admin-products' && isAdmin && (
          <AdminProductsPage
            products={products}
            onAddProduct={handleAddProduct}
            onUpdateProduct={handleUpdateProduct}
            onDeleteProduct={handleDeleteProduct}
          />
        )}

        {activePage === 'admin-feedback' && isAdmin && (
          <AdminFeedbackPage feedbackList={feedbackList} />
        )}
      </main>

      {/* Rich Footer */}
      <Footer user={user} setActivePage={setActivePage} />
    </div>
  );
}

/* ==================== NAVBAR COMPONENT ==================== */
function Navbar({
  user,
  activePage,
  setActivePage,
  totalCartItems,
  wishlistCount,
  pendingOrdersCount,
  onLogout
}) {
  const isAdmin = user?.role === 'admin';

  return (
    <nav className="navbar navbar-expand-lg sticky-top navbar-spicenest py-2">
      <div className="container">
        <a
          className="navbar-brand brand-logo"
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            setActivePage(isAdmin ? 'admin-orders' : 'home');
          }}
        >
          <span
            className="d-inline-flex align-items-center justify-content-center rounded-circle text-white"
            style={{ width: 38, height: 38, background: 'linear-gradient(135deg,#d97706,#b91c1c)' }}
          >
            <i className="bi bi-fire"></i>
          </span>
          SpiceNest
        </a>

        <button
          className="navbar-toggler border-0"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#spiceNavbar"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="spiceNavbar">
          <ul className="navbar-nav ms-auto align-items-lg-center gap-lg-1">
            {!isAdmin && (
              <>
                <li className="nav-item">
                  <span
                    className={`nav-link nav-link-custom ${activePage === 'home' ? 'active' : ''}`}
                    onClick={() => setActivePage('home')}
                  >
                    Home
                  </span>
                </li>
                <li className="nav-item">
                  <span
                    className={`nav-link nav-link-custom ${activePage === 'shop' ? 'active' : ''}`}
                    onClick={() => setActivePage('shop')}
                  >
                    Masala Store
                  </span>
                </li>
                <li className="nav-item">
                  <span
                    className={`nav-link nav-link-custom ${activePage === 'about' ? 'active' : ''}`}
                    onClick={() => setActivePage('about')}
                  >
                    About Us
                  </span>
                </li>
                <li className="nav-item">
                  <span
                    className={`nav-link nav-link-custom d-inline-flex align-items-center gap-1 ${
                      activePage === 'wishlist' ? 'active' : ''
                    }`}
                    onClick={() => setActivePage('wishlist')}
                  >
                    <i className="bi bi-heart-fill text-danger"></i> Wishlist
                    {wishlistCount > 0 && (
                      <span className="badge rounded-pill bg-warning text-dark">
                        {wishlistCount}
                      </span>
                    )}
                  </span>
                </li>
                <li className="nav-item">
                  <span
                    className={`nav-link nav-link-custom ${activePage === 'contact' ? 'active' : ''}`}
                    onClick={() => setActivePage('contact')}
                  >
                    Contact
                  </span>
                </li>
                <li className="nav-item">
                  <span
                    className={`nav-link nav-link-custom d-inline-flex align-items-center gap-1 ${
                      activePage === 'profile' ? 'active' : ''
                    }`}
                    onClick={() => setActivePage('profile')}
                  >
                    <i className="bi bi-person-badge"></i> My Profile
                    <span
                      className={`badge rounded-pill ${
                        user ? 'bg-success' : 'bg-secondary'
                      }`}
                      style={{ fontSize: '0.65rem' }}
                    >
                      {user ? 'Online' : 'Guest'}
                    </span>
                  </span>
                </li>
              </>
            )}

            {user?.role === 'client' && (
              <li className="nav-item ms-lg-1">
                <button
                  className="btn btn-outline-dark position-relative rounded-pill px-3 py-1 fw-semibold"
                  onClick={() => setActivePage('checkout')}
                >
                  <i className="bi bi-bag-heart-fill text-danger me-1"></i> Cart
                  {totalCartItems > 0 && (
                    <span className="badge rounded-pill bg-danger ms-2">
                      {totalCartItems}
                    </span>
                  )}
                </button>
              </li>
            )}

            {isAdmin && (
              <>
                <li className="nav-item">
                  <span
                    className={`nav-link nav-link-custom d-inline-flex align-items-center gap-1 ${
                      activePage === 'admin-orders' ? 'active' : ''
                    }`}
                    onClick={() => setActivePage('admin-orders')}
                  >
                    <i className="bi bi-truck me-1"></i> Client Orders
                    {pendingOrdersCount > 0 && (
                      <span className="badge rounded-pill bg-danger">
                        {pendingOrdersCount}
                      </span>
                    )}
                  </span>
                </li>
                <li className="nav-item">
                  <span
                    className={`nav-link nav-link-custom ${activePage === 'admin-products' ? 'active' : ''}`}
                    onClick={() => setActivePage('admin-products')}
                  >
                    <i className="bi bi-box-seam me-1"></i> Manage Products
                  </span>
                </li>
                <li className="nav-item">
                  <span
                    className={`nav-link nav-link-custom ${activePage === 'admin-feedback' ? 'active' : ''}`}
                    onClick={() => setActivePage('admin-feedback')}
                  >
                    <i className="bi bi-chat-square-quote me-1"></i> Client Feedback
                  </span>
                </li>
              </>
            )}

            <li className="nav-item ms-lg-2 mt-2 mt-lg-0">
              {!user ? (
                <button
                  className="btn btn-spice"
                  onClick={() => setActivePage('login')}
                >
                  <i className="bi bi-person-circle me-1"></i> Sign In / Register
                </button>
              ) : (
                <div className="d-flex align-items-center gap-2">
                  <button
                    className="btn btn-sm btn-outline-danger rounded-pill px-3 fw-semibold"
                    onClick={onLogout}
                  >
                    <i className="bi bi-box-arrow-right me-1"></i> Logout
                  </button>
                </div>
              )}
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
}

/* ==================== WISHLIST PAGE ==================== */
function WishlistPage({ wishlistProducts, onAddToCart, onToggleWishlist, setActivePage }) {
  return (
    <div className="animate-fade-up">
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-2">
        <div>
          <span className="text-uppercase fw-bold small text-danger">
            <i className="bi bi-heart-fill me-1"></i> Personal Kitchen Favorites
          </span>
          <h2 className="fw-bold mb-0">Your Masala Wishlist ({wishlistProducts.length})</h2>
        </div>
        <button
          className="btn btn-outline-dark rounded-pill px-4"
          onClick={() => setActivePage('shop')}
        >
          <i className="bi bi-plus-circle me-1"></i> Explore More Spices
        </button>
      </div>

      {wishlistProducts.length === 0 ? (
        <div className="card border-0 shadow-sm rounded-4 p-5 text-center bg-white">
          <i className="bi bi-heartbreak fs-1 text-danger opacity-75 mb-3"></i>
          <h4>Your Wishlist is Currently Empty</h4>
          <p className="text-muted small mb-4">
            Tap the heart icon on any masala card in our store to save your favorite cooking blends here for quick ordering.
          </p>
          <div>
            <button className="btn btn-spice px-4" onClick={() => setActivePage('shop')}>
              Browse Masala Store
            </button>
          </div>
        </div>
      ) : (
        <div className="row g-4">
          {wishlistProducts.map((product) => (
            <div className="col-sm-6 col-lg-4 col-xl-3" key={product.id}>
              <MasalaCard
                product={product}
                onAddToCart={onAddToCart}
                isWishlisted={true}
                onToggleWishlist={onToggleWishlist}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ==================== MY PROFILE PAGE ==================== */
function MyProfilePage({
  user,
  orders,
  wishlistCount,
  onCancelOrder,
  onLogout,
  setActivePage
}) {
  const myOrders = user
    ? orders.filter(
        (ord) => ord.customerEmail.toLowerCase() === user.email.toLowerCase()
      )
    : [];

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'Delivered':
        return 'bg-success text-white';
      case 'Shipped':
        return 'bg-info text-dark';
      case 'Out for Delivery':
        return 'bg-primary text-white';
      case 'Packed':
        return 'bg-warning text-dark';
      case 'Cancelled':
        return 'bg-danger text-white';
      default:
        return 'bg-secondary text-white';
    }
  };

  return (
    <div className="animate-fade-up">
      <div className="mb-4">
        <span className="text-uppercase fw-bold small" style={{ color: 'var(--terracotta)' }}>
          Account & Portal Status
        </span>
        <h2 className="fw-bold display-6 mb-0">My SpiceNest Profile</h2>
      </div>

      {!user ? (
        <div className="card border-0 shadow-sm rounded-4 p-4 p-md-5 text-center bg-white">
          <div
            className="mx-auto mb-3 rounded-circle d-flex align-items-center justify-content-center"
            style={{ width: 76, height: 76, background: '#fee2e2', color: '#b91c1c' }}
          >
            <i className="bi bi-person-x-fill fs-1"></i>
          </div>
          <span className="badge bg-danger-subtle text-danger px-3 py-2 rounded-pill mx-auto mb-2">
            Portal Status: Not Logged In (Guest Mode)
          </span>
          <h3 className="fw-bold mt-1">You Are Currently Not Signed Into Your Portal</h3>
          <p className="text-muted mx-auto mb-4" style={{ maxWidth: 540 }}>
            Please sign in with your registered credentials or create a new client account first to order homemade masalas, track deliveries, and manage your profile.
          </p>
          <div className="d-flex flex-wrap justify-content-center gap-3">
            <button
              className="btn btn-spice px-4 py-2"
              onClick={() => setActivePage('login')}
            >
              <i className="bi bi-box-arrow-in-right me-2"></i>Sign In or Create Account
            </button>
            <button
              className="btn btn-outline-dark rounded-3 px-4 py-2"
              onClick={() => setActivePage('shop')}
            >
              Browse Masala Store
            </button>
          </div>
        </div>
      ) : (
        <div className="row g-4">
          <div className="col-lg-4">
            <div className="card border-0 shadow-sm rounded-4 p-4 h-100 bg-white">
              <div className="d-flex align-items-center gap-3 mb-3 pb-3 border-bottom">
                <div className="profile-avatar">
                  {user.name ? user.name.charAt(0).toUpperCase() : 'C'}
                </div>
                <div>
                  <span className="badge bg-success-subtle text-success border border-success px-2 py-1 rounded-pill mb-1">
                    <i className="bi bi-check-circle-fill me-1"></i> Portal Active & Logged In
                  </span>
                  <h4 className="fw-bold mb-0">{user.name}</h4>
                  <div className="small text-muted">{user.email}</div>
                </div>
              </div>

              <div className="small d-flex flex-column gap-2 mb-4">
                <div className="d-flex justify-content-between py-1 border-bottom">
                  <span className="text-muted">Account Role:</span>
                  <span className="fw-semibold text-capitalize">{user.role} Member</span>
                </div>
                {user.phone && (
                  <div className="d-flex justify-content-between py-1 border-bottom">
                    <span className="text-muted">Phone:</span>
                    <span className="fw-semibold">{user.phone}</span>
                  </div>
                )}
                <div className="d-flex justify-content-between py-1 border-bottom">
                  <span className="text-muted">Saved Wishlist:</span>
                  <span className="fw-semibold">{wishlistCount} Masalas</span>
                </div>
                <div className="d-flex justify-content-between py-1 border-bottom">
                  <span className="text-muted">Total Orders:</span>
                  <span className="fw-semibold">{myOrders.length}</span>
                </div>
                <div className="d-flex justify-content-between py-1">
                  <span className="text-muted">Session Started:</span>
                  <span className="fw-semibold">{user.loginTime || 'Active Now'}</span>
                </div>
              </div>

              <div className="mt-auto d-grid gap-2">
                <button
                  className="btn btn-spice"
                  onClick={() => setActivePage('shop')}
                >
                  <i className="bi bi-bag-plus me-1"></i> Order Fresh Masalas
                </button>
                <button
                  className="btn btn-outline-danger rounded-3"
                  onClick={onLogout}
                >
                  <i className="bi bi-box-arrow-right me-1"></i> Sign Out of Portal
                </button>
              </div>
            </div>
          </div>

          <div className="col-lg-8">
            <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h4 className="fw-bold mb-0">
                  <i className="bi bi-box2-heart text-danger me-2"></i>My Masala Orders & Delivery Status
                </h4>
                <span className="badge bg-warning-subtle text-dark px-3 py-2 rounded-pill">
                  {myOrders.length} Order(s)
                </span>
              </div>

              {myOrders.length === 0 ? (
                <div className="text-center py-5">
                  <i className="bi bi-basket fs-1 text-muted mb-2 d-block"></i>
                  <h5>No Orders Placed Yet</h5>
                  <p className="text-muted small mb-3">
                    Once you order homemade masalas from the store, your order status (Order Placed, Packed, Shipped, Delivered, or Cancelled) will appear here in real time.
                  </p>
                  <button
                    className="btn btn-spice px-4"
                    onClick={() => setActivePage('shop')}
                  >
                    Explore Masala Store
                  </button>
                </div>
              ) : (
                <div className="d-flex flex-column gap-3">
                  {myOrders.map((order) => (
                    <div
                      key={order.orderId}
                      className="border rounded-4 p-3 bg-light bg-opacity-50"
                    >
                      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 pb-2 mb-2 border-bottom">
                        <div>
                          <span className="fw-bold text-dark me-2">
                            Order #{order.orderId}
                          </span>
                          <span className="small text-muted">
                            • Placed on {order.orderDate} via {order.paymentMethod}
                          </span>
                        </div>
                        <span
                          className={`badge rounded-pill px-3 py-2 ${getStatusBadgeClass(
                            order.status
                          )}`}
                        >
                          {order.status}
                        </span>
                      </div>

                      <div className="small mb-2">
                        {order.items.map((item, idx) => (
                          <div
                            key={idx}
                            className="d-flex justify-content-between py-1"
                          >
                            <span>
                              <strong>{item.name}</strong> ({item.weight}g) × {item.qty}
                            </span>
                            <span className="fw-semibold">
                              ₹{item.price * item.qty}
                            </span>
                          </div>
                        ))}
                      </div>

                      <div className="d-flex flex-wrap justify-content-between align-items-center pt-2 border-top">
                        <div className="small text-muted">
                          <i className="bi bi-geo-alt me-1"></i>
                          {order.address}
                        </div>
                        <div className="d-flex align-items-center gap-3 mt-2 mt-sm-0">
                          <span className="fw-bold fs-6" style={{ color: 'var(--terracotta)' }}>
                            Total: ₹{order.totalAmount}
                          </span>
                          {(order.status === 'Order Placed' || order.status === 'Packed') && (
                            <button
                              className="btn btn-sm btn-outline-danger rounded-pill px-3"
                              onClick={() => onCancelOrder(order.orderId)}
                            >
                              Cancel Order
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ==================== SIGN IN & CREATE ACCOUNT PAGE ==================== */
function LoginPage({ registeredClients, onLogin, onRegister }) {
  const [authMode, setAuthMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const switchMode = (mode) => {
    setAuthMode(mode);
    setError('');
  };

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    setError('');

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) {
      setError('Please enter both your email address and password.');
      return;
    }

    if (cleanEmail === 'admin@spicenest.com' && password === 'admin123') {
      onLogin({
        name: 'Master Spice Admin',
        email: cleanEmail,
        role: 'admin'
      });
      return;
    }
    if (cleanEmail === 'admin@spicenest.com' && password !== 'admin123') {
      setError('Incorrect password. Please try again.');
      return;
    }

    const matchedAccount = registeredClients.find(
      (acc) => acc.email.toLowerCase() === cleanEmail
    );

    if (!matchedAccount) {
      setError(
        'No account found with this email. Please click "Create Account" first to register.'
      );
      return;
    }

    if (matchedAccount.password !== password) {
      setError('Incorrect password for this account. Please check and try again.');
      return;
    }

    onLogin({
      name: matchedAccount.name,
      email: matchedAccount.email,
      phone: matchedAccount.phone,
      address: matchedAccount.address,
      role: 'client'
    });
  };

  const handleRegisterSubmit = (e) => {
    e.preventDefault();
    setError('');

    const cleanEmail = email.trim().toLowerCase();
    const cleanPhone = phone.replace(/\D/g, '');
    if (!name.trim() || !cleanEmail || !password) {
      setError('Please fill in your full name, email address, and password.');
      return;
    }

    if (cleanPhone && cleanPhone.length !== 10) {
      setError('Phone number must contain exactly 10 digits (numbers only).');
      return;
    }

    if (password.length < 4) {
      setError('Please choose a password with at least 4 characters.');
      return;
    }

    if (cleanEmail === 'admin@spicenest.com') {
      setError('This email address is reserved. Please use another email.');
      return;
    }

    const alreadyExists = registeredClients.some(
      (acc) => acc.email.toLowerCase() === cleanEmail
    );
    if (alreadyExists) {
      setError('An account with this email already exists. Please sign in instead.');
      return;
    }

    onRegister({
      id: Date.now(),
      name: name.trim(),
      email: cleanEmail,
      phone: cleanPhone,
      address: address.trim(),
      password
    });
  };

  return (
    <div className="row justify-content-center my-4 animate-fade-up">
      <div className="col-lg-10 col-xl-9">
        <div className="login-card row g-0">
          <div className="col-md-5 login-visual">
            <div>
              <span className="badge bg-warning text-dark mb-3 px-3 py-2 rounded-pill fw-bold">
                100% Homemade Purity
              </span>
              <h2 className="fw-bold mb-3">Aroma That Tells a Story</h2>
              <p className="opacity-90 small">
                {authMode === 'login'
                  ? 'Sign in with your registered credentials to access your SpiceNest profile, order fresh stone-ground masalas, and track deliveries.'
                  : 'Create your free SpiceNest client account to order homemade masalas, save your wishlist, and track every order live.'}
              </p>
            </div>
            <div className="small opacity-75 border-top border-light border-opacity-25 pt-3">
              <i className="bi bi-shield-check me-1"></i> Verified Client Portal
            </div>
          </div>

          <div className="col-md-7 p-4 p-md-5">
            <div className="d-flex gap-2 mb-4 bg-light p-1 rounded-pill">
              <button
                type="button"
                className={`btn btn-sm flex-fill rounded-pill fw-semibold ${
                  authMode === 'login' ? 'btn-spice' : 'text-dark'
                }`}
                onClick={() => switchMode('login')}
              >
                Sign In
              </button>
              <button
                type="button"
                className={`btn btn-sm flex-fill rounded-pill fw-semibold ${
                  authMode === 'register' ? 'btn-spice' : 'text-dark'
                }`}
                onClick={() => switchMode('register')}
              >
                Create Account
              </button>
            </div>

            {error && (
              <div className="alert alert-danger py-2 small rounded-3">
                <i className="bi bi-exclamation-triangle-fill me-2"></i>
                {error}
              </div>
            )}

            {authMode === 'login' ? (
              <form onSubmit={handleLoginSubmit}>
                <h3 className="fw-bold mb-1">Welcome Back</h3>
                <p className="text-muted small mb-4">
                  Enter your registered email and password. New here? Switch to <strong>Create Account</strong> above first.
                </p>

                <div className="mb-3">
                  <label className="form-label small fw-semibold">Email Address</label>
                  <input
                    type="email"
                    className="form-control rounded-3"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>

                <div className="mb-4">
                  <label className="form-label small fw-semibold">Password</label>
                  <input
                    type="password"
                    className="form-control rounded-3"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>

                <button type="submit" className="btn btn-spice w-100 py-2 fs-6">
                  Sign In to Portal <i className="bi bi-arrow-right ms-1"></i>
                </button>
              </form>
            ) : (
              <form onSubmit={handleRegisterSubmit}>
                <h3 className="fw-bold mb-1">Create Client Account</h3>
                <p className="text-muted small mb-3">
                  Register once to unlock ordering, profile tracking, and doorstep masala delivery.
                </p>

                <div className="row g-2 mb-3">
                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">Full Name *</label>
                    <input
                      type="text"
                      className="form-control rounded-3"
                      placeholder="e.g., Priya Nair"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">Phone Number (10 Digits)</label>
                    <input
                      type="tel"
                      inputMode="numeric"
                      pattern="[0-9]{10}"
                      maxLength={10}
                      className="form-control rounded-3"
                      placeholder="9876543210"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    />
                  </div>
                </div>

                <div className="mb-3">
                  <label className="form-label small fw-semibold">Email Address *</label>
                  <input
                    type="email"
                    className="form-control rounded-3"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label small fw-semibold">Create Password *</label>
                  <input
                    type="password"
                    className="form-control rounded-3"
                    placeholder="Minimum 4 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>

                <div className="mb-4">
                  <label className="form-label small fw-semibold">Default Delivery Address</label>
                  <input
                    type="text"
                    className="form-control rounded-3"
                    placeholder="Flat / Street / City"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                  />
                </div>

                <button type="submit" className="btn btn-spice w-100 py-2 fs-6">
                  Create Account & Sign In <i className="bi bi-person-plus-fill ms-1"></i>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ==================== ADMIN CLIENT ORDERS MANAGEMENT PAGE ==================== */
function AdminOrdersPage({ orders, onUpdateOrderStatus }) {
  const [statusFilter, setStatusFilter] = useState('All');

  const ORDER_STATUSES = [
    'Order Placed',
    'Packed',
    'Shipped',
    'Out for Delivery',
    'Delivered',
    'Cancelled'
  ];

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'Delivered':
        return 'bg-success text-white';
      case 'Shipped':
        return 'bg-info text-dark';
      case 'Out for Delivery':
        return 'bg-primary text-white';
      case 'Packed':
        return 'bg-warning text-dark';
      case 'Cancelled':
        return 'bg-danger text-white';
      default:
        return 'bg-secondary text-white';
    }
  };

  const filteredOrders =
    statusFilter === 'All'
      ? orders
      : orders.filter((ord) => ord.status === statusFilter);

  const totalRevenue = orders
    .filter((o) => o.status !== 'Cancelled')
    .reduce((sum, o) => sum + o.totalAmount, 0);

  return (
    <div className="animate-fade-up">
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-3">
        <div>
          <span className="badge bg-danger mb-1">Admin Command Center</span>
          <h2 className="fw-bold mb-0">Client Masala Orders & Fulfillment</h2>
        </div>

        <div className="d-flex flex-wrap gap-2">
          <div className="bg-white px-3 py-2 rounded-4 shadow-sm border small">
            <span className="text-muted">Total Orders:</span>{' '}
            <strong className="fs-6">{orders.length}</strong>
          </div>
          <div className="bg-white px-3 py-2 rounded-4 shadow-sm border small">
            <span className="text-muted">Delivered:</span>{' '}
            <strong className="fs-6 text-success">
              {orders.filter((o) => o.status === 'Delivered').length}
            </strong>
          </div>
          <div className="bg-white px-3 py-2 rounded-4 shadow-sm border small">
            <span className="text-muted">Active Revenue:</span>{' '}
            <strong className="fs-6 text-danger">₹{totalRevenue}</strong>
          </div>
        </div>
      </div>

      <div className="card border-0 shadow-sm rounded-4 p-3 mb-4 bg-white">
        <div className="d-flex flex-wrap align-items-center gap-2">
          <span className="small fw-bold text-muted me-2">Filter by Status:</span>
          {['All', ...ORDER_STATUSES].map((st) => (
            <button
              key={st}
              className={`btn btn-sm rounded-pill px-3 fw-semibold ${
                statusFilter === st ? 'btn-spice' : 'btn-outline-secondary'
              }`}
              onClick={() => setStatusFilter(st)}
            >
              {st} (
              {st === 'All'
                ? orders.length
                : orders.filter((o) => o.status === st).length}
              )
            </button>
          ))}
        </div>
      </div>

      {filteredOrders.length === 0 ? (
        <div className="card border-0 shadow-sm rounded-4 p-5 text-center bg-white">
          <i className="bi bi-inbox fs-1 text-muted mb-2"></i>
          <h5>No orders in "{statusFilter}" status</h5>
        </div>
      ) : (
        <div className="row g-3">
          {filteredOrders.map((order) => (
            <div className="col-12" key={order.orderId}>
              <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
                <div className="row g-3 align-items-center">
                  <div className="col-lg-4">
                    <div className="d-flex align-items-center gap-2 mb-1">
                      <span className="fw-bold fs-5 text-dark">#{order.orderId}</span>
                      <span
                        className={`badge rounded-pill px-3 py-1 ${getStatusBadgeClass(
                          order.status
                        )}`}
                      >
                        {order.status}
                      </span>
                    </div>
                    <div className="fw-semibold small">
                      <i className="bi bi-person-fill text-danger me-1"></i>
                      {order.customerName} ({order.customerEmail})
                    </div>
                    <div className="small text-muted">
                      <i className="bi bi-telephone me-1"></i>
                      {order.phone} • {order.orderDate}
                    </div>
                    <div className="small text-muted mt-1">
                      <i className="bi bi-geo-alt-fill text-warning me-1"></i>
                      {order.address}
                    </div>
                  </div>

                  <div className="col-lg-5">
                    <div className="p-3 rounded-3" style={{ background: '#fdfaf5' }}>
                      <div className="small fw-bold text-uppercase text-muted mb-2">
                        Ordered Masala Items ({order.paymentMethod})
                      </div>
                      {order.items.map((item, idx) => (
                        <div
                          key={idx}
                          className="d-flex justify-content-between small py-1 border-bottom border-light"
                        >
                          <span>
                            <strong>{item.name}</strong> ({item.weight}g) × {item.qty}
                          </span>
                          <span className="fw-semibold">₹{item.price * item.qty}</span>
                        </div>
                      ))}
                      <div className="d-flex justify-content-between fw-bold pt-2">
                        <span>Total Amount</span>
                        <span style={{ color: 'var(--terracotta)' }}>
                          ₹{order.totalAmount}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="col-lg-3">
                    <label className="form-label small fw-bold text-muted">
                      Update Order Fulfillment Status
                    </label>
                    <select
                      className="form-select fw-semibold mb-2"
                      value={order.status}
                      onChange={(e) =>
                        onUpdateOrderStatus(order.orderId, e.target.value)
                      }
                    >
                      {ORDER_STATUSES.map((statusOption) => (
                        <option key={statusOption} value={statusOption}>
                          {statusOption}
                        </option>
                      ))}
                    </select>

                    <div className="d-flex gap-1">
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-info flex-fill"
                        onClick={() =>
                          onUpdateOrderStatus(order.orderId, 'Shipped')
                        }
                      >
                        Shipped
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-success flex-fill"
                        onClick={() =>
                          onUpdateOrderStatus(order.orderId, 'Delivered')
                        }
                      >
                        Delivered
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger flex-fill"
                        onClick={() =>
                          onUpdateOrderStatus(order.orderId, 'Cancelled')
                        }
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ==================== CONTACT & FEEDBACK PAGE ==================== */
function ContactPage({ user, products, onAddFeedback }) {
  const [customerName, setCustomerName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [spiceName, setSpiceName] = useState(products[0]?.name || 'Royal Shahi Garam Masala');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!comment.trim()) return;

    onAddFeedback({
      id: Date.now(),
      customerName: customerName.trim() || 'Valued Customer',
      email: email.trim() || 'guest@spicenest.com',
      spiceName,
      rating,
      comment: comment.trim(),
      date: new Date().toISOString().split('T')[0]
    });
    setComment('');
    setRating(5);
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 4500);
  };

  return (
    <div className="animate-fade-up">
      <div className="text-center mb-4">
        <span className="text-uppercase fw-bold small" style={{ color: 'var(--terracotta)' }}>
          Get In Touch With Our Kitchen
        </span>
        <h2 className="fw-bold display-6">Contact SpiceNest & Share Feedback</h2>
        <p className="text-muted">
          Have a question about bulk spice orders, custom masala blends, or want to share how your dish turned out? Reach out below.
        </p>
      </div>

      <div className="row g-4">
        <div className="col-lg-5">
          <div className="card border-0 shadow-sm rounded-4 p-4 h-100" style={{ background: '#291d16', color: '#fdfaf5' }}>
            <h4 className="fw-bold text-warning mb-3">SpiceNest Kitchen Studio</h4>
            <p className="small opacity-75 mb-4">
              Every batch is freshly ground in small quantities. Visit our studio or contact our spice specialists directly.
            </p>

            <div className="d-flex flex-column gap-3 small">
              <div className="d-flex align-items-start gap-3">
                <span className="badge bg-warning text-dark p-2 rounded-3">
                  <i className="bi bi-geo-alt-fill fs-6"></i>
                </span>
                <div>
                  <div className="fw-bold text-warning">Kitchen & Store Address</div>
                  <div className="opacity-90">
                    Plot 42, Spice Heritage Lane, Road No. 36, Jubilee Hills, Hyderabad, Telangana — 500033
                  </div>
                </div>
              </div>

              <div className="d-flex align-items-start gap-3">
                <span className="badge bg-warning text-dark p-2 rounded-3">
                  <i className="bi bi-telephone-fill fs-6"></i>
                </span>
                <div>
                  <div className="fw-bold text-warning">Phone & WhatsApp</div>
                  <div className="opacity-90">+91 98765 43210 / +91 40 2355 8899</div>
                </div>
              </div>

              <div className="d-flex align-items-start gap-3">
                <span className="badge bg-warning text-dark p-2 rounded-3">
                  <i className="bi bi-envelope-fill fs-6"></i>
                </span>
                <div>
                  <div className="fw-bold text-warning">Email Support</div>
                  <div className="opacity-90">hello@spicenest.com</div>
                </div>
              </div>

              <div className="d-flex align-items-start gap-3">
                <span className="badge bg-warning text-dark p-2 rounded-3">
                  <i className="bi bi-clock-fill fs-6"></i>
                </span>
                <div>
                  <div className="fw-bold text-warning">Fresh Grinding Hours</div>
                  <div className="opacity-90">Monday – Saturday: 9:00 AM – 7:30 PM IST</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-lg-7">
          <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
            <h4 className="fw-bold mb-1">Send Message or Kitchen Feedback</h4>
            <p className="text-muted small mb-4">
              Your feedback is recorded directly for our Admin & Master Spice Blenders to review.
            </p>

            {submitted && (
              <div className="alert alert-success py-2 small rounded-3 d-flex align-items-center gap-2">
                <i className="bi bi-check-circle-fill"></i>
                <span>Your message and feedback have been securely submitted!</span>
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="row g-3 mb-3">
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Your Name</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Enter your name"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    required
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Your Email</label>
                  <input
                    type="email"
                    className="form-control"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="row g-3 mb-3 align-items-center">
                <div className="col-md-7">
                  <label className="form-label small fw-semibold">Masala / Inquiry Topic</label>
                  <select
                    className="form-select"
                    value={spiceName}
                    onChange={(e) => setSpiceName(e.target.value)}
                  >
                    {products.map((p) => (
                      <option key={p.id} value={p.name}>
                        {p.name}
                      </option>
                    ))}
                    <option value="Custom Bulk Order / General Inquiry">
                      Custom Bulk Order / General Inquiry
                    </option>
                  </select>
                </div>

                <div className="col-md-5">
                  <label className="form-label small fw-semibold d-block">Experience Rating</label>
                  <div>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        type="button"
                        key={star}
                        className={`star-btn ${star <= rating ? 'filled' : ''}`}
                        onClick={() => setRating(star)}
                      >
                        ★
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mb-4">
                <label className="form-label small fw-semibold">Your Message / Cooking Feedback</label>
                <textarea
                  className="form-control"
                  rows="4"
                  placeholder="Share your feedback on our masalas, aroma, or ask a question..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  required
                ></textarea>
              </div>

              <button type="submit" className="btn btn-spice w-100 py-2 fs-6">
                Send Message & Feedback <i className="bi bi-send-fill ms-1"></i>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ==================== ABOUT PAGE ==================== */
function AboutPage({ setActivePage }) {
  return (
    <div className="animate-fade-up">
      <section className="about-banner mb-5 shadow-lg">
        <div className="row align-items-center g-4">
          <div className="col-lg-7">
            <span className="badge bg-warning text-dark px-3 py-2 rounded-pill fw-bold mb-3">
              Our Heritage & Craft
            </span>
            <h1 className="display-5 fw-bold mb-3">
              Born in a Home Kitchen, Ground for Yours
            </h1>
            <p className="lead opacity-90 mb-4">
              SpiceNest began with a simple promise: Indian masalas should smell like freshly roasted whole spices, never stale factory dust. Every pouch is sun-cured, slow-roasted in cast-iron kadhais, and cold stone-ground in small batches.
            </p>
            <div className="d-flex flex-wrap gap-3">
              <button
                className="btn btn-spice px-4 py-2"
                onClick={() => setActivePage('shop')}
              >
                Explore Our Masalas <i className="bi bi-arrow-right ms-1"></i>
              </button>
            </div>
          </div>
          <div className="col-lg-5">
            <img
              src="https://images.unsplash.com/photo-1532336414038-cf19250c5757?auto=format&fit=crop&w=900&q=80"
              alt="Traditional Indian whole spices and mortar"
              className="img-fluid rounded-4 shadow border border-warning border-opacity-25"
              style={{ height: 310, width: '100%', objectFit: 'cover' }}
            />
          </div>
        </div>
      </section>

      <section className="row g-4 mb-5 text-center">
        {[
          { number: '100%', label: 'Zero Artificial Colors or Fillers', icon: 'bi-shield-check' },
          { number: '14+', label: 'Single-Origin Farm Spices Sourced', icon: 'bi-flower1' },
          { number: '48 Hrs', label: 'Ground & Sealed Fresh Before Dispatch', icon: 'bi-clock-history' },
          { number: '4.9 ★', label: 'Rated by Home Chefs Across India', icon: 'bi-award' }
        ].map((stat, idx) => (
          <div className="col-6 col-md-3" key={idx}>
            <div className="feature-card h-100">
              <i className={`bi ${stat.icon} fs-2 text-danger mb-2 d-block`}></i>
              <h3 className="fw-bold mb-1" style={{ color: 'var(--terracotta)' }}>
                {stat.number}
              </h3>
              <p className="small text-muted mb-0">{stat.label}</p>
            </div>
          </div>
        ))}
      </section>

      <section className="mb-4">
        <div className="text-center mb-4">
          <span className="text-uppercase fw-bold small" style={{ color: 'var(--terracotta)' }}>
            From Farm Harvest to Your Spice Box
          </span>
          <h2 className="fw-bold">How SpiceNest Crafts Every Batch</h2>
        </div>

        <div className="row g-4">
          <div className="col-md-4">
            <div className="feature-card h-100">
              <span className="step-badge">1</span>
              <h5 className="fw-bold">Direct Harvest Sourcing</h5>
              <p className="small text-muted mb-0">
                We source Byadagi & Kashmiri chillies, high-curcumin Salem turmeric, Unjha cumin, and Idukki green cardamom directly from trusted family farms.
              </p>
            </div>
          </div>
          <div className="col-md-4">
            <div className="feature-card h-100">
              <span className="step-badge">2</span>
              <h5 className="fw-bold">Sun-Curing & Hand Sorting</h5>
              <p className="small text-muted mb-0">
                Each spice is naturally sun-dried on clean terracotta terraces and hand-sorted to remove stems, dust, and moisture before roasting.
              </p>
            </div>
          </div>
          <div className="col-md-4">
            <div className="feature-card h-100">
              <span className="step-badge">3</span>
              <h5 className="fw-bold">Low-Heat Stone Grinding</h5>
              <p className="small text-muted mb-0">
                Traditional slow-RPM stone grinding keeps temperatures low so volatile essential oils stay locked inside every spoonful.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

/* ==================== HOME LANDING PAGE ==================== */
function HomePage({ products, setActivePage, onAddToCart, wishlistIds, onToggleWishlist }) {
  const normalizedWishlist = wishlistIds.map((id) => Number(id));

  return (
    <div className="animate-fade-up">
      <section className="hero-banner mb-5">
        <span className="spice-particle particle-1">🌶️</span>
        <span className="spice-particle particle-2">🌿</span>
        <span className="spice-particle particle-3">✨</span>
        <span className="spice-particle particle-4">🫚</span>

        <div className="row align-items-center g-4 position-relative" style={{ zIndex: 2 }}>
          <div className="col-lg-7">
            <span className="badge bg-warning text-dark px-3 py-2 rounded-pill fw-bold mb-3">
              <i className="bi bi-stars me-1"></i> Hand-Roasted & Stone-Ground Daily
            </span>
            <h1 className="display-5 fw-bold mb-3">
              Authentic Homemade Masalas for Everyday Indian Cooking
            </h1>
            <p className="lead opacity-90 mb-4">
              From fiery Kashmiri Mirch to aromatic 14-spice Shahi Garam Masala—crafted in small home batches with zero artificial colors or preservatives.
            </p>
            <div className="d-flex flex-wrap gap-3">
              <button
                className="btn btn-spice btn-pulse px-4 py-3"
                onClick={() => setActivePage('shop')}
              >
                Explore All Masalas <i className="bi bi-arrow-right ms-2"></i>
              </button>
              <button
                className="btn btn-outline-light rounded-3 px-4 py-3 fw-semibold"
                onClick={() => setActivePage('about')}
              >
                Our Kitchen Story
              </button>
            </div>
          </div>

          <div className="col-lg-5">
            <div className="hero-img-frame">
              <img
                src="/images/hero-spicenest.png"
                alt="Spice Nest - Pure, Authentic, Aromatic Spices"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="mb-5">
        <div className="row g-4">
          <div className="col-md-4">
            <div className="feature-card h-100">
              <div className="feature-icon-box">
                <i className="bi bi-brightness-high-fill"></i>
              </div>
              <h4 className="fw-bold">100% Sun-Cured Raw Spices</h4>
              <p className="text-muted small mb-0">
                Single-origin chillies, Salem turmeric, and Idukki cardamom naturally sun-dried to preserve natural essential oils.
              </p>
            </div>
          </div>
          <div className="col-md-4">
            <div className="feature-card h-100">
              <div className="feature-icon-box">
                <i className="bi bi-disc-fill"></i>
              </div>
              <h4 className="fw-bold">Cold Stone-Ground Texture</h4>
              <p className="text-muted small mb-0">
                Low-temperature slow grinding prevents heat scorch, keeping the vibrant color and sweet aroma intact.
              </p>
            </div>
          </div>
          <div className="col-md-4">
            <div className="feature-card h-100">
              <div className="feature-icon-box">
                <i className="bi bi-journal-check"></i>
              </div>
              <h4 className="fw-bold">Recipe-Ready Guidance</h4>
              <p className="text-muted small mb-0">
                Every masala jar lists exact dishes, pairing ingredients, and spice levels so your home cooking shines.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section>
        <div className="d-flex justify-content-between align-items-end mb-4">
          <div>
            <span className="text-uppercase fw-bold small" style={{ color: 'var(--terracotta)' }}>
              Kitchen Favorites
            </span>
            <h2 className="fw-bold mb-0">Bestselling Homemade Masalas</h2>
          </div>
          <button
            className="btn btn-link text-decoration-none fw-bold"
            style={{ color: 'var(--terracotta)' }}
            onClick={() => setActivePage('shop')}
          >
            View Full Catalog <i className="bi bi-chevron-right"></i>
          </button>
        </div>

        <div className="row g-4">
          {products.slice(0, 4).map((product) => (
            <div className="col-sm-6 col-lg-3" key={product.id}>
              <MasalaCard
                product={product}
                onAddToCart={onAddToCart}
                isWishlisted={normalizedWishlist.includes(Number(product.id))}
                onToggleWishlist={onToggleWishlist}
              />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

/* ==================== MASALA CARD COMPONENT ==================== */
function MasalaCard({ product, onAddToCart, isWishlisted, onToggleWishlist }) {
  const [weight, setWeight] = useState(100);

  const multiplier = weight === 100 ? 1 : weight === 250 ? 2.3 : 4.4;
  const calculatedPrice = Math.round(product.basePrice * multiplier);

  return (
    <div className="masala-card">
      <div className="masala-img-wrap">
        <img src={product.image} alt={product.name} loading="lazy" />
        <span className="category-badge">{product.category}</span>
        <button
          type="button"
          className={`wishlist-card-btn ${isWishlisted ? 'wishlisted' : ''}`}
          onClick={(e) => {
            e.stopPropagation();
            onToggleWishlist(product);
          }}
          title={isWishlisted ? 'Remove from Wishlist' : 'Save to Wishlist'}
        >
          <i className={`bi ${isWishlisted ? 'bi-heart-fill' : 'bi-heart'}`}></i>
        </button>
        <span className="heat-badge">{product.heatLevel}</span>
      </div>

      <div className="p-3 d-flex flex-column flex-grow-1">
        <h5 className="fw-bold mb-1">{product.name}</h5>
        <p className="small text-muted mb-2">
          <strong className="text-dark">Ingredients:</strong> {product.ingredients}
        </p>
        <div
          className="p-2 rounded-3 small mb-3"
          style={{ background: '#fef9ef', borderLeft: '3px solid var(--saffron)' }}
        >
          <i className="bi bi-fire text-danger me-1"></i>
          <strong>Best for:</strong> {product.cookingUse}
        </div>

        <div className="mt-auto">
          <div className="d-flex gap-2 mb-3">
            {[100, 250, 500].map((w) => (
              <button
                key={w}
                type="button"
                className={`weight-pill flex-fill ${weight === w ? 'active' : ''}`}
                onClick={() => setWeight(w)}
              >
                {w}g
              </button>
            ))}
          </div>

          <div className="d-flex justify-content-between align-items-center pt-2 border-top">
            <div>
              <span className="small text-muted d-block">Pack Price</span>
              <span className="fs-5 fw-bold" style={{ color: 'var(--terracotta)' }}>
                ₹{calculatedPrice}
              </span>
            </div>
            <button
              className="btn btn-spice btn-sm px-3 py-2"
              onClick={() => onAddToCart(product, weight, calculatedPrice)}
            >
              <i className="bi bi-cart-plus me-1"></i> Add
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ==================== MASALA CATALOG / STORE PAGE ==================== */
function ShopPage({ products, onAddToCart, wishlistIds, onToggleWishlist }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const categories = ['All', 'Ground Masalas', 'Signature Blends', 'Whole Spices'];
  const normalizedWishlist = wishlistIds.map((id) => Number(id));

  const filteredProducts = products.filter((item) => {
    const matchesCat =
      selectedCategory === 'All' || item.category === selectedCategory;
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      item.name.toLowerCase().includes(q) ||
      item.cookingUse.toLowerCase().includes(q) ||
      item.ingredients.toLowerCase().includes(q);
    return matchesCat && matchesSearch;
  });

  return (
    <div className="animate-fade-up">
      <div className="text-center mb-4">
        <h2 className="fw-bold display-6">Homemade Masala & Spice Pantry</h2>
        <p className="text-muted">
          Select any masala below to view its pure ingredients, cooking dishes, and pack sizes.
        </p>
      </div>

      <div className="card border-0 shadow-sm rounded-4 p-3 mb-4 bg-white">
        <div className="row g-3 align-items-center">
          <div className="col-md-5">
            <div className="input-group">
              <span className="input-group-text bg-white border-end-0">
                <i className="bi bi-search text-muted"></i>
              </span>
              <input
                type="text"
                className="form-control border-start-0"
                placeholder="Search by masala, dish (e.g., Biryani, Dal)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          <div className="col-md-7 d-flex flex-wrap gap-2 justify-content-md-end">
            {categories.map((cat) => (
              <button
                key={cat}
                className={`btn btn-sm rounded-pill px-3 fw-semibold ${
                  selectedCategory === cat ? 'btn-spice' : 'btn-outline-secondary'
                }`}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {filteredProducts.length === 0 ? (
        <div className="text-center py-5">
          <i className="bi bi-search fs-1 text-muted"></i>
          <h5 className="mt-3">No masalas matched your search</h5>
          <p className="text-muted small">Try clearing filters or searching for Turmeric, Biryani, or Chilli.</p>
        </div>
      ) : (
        <div className="row g-4">
          {filteredProducts.map((product) => (
            <div className="col-sm-6 col-lg-4 col-xl-3" key={product.id}>
              <MasalaCard
                product={product}
                onAddToCart={onAddToCart}
                isWishlisted={normalizedWishlist.includes(Number(product.id))}
                onToggleWishlist={onToggleWishlist}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ==================== CHECKOUT & PAYMENT PAGE ==================== */
function CheckoutPage({ cart, user, updateCartQty, onPlaceOrder, setActivePage }) {
  const [address, setAddress] = useState(
    user?.address || 'Flat 402, Saffron Residency, Jubilee Hills, Hyderabad'
  );
  const [phone, setPhone] = useState(
    user?.phone ? user.phone.replace(/\D/g, '').slice(0, 10) : '9876543210'
  );
  const [phoneError, setPhoneError] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [paymentDetail, setPaymentDetail] = useState('homechef@okicici');
  const [showSuccessPopup, setShowSuccessPopup] = useState(false);
  const [orderId, setOrderId] = useState('');

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const shipping = subtotal > 499 || subtotal === 0 ? 0 : 40;
  const total = subtotal + shipping;

  const handlePaymentSubmit = (e) => {
    e.preventDefault();
    if (cart.length === 0) return;

    const cleanPhone = phone.replace(/\D/g, '');
    if (cleanPhone.length !== 10) {
      setPhoneError('Please enter a valid 10-digit phone number (numbers only).');
      return;
    }
    setPhoneError('');

    const generatedId = 'SN-' + Math.floor(100000 + Math.random() * 900000);
    const newOrderRecord = {
      orderId: generatedId,
      customerName: user?.name || 'Home Chef',
      customerEmail: user?.email || 'client@spicenest.com',
      phone: cleanPhone,
      address: address.trim(),
      paymentMethod,
      totalAmount: total,
      status: 'Order Placed',
      orderDate: new Date().toISOString().split('T')[0],
      items: cart.map((c) => ({
        name: c.name,
        weight: c.weight,
        qty: c.qty,
        price: c.price
      }))
    };

    setOrderId(generatedId);
    onPlaceOrder(newOrderRecord);
    setShowSuccessPopup(true);
  };

  return (
    <div className="animate-fade-up">
      <h2 className="fw-bold mb-4">Your Spice Basket & Checkout</h2>

      {cart.length === 0 && !showSuccessPopup ? (
        <div className="card border-0 shadow-sm rounded-4 p-5 text-center bg-white">
          <i className="bi bi-bag-x fs-1 text-muted mb-3"></i>
          <h4>Your spice basket is empty</h4>
          <p className="text-muted">Explore our fresh stone-ground masalas and add them to your cart.</p>
          <div>
            <button className="btn btn-spice" onClick={() => setActivePage('shop')}>
              Browse Masala Store
            </button>
          </div>
        </div>
      ) : (
        <div className="row g-4">
          <div className="col-lg-7">
            <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
              <h5 className="fw-bold mb-3">
                <i className="bi bi-geo-alt-fill text-danger me-2"></i>Delivery Information
              </h5>
              <form onSubmit={handlePaymentSubmit}>
                <div className="row g-3 mb-4">
                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">Recipient Name</label>
                    <input
                      type="text"
                      className="form-control"
                      defaultValue={user?.name}
                      required
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">Contact Number (10 Digits)</label>
                    <input
                      type="tel"
                      inputMode="numeric"
                      pattern="[0-9]{10}"
                      maxLength={10}
                      className="form-control"
                      placeholder="9876543210"
                      value={phone}
                      onChange={(e) => {
                        const digitsOnly = e.target.value.replace(/\D/g, '').slice(0, 10);
                        setPhone(digitsOnly);
                        if (digitsOnly.length === 10) setPhoneError('');
                      }}
                      required
                    />
                    {phoneError && (
                      <div className="text-danger small mt-1">{phoneError}</div>
                    )}
                  </div>
                  <div className="col-12">
                    <label className="form-label small fw-semibold">Full Kitchen Delivery Address</label>
                    <textarea
                      className="form-control"
                      rows="2"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      required
                    ></textarea>
                  </div>
                </div>

                <h5 className="fw-bold mb-3">
                  <i className="bi bi-credit-card-2-front-fill text-warning me-2"></i>Select Payment Method
                </h5>

                <div className="d-flex flex-wrap gap-2 mb-3">
                  {['UPI', 'Card', 'Cash on Delivery'].map((method) => (
                    <button
                      type="button"
                      key={method}
                      className={`btn btn-sm rounded-pill px-3 fw-semibold ${
                        paymentMethod === method ? 'btn-dark' : 'btn-outline-secondary'
                      }`}
                      onClick={() => setPaymentMethod(method)}
                    >
                      {method}
                    </button>
                  ))}
                </div>

                {paymentMethod === 'UPI' && (
                  <div className="mb-4">
                    <label className="form-label small fw-semibold">UPI ID (GPay / PhonePe / Paytm)</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="yourname@upi"
                      value={paymentDetail}
                      onChange={(e) => setPaymentDetail(e.target.value)}
                      required
                    />
                  </div>
                )}

                {paymentMethod === 'Card' && (
                  <div className="row g-2 mb-4">
                    <div className="col-12">
                      <input
                        type="text"
                        className="form-control"
                        placeholder="Card Number (XXXX XXXX XXXX 4242)"
                        required
                      />
                    </div>
                    <div className="col-6">
                      <input type="text" className="form-control" placeholder="MM/YY" required />
                    </div>
                    <div className="col-6">
                      <input type="password" className="form-control" placeholder="CVV" required />
                    </div>
                  </div>
                )}

                {paymentMethod === 'Cash on Delivery' && (
                  <div className="alert alert-warning small py-2 mb-4">
                    Pay via cash or QR scan upon doorstep delivery of your fresh masalas.
                  </div>
                )}

                <button type="submit" className="btn btn-spice w-100 py-3 fs-6">
                  <i className="bi bi-lock-fill me-2"></i>
                  Complete Payment • ₹{total}
                </button>
              </form>
            </div>
          </div>

          <div className="col-lg-5">
            <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
              <h5 className="fw-bold mb-3">Order Summary</h5>
              {cart.map((item) => (
                <div
                  key={item.key}
                  className="d-flex align-items-center justify-content-between py-2 border-bottom"
                >
                  <div className="d-flex align-items-center gap-2">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="rounded-3"
                      style={{ width: 48, height: 48, objectFit: 'cover' }}
                    />
                    <div>
                      <div className="fw-semibold small">{item.name}</div>
                      <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                        {item.weight}g pack • ₹{item.price}
                      </div>
                    </div>
                  </div>
                  <div className="d-flex align-items-center gap-2">
                    <button
                      className="btn btn-sm btn-outline-secondary px-2 py-0"
                      onClick={() => updateCartQty(item.key, -1)}
                    >
                      -
                    </button>
                    <span className="fw-bold small">{item.qty}</span>
                    <button
                      className="btn btn-sm btn-outline-secondary px-2 py-0"
                      onClick={() => updateCartQty(item.key, 1)}
                    >
                      +
                    </button>
                  </div>
                </div>
              ))}

              <div className="mt-3">
                <div className="d-flex justify-content-between small mb-1">
                  <span className="text-muted">Items Subtotal</span>
                  <span>₹{subtotal}</span>
                </div>
                <div className="d-flex justify-content-between small mb-2">
                  <span className="text-muted">Packaging & Delivery</span>
                  <span className="text-success fw-semibold">
                    {shipping === 0 ? 'FREE' : `₹${shipping}`}
                  </span>
                </div>
                <div className="d-flex justify-content-between fs-5 fw-bold border-top pt-2">
                  <span>Total Payable</span>
                  <span style={{ color: 'var(--terracotta)' }}>₹{total}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {showSuccessPopup && (
        <div className="custom-modal-backdrop">
          <div className="custom-modal-box animate-pop">
            <div className="success-checkmark">
              <i className="bi bi-check-lg"></i>
            </div>
            <span className="badge bg-success-subtle text-success px-3 py-1 rounded-pill mb-2">
              Order ID: {orderId}
            </span>
            <h3 className="fw-bold mb-2">Payment Successful!</h3>
            <p className="text-muted small mb-4">
              Thank you, <strong>{user?.name}</strong>! Your masala order is now confirmed and visible in <strong>My Profile</strong> as well as our kitchen dispatch queue.
            </p>
            <div className="d-flex gap-2 justify-content-center">
              <button
                className="btn btn-spice px-4"
                onClick={() => {
                  setShowSuccessPopup(false);
                  setActivePage('profile');
                }}
              >
                Track in My Profile
              </button>
              <button
                className="btn btn-outline-dark rounded-3 px-3"
                onClick={() => {
                  setShowSuccessPopup(false);
                  setActivePage('shop');
                }}
              >
                Continue Shopping
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ==================== ADMIN PRODUCT MANAGER PAGE ==================== */
function AdminProductsPage({ products, onAddProduct, onUpdateProduct, onDeleteProduct }) {
  const [editingId, setEditingId] = useState(null);
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Ground Masalas');
  const [basePrice, setBasePrice] = useState('');
  const [heatLevel, setHeatLevel] = useState('Medium • Aromatic');
  const [cookingUse, setCookingUse] = useState('');
  const [ingredients, setIngredients] = useState('');
  const [image, setImage] = useState(IMAGE_PRESETS[0].url);

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setCategory('Ground Masalas');
    setBasePrice('');
    setHeatLevel('Medium • Aromatic');
    setCookingUse('');
    setIngredients('');
    setImage(IMAGE_PRESETS[0].url);
  };

  const startEdit = (item) => {
    setEditingId(item.id);
    setName(item.name);
    setCategory(item.category);
    setBasePrice(String(item.basePrice));
    setHeatLevel(item.heatLevel);
    setCookingUse(item.cookingUse);
    setIngredients(item.ingredients);
    setImage(item.image);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !basePrice) return;

    const payload = {
      id: editingId || Date.now(),
      name: name.trim(),
      category,
      basePrice: Number(basePrice),
      heatLevel: heatLevel.trim() || 'Aromatic',
      cookingUse: cookingUse.trim() || 'Everyday Indian curries, dals & marinades',
      ingredients: ingredients.trim() || '100% pure home-roasted whole spices',
      image: image.trim() || IMAGE_PRESETS[0].url
    };

    if (editingId) {
      onUpdateProduct(payload);
    } else {
      onAddProduct(payload);
    }
    resetForm();
  };

  return (
    <div className="animate-fade-up">
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-4">
        <div>
          <span className="badge bg-danger mb-1">Admin Command Center</span>
          <h2 className="fw-bold mb-0">Manage Homemade Masala Catalog</h2>
        </div>
        <span className="text-muted small">
          Add new masalas or edit existing items—all changes sync live with the Storefront.
        </span>
      </div>

      <div className="row g-4">
        <div className="col-lg-5">
          <div className={`card border-0 shadow-sm rounded-4 p-4 bg-white ${editingId ? 'border border-2 border-warning' : ''}`}>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="fw-bold mb-0">
                {editingId ? (
                  <>
                    <i className="bi bi-pencil-square text-warning me-2"></i>Edit Masala Item
                  </>
                ) : (
                  <>
                    <i className="bi bi-plus-circle-fill text-success me-2"></i>Add New Masala Item
                  </>
                )}
              </h5>
              {editingId && (
                <button
                  type="button"
                  className="btn btn-sm btn-outline-secondary rounded-pill"
                  onClick={resetForm}
                >
                  Cancel Edit
                </button>
              )}
            </div>

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label small fw-semibold">Masala / Spice Name</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g., Malnad Black Pepper Powder"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="row g-2 mb-3">
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Category</label>
                  <select
                    className="form-select"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    <option value="Ground Masalas">Ground Masalas</option>
                    <option value="Signature Blends">Signature Blends</option>
                    <option value="Whole Spices">Whole Spices</option>
                  </select>
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">100g Base Price (₹)</label>
                  <input
                    type="number"
                    className="form-control"
                    placeholder="160"
                    min="20"
                    value={basePrice}
                    onChange={(e) => setBasePrice(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="mb-3">
                <label className="form-label small fw-semibold">Heat & Aroma Profile</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g., Bold & Pungent"
                  value={heatLevel}
                  onChange={(e) => setHeatLevel(e.target.value)}
                />
              </div>

              <div className="mb-3">
                <label className="form-label small fw-semibold">Best Cooking Dishes / Usage</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g., Pepper chicken, rasam, soups & omelettes"
                  value={cookingUse}
                  onChange={(e) => setCookingUse(e.target.value)}
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label small fw-semibold">Key Ingredients</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g., Sun-dried Wayanad black peppercorns"
                  value={ingredients}
                  onChange={(e) => setIngredients(e.target.value)}
                  required
                />
              </div>

              <div className="mb-2">
                <label className="form-label small fw-semibold">Spice Image Path / URL</label>
                <input
                  type="text"
                  className="form-control"
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  required
                />
              </div>

              <div className="mb-4">
                <span className="small text-muted d-block mb-1">Or pick a quick spice photo preset:</span>
                <div className="d-flex flex-wrap gap-1">
                  {IMAGE_PRESETS.map((preset) => (
                    <button
                      type="button"
                      key={preset.label}
                      className="btn btn-xs btn-outline-secondary rounded-pill py-0 px-2"
                      style={{ fontSize: '0.72rem' }}
                      onClick={() => setImage(preset.url)}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              <button type="submit" className="btn btn-spice w-100 py-2">
                {editingId ? (
                  <>
                    <i className="bi bi-check2-circle me-2"></i>Save Updated Masala
                  </>
                ) : (
                  <>
                    <i className="bi bi-cloud-upload-fill me-2"></i>Publish to Storefront
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        <div className="col-lg-7">
          <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
            <h5 className="fw-bold mb-3">Live Storefront Inventory ({products.length} Items)</h5>
            <div className="table-responsive">
              <table className="table align-middle">
                <thead className="table-light">
                  <tr>
                    <th>Spice Item</th>
                    <th>Category</th>
                    <th>100g Price</th>
                    <th className="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((item) => (
                    <tr key={item.id} className={editingId === item.id ? 'table-warning' : ''}>
                      <td>
                        <div className="d-flex align-items-center gap-2">
                          <img
                            src={item.image}
                            alt={item.name}
                            className="rounded-3"
                            style={{ width: 44, height: 44, objectFit: 'cover' }}
                          />
                          <div>
                            <div className="fw-bold small">{item.name}</div>
                            <div className="text-muted" style={{ fontSize: '0.73rem' }}>
                              {item.cookingUse.slice(0, 40)}...
                            </div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="badge bg-warning-subtle text-dark">{item.category}</span>
                      </td>
                      <td className="fw-bold">₹{item.basePrice}</td>
                      <td className="text-end">
                        <div className="d-inline-flex gap-1">
                          <button
                            className="btn btn-sm btn-outline-primary rounded-pill"
                            onClick={() => startEdit(item)}
                            title="Edit Spice"
                          >
                            <i className="bi bi-pencil-fill"></i>
                          </button>
                          <button
                            className="btn btn-sm btn-outline-danger rounded-pill"
                            onClick={() => onDeleteProduct(item.id)}
                            title="Delete Spice"
                          >
                            <i className="bi bi-trash"></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ==================== ADMIN CUSTOMER FEEDBACK INBOX ==================== */
function AdminFeedbackPage({ feedbackList }) {
  const avgRating =
    feedbackList.length > 0
      ? (
          feedbackList.reduce((sum, f) => sum + f.rating, 0) / feedbackList.length
        ).toFixed(1)
      : '0.0';

  return (
    <div className="animate-fade-up">
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-4">
        <div>
          <span className="badge bg-danger mb-1">Admin Command Center</span>
          <h2 className="fw-bold mb-0">Client Contact Messages & Feedback</h2>
        </div>
        <div className="bg-white px-4 py-2 rounded-4 shadow-sm border">
          <span className="small text-muted me-2">Average Rating:</span>
          <span className="fw-bold fs-5 text-warning">★ {avgRating}</span>
          <span className="small text-muted ms-1">({feedbackList.length} entries)</span>
        </div>
      </div>

      {feedbackList.length === 0 ? (
        <div className="card border-0 shadow-sm rounded-4 p-5 text-center bg-white">
          <p className="text-muted mb-0">No client feedback or messages submitted yet.</p>
        </div>
      ) : (
        <div className="row g-3">
          {feedbackList.map((fb) => (
            <div className="col-md-6" key={fb.id}>
              <div className="card border-0 shadow-sm rounded-4 p-4 h-100 bg-white">
                <div className="d-flex justify-content-between align-items-start mb-2">
                  <div>
                    <h6 className="fw-bold mb-0">{fb.customerName}</h6>
                    {fb.email && (
                      <div className="small text-muted">{fb.email}</div>
                    )}
                    <span className="small text-danger fw-semibold">
                      Topic / Masala: {fb.spiceName}
                    </span>
                  </div>
                  <span className="badge bg-warning-subtle text-dark px-2 py-1">
                    {'★'.repeat(fb.rating)} ({fb.rating}/5)
                  </span>
                </div>
                <p className="text-dark small my-2">"{fb.comment}"</p>
                <div className="mt-auto pt-2 border-top small text-muted">
                  Submitted on {fb.date}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ==================== FOOTER COMPONENT ==================== */
function Footer({ user, setActivePage }) {
  const isAdmin = user?.role === 'admin';

  return (
    <footer className="footer-spicenest pt-5 pb-4">
      <div className="container">
        <div className="row g-4 pb-4 border-bottom border-light border-opacity-10">
          <div className="col-lg-4 col-md-6">
            <span className="brand-font fs-3 text-warning fw-bold d-block mb-2">
              <i className="bi bi-fire me-2"></i>SpiceNest
            </span>
            <p className="small text-light opacity-75 mb-3">
              Small-batch, sun-dried, and cold stone-ground homemade masalas crafted with pure whole spices—bringing authentic Indian kitchen aroma to every meal.
            </p>
            <div className="d-flex gap-3 fs-5">
              <a href="#instagram" onClick={(e) => e.preventDefault()} className="footer-link" aria-label="Instagram">
                <i className="bi bi-instagram"></i>
              </a>
              <a href="#facebook" onClick={(e) => e.preventDefault()} className="footer-link" aria-label="Facebook">
                <i className="bi bi-facebook"></i>
              </a>
              <a href="#whatsapp" onClick={(e) => e.preventDefault()} className="footer-link" aria-label="WhatsApp">
                <i className="bi bi-whatsapp"></i>
              </a>
              <a href="#youtube" onClick={(e) => e.preventDefault()} className="footer-link" aria-label="YouTube">
                <i className="bi bi-youtube"></i>
              </a>
            </div>
          </div>

          <div className="col-lg-3 col-md-6">
            <h6 className="text-uppercase fw-bold text-warning mb-3">Quick Links</h6>
            <ul className="list-unstyled small d-flex flex-column gap-2 mb-0">
              {!isAdmin ? (
                <>
                  <li>
                    <span className="footer-link" onClick={() => setActivePage('home')}>
                      <i className="bi bi-chevron-right me-1"></i> Home
                    </span>
                  </li>
                  <li>
                    <span className="footer-link" onClick={() => setActivePage('shop')}>
                      <i className="bi bi-chevron-right me-1"></i> Masala Store
                    </span>
                  </li>
                  <li>
                    <span className="footer-link" onClick={() => setActivePage('about')}>
                      <i className="bi bi-chevron-right me-1"></i> About Our Kitchen
                    </span>
                  </li>
                  <li>
                    <span className="footer-link" onClick={() => setActivePage('wishlist')}>
                      <i className="bi bi-chevron-right me-1"></i> Saved Wishlist
                    </span>
                  </li>
                  <li>
                    <span className="footer-link" onClick={() => setActivePage('contact')}>
                      <i className="bi bi-chevron-right me-1"></i> Contact & Feedback
                    </span>
                  </li>
                  <li>
                    <span className="footer-link" onClick={() => setActivePage('profile')}>
                      <i className="bi bi-chevron-right me-1"></i> My Profile & Orders
                    </span>
                  </li>
                </>
              ) : (
                <>
                  <li>
                    <span className="footer-link" onClick={() => setActivePage('admin-orders')}>
                      <i className="bi bi-chevron-right me-1"></i> Client Orders
                    </span>
                  </li>
                  <li>
                    <span className="footer-link" onClick={() => setActivePage('admin-products')}>
                      <i className="bi bi-chevron-right me-1"></i> Manage Products
                    </span>
                  </li>
                  <li>
                    <span className="footer-link" onClick={() => setActivePage('admin-feedback')}>
                      <i className="bi bi-chevron-right me-1"></i> Client Feedback
                    </span>
                  </li>
                </>
              )}
            </ul>
          </div>

          <div className="col-lg-5 col-md-12">
            <h6 className="text-uppercase fw-bold text-warning mb-3">Contact & Kitchen Studio</h6>
            <ul className="list-unstyled small d-flex flex-column gap-2 mb-0">
              <li className="d-flex align-items-start gap-2">
                <i className="bi bi-geo-alt-fill text-warning mt-1"></i>
                <span>
                  <strong>Kitchen Address:</strong> Plot 42, Spice Heritage Lane, Road No. 36, Jubilee Hills, Hyderabad, Telangana — 500033, India
                </span>
              </li>
              <li className="d-flex align-items-center gap-2">
                <i className="bi bi-telephone-fill text-warning"></i>
                <span>
                  <strong>Contact Number:</strong>{' '}
                  <a href="tel:+919876543210" className="footer-link">
                    +91 98765 43210
                  </a>{' '}
                  / +91 40 2355 8899
                </span>
              </li>
              <li className="d-flex align-items-center gap-2">
                <i className="bi bi-envelope-fill text-warning"></i>
                <span>
                  <strong>Email Support:</strong>{' '}
                  <a href="mailto:hello@spicenest.com" className="footer-link">
                    hello@spicenest.com
                  </a>
                </span>
              </li>
              <li className="d-flex align-items-center gap-2">
                <i className="bi bi-clock-fill text-warning"></i>
                <span>
                  <strong>Grinding Hours:</strong> Mon – Sat, 9:00 AM – 7:30 PM IST
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-3 d-flex flex-column flex-sm-row justify-content-between align-items-center small text-light opacity-75">
          <span>&copy; {new Date().getFullYear()} SpiceNest Homemade Kitchens. All Rights Reserved.</span>
          <span>FSSAI Certified Small-Batch Spice Studio</span>
        </div>
      </div>
    </footer>
  );
}

