const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

class ApiService {
  constructor() {
    this.baseUrl = API_BASE_URL;
    this.isConnected = false;
    this.healthCheckInterval = null;
    this.connectionStatusCallbacks = new Set();
  }

  async request(endpoint, options = {}) {
    try {
      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
        ...options,
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error(`API request failed for ${endpoint}:`, error);
      throw error;
    }
  }

  async healthCheck() {
    try {
      await this.request('/api/health');
      if (!this.isConnected) {
        this.isConnected = true;
        this.notifyConnectionStatus(true);
      }
      return true;
    } catch (error) {
      if (this.isConnected) {
        this.isConnected = false;
        this.notifyConnectionStatus(false);
      }
      return false;
    }
  }

  startHealthCheck(interval = 30000) {
    if (this.healthCheckInterval) {
      clearInterval(this.healthCheckInterval);
    }

    this.healthCheck();

    this.healthCheckInterval = setInterval(() => {
      this.healthCheck();
    }, interval);
  }

  stopHealthCheck() {
    if (this.healthCheckInterval) {
      clearInterval(this.healthCheckInterval);
      this.healthCheckInterval = null;
    }
  }

  onConnectionStatusChange(callback) {
    this.connectionStatusCallbacks.add(callback);
    return () => this.connectionStatusCallbacks.delete(callback);
  }

  notifyConnectionStatus(isConnected) {
    this.connectionStatusCallbacks.forEach(callback => callback(isConnected));
  }

  async getNodes() {
    try {
      const data = await this.request('/api/nodes');
      return data;
    } catch (error) {
      return this.getMockNodes();
    }
  }

  async getKpiTypes(nodeName) {
    try {
      const data = await this.request(`/api/kpi-types/${encodeURIComponent(nodeName)}`);
      return data;
    } catch (error) {
      return this.getMockKpiTypes();
    }
  }

  async getKpiData(nodeName, kpiType, timeRange = '24h') {
    try {
      const params = new URLSearchParams({
        node: nodeName,
        type: kpiType,
        range: timeRange,
      });
      const data = await this.request(`/api/kpi-data?${params}`);
      return data;
    } catch (error) {
      return this.getMockKpiData(kpiType, timeRange);
    }
  }

  getMockNodes() {
    return [
      {
        id: 'server-1',
        name: 'Production Server 1',
        type: 'server',
        status: 'online',
        children: [
          { id: 'node-1-1', name: 'Web Service', type: 'service', status: 'online' },
          { id: 'node-1-2', name: 'Database', type: 'database', status: 'online' },
          { id: 'node-1-3', name: 'Cache', type: 'cache', status: 'warning' },
        ]
      },
      {
        id: 'server-2',
        name: 'Production Server 2',
        type: 'server',
        status: 'online',
        children: [
          { id: 'node-2-1', name: 'API Gateway', type: 'service', status: 'online' },
          { id: 'node-2-2', name: 'Message Queue', type: 'queue', status: 'online' },
        ]
      },
      {
        id: 'server-3',
        name: 'Staging Server',
        type: 'server',
        status: 'offline',
        children: [
          { id: 'node-3-1', name: 'Test Service', type: 'service', status: 'offline' },
        ]
      }
    ];
  }

  getMockKpiTypes() {
    return [
      { id: 'throughput', name: 'Throughput', unit: 'req/sec' },
      { id: 'latency', name: 'Response Time', unit: 'ms' },
      { id: 'cpu_usage', name: 'CPU Usage', unit: '%' },
      { id: 'memory_usage', name: 'Memory Usage', unit: '%' },
      { id: 'disk_io', name: 'Disk I/O', unit: 'MB/s' },
      { id: 'network_io', name: 'Network I/O', unit: 'MB/s' },
    ];
  }

  getMockKpiData(kpiType, timeRange) {
    const now = new Date();
    const ranges = {
      '1h': 60 * 60 * 1000,
      '3h': 3 * 60 * 60 * 1000,
      '6h': 6 * 60 * 60 * 1000,
      '12h': 12 * 60 * 60 * 1000,
      '24h': 24 * 60 * 60 * 1000,
      '3d': 3 * 24 * 60 * 60 * 1000,
      '1w': 7 * 24 * 60 * 60 * 1000,
    };

    const duration = ranges[timeRange] || ranges['24h'];
    const points = Math.min(100, Math.max(20, Math.floor(duration / (5 * 60 * 1000))));
    const interval = duration / points;

    const data = [];
    for (let i = 0; i < points; i++) {
      const timestamp = new Date(now.getTime() - duration + (i * interval));
      let value;

      switch (kpiType) {
        case 'throughput':
          value = Math.max(0, 50 + Math.sin(i * 0.1) * 20 + Math.random() * 10);
          break;
        case 'latency':
          value = Math.max(10, 100 + Math.sin(i * 0.15) * 30 + Math.random() * 20);
          break;
        case 'cpu_usage':
          value = Math.max(0, Math.min(100, 45 + Math.sin(i * 0.08) * 25 + Math.random() * 15));
          break;
        case 'memory_usage':
          value = Math.max(0, Math.min(100, 60 + Math.sin(i * 0.05) * 15 + Math.random() * 10));
          break;
        case 'disk_io':
          value = Math.max(0, 20 + Math.sin(i * 0.12) * 15 + Math.random() * 8);
          break;
        case 'network_io':
          value = Math.max(0, 35 + Math.sin(i * 0.09) * 25 + Math.random() * 12);
          break;
        default:
          value = Math.random() * 100;
      }

      data.push({
        timestamp: timestamp.toISOString(),
        value: Math.round(value * 100) / 100,
      });
    }

    return {
      data,
      metadata: {
        kpiType,
        timeRange,
        unit: this.getMockKpiTypes().find(k => k.id === kpiType)?.unit || 'units',
        startTime: new Date(now.getTime() - duration).toISOString(),
        endTime: now.toISOString(),
      }
    };
  }
}

const apiService = new ApiService();
export default apiService;