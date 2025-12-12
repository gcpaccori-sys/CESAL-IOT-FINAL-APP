"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, AreaChart, Area } from "recharts"
import { Thermometer, Droplets, Lightbulb, Shield, AlertTriangle, Settings, Activity, Zap } from "lucide-react"

// Mock data for demonstration
const generateTimeSeriesData = () => {
  const now = new Date()
  return Array.from({ length: 24 }, (_, i) => ({
    time: new Date(now.getTime() - (23 - i) * 60 * 60 * 1000).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    }),
    temperature: 20 + Math.sin(i * 0.5) * 5 + Math.random() * 2,
    humidity: 45 + Math.cos(i * 0.3) * 10 + Math.random() * 5,
    power: 50 + Math.sin(i * 0.2) * 30 + Math.random() * 10,
  }))
}

const devices = [
  {
    id: 1,
    name: "Smart Thermostat",
    type: "Climate Control",
    status: "online",
    temperature: 22.5,
    humidity: 45,
    battery: 85,
    lastSeen: "2 min ago",
    icon: Thermometer,
  },
  {
    id: 2,
    name: "Security Camera",
    type: "Security",
    status: "online",
    battery: 92,
    lastSeen: "1 min ago",
    icon: Shield,
  },
  {
    id: 3,
    name: "Smart Lights",
    type: "Lighting",
    status: "online",
    brightness: 75,
    power: 12.5,
    lastSeen: "30 sec ago",
    icon: Lightbulb,
  },
  {
    id: 4,
    name: "Moisture Sensor",
    type: "Garden",
    status: "offline",
    moisture: 35,
    battery: 15,
    lastSeen: "2 hours ago",
    icon: Droplets,
  },
]

const alerts = [
  {
    id: 1,
    type: "warning",
    title: "Low Battery",
    message: "Moisture Sensor battery is below 20%",
    time: "5 min ago",
  },
  {
    id: 2,
    type: "info",
    title: "Device Offline",
    message: "Moisture Sensor has been offline for 2 hours",
    time: "2 hours ago",
  },
]

export default function Component() {
  const [timeSeriesData, setTimeSeriesData] = useState(generateTimeSeriesData())
  const [deviceStates, setDeviceStates] = useState({
    thermostat: true,
    lights: true,
    camera: true,
    sensor: false,
  })

  // Simulate real-time updates
  useEffect(() => {
    const interval = setInterval(() => {
      setTimeSeriesData(generateTimeSeriesData())
    }, 30000) // Update every 30 seconds

    return () => clearInterval(interval)
  }, [])

  const toggleDevice = (deviceKey: string) => {
    setDeviceStates((prev) => ({
      ...prev,
      [deviceKey]: !prev[deviceKey],
    }))
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "online":
        return "bg-green-500"
      case "offline":
        return "bg-red-500"
      case "warning":
        return "bg-yellow-500"
      default:
        return "bg-gray-500"
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "online":
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Online</Badge>
      case "offline":
        return <Badge className="bg-red-100 text-red-800 hover:bg-red-100">Offline</Badge>
      case "warning":
        return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">Warning</Badge>
      default:
        return <Badge variant="secondary">Unknown</Badge>
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">IoT Dashboard</h1>
            <p className="text-gray-600">Monitor and control your connected devices</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              Live Data
            </div>
            <Button variant="outline" size="sm">
              <Settings className="w-4 h-4 mr-2" />
              Settings
            </Button>
          </div>
        </div>

        {/* Alerts */}
        {alerts.length > 0 && (
          <div className="space-y-2">
            {alerts.map((alert) => (
              <Alert
                key={alert.id}
                className={alert.type === "warning" ? "border-yellow-200 bg-yellow-50" : "border-blue-200 bg-blue-50"}
              >
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>{alert.title}</AlertTitle>
                <AlertDescription className="flex items-center justify-between">
                  <span>{alert.message}</span>
                  <span className="text-xs text-gray-500">{alert.time}</span>
                </AlertDescription>
              </Alert>
            ))}
          </div>
        )}

        {/* Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Devices</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">4</div>
              <p className="text-xs text-muted-foreground">3 online, 1 offline</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg Temperature</CardTitle>
              <Thermometer className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">22.5°C</div>
              <p className="text-xs text-muted-foreground">+2.1% from yesterday</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Power Usage</CardTitle>
              <Zap className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">45.2W</div>
              <p className="text-xs text-muted-foreground">-5.2% from last hour</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Alerts</CardTitle>
              <AlertTriangle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">2</div>
              <p className="text-xs text-muted-foreground">1 warning, 1 info</p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="devices" className="space-y-4">
          <TabsList>
            <TabsTrigger value="devices">Devices</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
            <TabsTrigger value="controls">Controls</TabsTrigger>
          </TabsList>

          <TabsContent value="devices" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {devices.map((device) => {
                const IconComponent = device.icon
                return (
                  <Card key={device.id} className="relative">
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="p-2 bg-blue-100 rounded-lg">
                            <IconComponent className="w-4 h-4 text-blue-600" />
                          </div>
                          <div>
                            <CardTitle className="text-sm">{device.name}</CardTitle>
                            <CardDescription className="text-xs">{device.type}</CardDescription>
                          </div>
                        </div>
                        <div className={`w-2 h-2 rounded-full ${getStatusColor(device.status)}`}></div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-gray-600">Status</span>
                        {getStatusBadge(device.status)}
                      </div>

                      {device.temperature && (
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-gray-600">Temperature</span>
                          <span className="text-sm font-medium">{device.temperature}°C</span>
                        </div>
                      )}

                      {device.humidity && (
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-gray-600">Humidity</span>
                          <span className="text-sm font-medium">{device.humidity}%</span>
                        </div>
                      )}

                      {device.brightness && (
                        <div className="space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="text-xs text-gray-600">Brightness</span>
                            <span className="text-sm font-medium">{device.brightness}%</span>
                          </div>
                          <Progress value={device.brightness} className="h-1" />
                        </div>
                      )}

                      {device.moisture && (
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-gray-600">Moisture</span>
                          <span className="text-sm font-medium">{device.moisture}%</span>
                        </div>
                      )}

                      {device.power && (
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-gray-600">Power</span>
                          <span className="text-sm font-medium">{device.power}W</span>
                        </div>
                      )}

                      <div className="space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-gray-600">Battery</span>
                          <span className="text-sm font-medium">{device.battery}%</span>
                        </div>
                        <Progress
                          value={device.battery}
                          className={`h-1 ${device.battery < 20 ? "[&>div]:bg-red-500" : device.battery < 50 ? "[&>div]:bg-yellow-500" : "[&>div]:bg-green-500"}`}
                        />
                      </div>

                      <div className="flex items-center justify-between text-xs text-gray-500 pt-2 border-t">
                        <span>Last seen</span>
                        <span>{device.lastSeen}</span>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          </TabsContent>

          <TabsContent value="analytics" className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Temperature Trends</CardTitle>
                  <CardDescription>24-hour temperature monitoring</CardDescription>
                </CardHeader>
                <CardContent>
                  <ChartContainer
                    config={{
                      temperature: {
                        label: "Temperature",
                        color: "hsl(var(--chart-1))",
                      },
                    }}
                    className="h-[300px]"
                  >
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={timeSeriesData}>
                        <XAxis dataKey="time" />
                        <YAxis />
                        <ChartTooltip content={<ChartTooltipContent />} />
                        <Line
                          type="monotone"
                          dataKey="temperature"
                          stroke="var(--color-temperature)"
                          strokeWidth={2}
                          dot={false}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </ChartContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Humidity Levels</CardTitle>
                  <CardDescription>24-hour humidity monitoring</CardDescription>
                </CardHeader>
                <CardContent>
                  <ChartContainer
                    config={{
                      humidity: {
                        label: "Humidity",
                        color: "hsl(var(--chart-2))",
                      },
                    }}
                    className="h-[300px]"
                  >
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={timeSeriesData}>
                        <XAxis dataKey="time" />
                        <YAxis />
                        <ChartTooltip content={<ChartTooltipContent />} />
                        <Area
                          type="monotone"
                          dataKey="humidity"
                          stroke="var(--color-humidity)"
                          fill="var(--color-humidity)"
                          fillOpacity={0.3}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </ChartContainer>
                </CardContent>
              </Card>

              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle className="text-lg">Power Consumption</CardTitle>
                  <CardDescription>Real-time power usage across all devices</CardDescription>
                </CardHeader>
                <CardContent>
                  <ChartContainer
                    config={{
                      power: {
                        label: "Power (W)",
                        color: "hsl(var(--chart-3))",
                      },
                    }}
                    className="h-[300px]"
                  >
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={timeSeriesData}>
                        <XAxis dataKey="time" />
                        <YAxis />
                        <ChartTooltip content={<ChartTooltipContent />} />
                        <Line type="monotone" dataKey="power" stroke="var(--color-power)" strokeWidth={2} dot={false} />
                      </LineChart>
                    </ResponsiveContainer>
                  </ChartContainer>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="controls" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Thermometer className="w-5 h-5" />
                    Smart Thermostat
                  </CardTitle>
                  <CardDescription>Climate control settings</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Power</span>
                    <Switch checked={deviceStates.thermostat} onCheckedChange={() => toggleDevice("thermostat")} />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Target Temperature</label>
                    <div className="flex items-center gap-2">
                      <Button variant="outline" size="sm">
                        -
                      </Button>
                      <span className="text-lg font-bold min-w-[60px] text-center">22°C</span>
                      <Button variant="outline" size="sm">
                        +
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Lightbulb className="w-5 h-5" />
                    Smart Lights
                  </CardTitle>
                  <CardDescription>Lighting control panel</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Power</span>
                    <Switch checked={deviceStates.lights} onCheckedChange={() => toggleDevice("lights")} />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Brightness</label>
                    <div className="flex items-center gap-2">
                      <Button variant="outline" size="sm">
                        -
                      </Button>
                      <span className="text-lg font-bold min-w-[60px] text-center">75%</span>
                      <Button variant="outline" size="sm">
                        +
                      </Button>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <Button variant="outline" size="sm">
                      Warm
                    </Button>
                    <Button variant="outline" size="sm">
                      Cool
                    </Button>
                    <Button variant="outline" size="sm">
                      Auto
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Shield className="w-5 h-5" />
                    Security Camera
                  </CardTitle>
                  <CardDescription>Security system controls</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Recording</span>
                    <Switch checked={deviceStates.camera} onCheckedChange={() => toggleDevice("camera")} />
                  </div>
                  <div className="space-y-2">
                    <Button className="w-full" variant="outline">
                      <Activity className="w-4 h-4 mr-2" />
                      View Live Feed
                    </Button>
                    <Button className="w-full" variant="outline">
                      Motion Detection: ON
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
