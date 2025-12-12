"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, AreaChart, Area } from "recharts"

interface HistoricalChartProps {
  data: {
    temp_amb: [number, number][]
    hum_amb: [number, number][]
    rad: [number, number][]
    v_viento: [number, number][]
    lluvia: [number, number][]
  }
}

export function HistoricalChart({ data }: HistoricalChartProps) {
  // Convert timestamp arrays to chart-friendly format
  const formatChartData = (dataArray: [number, number][]) => {
    return dataArray.map(([timestamp, value]) => ({
      time: new Date(timestamp).toLocaleTimeString("es-PE", {
        hour: "2-digit",
        minute: "2-digit",
      }),
      value: Number(value.toFixed(2)),
      timestamp,
    }))
  }

  const tempData = formatChartData(data.temp_amb)
  const humData = formatChartData(data.hum_amb)
  const radData = formatChartData(data.rad)
  const windData = formatChartData(data.v_viento)
  const rainData = formatChartData(data.lluvia)

  const getTickInterval = (dataLength: number) => {
    if (dataLength === 0) return 0
    if (dataLength <= 10) return 0 // Show all ticks
    if (dataLength <= 30) return 1 // Show every other tick
    if (dataLength <= 50) return 2 // Show every 3rd tick
    if (dataLength <= 100) return Math.floor(dataLength / 20) // Show ~20 ticks
    if (dataLength <= 300) return Math.floor(dataLength / 25) // Show ~25 ticks
    return Math.floor(dataLength / 30) // Show ~30 ticks for very large datasets
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
          Tendencias Históricas (Últimas 24 horas)
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="temp" className="w-full">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="temp">Temperatura</TabsTrigger>
            <TabsTrigger value="hum">Humedad</TabsTrigger>
            <TabsTrigger value="rad">Radiación</TabsTrigger>
            <TabsTrigger value="viento">Viento</TabsTrigger>
            <TabsTrigger value="lluvia">Lluvia</TabsTrigger>
          </TabsList>

          <TabsContent value="temp">
            <ChartContainer
              config={{
                value: {
                  label: "Temperatura (°C)",
                  color: "hsl(var(--chart-1))",
                },
              }}
              className="h-[400px]"
            >
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={tempData}>
                  <XAxis dataKey="time" tick={{ fontSize: 12 }} interval={getTickInterval(tempData.length)} />
                  <YAxis tick={{ fontSize: 12 }} domain={["dataMin - 2", "dataMax + 2"]} />
                  <ChartTooltip
                    content={<ChartTooltipContent />}
                    labelFormatter={(value) => `Hora: ${value}`}
                    formatter={(value) => [`${value}°C`, "Temperatura"]}
                  />
                  <Line
                    type="monotone"
                    dataKey="value"
                    stroke="var(--color-value)"
                    strokeWidth={2}
                    dot={false}
                    activeDot={{ r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </ChartContainer>
          </TabsContent>

          <TabsContent value="hum">
            <ChartContainer
              config={{
                value: {
                  label: "Humedad (%)",
                  color: "hsl(var(--chart-2))",
                },
              }}
              className="h-[400px]"
            >
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={humData}>
                  <XAxis dataKey="time" tick={{ fontSize: 12 }} interval={getTickInterval(humData.length)} />
                  <YAxis tick={{ fontSize: 12 }} domain={[0, 100]} />
                  <ChartTooltip
                    content={<ChartTooltipContent />}
                    labelFormatter={(value) => `Hora: ${value}`}
                    formatter={(value) => [`${value}%`, "Humedad"]}
                  />
                  <Area
                    type="monotone"
                    dataKey="value"
                    stroke="var(--color-value)"
                    fill="var(--color-value)"
                    fillOpacity={0.3}
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </ChartContainer>
          </TabsContent>

          <TabsContent value="rad">
            <ChartContainer
              config={{
                value: {
                  label: "Radiación (W/m²)",
                  color: "hsl(var(--chart-3))",
                },
              }}
              className="h-[400px]"
            >
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={radData}>
                  <XAxis dataKey="time" tick={{ fontSize: 12 }} interval={getTickInterval(radData.length)} />
                  <YAxis tick={{ fontSize: 12 }} domain={[0, "dataMax + 100"]} />
                  <ChartTooltip
                    content={<ChartTooltipContent />}
                    labelFormatter={(value) => `Hora: ${value}`}
                    formatter={(value) => [`${value} W/m²`, "Radiación"]}
                  />
                  <Line
                    type="monotone"
                    dataKey="value"
                    stroke="var(--color-value)"
                    strokeWidth={2}
                    dot={false}
                    activeDot={{ r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </ChartContainer>
          </TabsContent>

          <TabsContent value="viento">
            <ChartContainer
              config={{
                value: {
                  label: "Velocidad (m/s)",
                  color: "hsl(var(--chart-4))",
                },
              }}
              className="h-[400px]"
            >
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={windData}>
                  <XAxis dataKey="time" tick={{ fontSize: 12 }} interval={getTickInterval(windData.length)} />
                  <YAxis tick={{ fontSize: 12 }} domain={[0, "dataMax + 1"]} />
                  <ChartTooltip
                    content={<ChartTooltipContent />}
                    labelFormatter={(value) => `Hora: ${value}`}
                    formatter={(value) => [`${value} m/s`, "Viento"]}
                  />
                  <Line
                    type="monotone"
                    dataKey="value"
                    stroke="var(--color-value)"
                    strokeWidth={2}
                    dot={false}
                    activeDot={{ r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </ChartContainer>
          </TabsContent>

          <TabsContent value="lluvia">
            <ChartContainer
              config={{
                value: {
                  label: "Precipitación (ml)",
                  color: "hsl(var(--chart-5))",
                },
              }}
              className="h-[400px]"
            >
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={rainData}>
                  <XAxis dataKey="time" tick={{ fontSize: 12 }} interval={getTickInterval(rainData.length)} />
                  <YAxis tick={{ fontSize: 12 }} domain={[0, "dataMax + 1"]} />
                  <ChartTooltip
                    content={<ChartTooltipContent />}
                    labelFormatter={(value) => `Hora: ${value}`}
                    formatter={(value) => [`${value} ml`, "Precipitación"]}
                  />
                  <Area
                    type="monotone"
                    dataKey="value"
                    stroke="var(--color-value)"
                    fill="var(--color-value)"
                    fillOpacity={0.4}
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </ChartContainer>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}
