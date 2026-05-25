# Emodesign

A full-stack web application for creating, saving, and sharing custom CSS gradients. Built for designers and developers who need quick, beautiful gradient previews with instant CSS export.

## ✨ Features

- 🔐 **Secure Authentication**: JWT-based login, registration, and password reset flow
- 🎨 **Real-Time Gradient Editor**: Interactive controls for colors, angles, and gradient types
- 💾 **Save & Manage**: Store personal gradients in a private dashboard
- 🌐 **Public Gallery**: Browse gradients created by other users
- 🌙 **Dark Mode**: Fully responsive UI with light/dark theme toggle
- 📱 **Mobile-First Design**: Optimized for all screen sizes
- ⚡ **Instant CSS Export**: One-click copy of generated gradient code

## 🛠 Tech Stack

- **Frontend**: React.js, React Router, Axios, CSS3
- **Backend**: Django, Django REST Framework
- **Authentication**: JWT (SimpleJWT)
- **Database**: SQLite (Development)
- **Version Control**: Git/GitHub

## 🚀 Quick Start

```bash
# Clone the repository
git clone https://github.com/addesigns-designdevelop/emodesign.git
cd emodesign

# Backend Setup
cd backend
python -m venv .venv
.venv\Scripts\activate  # Windows
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver

# Frontend Setup
cd ../emodesign
npm install
npm start

📁 Project Structure
emodesign/
├── backend/              # Django API server
│   ├── gradients/        # Core app (models, views, serializers)
│   └── emodesign_backend/# Project settings
├── emodesign/            # React frontend
│   ├── src/pages/        # Route components
│   ├── src/components/   # Reusable UI elements
│   └── src/styles/       # CSS modules
└── .gitignore

📬 Contact
Built with ❤️ by Adeleke Adesewa
For questions or feedback, reach out via GitHub Issues or email.
