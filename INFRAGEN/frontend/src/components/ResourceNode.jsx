import React, { useState } from 'react';
import { Server, Database, Network, Shield, Trash2, AlertCircle, Info } from 'lucide-react';
import { RESOURCE_TYPES } from '../utils/constants';

const iconMap = {
  vpc: Network,
  subnet: Network,
  ec2: Server,
  rds: Database,
  load_balancer: Shield
};

function ResourceNode({ 
  resource, 
  isSelected, 
  onMouseDown, 
  onDelete 
}) {
  const [showTooltip, setShowTooltip] = useState(false);
  const config = RESOURCE_TYPES[resource.type];
  const Icon = iconMap[resource.type] || Server;

  // Check for security warnings based on properties
  const hasWarning = 
    (resource.type === 'rds' && !resource.encrypted) ||
    (resource.type === 'ec2' && resource.subnet_type === 'public');

  const warningMessage = 
    resource.type === 'rds' && !resource.encrypted 
      ? 'Database encryption disabled' 
      : resource.type === 'ec2' && resource.subnet_type === 'public'
      ? 'EC2 in public subnet'
      : '';

  return (
    <div
      onMouseDown={onMouseDown}
      onMouseEnter={() => setShowTooltip(true)}
      onMouseLeave={() => setShowTooltip(false)}
      className={`absolute cursor-move transition-all duration-300 ${
        isSelected ? 'scale-110 z-50' : 'z-10 hover:scale-105'
      }`}
      style={{
        left: resource.position?.x || 0,
        top: resource.position?.y || 0,
      }}
    >
      {/* Tooltip */}
      {showTooltip && !isSelected && (
        <div className="absolute -top-12 left-1/2 -translate-x-1/2 bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs whitespace-nowrap z-50 shadow-xl animate-in fade-in slide-in-from-bottom-2 duration-200">
          <div className="font-semibold text-white">{resource.name}</div>
          <div className="text-slate-400">{config?.description || resource.type}</div>
          {/* Tooltip arrow */}
          <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-slate-900 border-r border-b border-slate-700 rotate-45" />
        </div>
      )}

      <div
        className={`relative w-36 h-36 rounded-2xl flex flex-col items-center justify-center gap-3 transition-all duration-300 backdrop-blur ${
          isSelected 
            ? 'ring-4 ring-blue-400 shadow-2xl shadow-blue-500/50' 
            : 'shadow-xl hover:shadow-2xl'
        }`}
        style={{ 
          backgroundColor: isSelected ? '#1e293be6' : '#1e293b',
          borderWidth: '3px',
          borderStyle: 'solid',
          borderColor: isSelected ? config?.color : `${config?.color}80`
        }}
      >
        {/* Glow Effect for Selected */}
        {isSelected && (
          <div 
            className="absolute inset-0 rounded-2xl blur-xl opacity-20 -z-10"
            style={{ backgroundColor: config?.color }}
          />
        )}

        {/* Warning Badge with Tooltip */}
        {hasWarning && (
          <div className="absolute -top-2 -right-2 group/warning">
            <div className="bg-yellow-500 rounded-full p-1.5 shadow-lg animate-pulse cursor-help">
              <AlertCircle className="w-4 h-4 text-black" />
            </div>
            {/* Warning Tooltip */}
            <div className="absolute top-8 right-0 bg-yellow-900/95 border border-yellow-500 rounded-lg px-3 py-2 text-xs whitespace-nowrap opacity-0 group-hover/warning:opacity-100 transition-opacity duration-200 pointer-events-none shadow-xl z-50">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-3 h-3 text-yellow-400" />
                <span className="text-yellow-200 font-semibold">{warningMessage}</span>
              </div>
            </div>
          </div>
        )}

        {/* Icon with Background */}
        <div 
          className={`p-3.5 rounded-xl transition-all ${isSelected ? 'scale-110' : ''}`}
          style={{ 
            backgroundColor: `${config?.color}20`,
            boxShadow: isSelected ? `0 0 20px ${config?.color}40` : 'none'
          }}
        >
          <Icon 
            className="w-9 h-9 transition-transform" 
            style={{ color: config?.color || '#64748b' }} 
          />
        </div>

        {/* Name and Type */}
        <div className="text-center px-2 max-w-full">
          <span className="text-sm font-bold text-white block truncate">
            {resource.name}
          </span>
          <span 
            className="text-xs font-semibold mt-1 block"
            style={{ color: config?.color || '#64748b' }}
          >
            {config?.label || resource.type}
          </span>
        </div>

        {/* Selection Indicator */}
        {isSelected && (
          <div className="absolute top-2 left-2">
            <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse" />
          </div>
        )}

        {/* Delete Button - Enhanced */}
        {isSelected && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete(resource.id);
            }}
            className="absolute -top-3 -right-3 bg-gradient-to-br from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 rounded-full p-2.5 shadow-lg transition-all hover:scale-110 group/delete"
            title="Delete resource"
          >
            <Trash2 className="w-4 h-4 text-white group-hover/delete:scale-110 transition-transform" />
          </button>
        )}

        {/* Resource Properties Indicator */}
        {resource.properties && Object.keys(resource.properties).length > 0 && (
          <div className="absolute bottom-2 right-2">
            <div className="w-1.5 h-1.5 bg-green-400 rounded-full" title="Configured" />
          </div>
        )}
      </div>

      {/* Connection Points */}
      <div className="absolute top-1/2 -left-2 w-4 h-4 bg-slate-700 border-2 border-slate-600 rounded-full transform -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity" title="Connection point" />
      <div className="absolute top-1/2 -right-2 w-4 h-4 bg-slate-700 border-2 border-slate-600 rounded-full transform -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity" title="Connection point" />
    </div>
  );
}

export default ResourceNode;