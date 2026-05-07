import express from 'express'
import auth from '../middleware/auth.js'
import Document from '../models/Document.js'
import { createAudit } from '../middleware/audit.js'
import path from 'path'
import fs from 'fs'
import archiver from 'archiver'

const router = express.Router()

// Export selected documents as ZIP with metadata
router.post('/', auth, async (req, res) => {
  try {
    const ids = req.body.ids || []
    if (!Array.isArray(ids) || ids.length === 0) return res.status(400).json({ message: 'ids required' })

    const docs = await Document.find({ _id: { $in: ids }, owner: req.user.id })
    if (!docs || docs.length === 0) return res.status(404).json({ message: 'No documents found' })

    const archive = archiver('zip', { zlib: { level: 9 } })
    res.attachment('evidence_bundle.zip')
    archive.pipe(res)

    // add metadata
    const metadata = docs.map(d => ({ id: d._id, title: d.title, description: d.description, fileName: d.fileName, fileSize: d.fileSize, fileType: d.fileType, uploadedAt: d.uploadedAt, hash: d.hash }))
    archive.append(JSON.stringify({ exportedAt: new Date(), documents: metadata }, null, 2), { name: 'metadata.json' })

    // record audit log for this export
    try {
      await createAudit(req, 'export_documents', { targetModel: 'Document', targetId: ids, count: docs.length })
    } catch (err) {
      console.error('Audit log failed for export:', err.message)
    }

    // add files
    for (const d of docs) {
      if (!d.fileUrl) continue
      const filePath = path.join(process.cwd(), d.fileUrl.replace(/^\//, ''))
      if (fs.existsSync(filePath)) {
        archive.file(filePath, { name: `files/${d.fileName || d._id}` })
      }
    }

    archive.finalize()
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Export failed' })
  }
})

export default router
