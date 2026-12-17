<div align="center">

# 🌶️ SpiceNest

### 🫙 Bringing Homemade Taste to Your Kitchen

A responsive **homemade spice store** built with React, Vite and Bootstrap.


</div>

---

## 📑 Table of Contents

- [📖 About the Project](#-about-the-project)
- [🎯 Objectives](#-objectives)
- [✨ Features](#-features)
- [🛠️ Tech Stack](#️-tech-stack)
- [📂 Folder Structure](#-folder-structure)
- [⚙️ Prerequisites](#️-prerequisites)
- [🚀 How to Run](#-how-to-run)
- [📜 Available Scripts](#-available-scripts)
- [📸 Screenshots](#-screenshots)
- [🔐 Admin Login](#-admin-login)
- [🔮 Future Enhancements](#-future-enhancements)
- [👩‍💻 Author](#-author)

---

## 📖 About the Project

**SpiceNest** is an online store for **homemade Indian spices** such as turmeric, chilli, coriander and garam masala.

Homemade spices are hard to find outside local markets, and store owners often manage everything by hand. SpiceNest solves this by giving:

- 🛍️ **Customers** an easy way to browse, choose and buy spices online
- 🧑‍💼 **Store owners** a simple admin panel to manage products and orders

It works on **mobile, tablet and desktop** 📱💻.

---

## 🎯 Objectives

| # | Objective |
|---|-----------|
| 1️⃣ | Build a simple, attractive online spice store |
| 2️⃣ | Show product details, images and prices |
| 3️⃣ | Provide a complete cart and checkout flow |
| 4️⃣ | Give the admin a panel to manage the store |
| 5️⃣ | Make the website fully responsive |

---

## ✨ Features

### 🛍️ Customer Side

| Icon | Feature | What it does |
|------|---------|--------------|
| 🏠 | **Home Page** | Introduces the store and shows featured spices |
| 🛒 | **Shop Page** | Lists all available spice products |
| 🔍 | **Product Details** | Shows full information, image, price and reviews |
| 🗂️ | **Categories** | Groups spices so they are easy to find |
| ❤️ | **Wishlist** | Save favourite spices for later |
| 🧺 | **Cart** | Add items, change quantity, remove items |
| 💳 | **Checkout** | Step-by-step order placing |
| 🔑 | **Login / Register** | Create an account and sign in |
| 👤 | **Profile** | View account details and past orders |
| ⭐ | **Reviews** | Read and add product reviews |

### 🧑‍💼 Admin Side

| Icon | Feature | What it does |
|------|---------|--------------|
| 📊 | **Dashboard** | Overview of store activity |
| 📦 | **Manage Products** | Add, edit or delete spices |
| 🗂️ | **Manage Categories** | Keep categories organised |
| 🧾 | **Orders** | View and manage customer orders |

### 📱 Other Highlights

- ✅ Fully responsive design
- ✅ Smooth custom animations and themed backgrounds
- ✅ Fast development and loading with Vite

---

## 🛠️ Tech Stack

| Technology | Used For |
|------------|----------|
| ⚛️ **React 18** | Building reusable UI components and pages |
| ⚡ **Vite** | Fast dev server and build tool |
| 🅱️ **Bootstrap 5** | Responsive layout and ready-made components |
| 🎨 **Bootstrap Icons** | Icons used across the website |
| 🟨 **JavaScript (ES6+)** | App logic and interactivity |
| 🏗️ **HTML5** | Page structure |
| 🎀 **CSS3** | Styling and animations |

---

## 📂 Folder Structure

```text
SpiceNest-React/
├── index.html          # 📄 Main HTML entry file
├── package.json        # 📦 Dependencies and scripts (dev, build, preview)
├── vite.config.js      # ⚙️ Vite dev server settings
├── README.md           # 📘 Project guide (this file)
└── src/
    ├── main.jsx        # 🚪 React entry point + Bootstrap CSS/JS/Icons imports
    ├── styles.css      # 🎨 Page backgrounds and custom animations
    ├── data.js         # 🌶️ Spice products, initial orders and reviews
    └── App.jsx         # 🧠 Main app: Wishlist, Auth, Profile, Store, Checkout, Admin
```

---

## ⚙️ Prerequisites

Before you start, make sure you have these installed:

- 🟢 **Node.js** (version 18 or higher) — [Download here](https://nodejs.org)
- 📦 **npm** (comes with Node.js)

Check your versions with:

```bash
node -v
npm -v
```

---

## 🚀 How to Run

Follow these simple steps 👇

**1️⃣ Extract the project**
Unzip `SpiceNest-React.zip` and open a terminal inside the folder:

```bash
cd SpiceNest-React
```

**2️⃣ Install dependencies**

```bash
npm install
```

**3️⃣ Start the project**

```bash
npm run dev
```

**4️⃣ Open in browser** 🌐
The browser opens automatically. If not, visit:

```text
http://localhost:5173
```

🎉 **That's it! SpiceNest is now running.**

---

## 📜 Available Scripts

| Command | What it does |
|---------|--------------|
| `npm run dev` | ▶️ Starts the development server |
| `npm run build` | 🏗️ Creates an optimised production build |
| `npm run preview` | 👀 Previews the production build locally |

---

## 📸 Screenshots

> 💡 Add your screenshots in a `screenshots/` folder and update the file names below.

| 🏠 Home Page | 🛒 Shop Page |
|:---:|:---:|
| ![Home](screenshots/home.png) | ![Shop](screenshots/shop.png) |

| 🔍 Product Details | 🧺 Cart & Checkout |
|:---:|:---:|
| ![Product](screenshots/product.png) | ![Cart](screenshots/cart.png) |

| 📊 Admin Dashboard | 📱 Mobile View |
|:---:|:---:|
| ![Admin](screenshots/admin.png) | ![Mobile](screenshots/mobile.png) |

---

## 🔐 Admin Login

Use these details to open the admin panel:

| Field | Value |
|-------|-------|
| 👤 Username / Email | `your-admin-email` |
| 🔑 Password | `your-admin-password` |

> ⚠️ Replace the values above with your real admin login details.

---

## 🔮 Future Enhancements

- [ ] 🗄️ **Database integration** — store products and orders permanently
- [ ] 💰 **Payment gateway** — secure online payments
- [ ] 📍 **Order tracking** — email and SMS notifications
- [ ] 🌍 **Live deployment** — host the website online

---

## 👩‍💻 Author

**B. Sravani**

🔗 GitHub: https://github.com/Berasravani
 ▲ Vercel: https://spice-nest-zj5s.vercel.app/

---

<div align="center">

### 🌶️ Thank you for visiting SpiceNest!

</div>
