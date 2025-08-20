import { Download, FileImage, Settings, Clock } from 'lucide-react'
import { exportToCsv, exportToImage } from '../../utils/export'

const timeRanges = [
  { value: '1h', label: '1H' },
  { value: '3h', label: '3H' },
  { value: '6h', label: '6H' },
  { value: '12h', label: '12H' },
  { value: '24h', label: '24H' },
  { value: '3d', label: '3D' },
  { value: '1w', label: '1W' }
]

const RightSidebar = ({
  kpiTypes,
  selectedKpiType,
  timeRange,
  onKpiTypeChange,
  onTimeRangeChange,
  kpiData,
  selectedNode
}) => {
  const handleExportCsv = () => {
    if (kpiData && selectedNode && selectedKpiType) {
      const kpiTypeInfo = kpiTypes.find(k => k.id === selectedKpiType)
      exportToCsv(kpiData, selectedNode.name, kpiTypeInfo?.name || selectedKpiType, timeRange)
    }
  }

  const handleExportImage = () => {
    if (kpiData && selectedNode && selectedKpiType) {
      const kpiTypeInfo = kpiTypes.find(k => k.id === selectedKpiType)
      exportToImage(selectedNode.name, kpiTypeInfo?.name || selectedKpiType, timeRange)
    }
  }

  const canExport = kpiData && selectedNode && selectedKpiType && kpiData.data && kpiData.data.length > 0

  return (
    <div className="right-sidebar slide-in">
      <div className="sidebar-header">
        <h2 className="sidebar-title">Controls</h2>
      </div>
      
      <div className="sidebar-content">
        {/* KPI Type Selection */}
        <div className="control-section">
          <h3>
            <Settings size={16} />
            KPI Type
          </h3>
          
          <div className="control-group">
            {kpiTypes.length === 0 ? (
              <p className="no-kpi-types">
                Select a node to view available KPI types
              </p>
            ) : (
              <div className="kpi-type-list">
                {kpiTypes.map(kpiType => (
                  <button
                    key={kpiType.id}
                    className={`kpi-type-button ${selectedKpiType === kpiType.id ? 'active' : ''}`}
                    onClick={() => onKpiTypeChange(kpiType.id)}
                  >
                    <span className="kpi-name">{kpiType.name}</span>
                    <span className="kpi-unit">{kpiType.unit}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Time Range Selection */}
        <div className="control-section">
          <h3>
            <Clock size={16} />
            Time Range
          </h3>
          
          <div className="control-group">
            <div className="time-range-buttons">
              {timeRanges.map(range => (
                <button
                  key={range.value}
                  className={`time-range-button ${timeRange === range.value ? 'active' : ''}`}
                  onClick={() => onTimeRangeChange(range.value)}
                >
                  {range.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Export Options */}
        <div className="control-section">
          <h3>
            <Download size={16} />
            Export
          </h3>
          
          <div className="control-group">
            <div className="export-buttons">
              <button
                className={`btn btn-secondary export-btn ${!canExport ? 'disabled' : ''}`}
                onClick={handleExportCsv}
                disabled={!canExport}
              >
                <Download size={16} />
                Export CSV
              </button>
              
              <button
                className={`btn btn-secondary export-btn ${!canExport ? 'disabled' : ''}`}
                onClick={handleExportImage}
                disabled={!canExport}
              >
                <FileImage size={16} />
                Save Image
              </button>
            </div>
            
            {!canExport && (
              <p className="export-help">
                Select a node and KPI type with data to enable export options
              </p>
            )}
          </div>
        </div>

        {/* Data Summary */}
        {selectedNode && selectedKpiType && kpiData && (
          <div className="control-section">
            <h3>Data Summary</h3>
            
            <div className="data-summary">
              <div className="summary-item">
                <span className="summary-label">Node</span>
                <span className="summary-value">{selectedNode.name}</span>
              </div>
              
              <div className="summary-item">
                <span className="summary-label">KPI</span>
                <span className="summary-value">
                  {kpiTypes.find(k => k.id === selectedKpiType)?.name || selectedKpiType}
                </span>
              </div>
              
              <div className="summary-item">
                <span className="summary-label">Time Range</span>
                <span className="summary-value">{timeRange}</span>
              </div>
              
              {kpiData.data && (
                <>
                  <div className="summary-item">
                    <span className="summary-label">Data Points</span>
                    <span className="summary-value">{kpiData.data.length}</span>
                  </div>
                  
                  <div className="summary-item">
                    <span className="summary-label">Latest Value</span>
                    <span className="summary-value">
                      {kpiData.data[kpiData.data.length - 1]?.value?.toFixed(2) || 'N/A'} {kpiData.metadata?.unit || ''}
                    </span>
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default RightSidebar