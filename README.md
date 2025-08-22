# AgriConnect - Plateforme Agricole Intelligente

AgriConnect est une plateforme innovante qui connecte les producteurs agricoles aux commerçants, avec des fonctionnalités d'intelligence artificielle pour optimiser les cultures et un système d'apprentissage intégré.

## 🌱 Fonctionnalités Principales

### Pour les Producteurs
- **IA Conseiller Agricole** : Recommandations de cultures basées sur le climat, le sol et les conditions locales
- **Gestion des Produits** : Création et gestion de listings de produits avec photos et détails
- **Analyse de Rentabilité** : Calculs automatiques des rendements et profits estimés
- **Formation en Ligne** : Accès à des cours sur les nouvelles méthodes agricoles

### Pour les Commerçants
- **Marketplace Transparente** : Recherche et achat de produits agricoles avec prix transparents
- **Communication Directe** : Contact direct avec les producteurs
- **Système de Favoris** : Sauvegarde des produits et producteurs préférés
- **Historique des Transactions** : Suivi complet des achats

### Fonctionnalités Communes
- **Paiements Sécurisés** : Intégration Stripe pour des transactions sécurisées
- **Système de Notation** : Évaluation des produits et des utilisateurs
- **Géolocalisation** : Recherche par proximité géographique
- **Interface Responsive** : Compatible mobile, tablette et desktop

## 🏗️ Architecture Technique

### Backend (Node.js + Express)
```
backend/
├── models/           # Modèles MongoDB (User, Product, Transaction, Course, Enrollment)
├── routes/           # Routes API (auth, products, ai, courses, payments)
├── middleware/       # Middleware d'authentification et validation
├── utils/            # Utilitaires (IA Conseiller, paiements, emails)
├── config/           # Configuration base de données
└── index.js          # Point d'entrée du serveur
```

### Frontend (React + Tailwind CSS)
```
frontend/
├── src/
│   ├── components/   # Composants réutilisables
│   ├── contexts/     # Contextes React (Auth, Products)
│   ├── pages/        # Pages de l'application
│   ├── hooks/        # Hooks personnalisés
│   └── utils/        # Utilitaires frontend
```

### Base de Données (MongoDB)
- **Users** : Producteurs, commerçants, administrateurs
- **Products** : Produits agricoles avec détails complets
- **Transactions** : Commandes et paiements
- **Courses** : Cours de formation
- **Enrollments** : Inscriptions et progression des étudiants

## 🚀 Installation et Démarrage

### Prérequis
- Node.js (v16 ou supérieur)
- MongoDB (local ou Atlas)
- npm ou yarn

### 1. Cloner le Projet
```bash
git clone [URL_DU_REPO]
cd agriconnect
```

### 2. Configuration Backend
```bash
cd backend
npm install
```

Créer un fichier `.env` basé sur `.env.example` :
```env
MONGO_URI=mongodb://localhost:27017/agriconnect
JWT_SECRET=your_super_secret_jwt_key
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

Démarrer le backend :
```bash
npm run dev
```

### 3. Configuration Frontend
```bash
cd frontend
npm install
npm start
```

L'application sera accessible sur `http://localhost:3000`

## 🔧 Configuration Avancée

### Variables d'Environnement Backend

| Variable | Description | Requis |
|----------|-------------|---------|
| `MONGO_URI` | URI de connexion MongoDB | ✅ |
| `JWT_SECRET` | Clé secrète pour JWT | ✅ |
| `PORT` | Port du serveur | ❌ |
| `FRONTEND_URL` | URL du frontend pour CORS | ❌ |
| `STRIPE_SECRET_KEY` | Clé secrète Stripe | ❌ |
| `CLOUDINARY_*` | Configuration Cloudinary | ❌ |
| `EMAIL_*` | Configuration email | ❌ |

### Base de Données
```bash
# Démarrage MongoDB local
mongod

# Ou utiliser MongoDB Atlas (cloud)
# Remplacer MONGO_URI par l'URL Atlas
```

## 🤖 IA Conseiller Agricole

L'IA conseiller analyse plusieurs facteurs :

### Données d'Entrée
- **Localisation** : Latitude, longitude
- **Type de Sol** : Sableux, limoneux, argileux
- **Taille de l'Exploitation** : En hectares
- **Préférences** : Cultures biologiques, budget, etc.

### Algorithme de Recommandation
1. **Analyse Climatique** : Récupération des données météo
2. **Compatibilité Sol** : Vérification avec la base de données des cultures
3. **Score de Pertinence** : Calcul basé sur température, pluviométrie, saison
4. **Estimation de Rendement** : Prédiction basée sur les conditions
5. **Analyse de Rentabilité** : Calcul des profits potentiels

### Base de Données des Cultures
```javascript
// Exemple pour le blé
{
  name: 'Blé',
  climate: ['temperate', 'continental'],
  soilType: ['loamy', 'clay'],
  temperature: { min: 10, max: 25 },
  rainfall: { min: 400, max: 800 },
  season: 'autumn',
  growthPeriod: 7, // mois
  yield: { min: 3, max: 8 } // tonnes/hectare
}
```

## 📚 Système E-Learning

### Structure des Cours
- **Modules** : Divisions thématiques
- **Leçons** : Contenu (vidéo, texte, interactif, quiz)
- **Progression** : Suivi automatique
- **Certificats** : Délivrance automatique

### Catégories de Formation
- Gestion des cultures
- Santé des sols
- Contrôle des ravageurs
- Irrigation
- Agriculture durable
- Technologies agricoles

## 💳 Système de Paiement

### Intégration Stripe
```javascript
// Configuration côté serveur
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

// Création d'un paiement
const paymentIntent = await stripe.paymentIntents.create({
  amount: totalAmount * 100, // en centimes
  currency: 'eur',
  metadata: { orderId }
});
```

### Types de Paiement Supportés
- Cartes bancaires (Visa, Mastercard, etc.)
- Virements bancaires
- Paiements mobiles
- Portefeuilles numériques

## 🔒 Sécurité

### Authentification
- **JWT** : Tokens sécurisés pour l'authentification
- **Bcrypt** : Hachage des mots de passe
- **Validation** : Validation stricte des entrées utilisateur

### Autorisation
- **Rôles** : Producteur, commerçant, administrateur
- **Permissions** : Contrôle d'accès granulaire
- **Middleware** : Vérification automatique des droits

### Protection des Données
- **HTTPS** : Chiffrement des communications
- **CORS** : Configuration stricte des origines
- **Rate Limiting** : Protection contre les attaques DDoS
- **Validation** : Sanitisation des données d'entrée

## 📱 Interface Utilisateur

### Design System
- **Tailwind CSS** : Framework CSS utilitaire
- **Composants** : Bibliothèque de composants réutilisables
- **Responsive** : Design adaptatif mobile-first
- **Accessibilité** : Respect des standards WCAG

### Thème Couleurs
```css
/* Couleurs principales */
primary: #22c55e (vert agriculture)
secondary: #eab308 (jaune soleil)
accent: #64748b (gris moderne)
```

## 🚀 Déploiement

### Environnement de Production

#### Backend (Node.js)
```bash
# Installation des dépendances
npm ci --only=production

# Démarrage en production
NODE_ENV=production npm start
```

#### Frontend (React)
```bash
# Build de production
npm run build

# Servir les fichiers statiques
npx serve -s build -l 3000
```

### Options de Déploiement

#### 1. Heroku
```bash
# Backend
heroku create agriconnect-api
git subtree push --prefix backend heroku main

# Frontend
heroku create agriconnect-app
git subtree push --prefix frontend heroku main
```

#### 2. DigitalOcean/AWS
```bash
# Utiliser Docker
docker build -t agriconnect-backend ./backend
docker build -t agriconnect-frontend ./frontend
```

#### 3. Vercel (Frontend)
```bash
cd frontend
npx vercel --prod
```

### Variables d'Environnement Production
```env
NODE_ENV=production
MONGO_URI=mongodb+srv://user:pass@cluster.mongodb.net/agriconnect
JWT_SECRET=production_secret_key
FRONTEND_URL=https://agriconnect.com
```

## 🧪 Tests

### Backend
```bash
cd backend
npm test
```

### Frontend
```bash
cd frontend
npm test
```

### Tests E2E
```bash
npm run test:e2e
```

## 📊 Monitoring et Analytics

### Métriques Importantes
- Nombre d'utilisateurs actifs
- Volume des transactions
- Taux de conversion
- Performance des recommandations IA
- Progression des cours

### Outils Recommandés
- **MongoDB Compass** : Monitoring base de données
- **PM2** : Monitoring processus Node.js
- **Google Analytics** : Analytics frontend
- **Sentry** : Monitoring des erreurs

## 🤝 Contribution

### Workflow de Développement
1. Fork du projet
2. Création d'une branche feature
3. Développement et tests
4. Pull request avec description détaillée

### Standards de Code
- **ESLint** : Linting JavaScript
- **Prettier** : Formatage automatique
- **Conventional Commits** : Format des messages de commit

## 📄 Licence

Ce projet est sous licence MIT. Voir le fichier `LICENSE` pour plus de détails.

## 📞 Support

### Contact
- Email : support@agriconnect.com
- Documentation : [docs.agriconnect.com]
- Issues GitHub : [github.com/agriconnect/issues]

### Communauté
- Discord : [discord.gg/agriconnect]
- Forum : [forum.agriconnect.com]
- Newsletter : [newsletter.agriconnect.com]

---

**AgriConnect** - Révolutionner l'agriculture grâce à la technologie 🌱🚀