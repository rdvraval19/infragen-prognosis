import React, { useState } from 'react';
import Header from '../components/Header';
import TextInput from '../components/TextInput';
import DiagramCanvas from '../components/DiagramCanvas';
import TerraformCodePanel from '../components/TerraformCodePanel';
import SecurityPanel from '../components/SecurityPanel';
import { parseInfrastructure, updateInfrastructure } from '../services/api';
import { Rocket, Shield, FileCode, Network } from 'lucide-react';

function Dashboard() {
  const [textInput, setTextInput] = useState('');
  const [infrastructure, setInfrastructure] = useState(null);
  const [terraformCode, setTerraformCode] = useState('');
  const [securityIssues, setSecurityIssues] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGenerate = async () => {
    if (!textInput.trim()) {
      setError('Please enter a description of your infrastructure');
      return;
    }

    setLoading(true);
    setError('');

    const result = await parseInfrastructure(textInput);

    if (result.success) {
      setInfrastructure(result.data.infrastructure);
      setTerraformCode(result.data.terraform);
      setSecurityIssues(result.data.security_issues || []);
    } else {
      setError(result.error);
    }

    setLoading(false);
  };

  const handleReset = () => {
    setTextInput('');
    setInfrastructure(null);
    setTerraformCode('');
    setSecurityIssues([]);
    setError('');
  };

  const handleDiagramUpdate = async (updatedInfra) => {
    setInfrastructure(updatedInfra);

    const result = await updateInfrastructure(updatedInfra);

    if (result.success) {
      setTerraformCode(result.data.terraform);
      setSecurityIssues(result.data.security_issues || []);
    }
  };

  // NEW: Handle auto-fix from security panel
  const handleAutoFix = async (fixedInfra) => {
    // Update the infrastructure with fixed values
    setInfrastructure(fixedInfra);

    // Send to backend to regenerate Terraform code with fixes
    const result = await updateInfrastructure(fixedInfra);

    if (result.success) {
      setTerraformCode(result.data.terraform);
      // Security issues should now be empty or reduced
      setSecurityIssues(result.data.security_issues || []);
    }

    return result;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white relative overflow-hidden">
      {/* Animated Background */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }} />
        <div className="absolute top-1/2 left-1/2 w-96 h-96 bg-pink-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '4s' }} />
      </div>

      {/* Content */}
      <div className="relative container mx-auto px-4 sm:px-6 lg:px-8 py-6 max-w-7xl">
        <Header />

        <TextInput
          value={textInput}
          onChange={setTextInput}
          onGenerate={handleGenerate}
          onReset={handleReset}
          loading={loading}
          error={error}
        />

        {infrastructure && (
          <>
            {/* Main Content Grid */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-6">
              {/* Diagram Section */}
              <div className="bg-slate-800/50 backdrop-blur-xl rounded-2xl border border-slate-700/50 p-6 shadow-xl">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-bold flex items-center gap-3">
                    <div className="p-2 bg-purple-500/20 rounded-xl">
                      <Network className="w-5 h-5 text-purple-400" />
                    </div>
                    <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                      Architecture Diagram
                    </span>
                  </h2>
                  <div className="px-3 py-1.5 bg-green-500/20 border border-green-500/30 rounded-lg text-green-400 text-xs font-semibold">
                    Live Preview
                  </div>
                </div>
                <DiagramCanvas
                  infrastructure={infrastructure}
                  onUpdate={handleDiagramUpdate}
                />
              </div>

              {/* Terraform Code Section */}
              <TerraformCodePanel code={terraformCode} />
            </div>

            {/* Security Panel */}
            <SecurityPanel 
              issues={securityIssues} 
              infrastructure={infrastructure}
              onAutoFix={handleAutoFix}
            />
          </>
        )}

        {/* Empty State */}
        {!infrastructure && !loading && (
          <div className="relative bg-slate-800/30 backdrop-blur-xl rounded-2xl border-2 border-dashed border-slate-600/50 p-12 text-center overflow-hidden shadow-xl">
            {/* Decorative Elements */}
            <div className="absolute top-0 left-0 w-32 h-32 bg-blue-500/10 rounded-full blur-2xl" />
            <div className="absolute bottom-0 right-0 w-32 h-32 bg-purple-500/10 rounded-full blur-2xl" />
            
            <div className="relative">
              <div className="inline-block mb-6">
                <div className="relative">
                  <div className="absolute inset-0 bg-blue-500/20 rounded-full blur-2xl animate-pulse" />
                  <Rocket className="relative w-20 h-20 text-blue-400" />
                </div>
              </div>
              
              <h3 className="text-3xl font-bold mb-3 bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                Ready to Build Your Infrastructure!
              </h3>
              <p className="text-slate-400 text-lg mb-8 max-w-2xl mx-auto">
                Describe your cloud infrastructure above and let AI generate a complete architecture with Terraform code
              </p>
              
              {/* Feature Highlights */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-3xl mx-auto">
                <div className="bg-slate-800/50 backdrop-blur rounded-xl p-6 border border-slate-700/50 hover:border-blue-500/50 transition-all hover:scale-105">
                  <div className="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center mx-auto mb-3">
                    <Network className="w-6 h-6 text-blue-400" />
                  </div>
                  <h4 className="font-semibold text-white mb-2">Visual Design</h4>
                  <p className="text-sm text-slate-400">Interactive architecture diagrams with drag-and-drop editing</p>
                </div>
                
                <div className="bg-slate-800/50 backdrop-blur rounded-xl p-6 border border-slate-700/50 hover:border-green-500/50 transition-all hover:scale-105">
                  <div className="w-12 h-12 bg-green-500/20 rounded-xl flex items-center justify-center mx-auto mb-3">
                    <FileCode className="w-6 h-6 text-green-400" />
                  </div>
                  <h4 className="font-semibold text-white mb-2">Terraform Code</h4>
                  <p className="text-sm text-slate-400">Production-ready Infrastructure as Code generated instantly</p>
                </div>
                
                <div className="bg-slate-800/50 backdrop-blur rounded-xl p-6 border border-slate-700/50 hover:border-yellow-500/50 transition-all hover:scale-105">
                  <div className="w-12 h-12 bg-yellow-500/20 rounded-xl flex items-center justify-center mx-auto mb-3">
                    <Shield className="w-6 h-6 text-yellow-400" />
                  </div>
                  <h4 className="font-semibold text-white mb-2">Auto-Fix Security</h4>
                  <p className="text-sm text-slate-400">One-click security fixes and compliance recommendations</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

    </div>
  );
}

export default Dashboard;