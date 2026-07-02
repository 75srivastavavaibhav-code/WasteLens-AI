import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileSpreadsheet, Play, Download, Settings, Trash2 } from 'lucide-react';
import { useAnalysis } from '../hooks/useAnalysis';
import Button from '../components/Button';
import Card from '../components/Card';
import Dropzone from '../components/Dropzone';

const UploadPage = () => {
  const { 
    uploadFile, 
    loadDemoData, 
    uploadedData, 
    loading, 
    error, 
    validationErrors,
    resetAnalysis
  } = useAnalysis();
  const [selectedFile, setSelectedFile] = useState(null);
  const navigate = useNavigate();

  const handleFileSelect = async (file) => {
    setSelectedFile(file);
    const success = await uploadFile(file);
    if (!success) {
      setSelectedFile(null);
    }
  };

  const handleDemoClick = async () => {
    const success = await loadDemoData();
    if (success) {
      setSelectedFile({ name: 'sample_infrastructure.csv', size: 12500 });
    }
  };

  const handleDownloadSample = async () => {
    try {
      const response = await fetch('/api/demo');
      const data = await response.json();
      if (data.success) {
        const blob = new Blob([data.csv_content], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'sample_infrastructure.csv';
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      }
    } catch (err) {
      alert('Failed to download sample CSV.');
    }
  };

  const handleProceed = () => {
    if (uploadedData) {
      navigate('/analyzing');
    }
  };

  const handleClear = () => {
    setSelectedFile(null);
    resetAnalysis();
  };

  return (
    <div className="max-w-3xl mx-auto py-12 space-y-8">
      <div className="text-center space-y-2">
        <h1 className="text-4xl font-extrabold text-white tracking-tight">Upload Infrastructure Config</h1>
        <p className="text-gray-400 text-sm">
          Load your cloud resource usage CSV. WasteLens AI validates and scores your resource footprint.
        </p>
      </div>

      <Card hover={false} className="space-y-6">
        {selectedFile && uploadedData ? (
          // File loaded successfully state
          <div className="border border-green-500/20 bg-green-500/5 rounded-xl p-6 flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-green-500/10 rounded-lg text-green-400">
                <FileSpreadsheet className="h-6 w-6" />
              </div>
              <div>
                <h4 className="text-gray-200 font-semibold text-sm">{selectedFile.name}</h4>
                <p className="text-gray-400 text-xs mt-0.5">
                  Verified successfully &bull; {uploadedData.length} records parsed
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <button
                onClick={handleClear}
                className="p-2 border border-gray-800 hover:border-red-500/30 hover:bg-red-500/5 text-gray-400 hover:text-red-400 rounded-lg transition-all duration-200"
                title="Remove file"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ) : (
          // Uploader Dropzone
          <Dropzone
            onFileSelect={handleFileSelect}
            loading={loading}
            error={error}
            validationErrors={validationErrors}
          />
        )}

        <div className="flex flex-col sm:flex-row items-center justify-between pt-4 border-t border-gray-800 gap-4">
          <div className="flex items-center space-x-2 w-full sm:w-auto">
            <Button
              variant="outline"
              onClick={handleDownloadSample}
              icon={<Download className="h-4 w-4" />}
              className="w-full sm:w-auto"
            >
              Download Sample CSV
            </Button>
            <Button
              variant="secondary"
              onClick={handleDemoClick}
              disabled={loading}
              icon={<Settings className="h-4 w-4" />}
              className="w-full sm:w-auto"
            >
              Generate Demo Dataset
            </Button>
          </div>

          <Button
            variant="accent"
            onClick={handleProceed}
            disabled={!uploadedData || loading}
            icon={<Play className="h-4 w-4" />}
            className="w-full sm:w-auto"
          >
            Run Decision Engine
          </Button>
        </div>
      </Card>

      {/* CSV Schema Help Card */}
      <Card hover={false} className="p-5 space-y-4">
        <h3 className="text-base font-bold text-gray-200">Required CSV Schema Columns</h3>
        <p className="text-xs text-gray-400">
          Ensure your infrastructure CSV matches the following columns. All columns are required for multi-factor analytics:
        </p>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2 text-xs font-mono text-gray-300 bg-slate-900/50 p-4 rounded-lg border border-gray-800">
          <div>resource_id</div>
          <div>resource_name</div>
          <div>resource_type</div>
          <div>owner</div>
          <div>department</div>
          <div>environment</div>
          <div>project_status</div>
          <div>cpu_usage</div>
          <div>ram_usage</div>
          <div>storage_usage</div>
          <div>network_usage</div>
          <div>monthly_cost</div>
          <div>days_idle</div>
          <div>dependency_count</div>
          <div>cloud_provider</div>
        </div>
      </Card>
    </div>
  );
};

export default UploadPage;
