# 📚 Documentation API AgriConnect

## 🌐 Base URL
```
http://localhost:5000/api
```

## 🔐 Authentification

L'API utilise JWT (JSON Web Tokens) pour l'authentification. Incluez le token dans l'en-tête `Authorization` :

```
Authorization: Bearer <votre_token_jwt>
```

---

## 👤 Authentification

### POST /auth/register
Inscription d'un nouvel utilisateur

**Corps de la requête :**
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
  },
  "producteur": {
    "typeFerme": "legumes",
    "superficie": 50,
    "localisation": {
      "latitude": 48.8566,
      "longitude": 2.3522
    }
  }
}
```

**Réponse :**
```json
{
  "success": true,
  "message": "Utilisateur créé avec succès",
  "data": {
    "user": {
      "_id": "60f7b3b3b3b3b3b3b3b3b3b3",
      "email": "user@example.com",
      "role": "producteur",
      "nom": "Dupont",
      "prenom": "Jean"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### POST /auth/login
Connexion utilisateur

**Corps de la requête :**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Réponse :**
```json
{
  "success": true,
  "message": "Connexion réussie",
  "data": {
    "user": {
      "_id": "60f7b3b3b3b3b3b3b3b3b3b3",
      "email": "user@example.com",
      "role": "producteur",
      "nom": "Dupont",
      "prenom": "Jean"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### GET /auth/profile
Récupérer le profil de l'utilisateur connecté

**Headers :**
```
Authorization: Bearer <token>
```

**Réponse :**
```json
{
  "success": true,
  "data": {
    "user": {
      "_id": "60f7b3b3b3b3b3b3b3b3b3b3",
      "email": "user@example.com",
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
  }
}
```

### PUT /auth/profile
Mettre à jour le profil utilisateur

**Headers :**
```
Authorization: Bearer <token>
```

**Corps de la requête :**
```json
{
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

### PUT /auth/change-password
Changer le mot de passe

**Headers :**
```
Authorization: Bearer <token>
```

**Corps de la requête :**
```json
{
  "currentPassword": "ancien_mot_de_passe",
  "newPassword": "nouveau_mot_de_passe"
}
```

---

## 🛍️ Produits

### GET /produits
Récupérer tous les produits avec filtres

**Paramètres de requête :**
- `page` (number) : Numéro de page (défaut: 1)
- `limit` (number) : Nombre d'éléments par page (défaut: 10)
- `categorie` (string) : Catégorie de produit
- `sousCategorie` (string) : Sous-catégorie
- `prixMin` (number) : Prix minimum
- `prixMax` (number) : Prix maximum
- `bio` (boolean) : Produits biologiques uniquement
- `localisation` (string) : Coordonnées "lat,lng"
- `rayon` (number) : Rayon de recherche en km
- `search` (string) : Recherche textuelle
- `tri` (string) : Tri (date, prix_asc, prix_desc, note)

**Exemple :**
```
GET /produits?categorie=legumes&prixMin=2&prixMax=10&page=1&limit=10
```

**Réponse :**
```json
{
  "success": true,
  "data": {
    "produits": [
      {
        "_id": "60f7b3b3b3b3b3b3b3b3b3b3",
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
        },
        "producteur": {
          "_id": "60f7b3b3b3b3b3b3b3b3b3b3",
          "nom": "Dupont",
          "prenom": "Jean",
          "reputation": {
            "note": 4.5,
            "nombreAvis": 25
          }
        }
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 150,
      "pages": 15
    }
  }
}
```

### GET /produits/:id
Récupérer un produit par ID

**Réponse :**
```json
{
  "success": true,
  "data": {
    "produit": {
      "_id": "60f7b3b3b3b3b3b3b3b3b3b3",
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
      },
      "evaluations": [
        {
          "utilisateur": {
            "_id": "60f7b3b3b3b3b3b3b3b3b3b3",
            "nom": "Martin",
            "prenom": "Pierre"
          },
          "note": 5,
          "commentaire": "Excellent produit !",
          "date": "2024-01-15T10:30:00.000Z"
        }
      ]
    }
  }
}
```

### POST /produits
Créer un nouveau produit (Producteur uniquement)

**Headers :**
```
Authorization: Bearer <token>
```

**Corps de la requête :**
```json
{
  "nom": "Tomates Bio",
  "description": "Tomates biologiques fraîches de saison",
  "categorie": "legumes",
  "sousCategorie": "tomates",
  "prix": {
    "prixUnitaire": 3.50,
    "devise": "EUR"
  },
  "production": {
    "quantiteDisponible": 100,
    "unite": "kg",
    "dateRecolte": "2024-01-15",
    "saison": "ete"
  },
  "qualite": {
    "bio": true,
    "labelRouge": false,
    "aoc": false
  },
  "localisation": {
    "latitude": 48.8566,
    "longitude": 2.3522,
    "adresse": "123 Rue de la Paix, Paris"
  },
  "livraison": {
    "disponible": true,
    "rayonLivraison": 50,
    "fraisLivraison": 5,
    "delaiLivraison": {
      "min": 1,
      "max": 3
    }
  }
}
```

### PUT /produits/:id
Mettre à jour un produit (Propriétaire uniquement)

**Headers :**
```
Authorization: Bearer <token>
```

### DELETE /produits/:id
Supprimer un produit (Propriétaire uniquement)

**Headers :**
```
Authorization: Bearer <token>
```

### GET /produits/producteur/:producteurId
Récupérer les produits d'un producteur

**Paramètres de requête :**
- `page` (number) : Numéro de page
- `limit` (number) : Nombre d'éléments par page

### POST /produits/:id/evaluations
Ajouter une évaluation à un produit

**Headers :**
```
Authorization: Bearer <token>
```

**Corps de la requête :**
```json
{
  "note": 5,
  "commentaire": "Excellent produit, très frais !"
}
```

### GET /produits/statistiques
Récupérer les statistiques des produits

**Réponse :**
```json
{
  "success": true,
  "data": {
    "globales": {
      "totalProduits": 150,
      "prixMoyen": 4.25,
      "prixMin": 1.50,
      "prixMax": 15.00,
      "produitsBio": 45
    },
    "parCategorie": [
      {
        "_id": "legumes",
        "nombre": 60,
        "prixMoyen": 3.80
      },
      {
        "_id": "fruits",
        "nombre": 40,
        "prixMoyen": 4.50
      }
    ]
  }
}
```

---

## 🛒 Commandes

### POST /commandes
Créer une nouvelle commande

**Headers :**
```
Authorization: Bearer <token>
```

**Corps de la requête :**
```json
{
  "vendeur": "60f7b3b3b3b3b3b3b3b3b3b3",
  "produits": [
    {
      "produit": "60f7b3b3b3b3b3b3b3b3b3b3",
      "quantite": 5,
      "prixUnitaire": 3.50,
      "prixTotal": 17.50
    }
  ],
  "livraison": {
    "adresse": {
      "rue": "456 Avenue des Commerçants",
      "ville": "Lyon",
      "codePostal": "69001",
      "pays": "France"
    },
    "dateLivraisonSouhaitee": "2024-01-20"
  },
  "paiement": {
    "methode": "carte"
  }
}
```

### GET /commandes
Récupérer les commandes de l'utilisateur

**Headers :**
```
Authorization: Bearer <token>
```

**Paramètres de requête :**
- `statut` (string) : Statut de la commande
- `page` (number) : Numéro de page
- `limit` (number) : Nombre d'éléments par page

### GET /commandes/:id
Récupérer une commande par ID

**Headers :**
```
Authorization: Bearer <token>
```

### PUT /commandes/:id/statut
Mettre à jour le statut d'une commande

**Headers :**
```
Authorization: Bearer <token>
```

**Corps de la requête :**
```json
{
  "statut": "en_livraison"
}
```

---

## 📚 E-Learning

### GET /cours
Récupérer tous les cours

**Paramètres de requête :**
- `categorie` (string) : Catégorie du cours
- `niveau` (string) : Niveau (debutant, intermediaire, avance)
- `gratuit` (boolean) : Cours gratuits uniquement

### GET /cours/:id
Récupérer un cours par ID

### POST /cours/:id/inscription
S'inscrire à un cours

**Headers :**
```
Authorization: Bearer <token>
```

### GET /cours/:id/progression
Récupérer la progression dans un cours

**Headers :**
```
Authorization: Bearer <token>
```

---

## 🤖 IA Conseil

### POST /conseils-ia
Créer une consultation IA

**Headers :**
```
Authorization: Bearer <token>
```

**Corps de la requête :**
```json
{
  "donneesEntree": {
    "climat": {
      "temperature": {
        "moyenne": 15,
        "min": 5,
        "max": 25
      },
      "precipitation": {
        "annuelle": 800
      }
    },
    "sol": {
      "type": "limoneux",
      "ph": 6.5,
      "matiereOrganique": 3.2
    },
    "localisation": {
      "latitude": 48.8566,
      "longitude": 2.3522,
      "altitude": 35
    },
    "exploitation": {
      "superficie": 50,
      "irrigation": true
    }
  }
}
```

### GET /conseils-ia
Récupérer les consultations IA de l'utilisateur

**Headers :**
```
Authorization: Bearer <token>
```

### GET /conseils-ia/:id
Récupérer une consultation IA par ID

**Headers :**
```
Authorization: Bearer <token>
```

---

## 📊 Statistiques

### GET /statistiques/globales
Statistiques globales de la plateforme

### GET /statistiques/utilisateur
Statistiques de l'utilisateur connecté

**Headers :**
```
Authorization: Bearer <token>
```

---

## 🔧 Codes d'Erreur

| Code | Description |
|------|-------------|
| 200 | Succès |
| 201 | Créé avec succès |
| 400 | Requête invalide |
| 401 | Non authentifié |
| 403 | Accès interdit |
| 404 | Ressource non trouvée |
| 500 | Erreur serveur |

---

## 📝 Exemples d'Utilisation

### Exemple avec cURL

**Inscription :**
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "producteur@example.com",
    "password": "password123",
    "role": "producteur",
    "nom": "Dupont",
    "prenom": "Jean"
  }'
```

**Connexion :**
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "producteur@example.com",
    "password": "password123"
  }'
```

**Créer un produit :**
```bash
curl -X POST http://localhost:5000/api/produits \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <votre_token>" \
  -d '{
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
  }'
```

---

## 🚀 Développement

### Variables d'environnement

Créer un fichier `.env` dans le dossier `backend/` :

```env
MONGO_URI=mongodb://localhost:27017/agriconnect
JWT_SECRET=votre_secret_jwt_tres_securise
PORT=5000
NODE_ENV=development
```

### Tests

```bash
# Backend
cd backend
npm test

# Frontend
cd frontend
npm test
```

---

**AgriConnect API** - Documentation complète 📚