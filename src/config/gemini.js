import { GoogleGenAI } from '@google/genai'

let client

export function getGeminiClient() {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error('GEMINI_API_KEY is required')
  }

  client ??= new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY })
  return client
}