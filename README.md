👕 Aura Clothing – Full Stack E-commerce Platform

Aura Clothing is a full-stack e-commerce web application built to provide a seamless and modern online shopping experience. It uses a React (Vite) frontend and a Node.js + Express backend, with Cloudinary for image storage and Firebase for authentication.

🚀 Features
🛍️ User Features

Browse products by category

View product details

Add/remove items from cart

Responsive design for all devices

Secure user authentication (Firebase)

🔐 Admin Features

Admin dashboard (admin pages)

Add, update, and delete products

Manage inventory and orders

Upload product images via Cloudinary

⚙️ Backend Features

RESTful API architecture

Authentication & authorization middleware

Cloudinary image upload integration

Database management

Environment-based configuration

🛠️ Tech Stack
Frontend

React (Vite)

JavaScript (ES6+)

CSS

Context API (State Management)

Firebase Authentication

Backend

Node.js

Express.js

MongoDB 

Cloudinary (image storage)

JWT Authentication

📂 Project Structure
```
AURA-CLOTHING/
│
├── backend/
│   ├── config/          # Database & Cloudinary configuration
│   ├── controllers/     # Business logic
│   ├── middleware/      # Auth & error handling
│   ├── models/          # Database schemas
│   ├── routes/          # API routes
│   ├── .env             # Backend environment variables
│   ├── server.js        # Entry point
│   └── package.json
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── admin pages/ # Admin dashboard UI
│   │   ├── assets/      # Images, icons
│   │   ├── component/   # Reusable components
│   │   ├── context/     # Global state management
│   │   ├── pages/       # App pages
│   │   ├── App.jsx
│   │   ├── firebase.js  # Firebase config
│   │   ├── main.jsx     # Entry point
│   │   └── index.css
│   │
│   ├── .env             # Frontend environment variables
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
├── .gitignore
└── README.md
```
⚡ Getting Started

1️⃣ Clone Repository
git clone https://github.com/your-username/aura-clothing.git
cd aura-clothing

🔧 Backend Setup
Navigate to backend
cd backend
Install dependencies
npm install
Create .env file
PORT=5000
MONGO_URI=your_mongodb_connection
JWT_SECRET=your_secret_key

# Cloudinary Config
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
Run backend server
npm run dev

or

node server.js

🎨 Frontend Setup
Navigate to frontend
cd frontend
Install dependencies
npm install
Setup .env
VITE_FIREBASE_API_KEY=your_key
VITE_FIREBASE_AUTH_DOMAIN=your_domain
VITE_FIREBASE_PROJECT_ID=your_project
VITE_FIREBASE_STORAGE_BUCKET=your_bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your_id
VITE_FIREBASE_APP_ID=your_app_id
Start development server
npm run dev

🔗 API Endpoints (Example)
Method	Endpoint	Description
GET	/api/products	Get all products
POST	/api/products	Add product (Admin)
PUT	/api/products/:id	Update product
DELETE	/api/products/:id	Delete product
POST	/api/auth	User authentication

📦 Deployment
Frontend

Vercel

Netlify

Backend

Render

Railway

Heroku

🤝 Contributing

Fork the project

Create a branch (git checkout -b feature/new-feature)

Commit your changes

Push to your branch

Open a Pull Request

🧑‍💻 Author

Muhammed Namshid

GitHub: https://github.com/namshid7306

Email: namshidck66@gmail.com

📄 License

This project is licensed under the MIT License.

💡 Future Improvements

Payment integration (Razorpay)

Product reviews & ratings

Wishlist feature

Order tracking

Dark mode

⭐ Show Your Support

If you like this project, please ⭐ the repository!