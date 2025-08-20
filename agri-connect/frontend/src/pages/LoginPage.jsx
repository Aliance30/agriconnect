import { useState } from 'react'
import axios from 'axios'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const onSubmit = async (e) => {
    e.preventDefault()
    setError('')
    try {
      const { data } = await axios.post('/api/auth/login', { email, password })
      localStorage.setItem('token', data.token)
      if (data.user.role === 'producer') window.location.href = '/producer'
      else if (data.user.role === 'merchant') window.location.href = '/merchant'
      else window.location.href = '/admin'
    } catch (err) {
      setError(err?.response?.data?.error || 'Erreur de connexion')
    }
  }

  return (
    <div className="container">
      <h2>Connexion</h2>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      <form onSubmit={onSubmit} className="card">
        <input placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input placeholder="Mot de passe" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <button className="btn primary" type="submit">Se connecter</button>
      </form>
    </div>
  )
}

