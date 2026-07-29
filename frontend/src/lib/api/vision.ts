import axios from 'axios'

// 🔹 TypeScript interfaces matching backend response
export interface CoralAnalysis {
  label: 'Bleached' | 'Dead' | 'Healthy'
  confidence: number
  probabilities: {
    Bleached: number
    Dead: number
    Healthy: number
  }
  reasoning: string
  recommended_action: string
  severity: 'low' | 'moderate' | 'high' | 'critical'
  timestamp: string
}

// 🔹 Axios instance
const API_BASE = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:8000/api/v1'

export const api = axios.create({
  baseURL: API_BASE,
  timeout: 30000,
})

// 🔹 Vision API module
export const visionAPI = {
  /**
   * Analyze coral image + optionally fuse with sensor context (Multimodal)
   */
  analyzeCoral: async (
    imageFile: File,
    sensorContext?: { temp?: number; ph?: number; do?: number; turbidity?: number }
  ): Promise<CoralAnalysis> => {
    const formData = new FormData()
    formData.append('file', imageFile)
    
    // ✅ Append sensor context if provided (enables multimodal reasoning)
    if (sensorContext) {
      formData.append('sensor_data', JSON.stringify(sensorContext))
    }

    try {
      // ⚠️ Do NOT set Content-Type manually. Browser adds boundary automatically.
      const { data } = await api.post<CoralAnalysis>('/vision/analyze', formData)
      return data
    } catch (error: any) {
      console.error('Vision API error:', error)
      if (error.response?.status === 404) throw new Error('API endpoint not found. Is backend running on port 8000?')
      if (error.response?.status === 500) throw new Error('Backend error during analysis.')
      throw new Error(error.response?.data?.detail || 'Failed to analyze image')
    }
  },
}