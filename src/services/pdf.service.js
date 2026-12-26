import { PDFParse } from 'pdf-parse'
import { ApiError } from '../utils/ApiError.js'

export async function extractPdfText(buffer) {
  if (!buffer?.length || buffer.subarray(0, 5).toString('ascii') !== '%PDF-') {
    throw new ApiError(400, 'A valid PDF file is required')
  }

  const parser = new PDFParse({ data: buffer })
  try {
    const result = await parser.getText()
    const text = result.text?.trim()
    if (!text) {
      throw new ApiError(400, 'The PDF does not contain extractable text')
    }
    return text
  } catch (error) {
    if (error instanceof ApiError) throw error
    throw new ApiError(400, 'Unable to read the PDF')
  } finally {
    await parser.destroy()
  }
}