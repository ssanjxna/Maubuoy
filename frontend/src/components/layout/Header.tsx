'use client'

import { useRouter, usePathname } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Activity, Anchor, Shield, Database, ArrowUpRight } from 'lucide-react'

export default function Header() {
  const router = useRouter()
  const pathname = usePathname()

  return (
    <header className="bg-ocean-900 border-b border-ocean-800 sticky top-0 z-50">
      {/* Top Bar: Logo & Nav */}
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {/* Logo Placeholder */}
          <div className="w-8 h-8 bg-gradient-to-br from-cyan-400 to-blue-600 rounded-lg flex items-center justify-center shadow-lg shadow-cyan-500/20">
            <Anchor className="h-5 w-5 text-white" />
          </div>
          <h1 className="text-xl font-bold text-white tracking-tight">MauBuoy</h1>
        </div>
        
        <div className="flex items-center gap-3">
          <Button 
            variant="ghost" 
            size="sm" 
            className="text-sm font-medium text-slate-400 hover:text-white hover:bg-ocean-800"
            onClick={() => router.push('/')}
          >
            <Activity className="mr-2 h-4 w-4" />
            Live Map
          </Button>
          <Button 
            variant="ghost" 
            size="sm" 
            className="text-sm font-medium text-slate-400 hover:text-white hover:bg-ocean-800"
            onClick={() => router.push('/audit')} // Ensure this is a router push
          >
            Audit
          </Button>
        </div>
      </div>

      {/* Stats Bar: Airflow Twin Style */}
      <div className="bg-ocean-950/50 border-t border-ocean-800">
        <div className="container mx-auto px-4 py-3 grid grid-cols-4 gap-4">
          
          {/* Stat 1: Total Sensors */}
          <div className="flex items-center gap-3 group cursor-pointer hover:bg-ocean-900/50 p-2 rounded-lg transition-colors">
            <div className="w-10 h-10 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
              <Activity className="h-5 w-5 text-emerald-400" />
            </div>
            <div>
              <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Total Sensors</p>
              <div className="flex items-center gap-2">
                <span className="text-lg font-bold text-white">35</span>
                <span className="text-xs text-emerald-400 flex items-center">
                  <ArrowUpRight className="h-3 w-3 mr-0.5" /> All operational
                </span>
              </div>
            </div>
          </div>

          {/* Stat 2: Active Sites */}
          <div className="flex items-center gap-3 group cursor-pointer hover:bg-ocean-900/50 p-2 rounded-lg transition-colors">
            <div className="w-10 h-10 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center">
              <Anchor className="h-5 w-5 text-cyan-400" />
            </div>
            <div>
              <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Active Sites</p>
              <div className="flex items-center gap-2">
                <span className="text-lg font-bold text-white">3</span>
                <span className="text-xs text-cyan-400 flex items-center">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 mr-1.5 animate-pulse"></span>
                  Monitoring
                </span>
              </div>
            </div>
          </div>

          {/* Stat 3: Restoration */}
          <div className="flex items-center gap-3 group cursor-pointer hover:bg-ocean-900/50 p-2 rounded-lg transition-colors">
            <div className="w-10 h-10 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
              <Shield className="h-5 w-5 text-blue-400" />
            </div>
            <div>
              <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Restoration Sites</p>
              <div className="flex items-center gap-2">
                <span className="text-lg font-bold text-white">2</span>
                <span className="text-xs text-blue-400 flex items-center">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-400 mr-1.5"></span>
                  Active
                </span>
              </div>
            </div>
          </div>

          {/* Stat 4: Data Points */}
          <div className="flex items-center gap-3 group cursor-pointer hover:bg-ocean-900/50 p-2 rounded-lg transition-colors">
            <div className="w-10 h-10 rounded-lg bg-orange-500/10 border border-orange-500/20 flex items-center justify-center">
              <Database className="h-5 w-5 text-orange-400" />
            </div>
            <div>
              <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Data Points/Day</p>
              <div className="flex items-center gap-2">
                <span className="text-lg font-bold text-white">8,640</span>
                <span className="text-xs text-orange-400 flex items-center">
                  Real-time
                </span>
              </div>
            </div>
          </div>

        </div>
      </div>
    </header>
  )
}