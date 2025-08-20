import './App.css'

function App() {
  return (
    <div className="container">
      <header>
        <h1>AgriConnect</h1>
        <p>Relier producteurs et commerçants, simplement.</p>
        <div className="actions">
          <a className="btn" href="/login">Se connecter</a>
          <a className="btn primary" href="/register">Créer un compte</a>
        </div>
      </header>
      <section>
        <h2>La plateforme</h2>
        <p>
          Découvrez des produits agricoles, suivez vos producteurs favoris, et commandez en quelques clics.
        </p>
        <ul>
          <li>Tri et filtres par catégorie et localité</li>
          <li>Classement des producteurs par popularité (likes)</li>
          <li>Notifications lors de nouvelles publications</li>
          <li>E-learning pour les producteurs</li>
        </ul>
      </section>
      <footer>
        <a href="#/help">Guides par rôle</a>
      </footer>
    </div>
  )
}

export default App