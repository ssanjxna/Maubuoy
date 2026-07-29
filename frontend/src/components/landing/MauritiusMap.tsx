'use client'

import { useRouter } from 'next/navigation'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { MapPin, Activity, Droplet } from 'lucide-react'
import { PILOT_SITES } from '@/lib/constants'
import { useState, useEffect } from 'react'

export default function MauritiusMap() {
  const router = useRouter()
  const [currentTime, setCurrentTime] = useState<string>('')

  // Only set time after client mount (prevents hydration mismatch)
  useEffect(() => {
    setCurrentTime(new Date().toLocaleTimeString())
  }, [])

  return (
    <div className="relative w-full rounded-xl overflow-hidden border border-ocean-700 bg-ocean-900 shadow-2xl">
      {/* Container */}
      <div className="relative w-full h-[500px]">
        
        {/* Map Background */}
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: "url('/mauritius-map.png')" }}
        />
        
        {/* Dark overlay */}
        <div className="absolute inset-0 bg-ocean-900/20 pointer-events-none" />

        {/* Top Left: Badges */}
        <div className="absolute top-4 left-4 z-20 flex items-center gap-3">
          <div className="flex items-center gap-2 bg-ocean-900/80 backdrop-blur border border-ocean-700 px-3 py-1.5 rounded-full shadow-lg">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
            </span>
            <span className="text-xs font-semibold text-green-400 tracking-wide">LIVE SIMULATION</span>
          </div>
          
          {/* Timestamp - Only renders after client mount */}
          <div className="bg-ocean-900/60 backdrop-blur border border-ocean-700/50 px-3 py-1.5 rounded-full text-xs text-slate-400 font-mono shadow-lg">
            {currentTime || 'Loading...'}
          </div>
        </div>

        {/* ================= ALBION COAST ================= */}
        {/* PIN (On the map) */}
        <div style={{ position: 'absolute', left: '43.1%', top: '37.9%', transform: 'translate(-50%, -50%)' }} className="z-20">
          <div className="w-6 h-6 rounded-full border-2 border-white shadow-[0_0_12px_#3b82f6] bg-blue-500 flex items-center justify-center">
            <MapPin className="h-3.5 w-3.5 text-white" />
          </div>
        </div>
        {/* CARD (In dark placeholder area) - NEW POSITION */}
        <div 
          className="absolute w-[220px] cursor-pointer group z-10 hover:scale-105 transition-transform"
          style={{ left: '27.6%', top: '24.6%', transform: 'translate(-50%, -50%)' }}
          onClick={() => router.push('/sites/albion-coast')}
        >
          <SiteDetailsCard site={PILOT_SITES[0]} />
        </div>

        {/* ================= POINTE-AUX-FEUILLES ================= */}
        {/* PIN (On the map) */}
        <div style={{ position: 'absolute', left: '71.8%', top: '64.6%', transform: 'translate(-50%, -50%)' }} className="z-20">
          <div className="w-6 h-6 rounded-full border-2 border-white shadow-[0_0_12px_#06b6d4] bg-cyan-500 flex items-center justify-center">
            <MapPin className="h-3.5 w-3.5 text-white" />
          </div>
        </div>
        {/* CARD (In dark placeholder area) - NEW POSITION */}
        <div 
          className="absolute w-[220px] cursor-pointer group z-10 hover:scale-105 transition-transform"
          style={{ left: '72.7%', top: '47.8%', transform: 'translate(-50%, -50%)' }}
          onClick={() => router.push('/sites/pointe-aux-feuilles')}
        >
          <SiteDetailsCard site={PILOT_SITES[1]} />
        </div>

        {/* ================= BLUE BAY MARINE PARK ================= */}
        {/* PIN (On the map) */}
        <div style={{ position: 'absolute', left: '63.4%', top: '83.2%', transform: 'translate(-50%, -50%)' }} className="z-20">
          <div className="w-6 h-6 rounded-full border-2 border-white shadow-[0_0_12px_#10b981] bg-emerald-500 flex items-center justify-center">
            <MapPin className="h-3.5 w-3.5 text-white" />
          </div>
        </div>
        {/* CARD (In dark placeholder area) - NEW POSITION */}
        <div 
          className="absolute w-[220px] cursor-pointer group z-10 hover:scale-105 transition-transform"
          style={{ left: '45.0%', top: '77.3%', transform: 'translate(-50%, -50%)' }}
          onClick={() => router.push('/sites/blue-bay')}
        >
          <SiteDetailsCard site={PILOT_SITES[2]} />
        </div>

      </div>
    </div>
  )
}

function SiteDetailsCard({ site }: { site: any }) {
  return (
    <Card className="bg-ocean-900/90 backdrop-blur-md border-ocean-700/50 hover:border-ocean-500 transition-colors shadow-xl">
      <CardContent className="p-3">
        <div className="flex justify-between items-start mb-2">
          <h3 className="font-bold text-white text-xs leading-tight">{site.name}</h3>
          <Badge variant="outline" className="border-ocean-600 text-ocean-300 text-[9px] px-1 py-0">
            {site.activeRestoration ? 'Restoration' : 'Monitoring'}
          </Badge>
        </div>

        <div className="grid grid-cols-2 gap-1.5 text-[10px]">
          <div className="bg-ocean-800/50 p-1.5 rounded border border-ocean-700/30">
            <div className="flex items-center gap-1 text-slate-400 mb-0.5">
              <Activity className="h-3 w-3" />
              <span>Sensors</span>
            </div>
            <p className="text-white font-bold text-xs">{site.sensorCount}</p>
          </div>
          <div className="bg-ocean-800/50 p-1.5 rounded border border-ocean-700/30">
            <div className="flex items-center gap-1 text-slate-400 mb-0.5">
              <Droplet className="h-3 w-3" />
              <span>Depth</span>
            </div>
            <p className="text-white font-bold text-xs">{site.sensorDepth}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}