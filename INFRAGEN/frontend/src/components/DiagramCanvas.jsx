import React, { useState, useRef, useEffect } from 'react';
import ResourceNode from './ResourceNode';
import { ZoomIn, ZoomOut, Maximize2, Move, Minimize2, Grid3x3 } from 'lucide-react';

function DiagramCanvas({ infrastructure, onUpdate }) {
  const [selectedNode, setSelectedNode] = useState(null);
  const [dragging, setDragging] = useState(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 50, y: 50 });
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });
  const [localInfra, setLocalInfra] = useState(null);
  const [showGrid, setShowGrid] = useState(true);
  const canvasRef = useRef(null);

  // Smart auto-layout algorithm
  useEffect(() => {
    if (!infrastructure) return;

    const hasPositions = infrastructure.resources.every(
      r => r.position && typeof r.position.x === 'number'
    );

    if (hasPositions) {
      setLocalInfra(infrastructure);
      return;
    }

    // Group resources by type for better layout
    const resourcesByType = {
      vpc: [],
      load_balancer: [],
      subnet: [],
      ec2: [],
      rds: [],
      other: []
    };

    infrastructure.resources.forEach(r => {
      if (resourcesByType[r.type]) {
        resourcesByType[r.type].push(r);
      } else {
        resourcesByType.other.push(r);
      }
    });

    const updatedResources = [];
    let currentY = 80;

    // Layout with better spacing
    const spacing = 240;
    
    Object.keys(resourcesByType).forEach(type => {
      if (resourcesByType[type].length > 0) {
        resourcesByType[type].forEach((resource, idx) => {
          updatedResources.push({
            ...resource,
            position: { x: 120 + idx * spacing, y: currentY }
          });
        });
        currentY += 200;
      }
    });

    const updatedInfra = {
      ...infrastructure,
      resources: updatedResources
    };

    setLocalInfra(updatedInfra);
  }, [infrastructure]);

  const handleNodeMouseDown = (e, resource) => {
    e.stopPropagation();
    setDragging(resource.id);
    setSelectedNode(resource);
    
    const rect = canvasRef.current.getBoundingClientRect();
    setOffset({
      x: (e.clientX - rect.left) / zoom - (resource.position?.x || 0) - pan.x / zoom,
      y: (e.clientY - rect.top) / zoom - (resource.position?.y || 0) - pan.y / zoom
    });
  };

  const handleCanvasMouseDown = (e) => {
    if (e.button === 0 && !dragging) {
      setIsPanning(true);
      setPanStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
      setSelectedNode(null);
    }
  };

  const handleMouseMove = (e) => {
    if (dragging && localInfra) {
      const rect = canvasRef.current.getBoundingClientRect();
      const newX = (e.clientX - rect.left) / zoom - offset.x - pan.x / zoom;
      const newY = (e.clientY - rect.top) / zoom - offset.y - pan.y / zoom;

      const updatedInfra = {
        ...localInfra,
        resources: localInfra.resources.map(r =>
          r.id === dragging 
            ? { ...r, position: { x: Math.max(0, newX), y: Math.max(0, newY) } } 
            : r
        )
      };

      setLocalInfra(updatedInfra);
      onUpdate(updatedInfra);
    } else if (isPanning) {
      setPan({
        x: e.clientX - panStart.x,
        y: e.clientY - panStart.y
      });
    }
  };

  const handleMouseUp = () => {
    setDragging(null);
    setIsPanning(false);
  };

  const handleZoomIn = () => setZoom(prev => Math.min(prev * 1.2, 2));
  const handleZoomOut = () => setZoom(prev => Math.max(prev * 0.8, 0.3));
  const handleResetView = () => {
    setZoom(1);
    setPan({ x: 50, y: 50 });
  };

  const handleDeleteNode = (id) => {
    if (!localInfra) return;
    const updatedInfra = {
      resources: localInfra.resources.filter(r => r.id !== id),
      connections: localInfra.connections.filter(c => c.from !== id && c.to !== id)
    };
    setLocalInfra(updatedInfra);
    onUpdate(updatedInfra);
    setSelectedNode(null);
  };

  if (!localInfra || !localInfra.resources || localInfra.resources.length === 0) {
    return (
      <div className="w-full h-[600px] bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 rounded-2xl border border-slate-700/50 flex items-center justify-center shadow-2xl relative overflow-hidden">
        {/* Animated Background */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-blue-500 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-purple-500 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        </div>
        
        <div className="text-center relative z-10">
          <div className="relative inline-block mb-6">
            <div className="absolute inset-0 bg-slate-700/20 rounded-full blur-2xl" />
            <Move className="relative w-20 h-20 text-slate-600 animate-pulse" />
          </div>
          <p className="text-slate-300 text-xl mb-2 font-semibold">No infrastructure to display</p>
          <p className="text-slate-500">Generate architecture to see the visual diagram</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative">
      {/* Enhanced Control Panel */}
      <div className="absolute top-4 right-4 z-20 flex flex-col gap-3">
        <div className="bg-slate-800/95 backdrop-blur-xl rounded-xl p-2 border border-slate-600/50 shadow-2xl">
          <div className="flex flex-col gap-1">
            <button
              onClick={handleZoomIn}
              disabled={zoom >= 2}
              className="p-2.5 hover:bg-slate-700 rounded-lg transition-all group disabled:opacity-50 disabled:cursor-not-allowed"
              title="Zoom In (Max 200%)"
            >
              <ZoomIn className="w-5 h-5 group-hover:text-blue-400 transition" />
            </button>
            <button
              onClick={handleZoomOut}
              disabled={zoom <= 0.3}
              className="p-2.5 hover:bg-slate-700 rounded-lg transition-all group disabled:opacity-50 disabled:cursor-not-allowed"
              title="Zoom Out (Min 30%)"
            >
              <ZoomOut className="w-5 h-5 group-hover:text-blue-400 transition" />
            </button>
            <button
              onClick={handleResetView}
              className="p-2.5 hover:bg-slate-700 rounded-lg transition-all group"
              title="Reset View (100%)"
            >
              <Maximize2 className="w-5 h-5 group-hover:text-blue-400 transition" />
            </button>
            <div className="h-px bg-slate-700 my-1" />
            <button
              onClick={() => setShowGrid(!showGrid)}
              className={`p-2.5 hover:bg-slate-700 rounded-lg transition-all ${showGrid ? 'bg-slate-700' : ''}`}
              title={showGrid ? 'Hide Grid' : 'Show Grid'}
            >
              <Grid3x3 className="w-5 h-5 transition" />
            </button>
          </div>
          <div className="text-center mt-2 text-xs font-bold text-slate-400 border-t border-slate-700 pt-2">
            {Math.round(zoom * 100)}%
          </div>
        </div>
      </div>

      {/* Enhanced Resource Counter */}
      <div className="absolute top-4 left-4 z-20 bg-slate-800/95 backdrop-blur-xl rounded-xl px-4 py-3 border border-slate-600/50 shadow-2xl">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="absolute inset-0 bg-green-400/30 rounded-full blur-md animate-pulse" />
            <div className="relative w-3 h-3 bg-green-400 rounded-full" />
          </div>
          <div>
            <div className="text-sm font-bold text-white">
              {localInfra.resources.length} Resource{localInfra.resources.length !== 1 ? 's' : ''}
            </div>
            <div className="text-xs text-slate-400">
              {localInfra.connections?.length || 0} Connection{localInfra.connections?.length !== 1 ? 's' : ''}
            </div>
          </div>
        </div>
      </div>

      {/* Canvas */}
      <div
        ref={canvasRef}
        onMouseDown={handleCanvasMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        className="relative w-full h-[600px] bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 rounded-2xl border border-slate-700/50 overflow-hidden cursor-move shadow-2xl"
        style={{ 
          backgroundImage: showGrid ? `
            radial-gradient(circle at 2px 2px, rgba(148, 163, 184, 0.15) 1px, transparent 0)
          ` : 'none',
          backgroundSize: '40px 40px'
        }}
      >
        {/* Connection Lines - Enhanced */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none">
          <defs>
            <marker
              id="arrowhead"
              markerWidth="10"
              markerHeight="10"
              refX="9"
              refY="3"
              orient="auto"
            >
              <polygon points="0 0, 10 3, 0 6" fill="#3b82f6" />
            </marker>
            <filter id="glow">
              <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
              <feMerge>
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
            <linearGradient id="connectionGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.3" />
              <stop offset="50%" stopColor="#3b82f6" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.3" />
            </linearGradient>
          </defs>
          <g transform={`translate(${pan.x}, ${pan.y}) scale(${zoom})`}>
            {localInfra.connections?.map((conn, idx) => {
              const from = localInfra.resources.find(r => r.id === conn.from);
              const to = localInfra.resources.find(r => r.id === conn.to);
              if (!from || !to) return null;

              const fromX = (from.position?.x || 0) + 72;
              const fromY = (from.position?.y || 0) + 72;
              const toX = (to.position?.x || 0) + 72;
              const toY = (to.position?.y || 0) + 72;

              return (
                <g key={idx}>
                  {/* Glow layer */}
                  <line
                    x1={fromX}
                    y1={fromY}
                    x2={toX}
                    y2={toY}
                    stroke="url(#connectionGradient)"
                    strokeWidth="4"
                    opacity="0.6"
                    filter="url(#glow)"
                  />
                  {/* Main line */}
                  <line
                    x1={fromX}
                    y1={fromY}
                    x2={toX}
                    y2={toY}
                    stroke="#3b82f6"
                    strokeWidth="2"
                    strokeDasharray="8,4"
                    opacity="0.8"
                    markerEnd="url(#arrowhead)"
                  />
                </g>
              );
            })}
          </g>
        </svg>

        {/* Resource Nodes */}
        <div
          className="absolute inset-0"
          style={{ 
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            transformOrigin: '0 0'
          }}
        >
          {localInfra.resources.map(resource => (
            <ResourceNode
              key={resource.id}
              resource={resource}
              isSelected={selectedNode?.id === resource.id}
              onMouseDown={(e) => handleNodeMouseDown(e, resource)}
              onDelete={handleDeleteNode}
            />
          ))}
        </div>
      </div>

      {/* Enhanced Instructions */}
      <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
        <div className="flex items-center gap-3 bg-slate-800/50 rounded-xl p-3 border border-slate-700/50">
          <div className="flex-shrink-0 w-8 h-8 bg-blue-500/20 rounded-lg flex items-center justify-center text-lg">
            🖱️
          </div>
          <span className="text-slate-300">Drag canvas to pan</span>
        </div>
        <div className="flex items-center gap-3 bg-slate-800/50 rounded-xl p-3 border border-slate-700/50">
          <div className="flex-shrink-0 w-8 h-8 bg-purple-500/20 rounded-lg flex items-center justify-center text-lg">
            👆
          </div>
          <span className="text-slate-300">Click node to select</span>
        </div>
        <div className="flex items-center gap-3 bg-slate-800/50 rounded-xl p-3 border border-slate-700/50">
          <div className="flex-shrink-0 w-8 h-8 bg-green-500/20 rounded-lg flex items-center justify-center text-lg">
            ↔️
          </div>
          <span className="text-slate-300">Drag node to move</span>
        </div>
      </div>
    </div>
  );
}

export default DiagramCanvas;