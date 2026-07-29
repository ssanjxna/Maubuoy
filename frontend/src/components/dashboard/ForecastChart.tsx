'use client'

import { Card } from '@/components/ui/card'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

interface ForecastChartProps {
  siteId: string
}

// Placeholder data
const mockData = Array.from({ length: 30 }, (_, i) => ({
  day: i + 1,
  risk: Math.min(100, 40 + i * 2),
}))

export default function ForecastChart({ siteId }: ForecastChartProps) {
  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={mockData}>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(222, 47%, 20%)" />
          <XAxis 
            dataKey="day" 
            stroke="hsl(215, 20%, 65%)"
            label={{ value: 'Days', position: 'insideBottom', offset: -5, fill: 'hsl(215, 20%, 65%)' }}
          />
          <YAxis 
            stroke="hsl(215, 20%, 65%)"
            label={{ value: 'Risk Score', angle: -90, position: 'insideLeft', fill: 'hsl(215, 20%, 65%)' }}
          />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: 'hsl(222, 47%, 15%)',
              border: '1px solid hsl(222, 47%, 20%)',
              borderRadius: '8px'
            }}
          />
          <Line 
            type="monotone" 
            dataKey="risk" 
            stroke="hsl(0, 84%, 60%)"
            strokeWidth={2}
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}