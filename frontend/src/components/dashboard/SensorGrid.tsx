'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Thermometer, Droplet, Activity, Wind } from 'lucide-react'

interface SensorGridProps {
  siteId: string
}

export default function SensorGrid({ siteId }: SensorGridProps) {
  // Placeholder data - will be replaced with API calls
  const sensors = {
    temp: 30.5,
    ph: 7.9,
    do: 6.2,
    turbidity: 12,
  }

  return (
    <Card className="bg-ocean-800 border-ocean-700">
      <CardHeader>
        <CardTitle className="text-white flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            Live Sensor Data
          </span>
          <Badge variant="default">Live</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4">
          <SensorMetric 
            icon={Thermometer}
            label="Temperature"
            value={`${sensors.temp}°C`}
            alert={sensors.temp > 30.2}
          />
          <SensorMetric 
            icon={Droplet}
            label="pH Level"
            value={sensors.ph.toFixed(1)}
          />
          <SensorMetric 
            icon={Activity}
            label="Dissolved O₂"
            value={`${sensors.do} mg/L`}
          />
          <SensorMetric 
            icon={Wind}
            label="Turbidity"
            value={`${sensors.turbidity} NTU`}
          />
        </div>
      </CardContent>
    </Card>
  )
}

function SensorMetric({ icon: Icon, label, value, alert = false }: any) {
  return (
    <div className="bg-ocean-900/50 rounded-lg p-4 border border-ocean-700">
      <div className="flex items-center gap-2 text-slate-400 text-sm mb-2">
        <Icon className="h-4 w-4" />
        <span>{label}</span>
      </div>
      <div className="flex items-center justify-between">
        <p className="text-2xl font-bold text-white">{value}</p>
        {alert && <Badge variant="destructive">⚡ High</Badge>}
      </div>
    </div>
  )
}