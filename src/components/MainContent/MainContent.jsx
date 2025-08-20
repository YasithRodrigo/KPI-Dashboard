import { BarChart3, AlertCircle, TrendingUp } from 'lucide-react'
import KpiChart from '../Chart/KpiChart'

const MainContent = ({
  selectedNode,
  selectedKpiType,
  kpiData,
  kpiTypes,
  timeRange,
  loading,
  error
}) => {
  const renderContent = () => {
    if (!selectedNode) {
      return (
        <div className="empty-state">
          <BarChart3 className="empty-state-icon" />
          <h3 className="empty-state-title">Select a Network Node</h3>
          <p className="empty-state-description">
            Choose a server or node from the left sidebar to view KPI data and performance metrics.
          </p>
        </div>
      )
    }

    if (!selectedKpiType) {
      return (
        <div className="empty-state">
          <TrendingUp className="empty-state-icon" />
          <h3 className="empty-state-title">Select a KPI Type</h3>
          <p className="empty-state-description">
            Choose a KPI type from the right sidebar to view performance data for {selectedNode.name}.
          </p>
        </div>
      )
    }

    if (loading) {
      return (
        <div className="loading-state">
          <div className="loading-spinner"></div>
          <p className="loading-text">Loading KPI data...</p>
        </div>
      )
    }

    if (error) {
      return (
        <div className="error-state">
          <AlertCircle className="error-icon" />
          <h3 className="error-title">Failed to Load Data</h3>
          <p className="error-message">{error}</p>
        </div>
      )
    }

    if (!kpiData || !kpiData.data || kpiData.data.length === 0) {
      return (
        <div className="empty-state">
          <BarChart3 className="empty-state-icon" />
          <h3 className="empty-state-title">No Data Available</h3>
          <p className="empty-state-description">
            No KPI data found for the selected time range.
          </p>
        </div>
      )
    }

    return (
      <KpiChart
        data={kpiData}
        kpiType={selectedKpiType}
        kpiTypes={kpiTypes}
        timeRange={timeRange}
        nodeName={selectedNode.name}
      />
    )
  }

  const getKpiTypeName = () => {
    const kpiType = kpiTypes.find(k => k.id === selectedKpiType)
    return kpiType ? kpiType.name : selectedKpiType
  }

  return (
    <div className="main-content fade-in">
      <div className="content-header">
        {selectedNode && (
          <>
            <h2 className="content-title">
              {selectedNode.name}
              {selectedKpiType && (
                <span className="kpi-type-indicator">
                  {' → '}{getKpiTypeName()}
                </span>
              )}
            </h2>
            <p className="content-subtitle">
              {selectedKpiType 
                ? `Monitoring ${getKpiTypeName()} metrics over ${timeRange}`
                : 'Select a KPI type to view performance metrics'
              }
            </p>
          </>
        )}
      </div>
      
      <div className="content-body">
        <div className="chart-container">
          {renderContent()}
        </div>
      </div>
    </div>
  )
}

export default MainContent