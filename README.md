# StudioLandingPages 🚀

**StudioLandingPages** est une plateforme moderne permettant de créer, personnaliser et publier des landing pages professionnelles en toute simplicité. Le projet combine la puissance de **React** pour une interface utilisateur dynamique et **PHP/MySQL** pour une gestion robuste des données.

---

## ✨ Fonctionnalités (En cours de développement)

- 🛠️ **Builder Drag-and-Drop** : Créez vos pages en déplaçant des composants.
- 🎨 **Personnalisation Avancée** : Modifiez les styles, couleurs et contenus en temps réel.
- 🌐 **Publication Instantanée** : Publiez vos pages vers un serveur en un clic.
- 📱 **Design Responsive** : Optimisé pour tous les écrans (Desktop, Tablette, Mobile).
- 🔐 **Gestion des Utilisateurs** : Authentification sécurisée et dashboard personnel.

---

## 🛠️ Stack Technique

### Frontend
- **Framework** : [React](https://reactjs.org/) (Vite)
- **Styling** : [Tailwind CSS](https://tailwindcss.com/)
- **Animations** : [GSAP](https://greensock.com/gsap/)
- **State Management** : [Zustand](https://github.com/pmndrs/zustand)
- **Icons** : [Lucide-React](https://lucide.dev/)

### Backend
- **Langage** : PHP 8.x
- **Base de données** : MySQL
- **API** : RESTful API (JSON)

---

## 📁 Structure du Projet

```text
studiodelandingpages/
├── client/           # Application Frontend (React/Vite)
│   ├── src/          # Composants, Hooks, Store
│   └── public/       # Assets statiques
├── server/           # Logique Backend (PHP)
│   ├── api/          # Endpoints API
│   └── config/       # Configuration serveur
├── db.php            # Connexion à la base de données (Exclu de Git)
└── .gitignore        # Fichiers exclus (sécurité)
```

---

## 🚀 Installation & Configuration

### Prérequis
- [Node.js](https://nodejs.org/) (v18+)
- [XAMPP](https://www.apachefriends.org/) ou serveur PHP/MySQL équivalent.

### Étapes d'installation

1. **Cloner le projet** :
   ```bash
   git clone https://github.com/compteproadambellanger-gif/StudioLandingPages.git
   cd StudioLandingPages
   ```

2. **Frontend** :
   ```bash
   cd client
   npm install
   npm run dev
   ```

3. **Base de données** :
   - Importez le fichier `schema.sql` dans votre interface phpMyAdmin.
   - Créez un fichier `db.php` à la racine basé sur vos paramètres locaux.

---

## 🚧 Roadmap & Prochaines Étapes

Le projet est actuellement en phase de développement actif. Voici ce qui arrive prochainement :
- [ ] Système de templates prédéfinis.
- [ ] Export direct en fichier HTML/CSS.
- [ ] Statistiques de visites pour les pages publiées.

---

## 📄 Licence
Ce projet est développé par Studio Adam Bellanger. Tous droits réservés.
