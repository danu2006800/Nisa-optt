# Nisa Optics 👓

A modern and responsive eyewear catalogue website developed for Nisa Optics. The platform allows customers to explore eyewear products online and provides a dedicated admin dashboard for managing the product catalogue.

## 🌐 Project Links

- **Live Website:** https://ai.studio/apps/16649edb-e9dd-4e55-bf17-bbdd4d015954
- **GitHub Repository:** https://github.com/danu2006800/Nisa-optt

## ✨ Features

### Customer Features
- Browse the eyewear product catalogue.
- Explore available spectacles and eyewear products.
- User authentication and sign-in.
- Responsive user interface.

### Admin Features
- Dedicated admin access.
- Secure admin authentication.
- Add new products to the catalogue.
- Edit existing product details.
- Delete products.
- Manage catalogue content through the admin dashboard.

## 🛠️ Technologies Used

- **Frontend:** HTML, CSS, TypeScript
- **Build Tool:** Vite
- **Backend:** Firebase
- **Authentication:** Firebase Authentication
- **Database:** Cloud Firestore
- **File Storage:** Firebase Storage

## 📁 Project Structure

```text
Nisa-optt/
│
├── public/
│   └── assets/
│       └── aistudio/
│
├── src/
│
├── .env.example
├── .gitignore
├── bun.lock
├── package.json
├── vite.config.ts
├── tsconfig.json
├── firestore.rules
├── storage.rules
├── firebase-applet-config.json
├── firebase-blueprint.json
├── security_spec.md
└── README.md
```

## ⚙️ Installation and Setup

### Prerequisites
- Node.js
- Bun
- Firebase project configuration

### 1. Clone the repository

```bash
git clone https://github.com/danu2006800/Nisa-optt.git
```

### 2. Navigate to the project folder

```bash
cd Nisa-optt
```

### 3. Install dependencies

```bash
bun install
```

### 4. Configure Firebase

Configure the required Firebase credentials and environment variables using the provided `.env.example` file and your Firebase project settings.

### 5. Start the development server

```bash
bun run dev
```

Open the local URL displayed in your terminal.

## 🔐 Security and Access Control

- Firebase Authentication is used for user authentication.
- Administrative access is restricted to authorized accounts.
- Firestore security rules help protect database operations.
- Firebase Storage rules control access to stored files.

## 🎯 Project Objective

The main objective of Nisa Optics is to provide an online platform for customers to explore eyewear products while allowing the business administrator to conveniently manage the product catalogue.

The project demonstrates the integration of modern frontend technologies with Firebase backend services.

## 👨‍💻 Developer

**Danu**

Electronics and Computer Science Engineering Student

---

*Developed for Nisa Optics.*
