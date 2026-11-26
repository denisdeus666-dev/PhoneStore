import { useLocation, useNavigate } from 'react-router-dom';
import AdminDashboard from './admin/AdminDashboard.jsx';
import CustomerAccount from './pages/CustomerAccount.jsx';
import { useEffect, useState } from 'react';
import './App.css';
import products from './data/products.js';

function App() {
  const [cartItems, setCartItems] = useState(() => {
    const savedCart = localStorage.getItem('phoneStoreCart');

    return savedCart ? JSON.parse(savedCart) : [];
  });
  const location = useLocation();
  const navigate = useNavigate();
  const [customer, setCustomer] = useState(() => {
    const savedProfile = localStorage.getItem('augdenCustomerProfile');
    return savedProfile ? JSON.parse(savedProfile) : null;
  });
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [checkoutMessage, setCheckoutMessage] = useState('');
  const [search, setSearch] = useState('');
  const [selectedBrand, setSelectedBrand] = useState('All');
  const [selectedSeries, setSelectedSeries] = useState('All');
  const [sortBy, setSortBy] = useState('featured');
  const [wishlistIds, setWishlistIds] = useState(() => {
    const saved = localStorage.getItem('phoneStoreWishlist');
    return saved ? JSON.parse(saved) : [];
  });
  const [compareIds, setCompareIds] = useState([]);
  const [compareOpen, setCompareOpen] = useState(false);
  const [notification, setNotification] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [storeProducts, setStoreProducts] = useState(products);

  useEffect(() => {
    fetch('/api/products')
      .then((response) => {
        if (!response.ok) throw new Error('Could not load products');
        return response.json();
      })
      .then((apiProducts) => {
        if (apiProducts.length > 0) setStoreProducts(apiProducts);
      })
      .catch(() => setStoreProducts(products));
  }, []);

  useEffect(() => {
    localStorage.setItem(
      'phoneStoreCart',
      JSON.stringify(cartItems)
    );
  }, [cartItems]);

  useEffect(() => {
    localStorage.setItem(
      'phoneStoreWishlist',
      JSON.stringify(wishlistIds)
    );
  }, [wishlistIds]);

  const brands = ['All', 'Apple', 'Samsung', 'Tecno', 'Infinix', 'Xiaomi'];
  if (location.pathname === '/admin') {
    return <AdminDashboard />;
  }
  if (location.pathname === '/account') {
    return (
      <CustomerAccount
        customer={customer}
        onAuthenticated={setCustomer}
        onSignOut={() => setCustomer(null)}
      />
    );
  }
  // Add a product to the cart
  function addToCart(product) {
    setCartItems((currentItems) => {
      const existingItem = currentItems.find(
        (item) => item.id === product.id
      );

      if (existingItem) {
        return currentItems.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [...currentItems, { ...product, quantity: 1 }];
    });

    setCartOpen(true);
  }

  // Increase or decrease product quantity
  function updateQuantity(productId, change) {
    setCartItems((currentItems) =>
      currentItems
        .map((item) =>
          item.id === productId
            ? { ...item, quantity: item.quantity + change }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }

  // Remove a product
  function removeFromCart(productId) {
    setCartItems((currentItems) =>
      currentItems.filter((item) => item.id !== productId)
    );
  }

  const cartCount = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const cartTotal = cartItems.reduce(
    (total, item) => total + (Number(item.price) || 0) * item.quantity,
    0
  );

  const hasUnpricedItems = cartItems.some(
    (item) => item.price === null || item.price === undefined
  );

  const availableSeries = [
    'All',
    ...new Set(
      storeProducts
        .filter((product) =>
          selectedBrand === 'All' || product.brand === selectedBrand
        )
        .map((product) => product.series)
        .filter(Boolean)
    )
  ];

  const filteredProducts = getSortedProducts(storeProducts.filter((product) => {
    const matchesBrand =
      selectedBrand === 'All' || product.brand === selectedBrand;

    const matchesSeries =
      selectedSeries === 'All' || product.series === selectedSeries;

    const matchesSearch =
      product.name.toLowerCase().includes(search.toLowerCase()) ||
      product.brand.toLowerCase().includes(search.toLowerCase()) ||
      (product.series || '').toLowerCase().includes(search.toLowerCase());

    return matchesBrand && matchesSeries && matchesSearch;
  }));

  function toggleWishlist(productId) {
    setWishlistIds((current) =>
      current.includes(productId)
        ? current.filter((id) => id !== productId)
        : [...current, productId]
    );
  }

  function toggleCompare(productId) {
    setCompareIds((current) => {
      if (current.includes(productId)) {
        return current.filter((id) => id !== productId);
      }

      if (current.length >= 3) {
        setNotification('You can compare up to 3 phones at a time.');
        return current;
      }

      return [...current, productId];
    });
  }

  function getSortedProducts(items) {
    const sorted = [...items];

    if (sortBy === 'price-low') {
      return sorted.sort((a, b) => (Number(a.price) || 0) - (Number(b.price) || 0));
    }

    if (sortBy === 'price-high') {
      return sorted.sort((a, b) => (Number(b.price) || 0) - (Number(a.price) || 0));
    }

    if (sortBy === 'name') {
      return sorted.sort((a, b) => a.name.localeCompare(b.name));
    }

    return sorted;
  }

  return (
    <div className="website">

      {/* Navigation */}
      <header className="navbar">
        <div className="logo">
          AugDen <span>Phones</span>
        </div>

        <nav>
          <a href="#home">Home</a>
          <a href="#phones">Phones</a>
          <a href="#about">About Us</a>
          <a href="#contact">Contact</a>
          <a href="/account">{customer ? 'My Account' : 'Sign in'}</a>
          <a href="/admin">Admin</a>
        </nav>

        <button
          className="cart-button"
          onClick={() => setCartOpen(!cartOpen)}
        >
          🛒 Cart ({cartCount})
        </button>
      </header>

      {/* Shopping cart */}
      {cartOpen && (
        <section className="cart-section">
          <div className="cart-heading">
            <h2>Your Shopping Cart</h2>
            <button onClick={() => setCartOpen(false)}>Close ✕</button>
          </div>

          {cartItems.length === 0 ? (
            <p>Your cart is empty. Start shopping!</p>
          ) : (
            <>
              {cartItems.map((item) => (
                <div className="cart-item" key={item.id}>
                  <img src={item.image} alt={item.name} />

                  <div className="cart-item-details">
                    <h3>{item.name}</h3>

                    <p>
                      {item.price === null
                        ? 'Price on request'
                        : `UGX ${Number(item.price).toLocaleString('en-UG')}`}
                    </p>

                    <div className="quantity-controls">
                      <button
                        onClick={() => updateQuantity(item.id, -1)}
                      >
                        −
                      </button>

                      <span>{item.quantity}</span>

                      <button
                        onClick={() => updateQuantity(item.id, 1)}
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <button
                    className="remove-button"
                    onClick={() => removeFromCart(item.id)}
                  >
                    Remove
                  </button>
                </div>
              ))}

              <div className="cart-total">
                <h3>
                  Subtotal: UGX {cartTotal.toLocaleString('en-UG')}
                </h3>

                {hasUnpricedItems && (
                  <p>
                    Some products have no set price yet.
                    The final total cannot be calculated.
                  </p>
                )}
              </div>
              <button
                className="checkout-button"
                onClick={() => {
                  setCartOpen(false);
                  setCheckoutMessage('');
                  if (!customer) {
                    navigate('/account');
                    setNotification('Sign in or create an account to continue to checkout.');
                  } else {
                    setCheckoutOpen(true);
                  }
                }}
              >
                Proceed to Checkout →
              </button>
            </>
          )}
        </section>
      )}

      {/* Customer Checkout */}
      {checkoutOpen && (
        <section className="checkout-section">
          <div className="checkout-heading">
            <h2>Complete Your Order</h2>

            <button
              onClick={() => setCheckoutOpen(false)}
            >
              Close ✕
            </button>
          </div>

          <form
            className="checkout-form"
            onSubmit={async (event) => {
              event.preventDefault();

              if (hasUnpricedItems) {
                setCheckoutMessage('Some products still need selling prices before an order can be placed.');
                return;
              }

              const form = new FormData(event.currentTarget);
              const response = await fetch('/api/orders', {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  Authorization: `Bearer ${localStorage.getItem('augdenCustomerToken') || ''}`
                },
                body: JSON.stringify({
                  customerName: form.get('customerName'),
                  telephone: form.get('telephone'),
                  email: form.get('email'),
                  district: form.get('district'),
                  address: form.get('address'),
                  paymentMethod: form.get('payment'),
                  items: cartItems
                })
              });

              const data = await response.json();
              if (!response.ok) {
                setCheckoutMessage(data.error || 'The order could not be saved.');
                return;
              }

              setCartItems([]);
              setCheckoutMessage(`Order ${data.reference} saved successfully. Total: UGX ${data.total.toLocaleString('en-UG')}.`);
            }}
          >
            <h3>Customer Information</h3>

            <label>Full Name</label>
            <input
              type="text"
              placeholder="Enter your full name"
              name="customerName"
              value={customer?.fullName || ''}
              readOnly
              required
            />

            <label>Telephone Number</label>
            <input
              type="tel"
              placeholder="e.g. 0771234567"
              pattern="(\+256|0)[0-9]{9}"
              title="Enter a valid Ugandan mobile number"
              name="telephone"
              value={customer?.telephone || ''}
              readOnly
              required
            />

            <label>Email Address</label>
            <input
              type="email"
              placeholder="Enter your email address"
              name="email"
              value={customer?.email || ''}
              readOnly
              required
            />

            <h3>Delivery Information</h3>

            <label>District or City</label>
            <input
              type="text"
              placeholder="e.g. Mbarara, Kampala"
              name="district"
              required
            />

            <label>Delivery Address</label>
            <textarea
              placeholder="Enter your area, street or location details"
              rows="3"
              name="address"
              required
            />

            <h3>Payment Method</h3>

            <label className="payment-option">
              <input
                type="radio"
                name="payment"
                value="Mobile Money"
                required
              />
              Mobile Money
            </label>

            <label className="payment-option">
              <input
                type="radio"
                name="payment"
                value="Cash on Delivery"
              />
              Cash on Delivery
            </label>

            <div className="checkout-summary">
              <h3>Order Summary</h3>

              {cartItems.map((item) => (
                <p key={item.id}>
                  {item.name} × {item.quantity}
                </p>
              ))}

              <h3>
                Total: UGX {cartTotal.toLocaleString('en-UG')}
              </h3>

              {hasUnpricedItems && (
                <p className="checkout-warning">
                  Selling prices are missing for some products.
                </p>
              )}
            </div>

            <button
              type="submit"
              className="place-order-button"
            >
              Validate Order Details
            </button>

            {checkoutMessage && (
              <p className="checkout-message">
                {checkoutMessage}
              </p>
            )}
          </form>
        </section>
      )}


      {/* Hero section */}
      <section className="hero" id="home">
        <div className="hero-content">
          <p className="eyebrow">YOUR TRUSTED PHONE SHOP</p>

          <h1>
            Find Your Perfect
            <span> Smartphone.</span>
          </h1>

          <p className="hero-description">
            Discover quality smartphones at competitive prices.
            Shop your favourite brands with confidence.
          </p>

          <a href="#phones" className="shop-button">
            Explore Phones →
          </a>
        </div>

        <div className="hero-image">
          <img
            src="https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=900"
            alt="Modern smartphone"
          />
        </div>
      </section>

      {/* Categories */}
      <section className="categories" id="phones">
        <div className="section-heading">
          <p className="eyebrow">SHOP BY BRAND</p>
          <h2>Explore Our Categories</h2>
        </div>

        <div className="category-grid">
          {brands.filter((brand) => brand !== 'All').map((brand) => (
            <button
              key={brand}
              className="category-card"
              onClick={() => setSelectedBrand(brand)}
            >
              {brand}
            </button>
          ))}
        </div>
      </section>

      {/* Product catalogue */}
      <section className="products">
        <div className="section-heading">
          <p className="eyebrow">OUR COLLECTION</p>
          <h2>Smartphones Available</h2>
          <p>Find a phone that suits your needs and budget.</p>
        </div>

        <div className="catalogue-controls">
          <input
            type="text"
            placeholder="Search for a phone or brand..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          <select
            value={selectedBrand}
            onChange={(event) => {
              setSelectedBrand(event.target.value);
              setSelectedSeries('All');
            }}
          >
            {brands.map((brand) => (
              <option key={brand} value={brand}>
                {brand === 'All' ? 'All brands' : brand}
              </option>
            ))}
          </select>

          <select
            value={selectedSeries}
            onChange={(event) => setSelectedSeries(event.target.value)}
          >
            {availableSeries.map((series) => (
              <option key={series} value={series}>
                {series === 'All' ? 'All series' : series}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(event) => setSortBy(event.target.value)}
            aria-label="Sort phones"
          >
            <option value="featured">Featured</option>
            <option value="name">Name: A to Z</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
          </select>
        </div>

        {compareIds.length > 0 && (
          <div className="compare-bar">
            <div>
              <strong>Compare phones</strong>
              <span>{compareIds.length} selected (maximum 3)</span>
            </div>

            <div className="compare-bar-actions">
              <button onClick={() => setCompareOpen(true)} disabled={compareIds.length < 2}>
                View Comparison
              </button>
              <button onClick={() => setCompareIds([])}>Clear</button>
            </div>
          </div>
        )}

        <div className="product-grid">
          {filteredProducts.map((product) => (
            <article className="product-card" key={product.id}>
              <div className="product-card-actions">
                <button
                  className={wishlistIds.includes(product.id) ? 'wishlist-button active' : 'wishlist-button'}
                  onClick={() => toggleWishlist(product.id)}
                  aria-label="Add to wishlist"
                >
                  {wishlistIds.includes(product.id) ? '♥' : '♡'}
                </button>

                <button
                  className={compareIds.includes(product.id) ? 'compare-check active' : 'compare-check'}
                  onClick={() => toggleCompare(product.id)}
                >
                  {compareIds.includes(product.id) ? '✓ Comparing' : '+ Compare'}
                </button>
              </div>

              <div className="product-image">
                <img src={product.image} alt={product.name} />
              </div>

              <div className="product-info">
                <p className="product-brand">{product.brand}</p>
                <h3>{product.name}</h3>

                <p className="product-specs">
                  {product.storage} · {product.condition}
                </p>

                <p className="product-price">
                  {product.price === null || product.price === undefined
                    ? 'Price on request'
                    : `UGX ${Number(product.price).toLocaleString('en-UG')}`}
                </p>

                <p className="stock-status">
                  {(product.stock ?? 0) > 0 ? '● In stock' : '● Availability on request'}
                </p>

                <div className="product-buttons">
                  <button
                    className="details-button"
                    onClick={() =>
                      setSelectedProduct(
                        selectedProduct?.id === product.id ? null : product
                      )
                    }
                  >
                    {selectedProduct?.id === product.id
                      ? 'Hide Details'
                      : 'View Details'}
                  </button>

                  <button
                    className="add-cart-button"
                    onClick={() => addToCart(product)}
                  >
                    Add to Cart
                  </button>
                </div>

                <a
                  className="whatsapp-button"
                  href={`https://wa.me/256740908619?text=${encodeURIComponent(`Hello AugDen Phones, I am interested in the ${product.brand} ${product.name}.`)}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  WhatsApp Enquiry
                </a>

                {selectedProduct?.id === product.id && (
                  <div className="product-details">
                    <h4>Product Details</h4>
                    <p><strong>Phone:</strong> {product.name}</p>
                    <p><strong>Brand:</strong> {product.brand}</p>
                    <p><strong>Storage:</strong> {product.storage}</p>
                    <p><strong>Condition:</strong> {product.condition}</p>

                    {product.model && (
                      <p><strong>Model:</strong> {product.model}</p>
                    )}

                    {product.stock !== undefined && (
                      <p><strong>Available Stock:</strong> {product.stock}</p>
                    )}
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>

        {filteredProducts.length === 0 && (
          <p className="no-products">
            No phones match your search.
          </p>
        )}
      </section>

      {/* Competitive advantages */}
      <section className="about" id="about">
        <p className="eyebrow">WHY AUGDEN PHONES</p>
        <h2>Shopping Made Easier and More Confident</h2>

        <div className="advantages-grid">
          <article>
            <span>01</span>
            <h3>Wide Model Selection</h3>
            <p>Explore every available series across leading smartphone brands in one place.</p>
          </article>

          <article>
            <span>02</span>
            <h3>Compare Before Buying</h3>
            <p>Compare up to three phones side by side, including storage, condition and stock.</p>
          </article>

          <article>
            <span>03</span>
            <h3>Fast Local Support</h3>
            <p>Ask questions directly through WhatsApp and get help before placing an order.</p>
          </article>

          <article>
            <span>04</span>
            <h3>Flexible Shopping</h3>
            <p>Save favourites, manage a cart and select delivery or mobile money options.</p>
          </article>
        </div>
      </section>

      {/* Footer */}
      <footer id="contact">
        <h2>AugDen Phones</h2>
        <p>Your trusted smartphone shop in Uganda.</p>
        <p>WhatsApp: 0740 908 619</p>
        <p>© 2026 AugDen Phones. All rights reserved.</p>
      </footer>

      {notification && (
        <div className="feature-toast" role="status">
          {notification}
          <button onClick={() => setNotification('')}>×</button>
        </div>
      )}

      {compareOpen && (
        <section className="comparison-modal" role="dialog" aria-modal="true">
          <div className="comparison-panel">
            <div className="comparison-heading">
              <div>
                <p className="eyebrow">PHONE COMPARISON</p>
                <h2>Compare Your Favourite Phones</h2>
              </div>
              <button onClick={() => setCompareOpen(false)}>Close ✕</button>
            </div>

            <div className="comparison-grid">
              {storeProducts
                .filter((product) => compareIds.includes(product.id))
                .map((product) => (
                  <article key={product.id}>
                    <img src={product.image} alt={product.name} />
                    <h3>{product.name}</h3>
                    <p><strong>Brand:</strong> {product.brand}</p>
                    <p><strong>Series:</strong> {product.series || 'Standard'}</p>
                    <p><strong>Storage:</strong> {product.storage}</p>
                    <p><strong>Condition:</strong> {product.condition}</p>
                    <p><strong>Stock:</strong> {product.stock ?? 'Ask for availability'}</p>
                    <p className="comparison-price">
                      {product.price
                        ? `UGX ${Number(product.price).toLocaleString('en-UG')}`
                        : 'Price on request'}
                    </p>
                  </article>
                ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

export default App;

