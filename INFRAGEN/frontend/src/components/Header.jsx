import React from 'react';
import { Cloud, Sparkles, Zap } from 'lucide-react';

function Header() {
  return (
    <div className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-blue-900/20 to-purple-900/20 rounded-2xl p-8 mb-8 border border-slate-700/50 shadow-2xl">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 opacity-30">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
      </div>
      
      {/* Grid Pattern */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:50px_50px]" />
      
      <div className="relative">
        {/* Main Header Content */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            {/* Icon with Glow Effect */}
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl blur-xl opacity-50 animate-pulse" />
              <div className="relative p-4 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl shadow-lg">
                <Cloud className="w-10 h-10 text-white" />
              </div>
            </div>
            
            <div>
              <h1 className="text-4xl sm:text-5xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent mb-2">
                INFRAGEN
              </h1>
              <p className="text-slate-400 text-base sm:text-lg">
                Design, visualize, and generate{' '}
                <span className="text-green-400 font-semibold">Terraform code</span> with AI
              </p>
            </div>
          </div>
          
          {/* Feature Badges */}
          <div className="flex flex-wrap gap-2 justify-center md:justify-end">

          </div>
        </div>
        
        {/* Subtitle Bar */}
        <div className="mt-6 pt-6 border-t border-slate-700/50">
          <div className="flex flex-wrap items-center justify-center gap-4 text-sm text-slate-400">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
              <span>Infrastructure as Code</span>
            </div>
            <span className="hidden sm:inline text-slate-600">•</span>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse" style={{ animationDelay: '0.5s' }} />
              <span>Visual Architecture Design</span>
            </div>
            <span className="hidden sm:inline text-slate-600">•</span>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-purple-400 rounded-full animate-pulse" style={{ animationDelay: '1s' }} />
              <span>Security Best Practices</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Header;