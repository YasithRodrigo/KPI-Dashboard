import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts'
import { format, parseISO } from 'date-fns'

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    const data = payload[0]
    return (
      <div className="custom-tooltip">
        <p className="tooltip-label">
          {format(parseISO(label), 'MMM dd, HH:mm')}
        </p>
        <p className="tooltip-value">
          <span className="tooltip-color" style={{ backgroundColor: data.color }}></span>
          {`${data.name}: ${data.value.toFixed(2)} ${data.payload.unit || ''}`}
        </p>
      </div>
    )
  }
  return null
}

const formatXAxisLabel = (tickItem) => {
  try {
    const date = parseISO(tickItem)
    return format(date, 'HH:mm')
  } catch (e) {
    return tickItem
  }
}

const getKpiColor = (kpiType) => {
  const colors = {
    throughput: '#6366f1',
    latency: '#8b5cf6',
    cpu_usage: '#06b6d4',
    memory_usage: '#10b981',
    disk_io: '#f59e0b',
    network_io: '#ef4444',
  }
  return colors[kpiType] || '#6366f1'
}

const KpiChart = ({ data, kpiType, kpiTypes, timeRange, nodeName }) => {
  if (!data || !data.data) {
    return null
  }

  const chartData = data.data.map(point => ({
    ...point,
    timestamp: point.timestamp,
    [kpiType]: point.value,
    unit: data.metadata?.unit || ''
  }))

  const kpiTypeInfo = kpiTypes.find(k => k.id === kpiType)
  const color = getKpiColor(kpiType)
  const unit = kpiTypeInfo?.unit || data.metadata?.unit || ''

  return (
    <div className="kpi-chart-container">
      <div className="chart-header">
        <div className="chart-title-section">
          <h3 className="chart-title">
            {kpiTypeInfo?.name || kpiType} 
            <span className="chart-unit">({unit})</span>
          </h3>
          <div className="chart-meta">
            <span className="chart-node">{nodeName}</span>
            <span className="chart-separator">•</span>
            <span className="chart-range">{timeRange}</span>
            <span className="chart-separator">•</span>
            <span className="chart-points">{chartData.length} data points</span>
          </div>
        </div>
        
        <div className="chart-stats">
          {chartData.length > 0 && (
            <>
              <div className="stat-item">
                <span className="stat-label">Current</span>
                <span className="stat-value">
                  {chartData[chartData.length - 1]?.[kpiType]?.toFixed(2)} {unit}
                </span>
              </div>
              <div className="stat-item">
                <span className="stat-label">Average</span>
                <span className="stat-value">
                  {(chartData.reduce((sum, point) => sum + point[kpiType], 0) / chartData.length).toFixed(2)} {unit}
                </span>
              </div>
              <div className="stat-item">
                <span className="stat-label">Peak</span>
                <span className="stat-value">
                  {Math.max(...chartData.map(point => point[kpiType])).toFixed(2)} {unit}
                </span>
              </div>
            </>
          )}
        </div>
      </div>

      <div className="chart-wrapper">
        <ResponsiveContainer width="100%" height={400}>
          <AreaChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
            <defs>
              <linearGradient id={`gradient-${kpiType}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={color} stopOpacity={0.3}/>
                <stop offset="95%" stopColor={color} stopOpacity={0.05}/>
              </linearGradient>
            </defs>
            <CartesianGrid 
              strokeDasharray="3 3" 
              stroke="rgba(255, 255, 255, 0.1)" 
              horizontal={true}
              vertical={false}
            />
            <XAxis
              dataKey="timestamp"
              tickFormatter={formatXAxisLabel}
              stroke="var(--color-text-muted)"
              fontSize={12}
              tickCount={8}
            />
            <YAxis
              stroke="var(--color-text-muted)"
              fontSize={12}
              tickFormatter={(value) => value.toFixed(1)}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey={kpiType}
              stroke={color}
              strokeWidth={2}
              fill={`url(#gradient-${kpiType})`}
              name={kpiTypeInfo?.name || kpiType}
              dot={false}
              activeDot={{ 
                r: 4, 
                fill: color,
                stroke: 'var(--color-bg-primary)',
                strokeWidth: 2
              }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

export default KpiChart