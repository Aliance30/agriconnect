import { useState } from 'react'
import axios from 'axios'

function authHeader() {
  const token = localStorage.getItem('token')
  return { Authorization: `Bearer ${token}` }
}

export default function ChatPage() {
  const [prompt, setPrompt] = useState('Conseils de culture du maïs et météo à Dakar cette semaine')
  const [reply, setReply] = useState('')
  const [error, setError] = useState('')

  const ask = async () => {
    setError('')
    try {
      const { data } = await axios.post('/api/ai/chat', { prompt }, { headers: authHeader() })
      setReply(data.reply)
    } catch (e) { setError('IA indisponible') }
  }

  return (
    <div className="container">
      <h2>Chat IA</h2>
      <textarea value={prompt} onChange={e => setPrompt(e.target.value)} />
      <button className="btn primary" onClick={ask}>Envoyer</button>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      {reply && <div className="card"><b>Réponse:</b><p>{reply}</p></div>}
    </div>
  )
}

