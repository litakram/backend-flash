/**
 * Parse and validate the JSON report from Gemini
 * Gemini should return JSON in the exact format specified
 */
export function parseReportResponse(reportData) {
  try {
    // If reportData is already an object, use it directly
    // Otherwise, parse if it's a JSON string
    let report = reportData
    if (typeof reportData === 'string') {
      report = JSON.parse(reportData)
    }

    // Validate required fields
    if (!report || typeof report !== 'object') {
      throw new Error('Invalid report format: expected object')
    }

    const requiredFields = ['resume_executif', 'niveau_maturite', 'axes', 'analyse_globale', 'feuille_de_route']
    const missingFields = requiredFields.filter(field => !(field in report))
    if (missingFields.length > 0) {
      throw new Error(`Missing required fields: ${missingFields.join(', ')}`)
    }

    // Validate axes array
    if (!Array.isArray(report.axes) || report.axes.length !== 6) {
      throw new Error('Invalid axes: expected array of 6 axes')
    }

    // Validate each axis
    report.axes.forEach((axis, index) => {
      const requiredAxisFields = ['id', 'titre', 'score', 'forces', 'faiblesses']
      const missingAxisFields = requiredAxisFields.filter(field => !(field in axis))
      if (missingAxisFields.length > 0) {
        throw new Error(`Axis ${index + 1} missing fields: ${missingAxisFields.join(', ')}`)
      }

      if (!Array.isArray(axis.forces) || axis.forces.length < 1) {
        throw new Error(`Axis ${index + 1}: forces must be a non-empty array`)
      }

      if (!Array.isArray(axis.faiblesses) || axis.faiblesses.length < 1) {
        throw new Error(`Axis ${index + 1}: faiblesses must be a non-empty array`)
      }

      // Ensure score is a number between 1 and 5
      if (typeof axis.score !== 'number' || axis.score < 1 || axis.score > 5) {
        throw new Error(`Axis ${index + 1}: score must be a number between 1 and 5`)
      }
    })

    // Validate feuille_de_route
    if (!report.feuille_de_route || typeof report.feuille_de_route !== 'object') {
      throw new Error('Invalid feuille_de_route: expected object')
    }

    if (!Array.isArray(report.feuille_de_route.actions_prioritaires)) {
      throw new Error('actions_prioritaires must be an array')
    }

    return report
  } catch (error) {
    console.error('❌ Report Formatting Error:', error.message)
    return null
  }
}

/**
 * Format parsed report into a clean JSON response for frontend
 */
export function formatReportResponse(parsedReport) {
  if (!parsedReport) {
    return null
  }

  return {
    resume_executif: parsedReport.resume_executif,
    niveau_maturite: parsedReport.niveau_maturite,
    axes: parsedReport.axes,
    analyse_globale: parsedReport.analyse_globale,
    feuille_de_route: parsedReport.feuille_de_route,
    generatedAt: new Date().toISOString()
  }
}
