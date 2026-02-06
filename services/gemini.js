import { GoogleGenerativeAI } from '@google/generative-ai'
import { COMPANY_SIZE_LABELS } from './companySizeLabels.js'

// Read and sanitize API key (remove surrounding quotes if present)
const GEMINI_API_KEY_RAW = process.env.GEMINI_API_KEY || ''
const GEMINI_API_KEY = GEMINI_API_KEY_RAW.replace(/^"|"$/g, '').trim()

const genAI = new GoogleGenerativeAI(GEMINI_API_KEY)
const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' })

// Axes order matching the 6-axis framework
const AXES_CONFIG = [
  { id: 1, key: 'strategy', title_en: 'STRATEGY', title_fr: 'STRATÉGIE IA', title_ar: 'الإستراتيجية' },
  { id: 2, key: 'data', title_en: 'DATA', title_fr: 'DATA', title_ar: 'البيانات' },
  { id: 3, key: 'technologies', title_en: 'TECHNOLOGIES', title_fr: 'TECHNOLOGIES', title_ar: 'التقنيات' },
  { id: 4, key: 'governance', title_en: 'GOVERNANCE', title_fr: 'GOUVERNANCE', title_ar: 'الحوكمة' },
  { id: 5, key: 'culture', title_en: 'CULTURE & PEOPLE', title_fr: 'CULTURE ORGANISATIONNELLE', title_ar: 'الثقافة والأفراد' },
  { id: 6, key: 'infrastructure', title_en: 'INFRASTRUCTURE', title_fr: 'INFRASTRUCTURE', title_ar: 'البنية التحتية' }
]

const LANGUAGE_PROMPTS = {
  en: {
    introduction: 'You are an expert AI maturity assessment consultant.',
    instruction: `Based on the user's responses to the Flash AI Maturity Audit, generate a comprehensive JSON report with EXACT structure below. Use the provided scores (1=Initial, 3=Defined, 5=Advanced) to calculate axis scores as averages.

CRITICAL: Respond ONLY with valid JSON, no markdown, no text before or after.`,
    json_format: `{
  "resume_executif": "Summary paragraph of the company's overall AI maturity (2-3 sentences)",
  "niveau_maturite": "Maturity level (Initial/Beginner/Intermediate/Advanced/Excellence)",
  "axes": [
    {"id": 1, "titre": "STRATEGY", "score": x.x, "forces": ["Strength 1", "Strength 2"], "faiblesses": ["Weakness 1", "Weakness 2"]},
    {"id": 2, "titre": "DATA", "score": x.x, "forces": ["Strength 1", "Strength 2"], "faiblesses": ["Weakness 1", "Weakness 2"]},
    {"id": 3, "titre": "TECHNOLOGIES", "score": x.x, "forces": ["Strength 1", "Strength 2"], "faiblesses": ["Weakness 1", "Weakness 2"]},
    {"id": 4, "titre": "GOVERNANCE", "score": x.x, "forces": ["Strength 1", "Strength 2"], "faiblesses": ["Weakness 1", "Weakness 2"]},
    {"id": 5, "titre": "CULTURE & PEOPLE", "score": x.x, "forces": ["Strength 1", "Strength 2"], "faiblesses": ["Weakness 1", "Weakness 2"]},
    {"id": 6, "titre": "INFRASTRUCTURE", "score": x.x, "forces": ["Strength 1", "Strength 2"], "faiblesses": ["Weakness 1", "Weakness 2"]}
  ],
  "analyse_globale": "Global AI maturity analysis paragraph",
  "feuille_de_route": {
    "actions_prioritaires": ["Priority action 1 with details", "Priority action 2 with details", "Priority action 3 with details"],
    "conclusion": "Conclusion paragraph with medium/long-term vision"
  }
}`
  },
  fr: {
    introduction: 'Vous êtes un expert en évaluation de la maturité IA.',
    instruction: `Basé sur les réponses de l'utilisateur à l'audit Flash de Maturité IA, générez un rapport JSON complet avec la structure exacte ci-dessous. Utilisez les scores fournis (1=Initial, 3=Défini, 5=Avancé) pour calculer les scores des axes comme moyennes.

CRITIQUE: Répondez UNIQUEMENT avec du JSON valide, sans markdown, sans texte avant ou après.`,
    json_format: `{
  "resume_executif": "Paragraphe de synthèse de la maturité IA globale de l'entreprise (2-3 phrases)",
  "niveau_maturite": "Niveau de maturité (Initial/Débutant/Intermédiaire/Avancé/Excellence)",
  "axes": [
    {"id": 1, "titre": "STRATÉGIE IA", "score": x.x, "forces": ["Force 1", "Force 2"], "faiblesses": ["Faiblesse 1", "Faiblesse 2"]},
    {"id": 2, "titre": "DATA", "score": x.x, "forces": ["Force 1", "Force 2"], "faiblesses": ["Faiblesse 1", "Faiblesse 2"]},
    {"id": 3, "titre": "TECHNOLOGIES", "score": x.x, "forces": ["Force 1", "Force 2"], "faiblesses": ["Faiblesse 1", "Faiblesse 2"]},
    {"id": 4, "titre": "GOUVERNANCE", "score": x.x, "forces": ["Force 1", "Force 2"], "faiblesses": ["Faiblesse 1", "Faiblesse 2"]},
    {"id": 5, "titre": "CULTURE ORGANISATIONNELLE", "score": x.x, "forces": ["Force 1", "Force 2"], "faiblesses": ["Faiblesse 1", "Faiblesse 2"]},
    {"id": 6, "titre": "INFRASTRUCTURE", "score": x.x, "forces": ["Force 1", "Force 2"], "faiblesses": ["Faiblesse 1", "Faiblesse 2"]}
  ],
  "analyse_globale": "Paragraphe d'analyse globale de la maturité IA",
  "feuille_de_route": {
    "actions_prioritaires": ["Action prioritaire 1 avec détails", "Action prioritaire 2 avec détails", "Action prioritaire 3 avec détails"],
    "conclusion": "Paragraphe de conclusion avec vision à moyen/long terme"
  }
}`
  },
  ar: {
    introduction: 'أنت خبير في تقييم نضج الذكاء الاصطناعي.',
    instruction: `بناءً على إجابات المستخدم على تدقيق Flash، قم بإنشاء تقرير JSON شامل بالهيكل الدقيق أدناه. استخدم الدرجات المقدمة (1=الأولي، 3=المحدد، 5=المتقدم) لحساب درجات المحاور كمتوسطات.

حرجي: رد فقط بـ JSON صحيح، بدون markdown، بدون نص قبل أو بعد.`,
    json_format: `{
  "resume_executif": "فقرة توضح نضج الذكاء الاصطناعي الشامل للشركة (جملتان إلى ثلاث جمل)",
  "niveau_maturite": "مستوى النضج (الأولي/المبتدئ/المتوسط/المتقدم/التميز)",
  "axes": [
    {"id": 1, "titre": "الإستراتيجية", "score": x.x, "forces": ["قوة 1", "قوة 2"], "faiblesses": ["ضعف 1", "ضعف 2"]},
    {"id": 2, "titre": "البيانات", "score": x.x, "forces": ["قوة 1", "قوة 2"], "faiblesses": ["ضعف 1", "ضعف 2"]},
    {"id": 3, "titre": "التقنيات", "score": x.x, "forces": ["قوة 1", "قوة 2"], "faiblesses": ["ضعف 1", "ضعف 2"]},
    {"id": 4, "titre": "الحوكمة", "score": x.x, "forces": ["قوة 1", "قوة 2"], "faiblesses": ["ضعف 1", "ضعف 2"]},
    {"id": 5, "titre": "الثقافة والأفراد", "score": x.x, "forces": ["قوة 1", "قوة 2"], "faiblesses": ["ضعف 1", "ضعف 2"]},
    {"id": 6, "titre": "البنية التحتية", "score": x.x, "forces": ["قوة 1", "قوة 2"], "faiblesses": ["ضعف 1", "ضعف 2"]}
  ],
  "analyse_globale": "فقرة تحليل نضج الذكاء الاصطناعي الشامل",
  "feuille_de_route": {
    "actions_prioritaires": ["إجراء أولي مع التفاصيل", "إجراء أولي مع التفاصيل", "إجراء أولي مع التفاصيل"],
    "conclusion": "فقرة الخلاصة برؤية متوسطة / طويلة الأجل"
  }
}`
  }
}


/**
 * Calculate axis scores by averaging question scores within each axis
 */
function calculateAxisScores(answers, questions) {
  const axisScores = []
  
  for (const axis of AXES_CONFIG) {
    // Find all questions for this axis
    const axisQuestions = questions.filter(q => {
      // Match question to axis based on question ID pattern (q1-q2 = strategy, q3-q4 = data, etc.)
      const qNum = parseInt(q.id.substring(1))
      const axisNum = Math.ceil(qNum / 2)
      return axisNum === axis.id
    })
    
    if (axisQuestions.length > 0) {
      const scores = axisQuestions
        .map(q => answers[q.id])
        .filter(s => s !== undefined && s !== null)
      
      if (scores.length > 0) {
        const avgScore = (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1)
        axisScores.push({
          ...axis,
          score: parseFloat(avgScore)
        })
      }
    }
  }
  
  return axisScores
}

/**
 * Format user answers for Gemini prompt
 */
export function formatUserAnswers(answers, questions, language = 'en') {
  const lang = language.split('-')[0]
  const localize = (value) => {
    if (!value) return ''
    if (typeof value === 'string') return value
    return value[lang] ?? value.en ?? ''
  }

  return questions
    .map((q) => {
      const answer = answers[q.id]
      const selectedOption = q.options.find((opt) => opt.value === answer)
      return `${q.id}: ${localize(q.text)} → Score: ${answer}`
    })
    .join('\n')
}


export async function generateReport(auditData) {
  try {
    const {
      answers,
      personal,
      questions,
      language = 'en'
    } = auditData

    const lang = language.split('-')[0]
    const prompt_data = LANGUAGE_PROMPTS[lang] || LANGUAGE_PROMPTS.en
    const companySizeLabel = COMPANY_SIZE_LABELS[lang][personal.size] || personal.size
    
    const axisScores = calculateAxisScores(answers, questions)
    const userDataFormatted = formatUserAnswers(answers, questions, language)
    
    const prompt = `${prompt_data.introduction}

${prompt_data.instruction}

USER AUDIT RESPONSES:
${userDataFormatted}

COMPANY PROFILE:
- Name: ${personal.companyName}
- Sector: ${personal.sector}
- Employee Size: ${companySizeLabel}
- Contact: ${personal.email}

CALCULATED AXIS SCORES (use these as reference):
${axisScores.map(a => `${a.title_en}: ${a.score}/5`).join('\n')}

JSON FORMAT TO FOLLOW:
${prompt_data.json_format}

Generate the JSON report now:`

    console.log('📤 Calling Gemini API...')
    const result = await model.generateContent(prompt)
    const reportText = result.response.text()

    // Parse the JSON response
    const report = JSON.parse(reportText)

    return {
      success: true,
      report: report,
      language: language
    }
  } catch (error) {
    console.error('❌ Gemini API Error:', error.message)
    return {
      success: false,
      error: error.message
    }
  }
}
