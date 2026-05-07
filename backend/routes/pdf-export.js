import express from 'express'
import auth from '../middleware/auth.js'
import Document from '../models/Document.js'
import { createAudit } from '../middleware/audit.js'
import PDFDocument from 'pdfkit'
import path from 'path'
import fs from 'fs'

const router = express.Router()

// Export selected documents as PDF report
router.post('/', auth, async (req, res) => {
  try {
    const ids = req.body.ids || []
    if (!Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ message: 'ids required' })
    }

    const docs = await Document.find({ _id: { $in: ids }, owner: req.user.id })
    if (!docs || docs.length === 0) {
      return res.status(404).json({ message: 'No documents found' })
    }

    // Create PDF document
    const pdfDoc = new PDFDocument({ size: 'A4', margin: 50 })
    const filename = `evidence_report_${new Date().getTime()}.pdf`
    res.setHeader('Content-Type', 'application/pdf')
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`)
    pdfDoc.pipe(res)

    // Title
    pdfDoc.fontSize(20).text('Evidence & Dispute Archive Report', { align: 'center' })
    pdfDoc.fontSize(10).text(`Generated: ${new Date().toLocaleString()}`, { align: 'center' })
    pdfDoc.moveDown()

    // User info
    pdfDoc.fontSize(12).text('Document Summary', { underline: true })
    pdfDoc.fontSize(10)
    pdfDoc.text(`Total Documents: ${docs.length}`)
    pdfDoc.text(`User: ${req.user.email}`)
    pdfDoc.moveDown()

    // Document list
    pdfDoc.fontSize(12).text('Documents Exported', { underline: true })
    pdfDoc.fontSize(10)
    docs.forEach((doc, idx) => {
      pdfDoc.text(`${idx + 1}. ${doc.title}`)
      pdfDoc.text(`   Description: ${doc.description || 'N/A'}`, { color: '#555' })
      pdfDoc.text(`   Uploaded: ${new Date(doc.uploadedAt).toLocaleString()}`, { color: '#555' })
      if (doc.hash) pdfDoc.text(`   Hash: ${doc.hash}`, { color: '#999', fontSize: 8 })
      pdfDoc.moveDown(0.3)
    })

    pdfDoc.moveDown()
    pdfDoc.fontSize(8).text('This report was automatically generated. Document hashes serve as proof of integrity.', { color: '#999', align: 'center' })

    // Record audit log
    try {
      await createAudit(req, 'export_pdf', { targetModel: 'Document', targetIds: ids, count: docs.length })
    } catch (err) {
      console.error('Audit log failed for PDF export:', err.message)
    }

    // Finalize PDF
    pdfDoc.end()
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'PDF export failed' })
  }
})

export default router
