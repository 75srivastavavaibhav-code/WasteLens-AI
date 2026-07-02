const BASE_URL = '/api';

export const uploadCSV = async (file) => {
  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch(`${BASE_URL}/upload`, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.detail || 'Failed to upload file');
  }

  return response.json();
};

export const analyzeData = async (resources) => {
  const response = await fetch(`${BASE_URL}/analyze`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(resources),
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.detail || 'Failed to run analysis');
  }

  return response.json();
};

export const downloadReport = async (analysisResult) => {
  const response = await fetch(`${BASE_URL}/report`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(analysisResult),
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.detail || 'Failed to generate report');
  }

  const blob = await response.blob();
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'wastelens_ai_report.pdf';
  document.body.appendChild(a);
  a.click();
  window.URL.revokeObjectURL(url);
  document.body.removeChild(a);
};

export const fetchDemoCSV = async () => {
  const response = await fetch(`${BASE_URL}/demo`);
  if (!response.ok) {
    throw new Error('Failed to load demo CSV');
  }
  return response.json();
};
