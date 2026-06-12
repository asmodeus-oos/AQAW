import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

const GEMINI_API_KEY = Deno.env.get('GEMINI_API_KEY')
const GEMINI_API_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent"

serve(async (req) => {
  const { message } = await req.json()

  if (!message) {
    return new Response(JSON.stringify({ error: 'Message is required' }), { status: 400 })
  }

  try {
    const prompt = `
      Analyze the following anonymous question for a Q&A platform.
      
      Question: "${message}"
      
      Task:
      1. Detect if it is spam, abuse, or contains harmful toxicity.
      2. Classify it into one of these categories: General, Funny, Love, School, Work, Personal.
      
      Response Format (JSON only):
      {
        "is_safe": boolean,
        "category": string,
        "reason": string (optional, if unsafe)
      }
    `

    const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: prompt
          }]
        }]
      })
    })

    const data = await response.json()
    const resultText = data.candidates[0].content.parts[0].text
    const result = JSON.parse(resultText.replace(/```json/g, '').replace(/```/g, ''))

    return new Response(JSON.stringify(result), {
      headers: { 'Content-Type': 'application/json' },
    })
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), { status: 500 })
  }
})
