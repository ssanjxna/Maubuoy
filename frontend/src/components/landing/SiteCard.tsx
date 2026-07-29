'use client'  // ← ADD THIS LINE AT THE VERY TOP

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Activity, Droplet, MapPin, ArrowRight } from 'lucide-react'
import { SiteInfo } from '@/components/shared/api/types'

interface SiteCardProps {
  site: SiteInfo
}

export default function SiteCard({ site }: SiteCardProps) {
  return (
    <Card className="bg-ocean-800 border-ocean-700 hover:border-ocean-600 transition-all hover:shadow-lg hover:shadow-coral-healthy/10 group">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2">
            <MapPin className="h-5 w-5 text-coral-healthy" />
            <CardTitle className="text-lg text-white">{site.name}</CardTitle>
          </div>
          <Badge variant={site.activeRestoration ? "default" : "secondary"}>
            {site.activeRestoration ? "Active Restoration" : "Monitoring"}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Stats */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-ocean-900/50 rounded-lg p-3">
            <div className="flex items-center gap-2 text-slate-400 text-sm mb-1">
              <Activity className="h-4 w-4" />
              <span>Sensor Count</span>
            </div>
            <p className="text-2xl font-bold text-white">{site.sensorCount}</p>
          </div>
          <div className="bg-ocean-900/50 rounded-lg p-3">
            <div className="flex items-center gap-2 text-slate-400 text-sm mb-1">
              <Droplet className="h-4 w-4" />
              <span>Depth Range</span>
            </div>
            <p className="text-lg font-semibold text-white">{site.sensorDepth}</p>
          </div>
        </div>

        {/* Why selected */}
        <div className="bg-ocean-900/30 rounded-lg p-3 border border-ocean-700/50">
          <p className="text-xs text-slate-400 mb-1">Why this site?</p>
          <p className="text-sm text-slate-300">{site.why}</p>
        </div>

        {/* View details button */}
        <Button 
          className="w-full bg-ocean-700 hover:bg-ocean-600 text-white group-hover:bg-coral-healthy group-hover:text-ocean-900 transition-all"
          onClick={() => window.location.href = `/sites/${site.id}`}
        >
          View Dashboard
          <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
      </CardContent>
    </Card>
  )
}