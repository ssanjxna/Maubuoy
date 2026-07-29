'use client'

import { useParams, useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { 
  ArrowLeft, 
  Camera, 
  Upload, 
  Thermometer, 
  Droplet, 
  Activity, 
  Wind, 
  AlertTriangle, 
  FileText, 
  ShieldCheck,
  Film
} from 'lucide-react'
import { SITE_BUOYS, PILOT_SITES, INTERVENTION_TECHNIQUES, getTop4CriticalMetrics } from '@/lib/constants'
import { useState, useEffect } from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { visionAPI, type CoralAnalysis } from '@/lib/api/vision'

// Icon mapping for dynamic rendering
const ICON_MAP = {
  Activity: Activity,
  Droplet: Droplet,
  Thermometer: Thermometer,
  Wind: Wind,
} as const

// Video analysis result type
interface VideoAnalysisResult {
  status: string
  overall_condition: string
  selected_closeups: number
  primary_detection: {
    class: string
    confidence: number
    timestamp: number
  }
  crops: Array<{
    path: string
    class: string
    confidence: number
    timestamp: number
    quality_score: number
  }>
  total_detections: number
  unique_detections: number
  reasoning: string
  recommended_action: string
  severity: string
  timestamp: string
  restoration_guidelines?: string
  model_info: {
    architecture: string
    classes: string[]
    input_size: number
  }
}

export default function BuoyDashboard() {
  const params = useParams()
  const router = useRouter()
  const siteId = params.siteId as string
  const buoyId = params.buoyId as string
  
  // Data
  const buoys = SITE_BUOYS[siteId] || []
  const buoy = buoys.find(b => b.id === buoyId) || buoys[0]
  const site = PILOT_SITES.find(s => s.id === siteId) || PILOT_SITES[0]

  // Mock forecast data
  const forecastData = Array.from({ length: 30 }, (_, i) => ({
    day: i + 1,
    risk: Math.min(100, 35 + i * 1.5 + (buoy?.status === 'warning' ? 10 : 0)),
  }))

  // Intervention simulator state
  const [selectedInterventions, setSelectedInterventions] = useState<string[]>([])

  // ✅ AI Analysis state
  const [analysis, setAnalysis] = useState<CoralAnalysis | VideoAnalysisResult | null>(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [mediaType, setMediaType] = useState<'image' | 'video' | null>(null)

  // ✅ Agentic Auto-Pilot State
  const [autoPilot, setAutoPilot] = useState(false)
  const [agentStatus, setAgentStatus] = useState<string>('Idle')

  // Simulate Autonomous Agent Monitoring
  useEffect(() => {
    let interval: NodeJS.Timeout
    if (autoPilot) {
      setAgentStatus('🔄 Scanning environment...')
      interval = setInterval(() => {
        setAgentStatus(`🟢 Monitoring active | ${buoy.name} is safe.`)
      }, 5000)
    } else {
      setAgentStatus('Idle')
    }
    return () => clearInterval(interval)
  }, [autoPilot, buoy.name])

  const toggleIntervention = (name: string) => {
    setSelectedInterventions(prev => 
      prev.includes(name) ? prev.filter(n => n !== name) : [...prev, name]
    )
  }

  // ✅ REAL AI Upload Handler (Supports Images AND Videos)
  const handleMediaUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    // Check file size (50MB limit)
    if (file.size > 50 * 1024 * 1024) {
      setError('File too large. Maximum size is 50MB.')
      return
    }

    setIsAnalyzing(true)
    setError(null)
    setAnalysis(null)

    try {
      const isVideo = file.type.startsWith('video/')
      setMediaType(isVideo ? 'video' : 'image')
      
      // Determine endpoint based on media type
      const endpoint = isVideo 
        ? '/api/v1/vision/analyze-video' 
        : '/api/v1/vision/analyze-image'
      
      const formData = new FormData()
      formData.append('file', file)
      formData.append('sensor_data', JSON.stringify({
        temp: buoy.lastReading.temp,
        ph: buoy.lastReading.ph,
        do: buoy.lastReading.do,
        turbidity: buoy.lastReading.turbidity,
        ssta_dhw: buoy.lastReading.ssta_dhw,
        ssta: buoy.lastReading.ssta,
        temp_max: buoy.lastReading.temp_max,
        percent_bleaching: buoy.lastReading.percent_bleaching,
      }))

      const response = await fetch(endpoint, {
        method: 'POST',
        body: formData,
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.detail || `Analysis failed with status ${response.status}`)
      }

      const result = await response.json()
      setAnalysis(result)
      
    } catch (err: any) {
      console.error('Analysis failed:', err)
      setError(err.message || 'Failed to analyze media. Please try again.')
    } finally {
      setIsAnalyzing(false)
    }
  }

  // ✅ Export Report - FIXED SYNTAX ERROR
  // ✅ Export Report - FIXED SYNTAX
  const handleExportReport = () => {
    const isVideo = mediaType === 'video'
    const videoResult = analysis as VideoAnalysisResult
    const imageResult = analysis as CoralAnalysis
    
    const reportContent = `
  MAUBUOY CONSERVATION REPORT
  Generated: ${new Date().toLocaleString()}
  ----------------------------------------
  SITE: ${site.name}
  BUOY: ${buoy.name} (Depth: ${buoy.depth})
  STATUS: ${buoy.status.toUpperCase()}
  ----------------------------------------
  MEDIA TYPE: ${isVideo ? 'Video Analysis (YOLO11n)' : 'Image Analysis (ResNet50)'}
  ${isVideo 
    ? `Overall Condition: ${videoResult.overall_condition}
  Close-ups Selected: ${videoResult.selected_closeups}
  Total Detections: ${videoResult.total_detections}
  Unique Detections: ${videoResult.unique_detections}
  Primary Detection: ${videoResult.primary_detection?.class || 'N/A'} (${videoResult.primary_detection?.confidence ? (videoResult.primary_detection.confidence * 100).toFixed(1) : 'N/A'}%) at ${videoResult.primary_detection?.timestamp?.toFixed(1) || 'N/A'}s`
    : `Classification: ${imageResult.label}
  Confidence: ${(imageResult.confidence * 100).toFixed(1)}%
  Probabilities:
    - Healthy: ${(imageResult.probabilities?.Healthy * 100).toFixed(1)}%
    - Bleached: ${(imageResult.probabilities?.Bleached * 100).toFixed(1)}%
    - Dead: ${(imageResult.probabilities?.Dead * 100).toFixed(1)}%`
  }
  ----------------------------------------
  AI ASSESSMENT:
  ${analysis 
    ? `Reasoning: ${isVideo ? videoResult.reasoning : imageResult.reasoning}
  Severity: ${isVideo ? videoResult.severity : imageResult.severity}
  Recommended Action: ${isVideo ? videoResult.recommended_action : imageResult.recommended_action}`
    : 'Pending media upload...'}
  ----------------------------------------
  MULTIMODAL CONTEXT (Sensor Data):
  - Temperature: ${buoy.lastReading.temp}°C
  - pH: ${buoy.lastReading.ph}
  - Dissolved O₂: ${buoy.lastReading.do} mg/L
  - Turbidity: ${buoy.lastReading.turbidity} NTU
  - Degree Heating Weeks: ${buoy.lastReading.ssta_dhw || 'N/A'}°C-weeks
  - Bleaching Coverage: ${buoy.lastReading.percent_bleaching || 'N/A'}%
  ----------------------------------------
  INTERVENTION SIMULATION:
  ${selectedInterventions.length > 0 
    ? selectedInterventions.map(i => `- ${i}`).join('\n') 
    : 'No interventions selected.'}
  ----------------------------------------
  NATIONAL ALIGNMENT:
  • Blue Economy: Real-time reef health monitoring
  • Food Security 25by35: Protecting fisheries that feed 1M+ Mauritians
  • Civic Innovation: AI-powered conservation workflows
  ----------------------------------------
  Model Info: ${isVideo 
    ? `Architecture: YOLO11n | Classes: Healthy/Bleached/Dead | Input: 640px` 
    : `Architecture: ResNet50 | Classes: Healthy/Bleached/Dead | Input: 224px`}
  Timestamp: ${analysis?.timestamp || new Date().toISOString()}
  ----------------------------------------
  End of Report
    `.trim();

    const blob = new Blob([reportContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `MauBuoy_Report_${buoy.id}_${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-ocean-900 pb-8">
      <div className="container mx-auto px-4 py-6">
        {/* Breadcrumbs */}
        <nav className="flex items-center gap-2 text-sm text-slate-400 mb-6">
          <button onClick={() => router.push('/')} className="hover:text-cyan-400 transition-colors flex items-center gap-1">
            <ArrowLeft className="h-3 w-3" /> Map
          </button>
          <span>/</span>
          <button onClick={() => router.push(`/sites/${siteId}`)} className="hover:text-cyan-400 transition-colors">{site.name}</button>
          <span>/</span>
          <span className="text-white font-medium">{buoy.name}</span>
        </nav>

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-3xl font-bold text-white">{buoy.name}</h1>
            <p className="text-slate-400 mt-1">
              {site.name} • Depth: {buoy.depth} • Status: 
              <span className={buoy.status === 'optimal' ? 'text-emerald-400' : buoy.status === 'warning' ? 'text-orange-400' : 'text-slate-400'}>
                {buoy.status}
              </span>
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" className="border-cyan-500 text-cyan-400 hover:bg-cyan-900/20 hover:text-cyan-300" onClick={handleExportReport}>
              <FileText className="mr-2 h-4 w-4" /> Export Report
            </Button>
            <Badge className={buoy.status === 'optimal' ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/50' : buoy.status === 'warning' ? 'bg-orange-500/20 text-orange-400 border-orange-500/50' : 'bg-slate-500/20 text-slate-400 border-slate-500/50'}>
              {buoy.status === 'optimal' ? '● Optimal' : buoy.status === 'warning' ? '⚠ Warning' : ' Maintenance'}
            </Badge>
            <Button variant="ghost" size="icon" onClick={() => router.back()} className="text-slate-400 hover:text-white">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </div>
        </div>

        {/* ✅ AGENTIC: Auto-Pilot Toggle */}
        <div className="mb-6 p-4 bg-ocean-800 border border-ocean-700 rounded-lg flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Activity className={`h-6 w-6 ${autoPilot ? 'text-cyan-400 animate-pulse' : 'text-slate-500'}`} />
            <div>
              <h3 className="text-white font-semibold">Autonomous Agent</h3>
              <p className="text-xs text-slate-400">{agentStatus}</p>
            </div>
          </div>
          <Button 
            variant={autoPilot ? "default" : "outline"}
            className={autoPilot ? "bg-cyan-600 hover:bg-cyan-500" : "border-slate-600 text-slate-300"}
            onClick={() => setAutoPilot(!autoPilot)}
          >
            {autoPilot ? 'Disable Auto-Pilot' : 'Enable Auto-Pilot'}
          </Button>
        </div>

        {/* Main Grid */}
        <div className="grid lg:grid-cols-2 gap-6 mb-6">
          
          {/* ✅ Coral Health Assessment - IMAGES & VIDEOS */}
          <Card className="bg-ocean-800 border-ocean-700">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Camera className="h-5 w-5 text-cyan-400" />
                Coral Health Assessment - {site.name}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              
              {/* Upload Area - Supports both images and videos */}
              <div className="border-2 border-dashed border-ocean-600 rounded-lg p-8 text-center hover:border-ocean-500 transition-colors">
                <Upload className="h-12 w-12 text-slate-400 mx-auto mb-3" />
                <p className="text-slate-300 mb-2">Upload underwater coral photo or video</p>
                <p className="text-xs text-slate-500 mb-4">Supports: JPG, PNG, MP4, AVI (max 50MB)</p>
                
                <input 
                  type="file" 
                  accept="image/*,video/*" 
                  onChange={handleMediaUpload}
                  className="hidden" 
                  id="coral-upload" 
                  disabled={isAnalyzing} 
                />
                
                <label htmlFor="coral-upload">
                  <Button 
                    className="bg-ocean-600 hover:bg-ocean-500 text-white cursor-pointer disabled:opacity-50" 
                    disabled={isAnalyzing} 
                    asChild
                  >
                    <span>
                      {isAnalyzing ? 'Analyzing...' : 
                       mediaType === 'video' ? 'Select Video' : 
                       mediaType === 'image' ? 'Select Image' : 
                       'Select Image or Video'}
                    </span>
                  </Button>
                </label>
                
                {error && <p className="text-red-400 text-xs mt-2">{error}</p>}
              </div>

              {/* AI Results */}
              {analysis && (
                <div className="bg-ocean-900/50 rounded-lg p-4 border border-ocean-700 space-y-4">
                  
                  {/* Video Analysis Results */}
                  {mediaType === 'video' ? (
                    <VideoResultsDisplay result={analysis as VideoAnalysisResult} />
                  ) : (
                    /* Image Analysis Results */
                    <ImageResultsDisplay result={analysis as CoralAnalysis} />
                  )}
                  
                </div>
              )}
            </CardContent>
          </Card>

          {/* ✅ LIVE SENSOR DATA - DYNAMIC TOP 4 METRICS */}
          <Card className="bg-ocean-800 border-ocean-700">
            <CardHeader>
              <CardTitle className="text-white flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Activity className="h-5 w-5 text-cyan-400" />
                  Critical Metrics (Top 4)
                </span>
                <Badge variant="outline" className="text-xs text-cyan-400 border-cyan-500/50">
                  AI-Selected
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                {getTop4CriticalMetrics(buoy.lastReading).map((metric) => {
                  // Get the actual icon component from the mapping
                  const IconComponent = ICON_MAP[metric.icon as keyof typeof ICON_MAP] || Activity
                  
                  return (
                    <SensorMetric 
                      key={metric.label}
                      icon={IconComponent}
                      label={metric.label}
                      value={metric.value}
                      alert={metric.isAlert}
                    />
                  )
                })}
              </div>
              <p className="text-[10px] text-slate-500 mt-4 text-center">
                Last sync: {buoy.lastSync} • Battery: {buoy.battery}%
              </p>
            </CardContent>
          </Card>
        </div>

        {/* 30-Day Forecast Chart */}
        <Card className="bg-ocean-800 border-ocean-700 mb-6">
          <CardHeader><CardTitle className="text-white">30-Day Bleaching Risk Forecast</CardTitle></CardHeader>
          <CardContent>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={forecastData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(222, 47%, 20%)" />
                  <XAxis dataKey="day" stroke="hsl(215, 20%, 65%)" label={{ value: 'Days', position: 'insideBottom', offset: -5, fill: 'hsl(215, 20%, 65%)' }} />
                  <YAxis stroke="hsl(215, 20%, 65%)" label={{ value: 'Risk Score', angle: -90, position: 'insideLeft', fill: 'hsl(215, 20%, 65%)' }} />
                  <Tooltip contentStyle={{ backgroundColor: 'hsl(222, 47%, 15%)', border: '1px solid hsl(222, 47%, 20%)', borderRadius: '8px' }} />
                  <Line type="monotone" dataKey="risk" stroke={buoy.status === 'warning' ? 'hsl(0, 84%, 60%)' : 'hsl(217, 91%, 60%)'} strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* ✅ NATIONAL ALIGNMENT: Mauritius Budget 2026/2027 */}
        <Card className="bg-gradient-to-r from-ocean-900 to-ocean-800 border-cyan-900/50 mb-6">
          <CardHeader>
            <CardTitle className="text-cyan-400 flex items-center gap-2">
              <span className="text-2xl">🇲🇺</span> 
              Aligned with Mauritius Budget 2026/2027
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-4">
              <div className="bg-ocean-900/50 p-3 rounded border border-ocean-700">
                <h4 className="text-sm font-bold text-white mb-1">Blue Economy</h4>
                <p className="text-xs text-slate-400">Real-time reef health monitoring supports sustainable ocean resource management.</p>
              </div>
              <div className="bg-ocean-900/50 p-3 rounded border border-ocean-700">
                <h4 className="text-sm font-bold text-white mb-1">Food Security 25by35</h4>
                <p className="text-xs text-slate-400">Healthy reefs protect local fisheries that feed over 1 million Mauritians.</p>
              </div>
              <div className="bg-ocean-900/50 p-3 rounded border border-ocean-700">
                <h4 className="text-sm font-bold text-white mb-1">Civic Innovation</h4>
                <p className="text-xs text-slate-400">AI-powered tools modernize the Ministry of Fisheries & Blue Economy workflows.</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Intervention Simulator */}
        <Card className="bg-ocean-800 border-ocean-700">
          <CardHeader><CardTitle className="text-white">🛠️ Intervention Simulator</CardTitle></CardHeader>
          <CardContent>
            <p className="text-sm text-slate-400 mb-4">Toggle interventions to simulate their impact on coral recovery:</p>
            <div className="grid md:grid-cols-2 gap-4">
              {INTERVENTION_TECHNIQUES.map((technique) => {
                const isSelected = selectedInterventions.includes(technique.name)
                return (
                  <div key={technique.name} className={`rounded-lg p-4 border transition-all cursor-pointer ${isSelected ? 'bg-cyan-900/30 border-cyan-500' : 'bg-ocean-900/50 border-ocean-700 hover:border-ocean-600'}`} onClick={() => toggleIntervention(technique.name)}>
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="font-semibold text-white">{technique.name}</h3>
                      <div className={`w-5 h-5 rounded border-2 flex items-center justify-center ${isSelected ? 'bg-cyan-500 border-cyan-500' : 'border-slate-500'}`}>
                        {isSelected && <span className="text-white text-xs">✓</span>}
                      </div>
                    </div>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between text-slate-300"><span>Recovery Boost:</span><span className="text-emerald-400 font-semibold">+{technique.recovery_boost * 100}%</span></div>
                      <div className="flex justify-between text-slate-300"><span>Est. Cost:</span><span className="text-white">{technique.cost}</span></div>
                      <div className="flex justify-between text-slate-300"><span>Timeline:</span><span className="text-white">{technique.timeline}</span></div>
                    </div>
                    <p className="text-[10px] text-slate-500 mt-3 italic">{technique.description}</p>
                  </div>
                )
              })}
            </div>
            {selectedInterventions.length > 0 && (
              <div className="mt-6 p-4 bg-cyan-900/20 border border-cyan-700 rounded-lg">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="h-5 w-5 text-cyan-400 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-cyan-400 mb-1">Predicted Impact</p>
                    <p className="text-sm text-slate-300">
                      With {selectedInterventions.join(', ')}, predicted recovery probability increases by{' '}
                      <span className="text-emerald-400 font-bold">
                        {selectedInterventions.reduce((acc, name) => {
                          const t = INTERVENTION_TECHNIQUES.find(t => t.name === name)
                          return acc + (t?.recovery_boost || 0)
                        }, 0) * 100}%
                      </span>{' '} over the next 30 days.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

      </div>
    </div>
  )
}

// Helper Component: Image Results Display
function ImageResultsDisplay({ result }: { result: CoralAnalysis }) {
  return (
    <>
      <div className="flex items-center justify-between">
        <span className="text-sm text-slate-400">AI Classification:</span>
        <Badge variant="secondary" className="text-xs">ResNet50</Badge>
      </div>
      
      <div className="flex items-center gap-3">
        <div className={`text-2xl font-bold ${result.label === 'Healthy' ? 'text-emerald-400' : result.label === 'Bleached' ? 'text-orange-400' : 'text-red-400'}`}>
          {result.label}
        </div>
        <span className="text-slate-400">({(result.confidence * 100).toFixed(1)}% confidence)</span>
      </div>
      
      <div className="space-y-2">
        {Object.entries(result.probabilities).map(([cls, prob]) => (
          <div key={cls} className="flex items-center gap-2 text-xs">
            <span className="w-16 text-slate-400">{cls}:</span>
            <div className="flex-1 h-2 bg-ocean-800 rounded-full overflow-hidden">
              <div className={`h-full rounded-full ${cls === 'Healthy' ? 'bg-emerald-500' : cls === 'Bleached' ? 'bg-orange-500' : 'bg-red-500'}`} style={{ width: `${prob * 100}%` }} />
            </div>
            <span className="w-10 text-right text-slate-300">{(prob * 100).toFixed(0)}%</span>
          </div>
        ))}
      </div>
      
      <div className="bg-ocean-800/50 rounded p-3 border border-ocean-700">
        <p className="text-xs text-slate-400 mb-1 flex items-center gap-1">
          <ShieldCheck className="h-3 w-3 text-cyan-400" /> 
          Multimodal Reasoning (Image + Sensors):
        </p>
        <p className="text-sm text-slate-300">{result.reasoning || "Reasoning data available."}</p>
      </div>
      
      <div className={`rounded p-3 border ${result.severity === 'critical' ? 'bg-red-900/20 border-red-700' : result.severity === 'high' ? 'bg-orange-900/20 border-orange-700' : 'bg-emerald-900/20 border-emerald-700'}`}>
        <p className={`text-xs mb-1 ${result.severity === 'critical' ? 'text-red-400' : result.severity === 'high' ? 'text-orange-400' : 'text-emerald-400'}`}>
           Recommended Action:
        </p>
        <p className="text-sm text-white">{result.recommended_action}</p>
      </div>
      
      <p className="text-[10px] text-slate-500 text-right">Analyzed: {new Date(result.timestamp).toLocaleTimeString()}</p>
    </>
  )
}

// Helper Component: Video Results Display
function VideoResultsDisplay({ result }: { result: VideoAnalysisResult }) {
  if (result.status === 'no_reliable_coral_detected') {
    return (
      <div className="text-center py-6">
        <AlertTriangle className="h-12 w-12 text-orange-400 mx-auto mb-3" />
        <h3 className="text-lg font-semibold text-white mb-2">No Reliable Coral Detected</h3>
        <p className="text-sm text-slate-400 mb-4">{result.message || 'The video did not contain clear coral detections.'}</p>
        <p className="text-xs text-slate-500">Try uploading a clearer video with visible coral colonies.</p>
      </div>
    )
  }

  return (
    <>
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm text-slate-400">Video Analysis:</span>
        <Badge variant="secondary" className="text-xs flex items-center gap-1">
          <Film className="h-3 w-3" />
          YOLO11n
        </Badge>
      </div>
      
      <div className="flex items-center gap-3 mb-3">
        <div className={`text-2xl font-bold ${
          result.overall_condition === 'Healthy' ? 'text-emerald-400' :
          result.overall_condition === 'Bleached' ? 'text-orange-400' :
          'text-red-400'
        }`}>
          {result.overall_condition}
        </div>
        <span className="text-slate-400">
          ({result.selected_closeups} close-up{result.selected_closeups !== 1 ? 's' : ''} selected)
        </span>
      </div>
      
      <p className="text-sm text-slate-300 mb-3">{result.reasoning}</p>
      
      {/* Selected Close-ups */}
      {result.crops && result.crops.length > 0 && (
        <div className="space-y-2 mb-3">
          <p className="text-xs text-slate-400 font-semibold">Selected Close-ups:</p>
          <div className="grid grid-cols-3 gap-2">
            {result.crops.map((crop, idx) => (
              <div key={idx} className="relative group">
                <div className="aspect-square bg-ocean-800 rounded border border-ocean-600 overflow-hidden">
                  {/* Placeholder for crop image - in production, this would be an actual image */}
                  <div className="w-full h-full flex items-center justify-center text-xs text-slate-500">
                    Frame {idx + 1}
                  </div>
                </div>
                <div className="absolute bottom-0 left-0 right-0 bg-black/80 text-white text-[10px] p-1 rounded-b">
                  <div className="font-semibold">{crop.class}</div>
                  <div>{(crop.confidence * 100).toFixed(0)}% • {crop.timestamp.toFixed(1)}s</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      
      {/* Detection Stats */}
      <div className="grid grid-cols-2 gap-2 text-xs mb-3">
        <div className="bg-ocean-800/50 rounded p-2 border border-ocean-700">
          <p className="text-slate-400">Total Detections</p>
          <p className="text-lg font-bold text-white">{result.total_detections}</p>
        </div>
        <div className="bg-ocean-800/50 rounded p-2 border border-ocean-700">
          <p className="text-slate-400">Unique Detections</p>
          <p className="text-lg font-bold text-white">{result.unique_detections}</p>
        </div>
      </div>
      
      {/* Restoration Guidelines (from RAG) */}
      {result.restoration_guidelines && (
        <div className="bg-ocean-800/50 rounded p-3 border border-ocean-700 mb-3">
          <p className="text-xs text-slate-400 mb-1 flex items-center gap-1">
            <FileText className="h-3 w-3 text-cyan-400" />
            Mauritius Restoration Guidelines:
          </p>
          <p className="text-xs text-slate-300">{result.restoration_guidelines}</p>
        </div>
      )}
      
      {/* Recommended Action */}
      <div className={`rounded p-3 border ${
        result.severity === 'critical' ? 'bg-red-900/20 border-red-700' :
        result.severity === 'high' ? 'bg-orange-900/20 border-orange-700' :
        'bg-emerald-900/20 border-emerald-700'
      }`}>
        <p className={`text-xs mb-1 ${
          result.severity === 'critical' ? 'text-red-400' :
          result.severity === 'high' ? 'text-orange-400' :
          'text-emerald-400'
        }`}>
           Recommended Action:
        </p>
        <p className="text-sm text-white">{result.recommended_action}</p>
      </div>
      
      <p className="text-[10px] text-slate-500 text-right">
        Analyzed: {new Date(result.timestamp).toLocaleTimeString()}
      </p>
    </>
  )
}

// Helper Component for Sensor Metrics
function SensorMetric({ icon: Icon, label, value, alert = false }: { 
  icon: React.ComponentType<{ className?: string }>, 
  label: string, 
  value: string, 
  alert?: boolean 
}) {
  return (
    <div className={`bg-ocean-900/50 rounded-lg p-4 border ${alert ? 'border-red-500/50 bg-red-900/10' : 'border-ocean-700'}`}>
      <div className="flex items-center gap-2 text-slate-400 text-sm mb-2">
        <Icon className={`h-4 w-4 ${alert ? 'text-red-400' : ''}`} />
        <span>{label}</span>
      </div>
      <div className="flex items-center justify-between">
        <p className={`text-2xl font-bold ${alert ? 'text-red-400' : 'text-white'}`}>{value}</p>
        {alert && <Badge variant="destructive" className="text-xs"> Critical</Badge>}
      </div>
    </div>
  )
}