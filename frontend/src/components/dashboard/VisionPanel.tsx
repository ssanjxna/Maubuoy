'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Camera, Upload } from 'lucide-react'

interface VisionPanelProps {
  siteId: string
}

export default function VisionPanel({ siteId }: VisionPanelProps) {
  return (
    <Card className="bg-ocean-800 border-ocean-700">
      <CardHeader>
        <CardTitle className="text-white flex items-center gap-2">
          <Camera className="h-5 w-5" />
          Coral Health Assessment
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="border-2 border-dashed border-ocean-600 rounded-lg p-8 text-center">
          <Upload className="h-12 w-12 text-slate-400 mx-auto mb-3" />
          <p className="text-slate-300 mb-3">Upload underwater coral photo</p>
          <Button className="bg-ocean-600 hover:bg-ocean-500">
            Select Image
          </Button>
        </div>
        <p className="text-xs text-slate-400">
          AI will classify: Healthy, Bleached, Stressed, or Diseased
        </p>
      </CardContent>
    </Card>
  )
}