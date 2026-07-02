import React, { createContext, useContext, useState, useCallback } from 'react';
import * as api from '../services/api';

const AnalysisContext = createContext(null);

export const AnalysisProvider = ({ children }) => {
  const [uploadedData, setUploadedData] = useState(null);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [validationErrors, setValidationErrors] = useState([]);

  const uploadFile = useCallback(async (file) => {
    setLoading(true);
    setError(null);
    setValidationErrors([]);
    try {
      const res = await api.uploadCSV(file);
      if (res.success) {
        setUploadedData(res.data);
        return true;
      } else {
        setValidationErrors(res.errors || []);
        setError('CSV dataset validation failed.');
        return false;
      }
    } catch (err) {
      setError(err.message || 'Failed to upload CSV');
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  const loadDemoData = useCallback(async () => {
    setLoading(true);
    setError(null);
    setValidationErrors([]);
    try {
      const res = await api.fetchDemoCSV();
      if (res.success) {
        // We will mock file upload parsing
        // We can just parse the CSV string using client-side parsing or upload it as a virtual file.
        // Uploading it as a virtual file is cleaner as it goes through the backend validation pipeline!
        const blob = new Blob([res.csv_content], { type: 'text/csv' });
        const virtualFile = new File([blob], 'sample_infrastructure.csv', { type: 'text/csv' });
        return await uploadFile(virtualFile);
      }
      return false;
    } catch (err) {
      setError(err.message || 'Failed to fetch demo data');
      return false;
    } finally {
      setLoading(false);
    }
  }, [uploadFile]);

  const runAnalysis = useCallback(async () => {
    if (!uploadedData) return false;
    setLoading(true);
    setError(null);
    try {
      const result = await api.analyzeData(uploadedData);
      setAnalysisResult(result);
      return true;
    } catch (err) {
      setError(err.message || 'Failed to run WasteLens Decision Engine');
      return false;
    } finally {
      setLoading(false);
    }
  }, [uploadedData]);

  const getReport = useCallback(async () => {
    if (!analysisResult) return;
    try {
      await api.downloadReport(analysisResult);
    } catch (err) {
      setError('Failed to download PDF report.');
    }
  }, [analysisResult]);

  const resetAnalysis = useCallback(() => {
    setUploadedData(null);
    setAnalysisResult(null);
    setError(null);
    setValidationErrors([]);
  }, []);

  return (
    <AnalysisContext.Provider
      value={{
        uploadedData,
        analysisResult,
        loading,
        error,
        validationErrors,
        uploadFile,
        loadDemoData,
        runAnalysis,
        getReport,
        resetAnalysis,
      }}
    >
      {children}
    </AnalysisContext.Provider>
  );
};

export const useAnalysis = () => {
  const context = useContext(AnalysisContext);
  if (!context) {
    throw new Error('useAnalysis must be used within an AnalysisProvider');
  }
  return context;
};
