'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { INTERVENTION_TECHNIQUES } from '@/lib/constants'

interface InterventionSimulatorProps {
  siteId: string
}

export default function InterventionSimulator({ siteId }: InterventionSimulatorProps) {
  return (
    <Card className="bg-ocean-800 border-ocean-700">
      <CardHeader>
        <CardTitle className="text-white">🛠️ Intervention Simulator</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid md:grid-cols-2 gap-4">
          {INTERVENTION_TECHNIQUES.map((technique) => (
            <div 
              key={technique.name}
              className="bg-ocean-900/50 rounded-lg p-4 border border-ocean-700 space-y-3"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-white">{technique.name}</h3>
                <Switch />
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-slate-300">
                  <span>Recovery Boost:</span>
                  <span className="text-coral-healthy font-semibold">+{technique.recovery_boost * 100}%</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>Est. Cost:</span>
                  <span className="text-white">{technique.cost}</span>
                </div>
              </div>
              <Button className="w-full bg-ocean-700 hover:bg-ocean-600 text-white" size="sm">
                Simulate Impact
              </Button>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}