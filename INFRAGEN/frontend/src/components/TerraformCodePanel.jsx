import React, { useState } from 'react';
import { Copy, Check, Download, FileCode, Eye, EyeOff, Maximize2, Minimize2 } from 'lucide-react';

function TerraformCodePanel({ code }) {
  const [copied, setCopied] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [lineNumbers, setLineNumbers] = useState(true);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([code], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'main.tf';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const lineCount = code ? code.split('\n').length : 0;
  const codeSize = code ? (new Blob([code]).size / 1024).toFixed(2) : 0;

  // Split code into lines for line numbering
  const codeLines = code ? code.split('\n') : [];

  return (
    <div className="bg-gradient-to-br from-slate-800/90 to-slate-900/90 backdrop-blur rounded-2xl border border-slate-700/50 p-6 shadow-xl">
      {/* Header */}
      <div className="flex justify-between items-center mb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-green-500/20 rounded-xl">
            <FileCode className="w-6 h-6 text-green-400" />
          </div>
          <div>
            <h2 className="text-xl font-bold bg-gradient-to-r from-green-400 to-emerald-400 bg-clip-text text-transparent">
              Terraform Code
            </h2>
            <div className="flex items-center gap-3 text-xs text-slate-400 mt-1">
              <span className="flex items-center gap-1">
                <div className="w-1.5 h-1.5 bg-green-400 rounded-full" />
                {lineCount} lines
              </span>
              <span>•</span>
              <span>{codeSize} KB</span>
              <span>•</span>
              <span className="px-2 py-0.5 bg-green-500/20 border border-green-500/30 rounded text-green-400 font-semibold">
                HCL
              </span>
            </div>
          </div>
        </div>
        
        {/* Action Buttons */}
        <div className="flex gap-2">
          <button
            onClick={() => setLineNumbers(!lineNumbers)}
            className="flex items-center gap-2 bg-slate-700/50 hover:bg-slate-700 px-3 py-2 rounded-xl text-sm transition-all hover:scale-105 group"
            title={lineNumbers ? 'Hide line numbers' : 'Show line numbers'}
          >
            {lineNumbers ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="flex items-center gap-2 bg-slate-700/50 hover:bg-slate-700 px-3 py-2 rounded-xl text-sm transition-all hover:scale-105 group"
            title={isExpanded ? 'Collapse' : 'Expand'}
          >
            {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
          <button
            onClick={handleCopy}
            className="flex items-center gap-2 bg-slate-700/50 hover:bg-slate-700 px-4 py-2 rounded-xl text-sm transition-all hover:scale-105 shadow-lg group"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-green-400" />
                <span className="text-green-400 font-semibold">Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 group-hover:text-blue-400 transition" />
                <span className="group-hover:text-blue-400 transition">Copy</span>
              </>
            )}
          </button>
          <button
            onClick={handleDownload}
            className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 px-4 py-2 rounded-xl text-sm transition-all hover:scale-105 shadow-lg font-semibold"
          >
            <Download className="w-4 h-4" />
            Download
          </button>
        </div>
      </div>
      
      {/* Code Display */}
      <div className="relative">
        <div 
          className={`bg-slate-950 rounded-xl overflow-hidden border-2 border-slate-800 shadow-inner transition-all duration-300 ${
            isExpanded ? 'h-[800px]' : 'h-[600px]'
          }`}
        >
          {code ? (
            <div className="flex h-full">
              {/* Line Numbers */}
              {lineNumbers && (
                <div className="flex-shrink-0 bg-slate-900/50 px-4 py-4 border-r border-slate-800 select-none">
                  <div className="font-mono text-xs text-slate-600 leading-relaxed">
                    {codeLines.map((_, idx) => (
                      <div key={idx} className="text-right hover:text-slate-500 transition">
                        {idx + 1}
                      </div>
                    ))}
                  </div>
                </div>
              )}
              
              {/* Code Content */}
              <div className="flex-1 overflow-auto">
                <pre className="p-4 font-mono text-xs leading-relaxed">
                  <code className="text-green-400">
                    {codeLines.map((line, idx) => (
                      <div 
                        key={idx} 
                        className="hover:bg-slate-800/30 transition-colors px-2 -mx-2 rounded"
                      >
                        {line || ' '}
                      </div>
                    ))}
                  </code>
                </pre>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <FileCode className="w-16 h-16 text-slate-700 mx-auto mb-4 opacity-50" />
                <p className="text-slate-500 text-sm font-mono">
                  # No code generated yet...
                  <br />
                  # Generate architecture to see Terraform code
                </p>
              </div>
            </div>
          )}
        </div>
        
        {/* Status Bar */}
        {code && (
          <div className="absolute bottom-0 left-0 right-0 bg-slate-900/80 backdrop-blur border-t border-slate-800 px-4 py-2 flex items-center justify-between text-xs">
            <div className="flex items-center gap-4 text-slate-400">
              <span className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                Ready to deploy
              </span>
              <span>UTF-8</span>
              <span>Terraform HCL</span>
            </div>
            <div className="flex items-center gap-2 text-slate-500">
              <span>Ln {lineCount}</span>
              <span>•</span>
              <span>Col 1</span>
            </div>
          </div>
        )}
      </div>

      {/* Footer Info */}
      <div className="mt-4 pt-4 border-t border-slate-700/50">
        <div className="flex items-start gap-2 text-xs text-slate-400">
          <FileCode className="w-4 h-4 flex-shrink-0 mt-0.5 text-green-400" />
          <div>
            <p className="mb-1">
              <span className="font-semibold text-slate-300">Ready to deploy:</span> This Terraform configuration is production-ready. 
            </p>
            <p className="text-slate-500">
              Run <code className="px-1.5 py-0.5 bg-slate-800 rounded text-green-400 font-mono">terraform init</code> and <code className="px-1.5 py-0.5 bg-slate-800 rounded text-green-400 font-mono">terraform apply</code> to provision your infrastructure.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default TerraformCodePanel;