import { useState } from 'react'
import axios from 'axios'

export default function RegisterPage() {
  const [role, setRole] = useState('producer')
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [company, setCompany] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [locality, setLocality] = useState('')
  const [profileBio, setProfileBio] = useState('')
  const [error, setError] = useState('')

  const onSubmit = async (e) => {
    e.preventDefault()
    setError('')
    try {
      const { data } = await axios.post('/api/auth/register', { role, firstName, lastName, company, email, phone, password, locality, profileBio })
      localStorage.setItem('token', data.token)
      if (data.user.role === 'producer') window.location.href = '/producer'
      else window.location.href = '/merchant'
    } catch (err) {
      setError(err?.response?.data?.error || 'Erreur d\'inscription')
    }
  }

  return (
    <div className="container">
      <h2>Créer un compte</h2>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      <form onSubmit={onSubmit} className="card">
        <select value={role} onChange={(e) => setRole(e.target.value)}>
          <option value="producer">Producteur</option>
          <option value="merchant">Commerçant</option>
        </select>
        <input placeholder="Prénom" value={firstName} onChange={(e) => setFirstName(e.target.value)} />
        <input placeholder="Nom" value={lastName} onChange={(e) => setLastName(e.target.value)} />
        {role === 'merchant' && (
          <input placeholder="Entreprise (optionnel)" value={company} onChange={(e) => setCompany(e.target.value)} />
        )}
        <input placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input placeholder="Téléphone" value={phone} onChange={(e) => setPhone(e.target.value)} />
        <input placeholder="Mot de passe" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
        {role === 'producer' && (
          <input placeholder="Localité (obligatoire)" value={locality} onChange={(e) => setLocality(e.target.value)} />
        )}
        <textarea placeholder="Profil" value={profileBio} onChange={(e) => setProfileBio(e.target.value)} />
        <button className="btn primary" type="submit">Créer</button>
      </form>
    </div>
  )
}

