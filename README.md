# 🌾 AgriConnect - Plateforme de Commerce Agricole

AgriConnect est une plateforme innovante qui connecte les producteurs agricoles et les commerçants, facilitant les échanges commerciaux avec transparence et sécurité.

## 🚀 Fonctionnalités Principales

### 🤖 IA Conseillère
- Recommandations personnalisées sur les cultures selon le climat et le sol
- Analyse des données pédologiques et climatiques
- Planification optimale des cultures

### 📚 E-Learning
- Cours en ligne sur les techniques agricoles modernes
- Formation continue pour tous les niveaux
- Certifications et suivi de progression

### 💰 Système de Paiement Sécurisé
- Transactions transparentes et sécurisées
- Suivi des paiements en temps réel
- Protection des données financières

### 📊 Marketplace Transparent
- Catalogue de produits agricoles
- Prix transparents et comparatifs
- Système d'évaluation et de notation

## 🛠️ Technologies Utilisées

### Backend
- **Node.js** - Runtime JavaScript
- **Express.js** - Framework web
- **MongoDB** - Base de données NoSQL
- **Mongoose** - ODM pour MongoDB
- **JWT** - Authentification
- **bcryptjs** - Hashage des mots de passe

### Frontend
- **React.js** - Framework JavaScript
- **React Router** - Navigation
- **Axios** - Client HTTP
- **CSS3** - Styles et animations

## 📁 Structure du Projet

```
agriconnect/
├── backend/
│   ├── controllers/
│   │   ├── authController.js
│   │   └── produitController.js
│   ├── middleware/
│   │   └── auth.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Produit.js
│   │   ├── Commande.js
│   │   ├── Cours.js
│   │   └── ConseilIA.js
│   ├── routes/
│   │   ├── auth.js
│   │   └── produits.js
│   ├── index.js
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   └── layout/
│   │   │       ├── Navbar.js
│   │   │       ├── Navbar.css
│   │   │       └── Footer.js
│   │   ├── contexts/
│   │   │   └── AuthContext.js
│   │   ├── pages/
│   │   │   ├── Home.js
│   │   │   ├── Home.css
│   │   │   ├── Login.js
│   │   │   ├── Auth.css
│   │   │   └── ...
│   │   └── App.js
│   └── package.json
└── README.md
```

## 🚀 Installation et Configuration

### Prérequis
- Node.js (v14 ou supérieur)
- MongoDB (local ou Atlas)
- npm ou yarn

### Backend

1. **Cloner le projet**
```bash
git clone <repository-url>
cd agriconnect/backend
```

2. **Installer les dépendances**
```bash
npm install
```

3. **Configuration des variables d'environnement**
Créer un fichier `.env` dans le dossier `backend/` :
```env
MONGO_URI=mongodb://localhost:27017/agriconnect
JWT_SECRET=votre_secret_jwt_tres_securise
PORT=5000
NODE_ENV=development
```

4. **Démarrer le serveur**
```bash
# Mode développement
npm run dev

# Mode production
npm start
```

### Frontend

1. **Naviguer vers le dossier frontend**
```bash
cd ../frontend
```

2. **Installer les dépendances**
```bash
npm install
```

3. **Démarrer l'application**
```bash
npm start
```

L'application sera accessible sur `http://localhost:3000`

## 📚 API Documentation

### Authentification

#### POST /api/auth/register
Inscription d'un nouvel utilisateur
```json
{
  "email": "user@example.com",
  "password": "password123",
  "role": "producteur",
  "nom": "Dupont",
  "prenom": "Jean",
  "telephone": "+33123456789",
  "adresse": {
    "rue": "123 Rue de la Paix",
    "ville": "Paris",
    "codePostal": "75001",
    "pays": "France"
  }
}
```

#### POST /api/auth/login
Connexion utilisateur
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

### Produits

#### GET /api/produits
Récupérer tous les produits avec filtres
```
GET /api/produits?categorie=legumes&prixMin=2&prixMax=10&page=1&limit=10
```

#### POST /api/produits
Créer un nouveau produit (Producteur uniquement)
```json
{
  "nom": "Tomates Bio",
  "description": "Tomates biologiques fraîches",
  "categorie": "legumes",
  "prix": {
    "prixUnitaire": 3.50,
    "devise": "EUR"
  },
  "production": {
    "quantiteDisponible": 100,
    "unite": "kg"
  }
}
```

## 🔐 Sécurité

- **Authentification JWT** pour sécuriser les routes
- **Hashage bcrypt** des mots de passe
- **Validation des données** côté serveur
- **CORS** configuré pour la sécurité
- **Variables d'environnement** pour les secrets

## 🎨 Interface Utilisateur

- **Design responsive** adapté à tous les écrans
- **Thème vert** cohérent avec l'agriculture
- **Animations fluides** pour une meilleure UX
- **Navigation intuitive** avec React Router

## 📱 Fonctionnalités par Rôle

### Producteur
- Gestion des produits
- Consultation IA
- Accès E-Learning
- Suivi des commandes

### Commerçant
- Recherche de produits
- Passation de commandes
- Évaluation des produits
- Historique des achats

## 🚧 Fonctionnalités à Venir

- [ ] Système de messagerie en temps réel
- [ ] Application mobile React Native
- [ ] Intégration de paiements en ligne
- [ ] Système de notifications push
- [ ] Analytics et tableaux de bord avancés
- [ ] Intégration avec des APIs météo
- [ ] Système de livraison automatisé

## 🤝 Contribution

1. Fork le projet
2. Créer une branche feature (`git checkout -b feature/AmazingFeature`)
3. Commit les changements (`git commit -m 'Add some AmazingFeature'`)
4. Push vers la branche (`git push origin feature/AmazingFeature`)
5. Ouvrir une Pull Request

## 📄 Licence

Ce projet est sous licence MIT. Voir le fichier `LICENSE` pour plus de détails.

## 👥 Équipe

- **Développeur Full-Stack** - Architecture et développement
- **Designer UX/UI** - Interface utilisateur
- **Expert Agricole** - Conseils métier

## 📞 Support

Pour toute question ou support :
- Email : support@agriconnect.com
- Documentation : [docs.agriconnect.com](https://docs.agriconnect.com)

---

**AgriConnect** - Connecter l'agriculture du futur 🌱