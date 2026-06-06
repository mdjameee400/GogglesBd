# Goggles BD – Premium Sports‑Gear Store

**Goggles BD** is a modern, high‑performance e‑commerce web application built with **React** and **Vite**. It showcases premium sports goggles and accessories with a sleek UI, 3‑D product viewer, and secure checkout.

## Features

- **Responsive design** with glass‑morphism, smooth micro‑animations and a vibrant color palette.
- **3‑D product viewer** using `<model-viewer>` for interactive lens customization.
- **Google authentication** (Firebase Auth) – users must sign‑in before checkout.
- **Mobile‑banking payment** (bKash/Nagad) with mandatory **Transaction ID** field.
- **Firestore order storage** – each order records user ID, contact details, payment method, and transaction ID.
- **Email confirmation** via **EmailJS** using a custom order template.
- **Smooth scroll navigation** – navigation links scroll to sections without URL hashes.
- **Delivery charge** of **150 TK** added automatically to every order.

## Tech Stack

- **React (v18)** – UI components and state management.
- **Vite** – fast development server and build tool.
- **Tailwind CSS** – utilities for modern styling.
- **Firebase** – Auth, Firestore and (optional) Analytics.
- **EmailJS** – server‑less email notifications.
- **Model‑Viewer** – WebGL based 3‑D rendering.

## Getting Started (Development)

```bash
# Clone the repository
git clone https://github.com/mdjameee400/GogglesBd.git
cd GogglesBd/frontend

# Install dependencies
npm install

# Environment variables
# Copy the example file and fill in your own Firebase & EmailJS credentials
cp .env.example .env

# Run the development server
npm run dev
```

The app will be available at `http://localhost:5173/` (or a different port if the default is in use).

## Build for Production

```bash
npm run build
# The compiled assets are placed in the `dist/` folder.
```

Deploy the contents of `dist/` to any static‑host (Netlify, Vercel, Cloudflare Pages, etc.). The domain name should be **gogglesbd** (e.g., `gogglesbd.com`).

## Security & Best Practices

- **Never commit** the `.env` file – it is listed in `.gitignore`.
- **Firestore rules** allow only authenticated users to create orders and read their own orders.
- All secret keys remain in the environment and are not exposed in the repository.

## License

This project is licensed under the **MIT License**.
