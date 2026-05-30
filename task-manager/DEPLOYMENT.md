# Hosting Guide

Use three hosted pieces:

- MongoDB Atlas for the database
- Render or Railway for the Express API
- Vercel or Netlify for the React frontend

## 1. MongoDB Atlas

1. Create a free cluster at MongoDB Atlas.
2. Create a database user and password.
3. Allow network access from anywhere for simple deployment: `0.0.0.0/0`.
4. Copy the connection string. It should look like:

   ```env
   MONGODB_URI=mongodb+srv://USER:PASSWORD@cluster-name.mongodb.net/mern_task_manager
   ```

## 2. Backend on Render

Create a new **Web Service** and point it to this project.

Settings:

```text
Root directory: server
Build command: npm install
Start command: npm start
```

Environment variables:

```env
PORT=5000
MONGODB_URI=your_mongodb_atlas_connection_string
JWT_SECRET=use_a_long_random_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=https://your-frontend-domain.vercel.app
```

After deploy, your API URL will look like:

```text
https://your-api-name.onrender.com/api
```

## 3. Frontend on Vercel

Create a new Vercel project.

Settings:

```text
Root directory: client
Build command: npm run build
Output directory: dist
```

Environment variable:

```env
VITE_API_URL=https://your-api-name.onrender.com/api
```

After deployment, copy your Vercel frontend URL and add it to the backend `CLIENT_URL`.

## 4. Local vs Hosted Env

Local backend:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/mern_task_manager
CLIENT_URL=http://localhost:5173
```

Hosted backend:

```env
MONGODB_URI=mongodb+srv://USER:PASSWORD@cluster-name.mongodb.net/mern_task_manager
CLIENT_URL=https://your-frontend-domain.vercel.app
```

If you need multiple frontend URLs, separate them with commas:

```env
CLIENT_URL=http://localhost:5173,https://your-frontend-domain.vercel.app
```
