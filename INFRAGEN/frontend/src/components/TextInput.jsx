import React, { useState } from 'react';
import { Zap, RotateCcw, Loader, Sparkles, ChevronDown, ChevronUp, AlertCircle, Lightbulb } from 'lucide-react';
import { SAMPLE_INPUTS } from '../utils/constants';

function TextInput({ 
  value, 
  onChange, 
  onGenerate, 
  onReset, 
  loading, 
  error 
}) {
  const [showSamples, setShowSamples] = useState(false);
  const charCount = value.length;
  const wordCount = value.trim().split(/\s+/).filter(Boolean).length;
  
  const handleSampleClick = (sample) => {
    onChange(sample);
    setShowSamples(false);
  };

  return (
    <div className="bg-gradient-to-br from-slate-800/90 to-slate-900/90 backdrop-blur rounded-2xl border border-slate-700/50 p-6 mb-6 shadow-xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold flex items-center gap-3">
          <div className="p-2.5 bg-yellow-500/20 rounded-xl">
            <Sparkles className="w-5 h-5 text-yellow-400" />
          </div>
          <span className="bg-gradient-to-r from-yellow-400 to-orange-400 bg-clip-text text-transparent">
            Describe Your Infrastructure
          </span>
        </h2>
        <button
          onClick={() => setShowSamples(!showSamples)}
          className="flex items-center gap-2 px-4 py-2 bg-slate-700/50 hover:bg-slate-700 rounded-xl transition-all hover:scale-105 text-sm font-semibold"
        >
          <Lightbulb className="w-4 h-4 text-yellow-400" />
          Examples 
          {showSamples ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
      </div>
      
      {/* Sample Inputs - Collapsible */}
      {showSamples && (
        <div className="mb-4 space-y-2 animate-in fade-in slide-in-from-top-2 duration-300">
          {SAMPLE_INPUTS.map((sample, idx) => (
            <button
              key={idx}
              onClick={() => handleSampleClick(sample)}
              className="w-full p-4 bg-slate-700/30 hover:bg-slate-700/50 border border-slate-600/50 rounded-xl text-left transition-all hover:scale-[1.02] hover:border-blue-500/50 group"
            >
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-8 h-8 bg-blue-500/20 rounded-lg flex items-center justify-center text-blue-400 font-bold text-sm group-hover:bg-blue-500/30 transition">
                  {idx + 1}
                </div>
                <div className="flex-1">
                  <p className="text-slate-300 text-sm group-hover:text-white transition leading-relaxed">
                    {sample}
                  </p>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Textarea with Enhanced Styling */}
      <div className="relative mb-4">
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Example: Create a VPC with public EC2 instance and private encrypted RDS database

Be specific about:
• Network configuration (VPC, subnets, CIDR blocks)
• Compute resources (EC2 instances, sizes, AMIs)
• Databases (RDS, encryption, backup requirements)
• Load balancers, security groups, and access control"
          className="w-full h-44 bg-slate-900/70 border-2 border-slate-600/50 rounded-xl p-4 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 resize-none font-mono text-sm leading-relaxed transition-all"
        />
        
        {/* Character/Word Counter */}
        <div className="absolute bottom-3 right-3 flex gap-3 text-xs">
          <span className={`px-2 py-1 rounded-lg backdrop-blur ${
            charCount > 500 ? 'bg-orange-500/20 text-orange-400' : 'bg-slate-700/70 text-slate-400'
          }`}>
            {charCount} chars
          </span>
          <span className="px-2 py-1 bg-slate-700/70 text-slate-400 rounded-lg backdrop-blur">
            {wordCount} words
          </span>
        </div>
      </div>

      {/* Error Message with Better Styling */}
      {error && (
        <div className="mb-4 p-4 bg-red-900/30 border border-red-500/50 rounded-xl text-red-300 text-sm flex items-start gap-3 animate-in fade-in slide-in-from-top-1 duration-200">
          <div className="flex-shrink-0 p-1.5 bg-red-500/20 rounded-lg">
            <AlertCircle className="w-5 h-5 text-red-400" />
          </div>
          <div className="flex-1">
            <div className="font-semibold mb-1">Generation Error</div>
            <div className="text-red-300/80">{error}</div>
          </div>
        </div>
      )}

      {/* Action Buttons with Better Visual Hierarchy */}
      <div className="flex gap-3">
        <button
          onClick={onGenerate}
          disabled={loading || !value.trim()}
          className="relative flex-1 group overflow-hidden bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 disabled:from-slate-700 disabled:to-slate-800 disabled:cursor-not-allowed px-6 py-4 rounded-xl font-bold transition-all flex items-center justify-center gap-3 shadow-lg hover:shadow-blue-500/25 hover:scale-[1.02] disabled:scale-100 disabled:opacity-50"
        >
          {/* Shimmer Effect */}
          {!loading && !(!value.trim()) && (
            <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/10 to-transparent" />
          )}
          
          {loading ? (
            <>
              <Loader className="w-5 h-5 animate-spin" />
              <span>Generating Architecture...</span>
            </>
          ) : (
            <>
              <Zap className="w-5 h-5 group-hover:scale-110 transition-transform" />
              <span>Generate Architecture</span>
            </>
          )}
        </button>
        
        <button
          onClick={onReset}
          disabled={loading}
          className="bg-slate-700/50 hover:bg-slate-700 disabled:bg-slate-800 disabled:cursor-not-allowed px-6 py-4 rounded-xl transition-all hover:scale-105 disabled:scale-100 disabled:opacity-50 group"
          title="Reset All"
        >
          <RotateCcw className="w-5 h-5 group-hover:rotate-180 transition-transform duration-500" />
        </button>
      </div>

      {/* Helper Text */}
      <div className="mt-4 pt-4 border-t border-slate-700/50">
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Tip: Be detailed and specific for better results. Include instance types, encryption requirements, and network configurations.</span>
        </div>
      </div>
    </div>
  );
}

export default TextInput;