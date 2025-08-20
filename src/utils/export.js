import Papa from 'papaparse'
import html2canvas from 'html2canvas'
import { format, parseISO } from 'date-fns'

export const exportToCsv = (kpiData, nodeName, kpiTypeName, timeRange) => {
  if (!kpiData || !kpiData.data || kpiData.data.length === 0) {
    alert('No data available to export')
    return
  }

  const csvData = kpiData.data.map(point => ({
    Timestamp: format(parseISO(point.timestamp), 'yyyy-MM-dd HH:mm:ss'),
    Node: nodeName,
    KPI: kpiTypeName,
    Value: point.value,
    Unit: kpiData.metadata?.unit || '',
    'Time Range': timeRange
  }))

  const csv = Papa.unparse(csvData, {
    header: true,
    delimiter: ','
  })

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  
  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob)
    link.setAttribute('href', url)
    link.setAttribute('download', `${nodeName}-${kpiTypeName}-${timeRange}-${format(new Date(), 'yyyy-MM-dd-HHmm')}.csv`)
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }
}

export const exportToImage = async (nodeName, kpiTypeName, timeRange) => {
  try {
    const chartContainer = document.querySelector('.chart-container')
    if (!chartContainer) {
      alert('Chart not found for export')
      return
    }

    const canvas = await html2canvas(chartContainer, {
      backgroundColor: '#0f0f23',
      scale: 2,
      width: chartContainer.offsetWidth,
      height: chartContainer.offsetHeight,
      useCORS: true,
      allowTaint: true
    })

    canvas.toBlob((blob) => {
      const link = document.createElement('a')
      link.download = `${nodeName}-${kpiTypeName}-${timeRange}-${format(new Date(), 'yyyy-MM-dd-HHmm')}.png`
      link.href = URL.createObjectURL(blob)
      link.click()
      URL.revokeObjectURL(link.href)
    }, 'image/png')

  } catch (error) {
    console.error('Error exporting image:', error)
    alert('Failed to export image. Please try again.')
  }
}

export const formatDataForExport = (kpiData, nodeName, kpiTypeName) => {
  if (!kpiData || !kpiData.data) return []
  
  return kpiData.data.map(point => ({
    timestamp: point.timestamp,
    node: nodeName,
    kpi: kpiTypeName,
    value: point.value,
    unit: kpiData.metadata?.unit || '',
    formattedTime: format(parseISO(point.timestamp), 'yyyy-MM-dd HH:mm:ss')
  }))
}