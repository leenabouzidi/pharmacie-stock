# Gestion de stock – Pharmacie Mouloudia

Application de gestion de stock pour une pharmacie : interface **React.js** connectée à une API **Java / Spring Boot**, en architecture monolithique. Version de démonstration recréée pour le portfolio.

## Fonctionnalités
- Ajouter, modifier, supprimer un médicament (nom, catégorie, quantité, seuil d'alerte, prix, date d'expiration)
- Entrées et sorties de stock en un clic (une sortie ne peut pas dépasser le stock)
- Recherche par nom
- Alertes : stock bas, produit expiré ou expirant sous 30 jours (`GET /api/medicaments/alertes`)
- Connexion sécurisée (Spring Security, HTTP Basic, mots de passe hachés avec BCrypt) : toute l'API exige une authentification
- Historique des mouvements de stock (entrées, sorties, motif, utilisateur, date), conservé même si une fiche est supprimée
- Validation des données et tests JUnit (MockMvc, Spring Security Test)

## Lancer le projet
Prérequis : Java 17, Maven, Node.js 18+

```bash
# API (http://localhost:8080)
cd backend
mvn spring-boot:run

# Interface (http://localhost:5173)
cd frontend
npm install
npm run dev
```

Connexion par défaut : `pharmacien` / `pharmacie2026`. **Changez-la** avant tout usage réel : `ADMIN_USERNAME=... ADMIN_PASSWORD=... mvn spring-boot:run`.

Tests : `cd backend && mvn test`. Base H2 stockée dans `backend/data/`.

## API
| Méthode | Route | Rôle |
|---|---|---|
| GET | `/api/auth/me` | Vérifier la connexion |
| GET | `/api/mouvements` | Historique (200 derniers mouvements) |
| GET | `/api/medicaments?recherche=` | Lister / rechercher |
| GET | `/api/medicaments/alertes` | Stock bas ou expiration proche |
| POST | `/api/medicaments` | Créer |
| PUT | `/api/medicaments/{id}` | Modifier |
| PATCH | `/api/medicaments/{id}/stock?delta=-1` | Entrée / sortie de stock |
| DELETE | `/api/medicaments/{id}` | Supprimer |

## Stack
Java 17, Spring Boot 3, Spring Security, Spring Data JPA, H2, JUnit 5, React 18, Vite
