'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ArrowLeft, FileText, CheckCircle, AlertTriangle, Eye } from 'lucide-react'
import { useRouter } from 'next/navigation'

// Mock Audit Data
const AUDIT_LOGS = [
  {
    id: 'LOG-001',
    timestamp: '2026-07-28 14:32:00',
    site: 'Pointe-aux-Feuilles',
    buoy: 'PAF Reef Edge',
    action: 'Image Assessment',
    result: 'Bleached (92%)',
    status: 'alert',
  },
  {
    id: 'LOG-002',
    timestamp: '2026-07-28 14:15:00',
    site: 'Albion Coast',
    buoy: 'Albion Mid',
    action: 'Sensor Alert',
    result: 'Temp > 30.5°C',
    status: 'warning',
  },
  {
    id: 'LOG-003',
    timestamp: '2026-07-28 13:50:00',
    site: 'Blue Bay Marine Park',
    buoy: 'Blue Bay Central',
    action: 'Intervention Sim',
    result: '+40% Recovery',
    status: 'success',
  },
  {
    id: 'LOG-004',
    timestamp: '2026-07-28 12:00:00',
    site: 'Pointe-aux-Feuilles',
    buoy: 'PAF Channel',
    action: 'System Sync',
    result: 'Data Received',
    status: 'success',
  },
]

export default function AuditPage() {
  const router = useRouter()

  return (
    <div className="min-h-screen bg-ocean-900 pb-8">
      <div className="container mx-auto px-4 py-6">
        <Button 
          variant="ghost" 
          className="text-slate-400 hover:text-white mb-6"
          onClick={() => router.back()}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>

        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-white flex items-center gap-2">
              <FileText className="h-8 w-8 text-cyan-400" />
              Audit Log
            </h1>
            <p className="text-slate-400 mt-1">History of assessments, alerts, and simulations</p>
          </div>
          <Badge variant="outline" className="text-slate-300">Total Entries: {AUDIT_LOGS.length}</Badge>
        </div>

        <Card className="bg-ocean-800 border-ocean-700">
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-slate-400 uppercase bg-ocean-900/50 border-b border-ocean-700">
                  <tr>
                    <th className="px-6 py-4">Timestamp</th>
                    <th className="px-6 py-4">Site / Buoy</th>
                    <th className="px-6 py-4">Action</th>
                    <th className="px-6 py-4">Result</th>
                    <th className="px-6 py-4 text-right">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {AUDIT_LOGS.map((log) => (
                    <tr key={log.id} className="border-b border-ocean-700 hover:bg-ocean-800/50 transition-colors">
                      <td className="px-6 py-4 font-mono text-slate-300">{log.timestamp}</td>
                      <td className="px-6 py-4">
                        <div className="text-white font-medium">{log.site}</div>
                        <div className="text-slate-500 text-xs">{log.buoy}</div>
                      </td>
                      <td className="px-6 py-4 text-slate-300">{log.action}</td>
                      <td className="px-6 py-4 text-white font-semibold">{log.result}</td>
                      <td className="px-6 py-4 text-right">
                        {log.status === 'alert' && (
                          <Badge variant="destructive" className="bg-red-500/20 text-red-400 border-red-500/50">
                            <AlertTriangle className="mr-1 h-3 w-3" /> Critical
                          </Badge>
                        )}
                        {log.status === 'warning' && (
                          <Badge variant="outline" className="bg-orange-500/20 text-orange-400 border-orange-500/50">
                            <AlertTriangle className="mr-1 h-3 w-3" /> Warning
                          </Badge>
                        )}
                        {log.status === 'success' && (
                          <Badge variant="outline" className="bg-emerald-500/20 text-emerald-400 border-emerald-500/50">
                            <CheckCircle className="mr-1 h-3 w-3" /> OK
                          </Badge>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}