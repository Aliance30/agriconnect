import { useEffect, useState } from 'react'
import axios from 'axios'

function authHeader() {
  const token = localStorage.getItem('token')
  return { Authorization: `Bearer ${token}` }
}

export default function AdminDashboard() {
  const [stats, setStats] = useState(null)
  const [users, setUsers] = useState([])
  const [error, setError] = useState('')

  const load = async () => {
    try {
      const { data: s } = await axios.get('/api/admin/stats', { headers: authHeader() })
      setStats(s)
      const { data: u } = await axios.get('/api/users', { headers: authHeader() })
      setUsers(u)
    } catch (e) { setError('Chargement échoué') }
  }

  useEffect(() => { load() }, [])

  const remove = async (id) => {
    await axios.delete(`/api/users/${id}`, { headers: authHeader() })
    load()
  }

  if (!stats) return <div className="container">Chargement...</div>

  return (
    <div className="container">
      <h2>Admin</h2>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      <div className="card">
        <div>Producteurs: {stats.producers}</div>
        <div>Commerçants: {stats.merchants}</div>
        <div>Produits: {stats.products}</div>
        <div>Commandes: {stats.orders}</div>
      </div>
      <h3>Produits les plus demandés</h3>
      <ul>
        {stats.topProducts.map(p => (
          <li key={p._id}>{p.name} — {p.category} — commandes: {p.ordersCount}</li>
        ))}
      </ul>
      <h3>Gestion des utilisateurs</h3>
      <ul>
        {users.map(u => (
          <li key={u._id} className="card">
            {u.firstName} {u.lastName} — {u.email} — {u.role}
            <button className="btn" onClick={() => remove(u._id)}>Supprimer</button>
          </li>
        ))}
      </ul>
    </div>
  )
}

