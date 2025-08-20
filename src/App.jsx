import { useState, useEffect } from 'react'
import { Activity } from 'lucide-react'
import LeftSidebar from './components/Sidebar/LeftSidebar'
import MainContent from './components/MainContent/MainContent'
import RightSidebar from './components/Sidebar/RightSidebar'
import apiService from './services/api'
import './App.css'

function App() {
  const [selectedNode, setSelectedNode] = useState(null)
  const [selectedKpiType, setSelectedKpiType] = useState(null)
  const [timeRange, setTimeRange] = useState('24h')
  const [kpiData, setKpiData] = useState(null)
  const [kpiTypes, setKpiTypes] = useState([])
  const [nodes, setNodes] = useState([])
  const [expandedNodes, setExpandedNodes] = useState(new Set(['server-1']))
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [isApiConnected, setIsApiConnected] = useState(false)

  useEffect(() => {
    const unsubscribe = apiService.onConnectionStatusChange(setIsApiConnected)
    apiService.startHealthCheck()
    loadNodes()

    return () => {
      unsubscribe()
      apiService.stopHealthCheck()
    }
  }, [])

  useEffect(() => {
    if (selectedNode && selectedKpiType) {
      loadKpiData()
    }
  }, [selectedNode, selectedKpiType, timeRange])

  useEffect(() => {
    if (selectedNode) {
      loadKpiTypes()
    }
  }, [selectedNode])

  const loadNodes = async () => {
    try {
      const data = await apiService.getNodes()
      setNodes(data)
    } catch (err) {
      console.error('Failed to load nodes:', err)
    }
  }

  const loadKpiTypes = async () => {
    try {
      setError(null)
      const data = await apiService.getKpiTypes(selectedNode.name)
      setKpiTypes(data)
      
      if (data.length > 0 && !selectedKpiType) {
        setSelectedKpiType(data[0].id)
      }
    } catch (err) {
      setError('Failed to load KPI types')
      console.error('Failed to load KPI types:', err)
    }
  }

  const loadKpiData = async () => {
    try {
      setLoading(true)
      setError(null)
      
      const data = await apiService.getKpiData(selectedNode.name, selectedKpiType, timeRange)
      setKpiData(data)
    } catch (err) {
      setError('Failed to load KPI data')
      console.error('Failed to load KPI data:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleNodeSelect = (node) => {
    setSelectedNode(node)
    setSelectedKpiType(null)
    setKpiData(null)
    setKpiTypes([])
    setError(null)
  }

  const handleNodeToggle = (nodeId) => {
    setExpandedNodes(prev => {
      const newSet = new Set(prev)
      if (newSet.has(nodeId)) {
        newSet.delete(nodeId)
      } else {
        newSet.add(nodeId)
      }
      return newSet
    })
  }

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-content">
          <div className="header-title">
            <Activity size={28} className="header-icon" />
            <h1 className="text-gradient">KPI Dashboard</h1>
          </div>
          <div className={`status-indicator ${isApiConnected ? 'status-online' : 'status-offline'}`}>
            <div className="status-dot"></div>
            {isApiConnected ? 'Connected' : 'Disconnected'}
          </div>
        </div>
      </header>

      <main className="app-main">
        <LeftSidebar
          nodes={nodes}
          selectedNode={selectedNode}
          expandedNodes={expandedNodes}
          onNodeSelect={handleNodeSelect}
          onNodeToggle={handleNodeToggle}
        />
        
        <MainContent
          selectedNode={selectedNode}
          selectedKpiType={selectedKpiType}
          kpiData={kpiData}
          kpiTypes={kpiTypes}
          timeRange={timeRange}
          loading={loading}
          error={error}
        />
        
        <RightSidebar
          kpiTypes={kpiTypes}
          selectedKpiType={selectedKpiType}
          timeRange={timeRange}
          onKpiTypeChange={setSelectedKpiType}
          onTimeRangeChange={setTimeRange}
          kpiData={kpiData}
          selectedNode={selectedNode}
        />
      </main>
    </div>
  )
}

export default App
