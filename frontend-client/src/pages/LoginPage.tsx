import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { ApiError } from '../api/client';
import { roleLabel } from '../lib/labels';

const DEMO_ACCOUNTS: { email: string; role: string }[] = [
  { email: 'admin@festival.local', role: 'ADMIN' },
  { email: 'organizer@festival.local', role: 'ORGANIZER' },
  { email: 'staff@festival.local', role: 'STAFF' },
  { email: 'visitor@festival.local', role: 'VISITOR' },
];

export function LoginPage() {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setBusy(true);
    try {
      if (mode === 'login') {
        await login(email, password);
      } else {
        await register({ email, password, firstName, lastName });
      }
      navigate('/events');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Échec de la requête.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-layout">
      <div className="card auth-card">
        <div className="tabs">
          <button
            className={mode === 'login' ? 'tabs__item tabs__item--active' : 'tabs__item'}
            onClick={() => setMode('login')}
          >
            Connexion
          </button>
          <button
            className={mode === 'register' ? 'tabs__item tabs__item--active' : 'tabs__item'}
            onClick={() => setMode('register')}
          >
            Inscription
          </button>
        </div>

        <form onSubmit={handleSubmit} className="form">
          {mode === 'register' && (
            <div className="form__row">
              <label className="field">
                <span>Prénom</span>
                <input
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="Prénom"
                  required
                />
              </label>
              <label className="field">
                <span>Nom</span>
                <input
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Nom"
                  required
                />
              </label>
            </div>
          )}
          <label className="field">
            <span>Email</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="prenom.nom@exemple.com"
              required
            />
          </label>
          <label className="field">
            <span>Mot de passe</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </label>

          {error && <p className="alert alert--error">{error}</p>}

          <button type="submit" className="button button--primary" disabled={busy}>
            {busy ? 'Veuillez patienter…' : mode === 'login' ? 'Se connecter' : "S'inscrire"}
          </button>
        </form>

        <div className="auth-hint">
          <p>Comptes de démonstration (mot de passe : Password123!) :</p>
          <ul>
            {DEMO_ACCOUNTS.map((account) => (
              <li key={account.email}>
                <button
                  className="link"
                  onClick={() => {
                    setMode('login');
                    setEmail(account.email);
                    setPassword('Password123!');
                  }}
                >
                  {account.email}
                </button>
                <span className="muted"> — {roleLabel(account.role)}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
