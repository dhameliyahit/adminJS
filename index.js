import AdminJS from 'adminjs'
import AdminJSExpress from '@adminjs/express'
import express from 'express'
import mongoose from 'mongoose'
import * as AdminJSMongoose from '@adminjs/mongoose'

// Register adapter
AdminJS.registerAdapter({
  Resource: AdminJSMongoose.Resource,
  Database: AdminJSMongoose.Database,
})

// MongoDB Connection
const MONGODB_URL = 'mongodb+srv://heetdhameliya59:sFIrfNdAsKuU0MjQ@ecomm.u9i9ozz.mongodb.net/adminjs_db'

mongoose.connect(MONGODB_URL)
  .then(() => console.log('✅ MongoDB Connected'))
  .catch(err => console.error('❌ MongoDB Connection Error:', err))

// Sample User Model
const UserSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  password: { type: String, required: true },
  role: { 
    type: String, 
    enum: ['admin', 'user', 'moderator'], 
    default: 'user' 
  },
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
})

const User = mongoose.model('User', UserSchema)

// Sample Product Model (optional)
const ProductSchema = new mongoose.Schema({
  name: { type: String, required: true },
  price: { type: Number, required: true },
  description: String,
  inStock: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
})

const Product = mongoose.model('Product', ProductSchema)

// Start Server
const start = async () => {
  const app = express()

  const admin = new AdminJS({
    resources: [
      {
        resource: User,
        options: {
          properties: {
            password: { isVisible: { list: false, filter: false, show: false, edit: true } }
          }
        }
      },
      Product
    ],
    rootPath: '/admin',
    branding: {
      companyName: 'My Admin Panel',
      softwareBrothers: false,
    },
  })

  const adminRouter = AdminJSExpress.buildRouter(admin)
  
  app.use(admin.options.rootPath, adminRouter)

  // Health check endpoint
  app.get('/', (req, res) => {
    res.send('API is running. Admin panel at <a href="/admin">/admin</a>')
  })

  const PORT = process.env.PORT || 3000
  
  app.listen(PORT, () => {
    console.log(`
    ✅ Server is running!
    🌐 API: http://localhost:${PORT}
    🔧 Admin Panel: http://localhost:${PORT}${admin.options.rootPath}
    `)
  })
}

start()