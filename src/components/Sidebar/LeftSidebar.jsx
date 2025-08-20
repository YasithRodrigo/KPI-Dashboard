import { ChevronDown, ChevronRight, Server, Database, Cpu, Globe, MessageSquare, Activity } from 'lucide-react'

const NodeIcon = ({ type, status }) => {
  const iconProps = { 
    size: 16, 
    className: `node-icon ${status}` 
  }
  
  switch (type) {
    case 'server':
      return <Server {...iconProps} />
    case 'database':
      return <Database {...iconProps} />
    case 'service':
      return <Globe {...iconProps} />
    case 'cache':
      return <Cpu {...iconProps} />
    case 'queue':
      return <MessageSquare {...iconProps} />
    default:
      return <Activity {...iconProps} />
  }
}

const TreeNode = ({ 
  node, 
  selectedNode, 
  expandedNodes, 
  onNodeSelect, 
  onNodeToggle,
  level = 0 
}) => {
  const hasChildren = node.children && node.children.length > 0
  const isExpanded = expandedNodes.has(node.id)
  const isSelected = selectedNode?.id === node.id

  const handleClick = () => {
    if (hasChildren) {
      onNodeToggle(node.id)
    }
    onNodeSelect(node)
  }

  const handleToggleClick = (e) => {
    e.stopPropagation()
    onNodeToggle(node.id)
  }

  return (
    <div className="tree-node" style={{ marginLeft: level * 16 }}>
      <div 
        className={`tree-item ${isSelected ? 'active' : ''} glass-hover`}
        onClick={handleClick}
      >
        {hasChildren && (
          <button 
            className="tree-toggle"
            onClick={handleToggleClick}
          >
            {isExpanded ? (
              <ChevronDown size={14} />
            ) : (
              <ChevronRight size={14} />
            )}
          </button>
        )}
        
        <div className="tree-item-content">
          <NodeIcon type={node.type} status={node.status} />
          <span className="tree-item-name">{node.name}</span>
          <div className={`status-badge ${node.status}`}>
            <div className="status-dot"></div>
          </div>
        </div>
      </div>

      {hasChildren && isExpanded && (
        <div className="tree-children">
          {node.children.map(child => (
            <TreeNode
              key={child.id}
              node={child}
              selectedNode={selectedNode}
              expandedNodes={expandedNodes}
              onNodeSelect={onNodeSelect}
              onNodeToggle={onNodeToggle}
              level={level + 1}
            />
          ))}
        </div>
      )}
    </div>
  )
}

const LeftSidebar = ({ 
  nodes, 
  selectedNode, 
  expandedNodes, 
  onNodeSelect, 
  onNodeToggle 
}) => {
  return (
    <div className="left-sidebar slide-in">
      <div className="sidebar-header">
        <h2 className="sidebar-title">Network Nodes</h2>
      </div>
      
      <div className="sidebar-content">
        {nodes.length === 0 ? (
          <div className="empty-nodes">
            <Server size={32} className="empty-icon" />
            <p>No nodes available</p>
          </div>
        ) : (
          <div className="node-tree">
            {nodes.map(node => (
              <TreeNode
                key={node.id}
                node={node}
                selectedNode={selectedNode}
                expandedNodes={expandedNodes}
                onNodeSelect={onNodeSelect}
                onNodeToggle={onNodeToggle}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default LeftSidebar