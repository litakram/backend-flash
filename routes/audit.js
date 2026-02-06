import express from 'express'
import { generateReport } from '../services/gemini.js'
import { parseReportResponse, formatReportResponse } from '../services/reportFormatter.js'

const router = express.Router()

/**
 * POST /api/audit/submit
 * Receives user audit answers and personal info, generates a report via Gemini
 */
router.post('/submit', async (req, res) => {
  try {
    const { answers, personal, questions, language } = req.body

    // Validate required fields
    if (!answers || !personal || !questions) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: answers, personal, questions'
      })
    }

    if (!personal.email || !personal.fullName) {
      return res.status(400).json({
        success: false,
        error: 'Missing required personal info: email, fullName'
      })
    }

    console.log(`📋 Processing audit submission for ${personal.email}`)

    // Generate report via Gemini
    const geminiResult = await generateReport({
      answers,
      personal,
      questions,
      language: language || 'en'
    })

    if (!geminiResult.success) {
      return res.status(500).json({
        success: false,
        error: 'Failed to generate report: ' + geminiResult.error
      })
    }

    // Parse and format the report
    // geminiResult.report is already a parsed JSON object
    const formattedReport = formatReportResponse(geminiResult.report)

    if (!formattedReport) {
      return res.status(500).json({
        success: false,
        error: 'Failed to format report: invalid JSON structure from Gemini'
      })
    }

    // TODO: Save to database (MongoDB)
    // await saveAuditSubmission({
    //   personal,
    //   answers,
    //   report: formattedReport,
    //   language,
    //   createdAt: new Date()
    // })

    console.log('✅ Report generated successfully')

    res.json({
      success: true,
      report: formattedReport,
      message: 'Report generated successfully'
    })
  } catch (error) {
    console.error('❌ Error processing audit:', error.message)
    res.status(500).json({
      success: false,
      error: 'Internal server error: ' + error.message
    })
  }
})

/**
 * GET /api/audit/status
 * Health check for the audit endpoint
 */
router.get('/status', (req, res) => {
  res.json({ status: 'ok', message: 'Audit service is running' })
})

export default router
