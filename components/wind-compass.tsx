"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Wind } from "lucide-react"

interface WindCompassProps {
  direction: number
  speed: number
}

export function WindCompass({ direction, speed }: WindCompassProps) {
  const validDirection = typeof direction === "number" && !isNaN(direction) ? direction : 0
  const validSpeed = typeof speed === "number" && !isNaN(speed) ? speed : 0

  const getDirectionText = (degrees: number) => {
    const directions = [
      "N",
      "NNE",
      "NE",
      "ENE",
      "E",
      "ESE",
      "SE",
      "SSE",
      "S",
      "SSW",
      "SW",
      "WSW",
      "W",
      "WNW",
      "NW",
      "NNW",
    ]
    const index = Math.round(degrees / 22.5) % 16
    return directions[index]
  }

  return (
    <Card className="bg-gradient-to-br from-blue-50 to-cyan-50 border-blue-200">
      <CardHeader className="pb-2">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-blue-100 rounded-lg">
            <Wind className="w-4 h-4 text-blue-600" />
          </div>
          <CardTitle className="text-sm font-medium">Dirección del Viento</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="flex flex-col items-center space-y-4">
        <div className="relative w-32 h-32">
          {/* Compass Circle */}
          <div className="absolute inset-0 rounded-full border-4 border-blue-200 bg-white shadow-inner">
            {/* Cardinal Points */}
            <div className="absolute top-1 left-1/2 transform -translate-x-1/2 text-xs font-bold text-blue-800">N</div>
            <div className="absolute right-1 top-1/2 transform -translate-y-1/2 text-xs font-bold text-blue-800">E</div>
            <div className="absolute bottom-1 left-1/2 transform -translate-x-1/2 text-xs font-bold text-blue-800">
              S
            </div>
            <div className="absolute left-1 top-1/2 transform -translate-y-1/2 text-xs font-bold text-blue-800">W</div>

            {/* Center Dot */}
            <div className="absolute top-1/2 left-1/2 w-2 h-2 bg-blue-600 rounded-full transform -translate-x-1/2 -translate-y-1/2 z-10"></div>

            {/* Wind Arrow */}
            <div
              className="absolute top-1/2 left-1/2 w-0.5 h-12 bg-red-500 origin-bottom transform -translate-x-1/2 -translate-y-full transition-transform duration-1000 ease-in-out"
              style={{ transform: `translate(-50%, -100%) rotate(${validDirection}deg)` }}
            >
              <div className="absolute -top-2 -left-1 w-0 h-0 border-l-2 border-r-2 border-b-4 border-l-transparent border-r-transparent border-b-red-500"></div>
            </div>
          </div>
        </div>

        <div className="text-center space-y-1">
          <div className="text-2xl font-bold text-blue-800">{getDirectionText(validDirection)}</div>
          <div className="text-sm text-gray-600">{validDirection.toFixed(0)}°</div>
          <div className="text-lg font-semibold">{validSpeed.toFixed(1)} m/s</div>
        </div>
      </CardContent>
    </Card>
  )
}
