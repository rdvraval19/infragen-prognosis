import React, { useState } from 'react';
import { ShieldAlert, Lock, AlertTriangle, Info, CheckCircle, ChevronDown, ChevronUp, Shield, Wrench, Loader, Zap } from 'lucide-react';
import { SEVERITY_LEVELS } from '../utils/constants';

function SecurityPanel({ issues, infrastructure, onAutoFix }) {
  const [expandedIssues, setExpandedIssues] = useState(new Set());
  const [filterSeverity, setFilterSeverity] = useState('all');
  const [fixing, setFixing] = useState(false);
  const [fixedIssues, setFixedIssues] = useState(new Set());

  const toggleIssue = (idx) => {
    const newExpanded = new Set(expandedIssues);
    if (newExpanded.has(idx)) {
      newExpanded.delete(idx);
    } else {
      newExpanded.add(idx);
    }
    setExpandedIssues(newExpanded);
  };

  // Auto-fix function that applies security fixes
  const handleAutoFix = async () => {
    if (!issues || issues.length === 0 || !infrastructure) return;

    setFixing(true);
    
    // Create a deep copy of infrastructure
    const fixedInfra = JSON.parse(JSON.stringify(infrastructure));
    const newFixedIssues = new Set();

    // Apply fixes for each issue
    issues.forEach((issue, idx) => {
      const resource = fixedInfra.resources.find(r => r.name === issue.resource);
      
      if (resource) {
        // Fix RDS encryption
        if (resource.type === 'rds' && !resource.encrypted) {
          resource.encrypted = true;
          resource.storage_encrypted = true;
          newFixedIssues.add(idx);
        }
        
        // Fix EC2 in public subnet
        if (resource.type === 'ec2' && resource.subnet_type === 'public') {
          resource.subnet_type = 'private';
          // Add a note that this was auto-fixed
          resource.auto_fixed = true;
          newFixedIssues.add(idx);
        }

        // Fix unencrypted EBS volumes
        if (resource.type === 'ec2' && !resource.ebs_encrypted) {
          resource.ebs_encrypted = true;
          newFixedIssues.add(idx);
        }

        // Fix missing backup configuration for RDS
        if (resource.type === 'rds' && !resource.backup_retention_period) {
          resource.backup_retention_period = 7;
          resource.backup_window = "03:00-04:00";
          newFixedIssues.add(idx);
        }

        // Add security group restrictions
        if (resource.type === 'ec2' && !resource.restricted_sg) {
          resource.restricted_sg = true;
          resource.ingress_rules = [
            { port: 443, protocol: 'tcp', cidr: '10.0.0.0/8' }
          ];
          newFixedIssues.add(idx);
        }

        // Enable VPC flow logs
        if (resource.type === 'vpc' && !resource.flow_logs_enabled) {
          resource.flow_logs_enabled = true;
          newFixedIssues.add(idx);
        }
      }
    });

    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 1500));

    setFixedIssues(newFixedIssues);
    
    // Call parent callback to update infrastructure and regenerate code
    if (onAutoFix) {
      await onAutoFix(fixedInfra);
    }

    setFixing(false);
  };

  if (!issues || issues.length === 0) {
    return (
      <div className="mt-6 bg-gradient-to-br from-green-900/20 to-green-800/10 backdrop-blur-xl rounded-2xl border border-green-700/50 p-8 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-green-500/10 rounded-full blur-3xl" />
        
        <div className="relative flex items-center gap-4">
          <div className="flex-shrink-0">
            <div className="relative">
              <div className="absolute inset-0 bg-green-400/30 rounded-2xl blur-xl animate-pulse" />
              <div className="relative p-4 bg-green-500/20 rounded-2xl">
                <CheckCircle className="w-12 h-12 text-green-400" />
              </div>
            </div>
          </div>
          <div className="flex-1">
            <h3 className="text-2xl font-bold text-green-400 mb-2">Security Check Passed! </h3>
            <p className="text-green-300/80 leading-relaxed">
              No security issues detected in your infrastructure. All resources follow security best practices.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="px-3 py-1 bg-green-500/20 border border-green-500/30 rounded-lg text-green-300 text-xs font-semibold">
                ✓ Encryption Enabled
              </span>
              <span className="px-3 py-1 bg-green-500/20 border border-green-500/30 rounded-lg text-green-300 text-xs font-semibold">
                ✓ Network Security
              </span>
              <span className="px-3 py-1 bg-green-500/20 border border-green-500/30 rounded-lg text-green-300 text-xs font-semibold">
                ✓ Access Control
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const highSeverity = issues.filter(i => i.severity === 'high').length;
  const mediumSeverity = issues.filter(i => i.severity === 'medium').length;
  const lowSeverity = issues.filter(i => i.severity === 'low').length;

  const filteredIssues = filterSeverity === 'all' 
    ? issues 
    : issues.filter(i => i.severity === filterSeverity);

  return (
    <div className="mt-6 bg-gradient-to-br from-slate-800/90 to-slate-900/90 backdrop-blur-xl rounded-2xl border border-slate-700/50 p-6 shadow-xl">
      {/* Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-6">
        <div className="flex items-center gap-4">
          <div className="relative">
            <div className="absolute inset-0 bg-yellow-400/30 rounded-2xl blur-xl animate-pulse" />
            <div className="relative p-3 bg-yellow-500/20 rounded-2xl">
              <ShieldAlert className="w-8 h-8 text-yellow-400" />
            </div>
          </div>
          <div>
            <h2 className="text-2xl font-bold flex items-center gap-2">
              <span className="bg-gradient-to-r from-yellow-400 to-orange-400 bg-clip-text text-transparent">
                Security & Compliance
              </span>
            </h2>
            <p className="text-slate-400 text-sm mt-1">
              Found {issues.length} issue{issues.length !== 1 ? 's' : ''} requiring attention
            </p>
          </div>
        </div>

        {/* Auto-Fix Button */}
        <button
          onClick={handleAutoFix}
          disabled={fixing}
          className="relative group overflow-hidden bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 disabled:from-slate-700 disabled:to-slate-800 px-6 py-3 rounded-xl font-bold transition-all flex items-center gap-3 shadow-lg hover:shadow-green-500/25 hover:scale-105 disabled:scale-100 disabled:cursor-not-allowed"
        >
          {/* Shimmer Effect */}
          {!fixing && (
            <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
          )}
          
          {fixing ? (
            <>
              <Loader className="w-5 h-5 animate-spin" />
              <span>Fixing Issues...</span>
            </>
          ) : (
            <>
              <Wrench className="w-5 h-5 group-hover:rotate-12 transition-transform" />
              <span>Fix All Issues</span>
              <Zap className="w-4 h-4" />
            </>
          )}
        </button>
      </div>

      {/* Filter Buttons */}
      <div className="flex flex-wrap gap-2 mb-6">
        <button
          onClick={() => setFilterSeverity('all')}
          className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
            filterSeverity === 'all'
              ? 'bg-slate-600 text-white'
              : 'bg-slate-700/50 text-slate-400 hover:bg-slate-700'
          }`}
        >
          All ({issues.length})
        </button>
        {highSeverity > 0 && (
          <button
            onClick={() => setFilterSeverity('high')}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
              filterSeverity === 'high'
                ? 'bg-red-500 text-white'
                : 'bg-red-500/20 border border-red-500/50 text-red-400 hover:bg-red-500/30'
            }`}
          >
            High ({highSeverity})
          </button>
        )}
        {mediumSeverity > 0 && (
          <button
            onClick={() => setFilterSeverity('medium')}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
              filterSeverity === 'medium'
                ? 'bg-yellow-500 text-white'
                : 'bg-yellow-500/20 border border-yellow-500/50 text-yellow-400 hover:bg-yellow-500/30'
            }`}
          >
            Medium ({mediumSeverity})
          </button>
        )}
        {lowSeverity > 0 && (
          <button
            onClick={() => setFilterSeverity('low')}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
              filterSeverity === 'low'
                ? 'bg-blue-500 text-white'
                : 'bg-blue-500/20 border border-blue-500/50 text-blue-400 hover:bg-blue-500/30'
            }`}
          >
            Low ({lowSeverity})
          </button>
        )}
      </div>
      
      {/* Issues List */}
      <div className="space-y-3">
        {filteredIssues.map((issue, idx) => {
          const severity = SEVERITY_LEVELS[issue.severity] || SEVERITY_LEVELS.low;
          const SeverityIcon = 
            issue.severity === 'high' ? AlertTriangle :
            issue.severity === 'medium' ? Info :
            Lock;
          const isExpanded = expandedIssues.has(idx);
          const isFixed = fixedIssues.has(idx);
          
          return (
            <div
              key={idx}
              className={`rounded-xl border-l-4 ${severity.borderColor} transition-all hover:scale-[1.01] ${
                isFixed ? 'bg-green-900/20 border-green-500' : severity.bgColor
              }`}
            >
              {/* Issue Header */}
              <button
                onClick={() => toggleIssue(idx)}
                className="w-full p-5 flex items-center justify-between text-left"
              >
                <div className="flex items-center gap-4 flex-1">
                  <div className={`p-2.5 rounded-xl ${isFixed ? 'bg-green-500/20' : severity.bgColor}`}>
                    {isFixed ? (
                      <CheckCircle className="w-6 h-6 text-green-400" />
                    ) : (
                      <SeverityIcon className={`w-6 h-6 ${severity.textColor}`} />
                    )}
                  </div>
                  
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-1">
                      <span className="font-bold text-lg text-white">{issue.resource}</span>
                      {isFixed ? (
                        <span className="text-xs px-3 py-1 rounded-full bg-green-500 text-white font-bold uppercase tracking-wide">
                          FIXED ✓
                        </span>
                      ) : (
                        <span className={`text-xs px-3 py-1 rounded-full ${severity.badgeColor} text-white font-bold uppercase tracking-wide`}>
                          {issue.severity}
                        </span>
                      )}
                    </div>
                    <p className="text-slate-400 text-sm line-clamp-1">
                      {isFixed ? 'Security issue has been automatically resolved' : issue.issue}
                    </p>
                  </div>
                </div>
                
                <div className={`transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}>
                  <ChevronDown className="w-5 h-5 text-slate-400" />
                </div>
              </button>

              {/* Expandable Content */}
              {isExpanded && (
                <div className="px-5 pb-5 space-y-3 animate-in fade-in slide-in-from-top-2 duration-200">
                  <div className="pl-14">
                    {isFixed ? (
                      <div className="bg-green-900/30 p-4 rounded-xl border border-green-500/50">
                        <div className="flex items-start gap-2">
                          <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                          <div>
                            <p className="text-sm font-semibold text-green-400 mb-1">Issue Resolved</p>
                            <p className="text-sm text-slate-300 leading-relaxed">
                              This security issue has been automatically fixed. The infrastructure and Terraform code have been updated to comply with security best practices.
                            </p>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-700/50">
                        <div className="flex items-start gap-2 mb-3">
                          <AlertTriangle className="w-4 h-4 text-yellow-400 flex-shrink-0 mt-0.5" />
                          <div>
                            <p className="text-sm font-semibold text-slate-200 mb-1">Issue Details</p>
                            <p className="text-sm text-slate-300 leading-relaxed">
                              {issue.issue}
                            </p>
                          </div>
                        </div>
                        
                        <div className="border-t border-slate-700/50 pt-3 mt-3">
                          <div className="flex items-start gap-2">
                            <Wrench className="w-4 h-4 text-blue-400 flex-shrink-0 mt-0.5" />
                            <div>
                              <p className="text-sm font-semibold text-blue-400 mb-1">Auto-Fix Available</p>
                              <p className="text-sm text-slate-300 leading-relaxed">
                                {issue.recommendation}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Impact Level */}
                    <div className="mt-3 flex items-center gap-2 text-xs text-slate-400">
                      <Shield className="w-3.5 h-3.5" />
                      <span>
                        Security Impact: <span className={`font-semibold ${isFixed ? 'text-green-400' : severity.textColor}`}>
                          {isFixed ? 'Resolved' : issue.severity === 'high' ? 'Critical' : issue.severity === 'medium' ? 'Moderate' : 'Low'}
                        </span>
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Compliance Footer */}
      <div className="mt-6 pt-6 border-t border-slate-700/50">
        <div className="flex items-start gap-3 text-sm">
          <div className="flex-shrink-0 p-2 bg-blue-500/20 rounded-lg">
            <Info className="w-5 h-5 text-blue-400" />
          </div>
          <div>
            <p className="text-slate-300 font-semibold mb-1">Compliance Standards</p>
            <p className="text-slate-400 leading-relaxed">
              Auto-fix applies security configurations that help ensure compliance with industry standards including 
              <span className="text-blue-400 font-semibold"> ISO 27001</span>,
              <span className="text-blue-400 font-semibold"> GDPR</span>, 
              <span className="text-blue-400 font-semibold"> HIPAA</span>, and
              <span className="text-blue-400 font-semibold"> SOC 2</span>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default SecurityPanel;