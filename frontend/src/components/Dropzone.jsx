import React, { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { UploadCloud, FileSpreadsheet, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Dropzone = ({
  onFileSelect,
  loading = false,
  error = null,
  validationErrors = []
}) => {
  const onDrop = useCallback((acceptedFiles) => {
    if (acceptedFiles.length > 0 && !loading) {
      onFileSelect(acceptedFiles[0]);
    }
  }, [onFileSelect, loading]);

  const { getRootProps, getInputProps, isDragActive, rejectedFiles } = useDropzone({
    onDrop,
    accept: {
      'text/csv': ['.csv']
    },
    multiple: false,
    disabled: loading
  });

  return (
    <div className="w-full">
      <div
        {...getRootProps()}
        className={`w-full h-64 border-2 border-dashed rounded-xl flex flex-col items-center justify-center cursor-pointer transition-all duration-300 p-6 text-center ${
          isDragActive 
            ? 'border-accent-cyan bg-cyan-500/5' 
            : loading 
              ? 'border-gray-800 bg-gray-900/10 cursor-not-allowed'
              : error
                ? 'border-red-500/40 bg-red-500/5 hover:border-red-500/60'
                : 'border-gray-700 hover:border-gray-500 bg-card/40'
        }`}
      >
        <input {...getInputProps()} />
        
        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center"
            >
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-accent-cyan mb-4"></div>
              <p className="text-gray-300 font-medium">Validating infrastructure dataset...</p>
            </motion.div>
          ) : (
            <motion.div
              key="default"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center"
            >
              <div className="p-4 rounded-full bg-slate-900/80 mb-4 border border-gray-800 shadow-premium">
                <UploadCloud className={`h-8 w-8 ${isDragActive ? 'text-accent-cyan animate-bounce' : 'text-gray-400'}`} />
              </div>
              <h3 className="text-gray-200 text-lg font-semibold mb-1">
                {isDragActive ? 'Drop your CSV here' : 'Upload Infrastructure Data'}
              </h3>
              <p className="text-gray-400 text-sm mb-4">
                Drag and drop your infrastructure CSV, or click to browse
              </p>
              <div className="flex items-center space-x-2 text-xs text-text-muted">
                <FileSpreadsheet className="h-4 w-4" />
                <span>Supports standard .csv format</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Validation / General errors panel */}
      <AnimatePresence>
        {(error || validationErrors.length > 0) && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mt-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-start space-x-3"
          >
            <AlertCircle className="h-5 w-5 text-red-400 mt-0.5 flex-shrink-0" />
            <div className="flex-1 text-sm text-red-300">
              <h4 className="font-semibold mb-1">Dataset Verification Failed</h4>
              {error && <p className="mb-2">{error}</p>}
              {validationErrors.length > 0 && (
                <ul className="list-disc pl-4 space-y-1 text-xs">
                  {validationErrors.map((err, i) => (
                    <li key={i}>{err}</li>
                  ))}
                </ul>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Dropzone;
