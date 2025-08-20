import { useEffect, useState } from 'react'
import axios from 'axios'

function authHeader() {
  const token = localStorage.getItem('token')
  return { Authorization: `Bearer ${token}` }
}

export default function MerchantDashboard() {
  const [producers, setProducers] = useState([])
  const [products, setProducts] = useState([])
  const [market, setMarket] = useState([])
  const [orders, setOrders] = useState([])
  const [filter, setFilter] = useState({ category: '', locality: '' })

  const load = async () => {
    const { data: prods } = await axios.get('/api/users/producers')
    setProducers(prods)
    const { data: items } = await axios.get('/api/products', { params: filter })
    setProducts(items)
    const { data: marketItems } = await axios.get('/api/market/top-demanded')
    setMarket(marketItems)
    const { data: myOrders } = await axios.get('/api/orders/mine', { headers: authHeader() })
    setOrders(myOrders)
  }

  useEffect(() => { load() }, [])

  const like = async (productId) => {
    await axios.post('/api/interactions/like', { productId }, { headers: authHeader() })
    load()
  }

  const comment = async (productId) => {
    const text = prompt('Votre commentaire:')
    if (!text) return
    await axios.post('/api/interactions/comment', { productId, text }, { headers: authHeader() })
    load()
  }

  const order = async (productId) => {
    await axios.post('/api/orders', { productId, quantity: 1 }, { headers: authHeader() })
    alert('Commande envoyée')
  }

  const follow = async (producerId) => {
    await axios.post('/api/interactions/follow', { producerId }, { headers: authHeader() })
    alert('Vous suivez ce producteur')
  }

  return (
    <div className="container">
      <h2>Espace Commerçant</h2>
      <div className="card">
        <input placeholder="Catégorie" value={filter.category} onChange={e => setFilter({ ...filter, category: e.target.value })} />
        <input placeholder="Localité" value={filter.locality} onChange={e => setFilter({ ...filter, locality: e.target.value })} />
        <button className="btn" onClick={load}>Appliquer filtres</button>
      </div>

      <h3>Producteurs populaires</h3>
      <div>
        {producers.slice(0, 5).map(u => (
          <span key={u._id} className="badge">{u.firstName} {u.lastName} (likes: {u.likesReceived})</span>
        ))}
      </div>

      <h3>Marché</h3>
      <ul>
        {market.map(p => (
          <li key={p._id} className="card">
            <b>{p.name}</b> — {p.category} — {p.price} — {p.quantity} — {p.locality}
            <div>
              <button className="btn" onClick={() => like(p._id)}>Like</button>
              <button className="btn" onClick={() => comment(p._id)}>Commenter</button>
              <button className="btn primary" onClick={() => order(p._id)}>Commander</button>
              {p.producer && <button className="btn" onClick={() => follow(p.producer._id || p.producer)}>Suivre producteur</button>}
              <a className="btn" href={`https://wa.me/?text=${encodeURIComponent('Bonjour, intéressé par ' + p.name)}`} target="_blank">WhatsApp</a>
            </div>
          </li>
        ))}
      </ul>

      <h3>Catalogue filtré</h3>
      <ul>
        {products.map(p => (
          <li key={p._id} className="card">
            <b>{p.name}</b> — {p.category} — {p.price} — {p.quantity} — {p.locality}
          </li>
        ))}
      </ul>

      <h3>Historique commandes</h3>
      <ul>
        {orders.map(o => (
          <li key={o._id} className="card">
            {o.product?.name || 'Produit'} — quantité: {o.quantity} — statut: {o.status}
          </li>
        ))}
      </ul>
    </div>
  )
}

