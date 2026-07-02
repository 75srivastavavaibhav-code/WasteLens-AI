import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, Loader2, AlertCircle } from 'lucide-react';
import { useAnalysis } from '../hooks/useAnalysis';

const PIPELINE_STEPS = [
  'Reading Infrastructure...',
  'Validating Dataset...',
  'Analyzing Resource Health...',
  'Finding Hidden Waste...',
  'Calculating Waste Scores...',
  'Estimating Savings...',
  'Generating Recommendations...',
  'Preparing Dashboard...',
  'Generating Executive Summary...'
];

const AnalyzingPage = () => {
  const { runAnalysis, error, resetAnalysis } = useAnalysis();
  const [currentStepIdx, setCurrentStepIdx] = useState(0);
  const [completedSteps, setCompletedSteps] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    let stepTimer;

    const startProcessing = async () => {
      // Trigger the actual API analysis
      const success = await runAnalysis();
      if (!success) {
        return;
      }

      // Simulate steps progressing visually
      const runStep = (idx) => {
        if (idx < PIPELINE_STEPS.length) {
          stepTimer = setTimeout(() => {
            if (!active) return;
            setCompletedSteps((prev) => [...prev, PIPELINE_STEPS[idx]]);
            setCurrentStepIdx(idx + 1);
            runStep(idx + 1);
          }, 650);
        } else {
          // Finished all steps, go to dashboard
          setTimeout(() => {
            if (active) navigate('/dashboard');
          }, 300);
        }
      };

      runStep(0);
    };

    startProcessing();

    return () => {
      active = false;
      clearTimeout(stepTimer);
    };
  }, [runAnalysis, navigate]);

  return (
    <div className="max-w-xl mx-auto py-20 flex flex-col items-center justify-center min-h-[60vh] space-y-10">
      <div className="text-center space-y-3">
        <h2 className="text-3xl font-extrabold text-white tracking-tight">Processing Metrics</h2>
        <p className="text-gray-400 text-sm">WasteLens Decision Engine is calculating infrastructure metrics...</p>
      </div>

      <div className="w-full glass-card border border-gray-800 rounded-xl p-8 space-y-6 relative overflow-hidden">
        {/* Animated accent gradient background block */}
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-600 via-cyan-400 to-blue-600 animate-pulse" />

        {error ? (
          // Error State
          <div className="space-y-6 text-center py-4">
            <div className="mx-auto w-12 h-12 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400">
              <AlertCircle className="h-6 w-6" />
            </div>
            <div className="space-y-2">
              <h4 className="text-white font-bold">Analysis Failed</h4>
              <p className="text-gray-400 text-sm">{error}</p>
            </div>
            <button
              onClick={() => {
                resetAnalysis();
                navigate('/upload');
              }}
              className="px-5 py-2.5 bg-gray-800 hover:bg-gray-700 text-gray-200 text-sm font-semibold rounded-lg transition-colors"
            >
              Back to Upload
            </button>
          </div>
        ) : (
          // Progress Steps
          <div className="space-y-4">
            {PIPELINE_STEPS.map((step, idx) => {
              const isCompleted = completedSteps.includes(step);
              const isCurrent = currentStepIdx === idx;
              
              return (
                <div 
                  key={idx} 
                  className={`flex items-center justify-between text-sm transition-all duration-300 ${
                    isCompleted 
                      ? 'text-green-400' 
                      : isCurrent 
                        ? 'text-accent-cyan font-semibold scale-[1.01]' 
                        : 'text-gray-500'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    {isCompleted ? (
                      <CheckCircle2 className="h-5 w-5 text-green-400 flex-shrink-0" />
                    ) : isCurrent ? (
                      <Loader2 className="h-5 w-5 text-accent-cyan animate-spin flex-shrink-0" />
                    ) : (
                      <div className="h-5 w-5 rounded-full border border-gray-800 flex items-center justify-center text-xs flex-shrink-0 font-medium">
                        {idx + 1}
                      </div>
                    )}
                    <span>{step}</span>
                  </div>
                  
                  {isCompleted && (
                    <span className="text-xs bg-green-500/10 text-green-400 border border-green-500/15 px-2 py-0.5 rounded">
                      Done
                    </span>
                  )}
                  {isCurrent && (
                    <span className="text-xs bg-cyan-500/10 text-accent-cyan border border-cyan-500/15 px-2 py-0.5 rounded animate-pulse">
                      Running
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Visual Loader Overlay */}
      {!error && (
        <div className="w-full bg-slate-950/80 h-2 rounded-full overflow-hidden border border-gray-900">
          <motion.div 
            initial={{ width: '0%' }}
            animate={{ width: `${(currentStepIdx / PIPELINE_STEPS.length) * 100}%` }}
            transition={{ duration: 0.3 }}
            className="h-full bg-gradient-to-r from-blue-600 to-cyan-400 rounded-full"
          />
        </div>
      )}
    </div>
  );
};

export default AnalyzingPage;
