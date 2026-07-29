'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { AlertTriangle, Thermometer, ChevronRight, ShieldAlert } from 'lucide-react'
import { PILOT_SITES, SITE_BUOYS } from '@/lib/constants'
import { useRouter } from 'next/navigation'

export default function ActiveAlerts() {
  const router = useRouter()

  // Logic: Aggregate all critical data
  const activeAlerts = PILOT_SITES.flatMap(site => {
    const buoys = SITE_BUOYS[site.id] || []
    return buoys.filter(buoy => {
      const r = buoy.lastReading
      return (r.temp > 30) || ((r.ssta_dhw || 0) > 4) || ((r.percent_bleaching || 0) > 10) || (r.ph < 8.0)
    }).map(buoy => {
      const r = buoy.lastReading
      const alertFactors: string[] = []
      let severity: 'Warning' | 'Critical' = 'Warning'

      if (r.temp > 30) alertFactors.push(`Temp: ${r.temp}°C`)
      if ((r.ssta_dhw || 0) > 4) { severity = 'Critical'; alertFactors.push(`DHW: ${(r.ssta_dhw||0).toFixed(1)}°C-wks`) }
      if ((r.percent_bleaching || 0) > 10) { severity = 'Critical'; alertFactors.push(`Bleaching: ${(r.percent_bleaching||0).toFixed(0)}%`) }
      if (r.ph < 8.0) alertFactors.push(`Low pH: ${r.ph.toFixed(1)}`)

      return {
        ...buoy,
        siteName: site.name,
        siteId: site.id,
        alertType: severity === 'Critical' ? 'Critical Bleaching Risk' : 'Environmental Stress',
        severity,
        alertFactors,
      }
    })
  })

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between mb-4 flex-shrink-0">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <ShieldAlert className="h-5 w-5 text-red-400" />
            Active Alerts
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Multi-factor monitoring detected {activeAlerts.length} high-risk sites.
          </p>
        </div>
        <Badge variant="destructive" className="text-sm px-2 py-1">
          {activeAlerts.length} Active
        </Badge>
      </div>

      {/* ✅ ALERTS LIST - Vertical Stack with Scroll */}
      <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar">
        {activeAlerts.length > 0 ? (
          activeAlerts.map((alert) => (
            <Card key={alert.id} className="bg-red-900/10 border-red-500/30 hover:border-red-500/60 transition-all shadow-lg">
              <CardHeader className="pb-2 pt-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-1.5 bg-red-500/20 rounded-lg">
                      <Thermometer className="h-4 w-4 text-red-400" />
                    </div>
                    <div>
                      <CardTitle className="text-sm text-white leading-tight">{alert.alertType}</CardTitle>
                      <p className="text-xs text-slate-400">{alert.siteName} • {alert.name}</p>
                    </div>
                  </div>
                  <Badge variant="outline" className={`text-xs ${alert.severity === 'Critical' ? 'text-red-400 border-red-500' : 'text-orange-400 border-orange-500'}`}>
                    {alert.severity}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="pb-3 pt-0">
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {alert.alertFactors.map((factor, i) => (
                    <span key={i} className="text-[10px] px-2 py-0.5 rounded-full bg-red-950/50 border border-red-800/50 text-red-300">
                      {factor}
                    </span>
                  ))}
                </div>
                
                <div className="bg-red-950/30 p-2 rounded border border-red-900/50 text-xs text-slate-400 mb-2">
                  💡 <span className="text-cyan-400 font-semibold">Action:</span>
                  {alert.severity === 'Critical' 
                    ? ' Immediate intervention required. Deploy shading.'
                    : ' Increase monitoring frequency.'
                  }
                </div>
                
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="w-full text-red-400 hover:text-red-300 hover:bg-red-900/20 h-7 text-xs"
                  onClick={() => router.push(`/sites/${alert.siteId}/buoys/${alert.id}`)}
                >
                  View Details <ChevronRight className="ml-1 h-3 w-3" />
                </Button>
              </CardContent>
            </Card>
          ))
        ) : (
          <Card className="bg-emerald-900/10 border-emerald-500/30">
            <CardContent className="flex items-center justify-center p-6">
              <div className="text-center">
                <p className="text-sm font-bold text-emerald-400">All Systems Optimal</p>
                <p className="text-xs text-slate-400 mt-1">No critical thresholds breached.</p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}