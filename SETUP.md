# Quick Setup Guide

## Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or MongoDB Atlas)
- npm or yarn

## Quick Start

### 1. Backend Setup

```bash
cd backend
npm install
```

Create `.env` file in `backend/` directory:
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/realestate
JWT_SECRET=your-secret-key-here
```

Start MongoDB (if using local):
```bash
# Windows - start MongoDB service or run mongod
# Linux/Mac - sudo systemctl start mongod
```

Start backend server:
```bash
npm start
# or npm run dev (with nodemon)
```

### 2. Create Admin User (Optional)

To create an admin user quickly, run:
```bash
node scripts/seedAdmin.js
```

Or manually create one using MongoDB:
```javascript
// In MongoDB shell or Compass
db.users.insertOne({
  username: "admin",
  email: "admin@example.com",
  password: "$2a$10$YourHashedPassword",
  role: "admin"
})
```

**Note**: For quick testing, you can register as a builder, then manually update the role to 'admin' in MongoDB.

### 3. Frontend Setup

```bash
cd frontend
npm install
npm start
```

The app will open at `http://localhost:3000`

## Testing the Application

### As a Buyer:
1. Register with role "buyer"
2. Browse properties on home page
3. Click on a property to view details
4. Bookmark properties you like
5. Click "Show Chat" to join the live group chat

### As a Builder:
1. Register with role "builder"
2. Go to Builder Dashboard
3. Add properties (they'll be pending approval)
4. Edit/delete your properties
5. Join the chat

### As an Admin:
1. Login as admin (or register and change role to admin)
2. Go to Admin Dashboard
3. Approve/reject properties
4. Manage users

## Default Admin Credentials (if using seedAdmin.js)

- Email: admin@example.com
- Username: admin
- Password: admin123
- Role: admin

**Change these after first login!**

## Troubleshooting

### MongoDB Connection Error
- Ensure MongoDB is running
- Check MONGODB_URI in `.env` file
- If using MongoDB Atlas, check IP whitelist

### Socket.IO Connection Issues
- Ensure backend is running on port 5000
- Check CORS settings in `server.js`
- Verify chat socket URL in `Chat.js` (currently `http://localhost:5000`)

### Port Already in Use
- Change PORT in `.env` file (backend)
- Update Socket.IO URL in `Chat.js` if backend port changes

## Next Steps

1. Add sample properties via Builder Dashboard
2. Test the chat functionality
3. Test bookmarking as a buyer
4. Test admin approval workflow
5. Customize as needed!
