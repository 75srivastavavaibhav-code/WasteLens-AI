import React from 'react';

const WasteScoreBadge = ({ score }) => {
  const getScoreColors = (val) => {
    if (val >= 85) return 'bg-red-500/10 text-red-400 border-red-500/30';
    if (val >= 60) return 'bg-orange-500/10 text-orange-400 border-orange-500/30';
    if (val >= 40) return 'bg-yellow-500/10 text-yellow-400 border-yellow-500/30';
    return 'bg-green-500/10 text-green-400 border-green-500/30';
  };

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getScoreColors(score)}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current mr-1.5 animate-pulse"></span>
      {score}%
    </span>
  );
};

export default WasteScoreBadge;
