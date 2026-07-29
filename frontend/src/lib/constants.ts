// src/lib/constants.ts

import { SiteInfo, BuoyInfo, BuoySensorData, BleachingRiskPrediction } from "@/components/shared/api/types"

// ==========================================
// 🌊 PILOT SITES (Mauritius)
// ==========================================
export const PILOT_SITES: SiteInfo[] = [
  {
    id: "albion-coast",
    name: "Albion Coast",
    coordinates: { lat: -20.35, lng: 57.35 },
    sensorDepth: "5-20m",
    why: "High wave exposure + bleaching vulnerability",
    sensorCount: 12,
    activeRestoration: false,
  },
  {
    id: "pointe-aux-feuilles",
    name: "Pointe-aux-Feuilles",
    coordinates: { lat: -20.15, lng: 57.70 },
    sensorDepth: "2-10m",
    why: "Biodiversity hotspot + high tourism pressure",
    sensorCount: 8,
    activeRestoration: true,
  },
  {
    id: "blue-bay",
    name: "Blue Bay Marine Park",
    coordinates: { lat: -20.45, lng: 57.70 },
    sensorDepth: "3-15m",
    why: "Active coral restoration site",
    sensorCount: 15,
    activeRestoration: true,
  },
]

// ==========================================
// 📡 SITE BUOYS WITH EXTENDED SENSOR DATA
// ==========================================
export const SITE_BUOYS: Record<string, BuoyInfo[]> = {
  "albion-coast": [
    {
      id: "albion-buoy-01",
      name: "Albion Shallow",
      depth: "2m",
      status: "optimal",
      battery: 94,
      lastSync: "2 min ago",
      lastReading: {
        // Basic sensors
        temp: 29.8,
        ph: 8.1,
        do: 7.2,
        turbidity: 8,
        // ✅ Advanced metrics (Top 4 for bleaching prediction)
        ssta_dhw: 0.8,           // Degree Heating Weeks (NOAA metric)
        ssta: 0.5,               // Sea Surface Temp Anomaly (°C)
        temp_max: 30.1,          // Max temperature recorded
        percent_bleaching: 3,    // Current bleaching coverage %
        // Additional context
        climsst: 28.9,           // Climatological SST baseline
      },
      // ✅ Random Forest prediction output
      bleachingRisk: {
        probability: 0.12,
        daysToBleaching: 45,
        riskLevel: "low",
      },
    },
    {
      id: "albion-buoy-02",
      name: "Albion Mid",
      depth: "8m",
      status: "warning",
      battery: 87,
      lastSync: "5 min ago",
      lastReading: {
        temp: 30.5,              // ⚠️ Above 30°C threshold
        ph: 7.9,                 // ⚠️ Slightly acidic
        do: 6.2,
        turbidity: 12,
        // ✅ Critical metrics
        ssta_dhw: 4.2,           // ⚠️ >4°C-weeks = bleaching risk
        ssta: 1.5,               // ⚠️ High anomaly
        temp_max: 31.1,          // ⚠️ Peak stress temperature
        percent_bleaching: 18,   // ⚠️ Active bleaching detected
        climsst: 28.9,
      },
      bleachingRisk: {
        probability: 0.78,
        daysToBleaching: 12,
        riskLevel: "high",
      },
    },
    {
      id: "albion-buoy-03",
      name: "Albion Deep",
      depth: "15m",
      status: "optimal",
      battery: 91,
      lastSync: "3 min ago",
      lastReading: {
        temp: 28.2,
        ph: 8.2,
        do: 8.1,
        turbidity: 5,
        ssta_dhw: 0.2,
        ssta: 0.1,
        temp_max: 28.8,
        percent_bleaching: 1,
        climsst: 28.0,
      },
      bleachingRisk: {
        probability: 0.05,
        daysToBleaching: 90,
        riskLevel: "low",
      },
    },
  ],

  "pointe-aux-feuilles": [
    {
      id: "paf-buoy-01",
      name: "PAF Reef Edge",
      depth: "2m",
      status: "optimal",
      battery: 96,
      lastSync: "1 min ago",
      lastReading: {
        temp: 28.8,
        ph: 8.1,
        do: 7.4,
        turbidity: 6,
        ssta_dhw: 1.1,
        ssta: 0.4,
        temp_max: 29.3,
        percent_bleaching: 5,
        climsst: 28.5,
      },
      bleachingRisk: {
        probability: 0.18,
        daysToBleaching: 38,
        riskLevel: "low",
      },
    },
    {
      id: "paf-buoy-02",
      name: "PAF Channel",
      depth: "6m",
      status: "optimal",
      battery: 89,
      lastSync: "4 min ago",
      lastReading: {
        temp: 28.5,
        ph: 8.2,
        do: 7.8,
        turbidity: 4,
        ssta_dhw: 0.6,
        ssta: 0.2,
        temp_max: 29.0,
        percent_bleaching: 2,
        climsst: 28.3,
      },
      bleachingRisk: {
        probability: 0.09,
        daysToBleaching: 52,
        riskLevel: "low",
      },
    },
    {
      id: "paf-buoy-03",
      name: "PAF Deep Zone",
      depth: "10m",
      status: "maintenance",
      battery: 45,
      lastSync: "2 hours ago",
      lastReading: {
        temp: 27.9,
        ph: 8.0,
        do: 7.1,
        turbidity: 7,
        ssta_dhw: 0.3,
        ssta: 0.0,
        temp_max: 28.4,
        percent_bleaching: 1,
        climsst: 27.9,
      },
      bleachingRisk: null, // No prediction while in maintenance
    },
  ],

  "blue-bay": [
    {
      id: "bb-buoy-01",
      name: "Blue Bay North",
      depth: "3m",
      status: "optimal",
      battery: 98,
      lastSync: "Just now",
      lastReading: {
        temp: 27.5,
        ph: 8.2,
        do: 8.1,
        turbidity: 3,
        ssta_dhw: 0.1,
        ssta: -0.2,
        temp_max: 28.0,
        percent_bleaching: 0,
        climsst: 27.7,
      },
      bleachingRisk: {
        probability: 0.03,
        daysToBleaching: 120,
        riskLevel: "low",
      },
    },
    {
      id: "bb-buoy-02",
      name: "Blue Bay Central",
      depth: "8m",
      status: "optimal",
      battery: 92,
      lastSync: "2 min ago",
      lastReading: {
        temp: 27.8,
        ph: 8.1,
        do: 7.9,
        turbidity: 4,
        ssta_dhw: 0.4,
        ssta: 0.1,
        temp_max: 28.3,
        percent_bleaching: 1,
        climsst: 27.7,
      },
      bleachingRisk: {
        probability: 0.07,
        daysToBleaching: 68,
        riskLevel: "low",
      },
    },
    {
      id: "bb-buoy-03",
      name: "Blue Bay South",
      depth: "12m",
      status: "optimal",
      battery: 95,
      lastSync: "1 min ago",
      lastReading: {
        temp: 27.2,
        ph: 8.3,
        do: 8.4,
        turbidity: 2,
        ssta_dhw: 0.0,
        ssta: -0.3,
        temp_max: 27.7,
        percent_bleaching: 0,
        climsst: 27.5,
      },
      bleachingRisk: {
        probability: 0.02,
        daysToBleaching: 150,
        riskLevel: "low",
      },
    },
    {
      id: "bb-buoy-04",
      name: "Blue Bay Restoration",
      depth: "5m",
      status: "warning",
      battery: 78,
      lastSync: "8 min ago",
      lastReading: {
        temp: 29.1,
        ph: 7.8,              // ⚠️ Low pH (acidification)
        do: 6.8,
        turbidity: 9,
        ssta_dhw: 2.8,        // ⚠️ Approaching threshold
        ssta: 0.9,
        temp_max: 29.8,
        percent_bleaching: 8, // ⚠️ Early bleaching signs
        climsst: 28.2,
      },
      bleachingRisk: {
        probability: 0.45,
        daysToBleaching: 28,
        riskLevel: "moderate",
      },
    },
  ],
}

// ==========================================
// 🛠️ INTERVENTION TECHNIQUES
// ==========================================
export const INTERVENTION_TECHNIQUES = [
  { 
    name: "Temporary Shading", 
    recovery_boost: 0.35, 
    cost: "$2,500",
    timeline: "3-5 days",
    description: "Deploy UV-filtering mesh to reduce thermal stress on bleached corals."
  },
  { 
    name: "Coral Gardening", 
    recovery_boost: 0.40, 
    cost: "$5,000",
    timeline: "6 months",
    description: "Fragment healthy corals and transplant to degraded areas for accelerated recovery."
  },
  { 
    name: "Access Limit", 
    recovery_boost: 0.20, 
    cost: "$500",
    timeline: "Immediate",
    description: "Restrict tourist access to reduce physical damage and pollution stress."
  },
  { 
    name: "Microfragmenting", 
    recovery_boost: 0.50, 
    cost: "$8,000",
    timeline: "3 months",
    description: "Cut corals into small pieces to stimulate rapid growth and healing."
  },
]

// ==========================================
// 🎯 HELPER: Get Top 4 Critical Metrics
// ==========================================
export function getTop4CriticalMetrics(reading: BuoySensorData) {
  // Define all available metrics with their "criticality" priority
  // Lower priority number = more critical for bleaching prediction
  const allMetrics = [
    {
      key: 'ssta_dhw' as const,
      label: 'Degree Heating Weeks',
      format: (v: number) => `${v.toFixed(1)}°C-wks`,
      icon: 'Activity',
      isCritical: (v: number) => v > 4, // NOAA bleaching threshold
      priority: 1,
    },
    {
      key: 'percent_bleaching' as const,
      label: 'Bleaching Coverage',
      format: (v: number) => `${v.toFixed(0)}%`,
      icon: 'Droplet',
      isCritical: (v: number) => v > 10,
      priority: 2,
    },
    {
      key: 'temp' as const,
      label: 'Temperature',
      format: (v: number) => `${v.toFixed(1)}°C`,
      icon: 'Thermometer',
      isCritical: (v: number) => v > 30,
      priority: 3,
    },
    {
      key: 'ssta' as const,
      label: 'Temp Anomaly',
      format: (v: number) => `${v >= 0 ? '+' : ''}${v.toFixed(1)}°C`,
      icon: 'Thermometer',
      isCritical: (v: number) => v > 1.0,
      priority: 4,
    },
    {
      key: 'ph' as const,
      label: 'pH Level',
      format: (v: number) => v.toFixed(1),
      icon: 'Droplet',
      isCritical: (v: number) => v < 8.0,
      priority: 5,
    },
    {
      key: 'do' as const,
      label: 'Dissolved O₂',
      format: (v: number) => `${v.toFixed(1)} mg/L`,
      icon: 'Wind',
      isCritical: (v: number) => v < 6.0,
      priority: 6,
    },
    {
      key: 'turbidity' as const,
      label: 'Turbidity',
      format: (v: number) => `${v.toFixed(0)} NTU`,
      icon: 'Droplet',
      isCritical: (v: number) => v > 10,
      priority: 7,
    },
  ]

  // Filter to only metrics that exist in the reading
  const availableMetrics = allMetrics.filter(m => reading[m.key] !== undefined)

  // Sort by priority (most critical first) and return top 4
  return availableMetrics
    .sort((a, b) => a.priority - b.priority)
    .slice(0, 4)
    .map(m => ({
      label: m.label,
      value: m.format(reading[m.key] as number),
      icon: m.icon,
      isAlert: m.isCritical(reading[m.key] as number),
      rawValue: reading[m.key] as number,
    }))
}

// ==========================================
// 🤖 HELPER: Calculate Site-Level Risk
// ==========================================
export function getSiteAggregateRisk(siteId: string) {
  const buoys = SITE_BUOYS[siteId] || []
  if (buoys.length === 0) return null

  // Find the buoy with highest bleaching risk
  const highestRiskBuoy = buoys
    .filter(b => b.bleachingRisk)
    .sort((a, b) => 
      (b.bleachingRisk?.probability || 0) - (a.bleachingRisk?.probability || 0)
    )[0]

  // Calculate site-wide averages for key metrics
  const validReadings = buoys.filter(b => b.status !== 'maintenance')
  const avgTemp = validReadings.reduce((sum, b) => sum + b.lastReading.temp, 0) / validReadings.length
  const avgDHW = validReadings.reduce((sum, b) => sum + (b.lastReading.ssta_dhw || 0), 0) / validReadings.length
  const avgBleaching = validReadings.reduce((sum, b) => sum + (b.lastReading.percent_bleaching || 0), 0) / validReadings.length

  // Determine overall site status
  const hasCriticalAlert = buoys.some(b => 
    b.lastReading.ssta_dhw > 4 || 
    b.lastReading.percent_bleaching > 15 ||
    b.lastReading.temp > 31
  )

  return {
    highestRiskBuoy,
    averages: {
      temp: avgTemp.toFixed(1),
      ssta_dhw: avgDHW.toFixed(1),
      percent_bleaching: avgBleaching.toFixed(1),
    },
    overallStatus: hasCriticalAlert ? 'critical' : 
                   avgDHW > 4 ? 'warning' : 'optimal',
    buoysCount: buoys.length,
    activeBuoys: validReadings.length,
  }
}