import { useEffect, useState } from 'react'
import axios from 'axios'

function authHeader() {
  const token = localStorage.getItem('token')
  return { Authorization: `Bearer ${token}` }
}

export default function ProducerDashboard() {
  const [products, setProducts] = useState([])
  const [form, setForm] = useState({ name: '', category: '', price: '', quantity: '', locality: '' })
  const [error, setError] = useState('')

  const loadMine = async () => {
    try {
      const me = await axios.get('/api/users/me', { headers: authHeader() })
      const { data } = await axios.get(`/api/products/producer/${me.data._id}`)
      setProducts(data)
    } catch (e) { setError('Chargement échoué') }
  }

  useEffect(() => { loadMine() }, [])

  const onCreate = async (e) => {
    e.preventDefault()
    setError('')
    try {
      const { name, category, price, quantity, locality } = form
      const { data } = await axios.post('/api/products', { name, category, price, quantity, locality }, { headers: authHeader() })
      setProducts([data, ...products])
      setForm({ name: '', category: '', price: '', quantity: '', locality: '' })
    } catch (e) { setError('Création échouée') }
  }

  return (
    <div className="container">
      <h2>Espace Producteur</h2>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      <form onSubmit={onCreate} className="card">
        <input placeholder="Produit" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
        <input placeholder="Catégorie" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} />
        <input placeholder="Prix" type="number" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} />
        <input placeholder="Quantité" type="number" value={form.quantity} onChange={e => setForm({ ...form, quantity: e.target.value })} />
        <input placeholder="Localité" value={form.locality} onChange={e => setForm({ ...form, locality: e.target.value })} />
        <button className="btn primary" type="submit">Publier</button>
      </form>

      <ul>
        {products.map(p => (
          <li key={p._id} className="card">
            <b>{p.name}</b> — {p.category} — {p.price} — {p.quantity} — {p.locality}
          </li>
        ))}
      </ul>
    </div>
  )
}

