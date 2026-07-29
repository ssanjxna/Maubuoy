'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Thermometer, Droplet, Activity, AlertTriangle } from 'lucide-react'
import { useRouter } from 'next/navigation'

export default function LiveMetricsPanel() {
  const router = useRouter()

  const liveData = [
    { site: 'Albion Coast', siteId: 'albion-coast', temp: 30.5, ph: 7.9, do: 6.2, status: 'warning' },
    { site: 'Pointe-aux-Feuilles', siteId: 'pointe-aux-feuilles', temp: 28.8, ph: 8.1, do: 7.4, status: 'optimal' },
    { site: 'Blue Bay Marine Park', siteId: 'blue-bay', temp: 27.5, ph: 8.2, do: 8.1, status: 'optimal' },
  ]

  return (
    <div className="space-y-4">
      {/* Live Sensor Readings */}
      <Card className="bg-ocean-800 border-ocean-700">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold text-white flex items-center gap-2">
            <Activity className="h-4 w-4 text-cyan-400" />
            Live Sensor Readings
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {liveData.map((site) => (
            <div 
              key={site.siteId} 
              className="bg-ocean-900/50 rounded-lg p-3 border border-ocean-700/50 cursor-pointer hover:border-ocean-600 transition-colors"
              onClick={() => router.push(`/sites/${site.siteId}`)}
            >
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-xs font-semibold text-white">{site.site}</h4>
                <Badge 
                  variant="outline" 
                  className={`text-[9px] ${
                    site.status === 'warning' 
                      ? 'border-orange-500 text-orange-400' 
                      : 'border-green-500 text-green-400'
                  }`}
                >
                  {site.status === 'warning' ? '️ Warning' : '✓ Optimal'}
                </Badge>
              </div>
              
              <div className="grid grid-cols-3 gap-2 text-[10px]">
                <div className="flex items-center gap-1 text-slate-400">
                  <Thermometer className="h-3 w-3" />
                  <span className={site.temp > 30 ? 'text-orange-400 font-semibold' : 'text-white'}>
                    {site.temp}°C
                  </span>
                </div>
                <div className="flex items-center gap-1 text-slate-400">
                  <Droplet className="h-3 w-3" />
                  <span className="text-white">{site.ph}</span>
                </div>
                <div className="flex items-center gap-1 text-slate-400">
                  <Activity className="h-3 w-3" />
                  <span className="text-white">{site.do}</span>
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Active Alerts */}
      <Card className="bg-ocean-800 border-ocean-700">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold text-white flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-orange-400" />
            Active Alerts
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="bg-orange-900/20 border border-orange-700/50 rounded-lg p-3">
            <div className="flex items-start gap-2">
              <AlertTriangle className="h-4 w-4 text-orange-400 mt-0.5" />
              <div>
                <p className="text-xs font-semibold text-orange-400 mb-1">High Temperature Alert</p>
                <p className="text-[10px] text-slate-300">Albion Coast experiencing elevated temps (30.5°C)</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}