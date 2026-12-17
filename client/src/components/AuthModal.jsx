import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';

export default function AuthModal({ show, initialMode = 'login', notice, onClose }) {
  const { login, register } = useAuth();
  const [mode, setMode] = useState(initialMode);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (show) {
      setMode(initialMode);
      setError('');
    }
  }, [show, initialMode]);

  if (!show) return null;

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    if (mode === 'register') {
      const hasLower = /\p{Ll}/u.test(password);
      const hasUpper = /\p{Lu}/u.test(password);
      const hasDigit = /\d/.test(password);
      const hasSpecial = /[^\p{L}\p{N}\s]/u.test(password);
      if (password.length < 8 || !hasLower || !hasUpper || !hasDigit || !hasSpecial) {
        setError('Password must be at least 8 characters and include uppercase, lowercase, number, and special character');
        return;
      }
    }

    setSubmitting(true);

    try {
      if (mode === 'login') {
        await login(email, password);
      } else {
        await register(fullName, email, password);
      }
      setFullName('');
      setEmail('');
      setPassword('');
      onClose();
    } catch (err) {
      setError(err.message || 'Authentication failed');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="modal d-block ft-modal-backdrop" tabIndex="-1" role="dialog" aria-modal="true">
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content border-0 shadow-lg rounded-4">
          <div className="modal-header border-0 pb-0 px-4 pt-4">
            <h5 className="modal-title fw-bold">
              {mode === 'login' ? 'Sign In to FinTrack' : 'Create FinTrack Account'}
            </h5>
            <button type="button" className="btn-close" aria-label="Close" onClick={onClose}></button>
          </div>

          <div className="modal-body px-4 pb-4 pt-3">
            {notice && (
              <div className="alert alert-primary py-2 px-3 small mb-3" role="status">
                <i className="bi bi-info-circle me-2"></i>
                {notice}
              </div>
            )}

            {error && (
              <div className="alert alert-danger py-2 px-3 small mb-3" role="alert">
                {error}
              </div>
            )}

            <div className="btn-group w-100 mb-3" role="group" aria-label="Auth mode switch">
              <button
                type="button"
                className={`btn btn-sm ${mode === 'login' ? 'btn-primary ft-primary-btn' : 'btn-outline-secondary'}`}
                onClick={() => {
                  setMode('login');
                  setError('');
                }}
              >
                Sign In
              </button>
              <button
                type="button"
                className={`btn btn-sm ${mode === 'register' ? 'btn-primary ft-primary-btn' : 'btn-outline-secondary'}`}
                onClick={() => {
                  setMode('register');
                  setError('');
                }}
              >
                Create Account
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              {mode === 'register' && (
                <div className="mb-3">
                  <label className="form-label small fw-semibold" htmlFor="auth-fullname">
                    Full Name
                  </label>
                  <input
                    id="auth-fullname"
                    type="text"
                    className="form-control"
                    placeholder="Name Surname"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                    minLength={2}
                  />
                </div>
              )}

              <div className="mb-3">
                <label className="form-label small fw-semibold" htmlFor="auth-email">
                  Email Address
                </label>
                <input
                  id="auth-email"
                  type="email"
                  className="form-control"
                  placeholder="your@mail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="mb-4">
                <label className="form-label small fw-semibold" htmlFor="auth-password">
                  Password
                </label>
                <input
                  id="auth-password"
                  type="password"
                  className="form-control"
                  placeholder={mode === 'login' ? 'Enter your password' : 'Min. 8 chars (e.g. Aa1!)'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={8}
                />
                {mode === 'register' && (
                  <div className="form-text ft-xs text-muted mt-1">
                    Must include uppercase, lowercase, number, and special character (min. 8 chars).
                  </div>
                )}
              </div>

              <button
                type="submit"
                className="btn btn-primary w-100 py-2 fw-semibold ft-primary-btn"
                disabled={submitting}
              >
                {submitting ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
