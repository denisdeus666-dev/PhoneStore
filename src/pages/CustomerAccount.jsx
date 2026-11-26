import { useState } from 'react';

function CustomerAccount({ customer, onAuthenticated, onSignOut }) {
  const [mode, setMode] = useState(customer ? 'account' : 'login');
  const [values, setValues] = useState({ fullName: '', telephone: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  function updateField(event) {
    setValues((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function submit(event) {
    event.preventDefault();
    setError('');
    setBusy(true);

    try {
      const response = await fetch(`/api/customers/${mode === 'register' ? 'register' : 'login'}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not sign in.');

      localStorage.setItem('augdenCustomerToken', data.token);
      localStorage.setItem('augdenCustomerProfile', JSON.stringify(data.customer));
      onAuthenticated(data.customer);
      setMode('account');
      setValues({ fullName: '', telephone: '', email: '', password: '' });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  function signOut() {
    localStorage.removeItem('augdenCustomerToken');
    localStorage.removeItem('augdenCustomerProfile');
    onSignOut();
    setMode('login');
  }

  if (mode === 'account' && customer) {
    return (
      <section className="account-section">
        <div className="account-panel">
          <p className="eyebrow">AUGDEN PHONES ACCOUNT</p>
          <h1>Welcome, {customer.fullName}</h1>
          <p>Your account is ready for checkout and order updates.</p>
          <dl className="account-details">
            <div><dt>Phone</dt><dd>{customer.telephone}</dd></div>
            <div><dt>Email</dt><dd>{customer.email}</dd></div>
          </dl>
          <a className="account-shop-link" href="/#phones">Continue shopping</a>
          <button className="account-secondary" onClick={signOut}>Sign out</button>
        </div>
      </section>
    );
  }

  return (
    <section className="account-section">
      <div className="account-panel">
        <p className="eyebrow">AUGDEN PHONES ACCOUNT</p>
        <h1>{mode === 'register' ? 'Create your account' : 'Welcome back'}</h1>
        <p>{mode === 'register' ? 'Use your phone and email to keep your orders together.' : 'Sign in to continue to checkout and view your account.'}</p>

        <div className="account-mode" role="group" aria-label="Account mode">
          <button className={mode === 'login' ? 'selected' : ''} onClick={() => { setMode('login'); setError(''); }}>Sign in</button>
          <button className={mode === 'register' ? 'selected' : ''} onClick={() => { setMode('register'); setError(''); }}>Create account</button>
        </div>

        <form className="account-form" onSubmit={submit}>
          {mode === 'register' && <>
            <label htmlFor="customer-name">Full name</label>
            <input id="customer-name" name="fullName" autoComplete="name" value={values.fullName} onChange={updateField} required />
            <label htmlFor="customer-phone">Mobile number</label>
            <input id="customer-phone" name="telephone" type="tel" autoComplete="tel" placeholder="0740 908 619" pattern="(\\+256|0)[0-9]{9}" title="Enter a valid Ugandan number, such as 0740908619" value={values.telephone} onChange={updateField} required />
          </>}
          <label htmlFor="customer-email">Email address</label>
          <input id="customer-email" name="email" type="email" autoComplete="email" value={values.email} onChange={updateField} required />
          <label htmlFor="customer-password">Password</label>
          <input id="customer-password" name="password" type="password" autoComplete={mode === 'register' ? 'new-password' : 'current-password'} minLength="8" value={values.password} onChange={updateField} required />
          {error && <p className="account-error" role="alert">{error}</p>}
          <button className="account-submit" type="submit" disabled={busy}>{busy ? 'Please wait...' : mode === 'register' ? 'Create account' : 'Sign in'}</button>
        </form>
      </div>
    </section>
  );
}

export default CustomerAccount;
