import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Building2, Eye, EyeOff, Factory, ShieldCheck } from 'lucide-react'
import { useAuth } from '../context/auth.jsx'
import { useLanguage } from '../context/language.jsx'

export default function Login() {
  const { login } = useAuth()
  const { t } = useLanguage()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      await login(form.email, form.password)
      navigate('/dashboard')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="login-page">
      <div className="login-shell">
        <aside className="login-showcase" aria-label={t.login.portalAccess}>
          <div className="login-showcase-mark"><Factory size={27} /></div>
          <div>
            <div className="login-kicker"><ShieldCheck size={14} /> {t.login.securePortal}</div>
            <h2>{t.brand}</h2>
            <p>{t.login.showcaseText}</p>
          </div>
          <div className="login-showcase-footer">
            <Building2 size={16} />
            <span>{t.login.workspaceTypes}</span>
          </div>
        </aside>
        <div className="login-panel">
          <div className="login-panel-heading">
            <div className="eyebrow">{t.login.portalAccess}</div>
            <h1>{t.login.title}</h1>
            <p>{t.login.text}</p>
          </div>
          {error && <div className="form-alert error">{error}</div>}
          <form onSubmit={submit}>
            <label>
              {t.login.email}
              <input
                required
                type="email"
                autoComplete="username"
                placeholder={t.login.emailPlaceholder}
                value={form.email}
                onChange={(event) => setForm({ ...form, email: event.target.value })}
              />
            </label>
            <label>
              {t.login.password}
              <span className="password-field">
                <input
                  required
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder={t.login.passwordPlaceholder}
                  value={form.password}
                  onChange={(event) => setForm({ ...form, password: event.target.value })}
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword((current) => !current)}
                  aria-label={showPassword ? t.login.hidePassword : t.login.showPassword}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </span>
            </label>
            <button className="button button-navy button-full login-submit" disabled={busy} type="submit">
              {busy ? t.common.loading : t.login.submit}
              <ArrowRight size={16} />
            </button>
          </form>
          <div className="demo-access">
            <strong>{t.login.demoAccounts}</strong>
            <span><b>{t.login.adminAccount}</b> <code>admin@demo.example</code> / <code>Admin123!</code></span>
            <span><b>{t.login.manufacturerAccount}</b> <code>manufacturer@demo.example</code> / <code>Factory123!</code></span>
            <span><b>{t.login.supplierAccount}</b> <code>supplier@demo.example</code> / <code>Supplier123!</code></span>
            <small>{t.login.credentialsWarning}</small>
          </div>
          <Link className="text-link login-back" to="/">{t.common.back}</Link>
        </div>
      </div>
    </main>
  )
}
