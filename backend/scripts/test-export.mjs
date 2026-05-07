import { MongoMemoryServer } from 'mongodb-memory-server'
import mongoose from 'mongoose'
import express from 'express'
import fs from 'fs'
import path from 'path'
import jwt from 'jsonwebtoken'
import request from 'supertest'

import User from '../models/User.js'
import Document from '../models/Document.js'
import AuditLog from '../models/AuditLog.js'
import exportRoutes from '../routes/export.js'

// quick integration test: spin up in-memory mongo, seed user+document, call /api/export, assert AuditLog

async function run() {
  process.env.JWT_SECRET = process.env.JWT_SECRET || 'testsecret'

  const mongod = await MongoMemoryServer.create()
  const uri = mongod.getUri()
  await mongoose.connect(uri, { useNewUrlParser: true, useUnifiedTopology: true })

  // ensure uploads dir and test file
  const uploadsDir = path.join(process.cwd(), 'uploads')
  if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true })
  const testFilePath = path.join(uploadsDir, 'testfile.txt')
  fs.writeFileSync(testFilePath, 'This is a test file for export')

  // create user
  const user = await User.create({ name: 'Test User', email: 'test@example.com', password: 'password' })

  // create document owned by user
  const doc = await Document.create({ owner: user._id, title: 'Test Doc', description: 'desc', fileUrl: '/uploads/testfile.txt', fileName: 'testfile.txt', fileSize: 123, fileType: 'text/plain' })

  // create app
  const app = express()
  app.use(express.json())
  app.use('/api/export', exportRoutes)

  const token = jwt.sign({ id: user._id.toString(), email: user.email, role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' })

  console.log('Calling /api/export with document id', doc._id.toString())

  const res = await request(app)
    .post('/api/export')
    .set('Authorization', `Bearer ${token}`)
    .set('User-Agent', 'test-agent')
    .send({ ids: [doc._id.toString()] })
    .buffer()
    .parse((res, callback) => { // keep raw buffer
      res.data = []
      res.on('data', chunk => res.data.push(chunk))
      res.on('end', () => callback(null, Buffer.concat(res.data)))
    })

  console.log('Response status:', res.status)
  if (res.status !== 200) {
    console.error('Export endpoint failed:', res.text || res.body)
    await cleanup(mongod)
    process.exit(1)
  }

  // check audit log
  const audits = await AuditLog.find({ action: 'export_documents', user: user._id })
  console.log('Found audit entries:', audits.length)
  if (audits.length === 0) {
    console.error('No audit log entry found for export')
    await cleanup(mongod)
    process.exit(1)
  }

  console.log('Audit entry sample:', audits[0])

  await cleanup(mongod)
  process.exit(0)
}

async function cleanup(mongod) {
  await mongoose.disconnect()
  if (mongod) await mongod.stop()
}

run().catch(err => {
  console.error(err)
  process.exit(1)
})
