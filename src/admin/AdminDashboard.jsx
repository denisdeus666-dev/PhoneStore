import { useEffect, useState } from 'react';
import './AdminDashboar.css';

function AdminDashboard() {
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [isAuthenticated, setIsAuthenticated] = useState(Boolean(sessionStorage.getItem('augdenAdminToken')));
  const [login, setLogin] = useState({ username: '', password: '' });
  const [loginError, setLoginError] = useState('');
  const token = sessionStorage.getItem('augdenAdminToken');
  const [showForm, setShowForm] = useState(false);

  const [newProduct, setNewProduct] = useState({
    name: '', brand: 'Samsung', model: '', price: '', stock: '',
    image: '', storage: '', condition: 'New'
  });

  useEffect(() => {
    if (!isAuthenticated) return;

    const headers = { Authorization: `Bearer ${token}` };
    Promise.all([
      fetch('/api/products').then((response) => response.json()),
      fetch('/api/admin/orders', { headers }).then((response) => {
        if (!response.ok) throw new Error('Unable to load orders');
        return response.json();
      })
    ]).then(([productData, orderData]) => {
      setProducts(productData);
      setOrders(orderData);
    }).catch((error) => setLoginError(error.message));
  }, [isAuthenticated, token]);

  async function submitLogin(event) {
    event.preventDefault();
    setLoginError('');

    const response = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(login)
    });
    const data = await response.json();

    if (!response.ok) {
      setLoginError(data.error || 'Login failed.');
      return;
    }

    sessionStorage.setItem('augdenAdminToken', data.token);
    setIsAuthenticated(true);
  }

  function handleChange(event) {
    const { name, value } = event.target;

    setNewProduct((previous) => ({
      ...previous,
      [name]: value
    }));
  }

  async function addProduct(event) {
    event.preventDefault();

    const response = await fetch('/api/admin/products', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(newProduct)
    });

    if (!response.ok) {
      const data = await response.json();
      setLoginError(data.error || 'Could not save product.');
      return;
    }

    const savedProduct = await response.json();
    setProducts((previous) => [...previous, savedProduct]);
    setNewProduct({ name: '', brand: 'Samsung', model: '', price: '', stock: '', image: '', storage: '', condition: 'New' });
    setShowForm(false);
  }

  async function deleteProduct(productId) {
    if (!window.confirm('Are you sure you want to delete this product?')) return;

    const response = await fetch(`/api/admin/products/${productId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` }
    });

    if (response.ok) {
      setProducts((previous) => previous.filter((product) => product.id !== productId));
    }
  }

  async function editProduct(product) {
    const newPrice = window.prompt(
      'Enter the new selling price:',
      product.price
    );

    if (newPrice === null) return;

    const newStock = window.prompt(
      'Enter the new stock quantity:',
      product.stock
    );

    if (newStock === null) return;

    if (
      newPrice.trim() === '' ||
      newStock.trim() === '' ||
      !Number.isFinite(Number(newPrice)) ||
      !Number.isInteger(Number(newStock)) ||
      Number(newPrice) <= 0 ||
      Number(newStock) < 0
    ) {
      alert('Enter a valid price and whole-number stock quantity.');
      return;
    }

    const response = await fetch(`/api/admin/products/${product.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ ...product, price: Number(newPrice), stock: Number(newStock) })
    });

    if (!response.ok) return;

    setProducts((previous) => previous.map((item) =>
      item.id === product.id
        ? { ...item, price: Number(newPrice), stock: Number(newStock) }
        : item
    ));
  }

  if (!isAuthenticated) {
    return (
      <section className="admin-login">
        <form onSubmit={submitLogin} className="admin-login-card">
          <h1>AugDen Phones Admin</h1>
          <p>Administrator login is required.</p>
          {loginError && <p className="checkout-warning">{loginError}</p>}
          <label>Username</label>
          <input value={login.username} onChange={(event) => setLogin((current) => ({ ...current, username: event.target.value }))} required />
          <label>Password</label>
          <input type="password" value={login.password} onChange={(event) => setLogin((current) => ({ ...current, password: event.target.value }))} required />
          <button type="submit">Sign In</button>
        </form>
      </section>
    );
  }

  return (
    <div className="admin-dashboard">

      <aside className="admin-sidebar">
        <h2>AugDen <span>Phones</span></h2>

        <p>ADMIN PANEL</p>

        <a href="#overview">Dashboard</a>
        <a href="#inventory">Products</a>
        <a href="#inventory">Inventory</a>
        <a href="#orders">Orders</a>
        <a href="#settings">Settings</a>
      </aside>

      <main className="admin-main">

        <header className="admin-header">
          <div>
            <h1>Admin Dashboard</h1>
            <p>Manage your smartphone business.</p>
          </div>

          <div className="admin-user-actions">
            <span>Administrator</span>
            <button onClick={() => {
              sessionStorage.removeItem('augdenAdminToken');
              setIsAuthenticated(false);
            }}>Logout</button>
          </div>
        </header>

        <section className="admin-stats" id="overview">

          <div className="stat-card">
            <p>Total Products</p>
            <h2>{products.length}</h2>
          </div>

          <div className="stat-card">
            <p>Total Stock</p>
            <h2>{products.reduce((total, item) => total + Number(item.stock || 0), 0)}</h2>
          </div>

          <div className="stat-card">
            <p>Product Brands</p>
            <h2>
              {[...new Set(products.map((product) => product.brand))].length}
            </h2>
          </div>

        </section>

        <section className="inventory-section" id="inventory">

          <div className="inventory-heading">
            <div>
              <h2>Product Inventory</h2>
              <p>Manage the smartphones in your shop.</p>
            </div>

            <button onClick={() => setShowForm(!showForm)}>
              {showForm ? 'Close Form' : '+ Add Product'}
            </button>
          </div>

          {showForm && (
            <form className="admin-form" onSubmit={addProduct}>

              <h3>New Smartphone</h3>

              <label>Phone Name</label>
              <input
                name="name"
                value={newProduct.name}
                onChange={handleChange}
                placeholder="e.g. Samsung Galaxy S24"
                required
              />

              <label>Brand</label>
              <select
                name="brand"
                value={newProduct.brand}
                onChange={handleChange}
              >
                <option>Samsung</option>
                <option>Apple</option>
                <option>Tecno</option>
                <option>Infinix</option>
                <option>Xiaomi</option>
                <option>Other</option>
              </select>

              <label>Model</label>
              <input
                name="model"
                value={newProduct.model}
                onChange={handleChange}
                placeholder="Phone model"
                required
              />

              <label>Storage</label>
              <input
                name="storage"
                value={newProduct.storage}
                onChange={handleChange}
                placeholder="e.g. 256GB"
                required
              />

              <label>Selling Price (UGX)</label>
              <input
                type="number"
                name="price"
                value={newProduct.price}
                onChange={handleChange}
                min="1"
                required
              />

              <label>Available Stock</label>
              <input
                type="number"
                name="stock"
                value={newProduct.stock}
                onChange={handleChange}
                min="0"
                required
              />

              <label>Product Image URL</label>
              <input
                name="image"
                value={newProduct.image}
                onChange={handleChange}
                placeholder="Paste image URL"
                required
              />

              <label>Condition</label>
              <select
                name="condition"
                value={newProduct.condition}
                onChange={handleChange}
              >
                <option>New</option>
                <option>Used</option>
                <option>Refurbished</option>
              </select>

              <button type="submit">
                Save Product
              </button>

            </form>
          )}

          <div className="admin-product-list">

            {products.length === 0 ? (
              <p>No products have been added to this dashboard yet.</p>
            ) : (
              products.map((product) => (
                <div className="admin-product" key={product.id}>
                  <img src={product.image} alt={product.name} />

                  <div>
                    <h3>{product.name}</h3>
                    <p>{product.brand} · {product.storage}</p>
                    <p>{product.price == null ? 'Price not set' : `UGX ${Number(product.price).toLocaleString('en-UG')}`}</p>
                    <p>Stock: {product.stock}</p>
                    <div className="product-actions">
                      <button onClick={() => editProduct(product)}>Edit</button>
                      <button onClick={() => deleteProduct(product.id)}>Delete</button>
                    </div>
                  </div>
                </div>
              ))
            )}

          </div>

        </section>

        <section id="orders" className="admin-placeholder">
          <h2>Customer Orders</h2>
          {orders.length === 0 ? (
            <p>No customer orders have been saved yet.</p>
          ) : (
            orders.map((order) => (
              <div className="admin-product" key={order.id}>
                <div>
                  <h3>{order.customer_name} — {order.payment_reference}</h3>
                  <p>{order.telephone} · {order.district}</p>
                  <p>{order.payment_method} · {order.payment_status}</p>
                  <p>UGX {Number(order.total).toLocaleString('en-UG')}</p>
                  <p>Status: {order.status}</p>
                </div>
              </div>
            ))
          )}
        </section>

      </main>
    </div>
  );
}

export default AdminDashboard;
