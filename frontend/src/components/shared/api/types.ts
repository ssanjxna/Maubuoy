// Site metadata
export interface SiteInfo {
  id: string
  name: string
  coordinates: { lat: number; lng: number }
  sensorDepth: string
  why: string
  sensorCount: number
  activeRestoration: boolean
}

// ADD THIS NEW INTERFACE 👇
export interface BuoyInfo {
  id: string
  name: string
  depth: string
  status: "optimal" | "warning" | "maintenance" | "offline"
  lastReading: {
    temp: number
    ph: number
    do: number
    turbidity: number
  }
  battery: number
  lastSync: string
}

// Vision model output
export interface VisionResponse {
  label: "healthy" | "bleached" | "stressed" | "diseased" | "uncertain"
  confidence: number
  reasoning?: string
}

// ... keep the rest of your existing interfaces (SensorData, PredictionResponse, etc.) ...

// Vision model output
export interface VisionResponse {
  label: "healthy" | "bleached" | "stressed" | "diseased" | "uncertain"
  confidence: number
  reasoning?: string
}

// Sensor data
export interface SensorData {
  temp_c: number
  ph: number
  do_mg_l: number
  turbidity_ntu: number
  salinity_psu?: number
  sampling_mode: "normal" | "adaptive_stress"
  timestamp: string
}

// Gemma 4 prediction
export interface PredictionResponse {
  risk_score: number
  disease_probability: number
  recovery_potential_30d: number
  recommended_action: string
  evidence_source: string
  uncertainty_range?: number
}

// Intervention simulation
export interface InterventionResult {
  technique: string
  timing: string
  predicted_recovery_prob: number
  timeline_days: number
  cost_estimate?: string
  source: string
}

// Full analysis response
export interface AnalysisResponse {
  vision: VisionResponse
  sensors: SensorData
  prediction: PredictionResponse
  timestamp: string
}

// Audit log entry
export interface AuditEntry {
  id: string
  site: string
  timestamp: string
  vision_label: string
  risk_score: number
  intervention?: string
  validator?: string
}

// ... existing interfaces ...

// Buoy Information
export interface BuoyInfo {
  id: string
  name: string
  depth: string
  status: "optimal" | "warning" | "maintenance" | "offline"
  lastReading: {
    temp: number
    ph: number
    do: number
    turbidity: number
  }
  battery: number
  lastSync: string
}

// Sensor Reading (for real-time updates)
export interface SensorReading {
  timestamp: string
  temp_c: number
  ph: number
  do_mg_l: number
  turbidity_ntu: number
  salinity_psu?: number
  sampling_mode: "normal" | "adaptive_stress"
}

// ... rest of existing interfaces ...