import { z } from 'zod'
import { getGeminiClient } from '../config/gemini.js'
import { ApiError } from '../utils/ApiError.js'

export const resumeJsonSchema = {
  type: 'object',
  properties: {
    score: { type: 'integer', minimum: 0, maximum: 100 },
    matched: { type: 'array', items: { type: 'string' } },
    missing: { type: 'array', items: { type: 'string' } },
    suggestions: { type: 'array', items: { type: 'string' } },
  },
  required: ['score', 'matched', 'missing', 'suggestions'],
  additionalProperties: false,
}

export const resumeAnalysisSchema = z.object({
  score: z.number().int().min(0).max(100),
  matched: z.array(z.string().trim().min(1).max(100)).max(30),
  missing: z.array(z.string().trim().min(1).max(100)).max(30),
  suggestions: z.array(z.string().trim().min(1).max(300)).max(10),
})

export const questionsJsonSchema = {
  type: 'object',
  properties: {
    questions: {
      type: 'array',
      items: { type: 'string' },
    },
  },
  required: ['questions'],
  additionalProperties: false,
}

export const questionsSchema = z.object({
  questions: z.array(z.string().trim().min(1).max(500)).min(1).max(10),
})

export const evaluationJsonSchema = {
  type: 'object',
  properties: {
    score: { type: 'integer', minimum: 0, maximum: 10 },
    feedback: { type: 'string' },
    ideal: { type: 'string' },
    followUp: { type: 'string' },
  },
  required: ['score', 'feedback', 'ideal', 'followUp'],
  additionalProperties: false,
}

export const evaluationSchema = z.object({
  score: z.number().int().min(0).max(10),
  feedback: z.string().trim().min(1).max(2000),
  ideal: z.string().trim().min(1).max(3000),
  followUp: z.string().trim().min(1).max(500),
})

export const summaryJsonSchema = {
  type: 'object',
  properties: {
    summary: { type: 'string' },
    strengths: { type: 'array', items: { type: 'string' } },
    improvements: { type: 'array', items: { type: 'string' } },
  },
  required: ['summary', 'strengths', 'improvements'],
  additionalProperties: false,
}

export const summarySchema = z.object({
  summary: z.string().trim().min(1).max(3000),
  strengths: z.array(z.string().trim().min(1).max(300)).min(1).max(5),
  improvements: z.array(z.string().trim().min(1).max(300)).min(1).max(5),
})

export async function generateJson(prompt, schema, jsonSchema) {
  const model = process.env.GEMINI_MODEL
  if (!model) {
    throw new Error('GEMINI_MODEL is required')
  }

  let lastError
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const response = await getGeminiClient().models.generateContent({
        model,
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseJsonSchema: jsonSchema,
          temperature: 0.2,
        },
      })

      const text = response.text?.trim()
      if (!text) {
        throw new Error('Gemini returned an empty response')
      }

      const parsed = schema.safeParse(JSON.parse(text))
      if (!parsed.success) {
        throw new Error('Gemini returned invalid structured data')
      }
      return parsed.data
    } catch (error) {
      lastError = error
    }
  }

  throw new ApiError(502, 'AI analysis failed after retry')
}