import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Download, 
  DollarSign, 
  Layers, 
  ShieldAlert, 
  Gauge, 
  Search, 
  Filter, 
  ArrowRight,
  TrendingDown,
  Server,
  User,
  Activity,
  Calendar,
  Layers2,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { useAnalysis } from '../hooks/useAnalysis';
import { formatCurrency, formatPercent, getPriorityTheme } from '../utils/formatters';
import Card from '../components/Card';
import Button from '../components/Button';
import WasteScoreBadge from '../components/WasteScoreBadge';
import { WastePieChart, TopWasteBarChart, SavingsLineChart } from '../components/Charts';

const DashboardPage = () => {
  const { analysisResult, getReport, loading } = useAnalysis();
  const navigate = useNavigate();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [providerFilter, setProviderFilter] = useState('ALL');
  const [currentPage, setCurrentPage] = useState(1);
  const [expandedRows, setExpandedRows] = useState({});
  const itemsPerPage = 8;

  // Check if we have results. If not, redirect back to upload page
  React.useEffect(() => {
    if (!analysisResult) {
      navigate('/upload');
    }
  }, [analysisResult, navigate]);

  if (!analysisResult) return null;

  const { resources, summary } = analysisResult;

  // Sorted candidates for the Top 5 list (by waste_score * monthly_cost)
  const topFiveCandidates = useMemo(() => {
    return [...resources]
      .filter(r => r.waste_score >= 25)
      .sort((a, b) => (b.waste_score * b.monthly_cost) - (a.waste_score * a.monthly_cost))
      .slice(0, 5);
  }, [resources]);

  // State to hold the currently inspected resource in the AI panel
  const [selectedResource, setSelectedResource] = useState(
    topFiveCandidates[0] || resources[0]
  );

  // Chart data formatting
  const pieChartData = useMemo(() => {
    const wasteCount = summary.waste_candidates;
    const healthyCount = summary.total_resources - wasteCount;
    return [
      { name: 'Healthy Assets', value: healthyCount },
      { name: 'Waste Candidates', value: wasteCount }
    ];
  }, [summary]);

  const barChartData = useMemo(() => {
    return topFiveCandidates.map(r => ({
      name: r.resource_name.length > 12 ? `${r.resource_name.slice(0, 10)}...` : r.resource_name,
      cost: r.monthly_cost
    }));
  }, [topFiveCandidates]);

  // List of unique resource types and providers for filters
  const resourceTypes = useMemo(() => {
    return ['ALL', ...new Set(resources.map(r => r.resource_type))];
  }, [resources]);

  const cloudProviders = useMemo(() => {
    return ['ALL', ...new Set(resources.map(r => r.cloud_provider))];
  }, [resources]);

  // Filtered and searched resources list
  const filteredResources = useMemo(() => {
    return resources.filter(r => {
      const matchesSearch = 
        r.resource_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.resource_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.owner.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.department.toLowerCase().includes(searchTerm.toLowerCase());
        
      const matchesType = typeFilter === 'ALL' || r.resource_type === typeFilter;
      const matchesProvider = providerFilter === 'ALL' || r.cloud_provider === providerFilter;
      
      return matchesSearch && matchesType && matchesProvider;
    });
  }, [resources, searchTerm, typeFilter, providerFilter]);

  // Paginated resources list
  const paginatedResources = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredResources.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredResources, currentPage]);

  const totalPages = Math.ceil(filteredResources.length / itemsPerPage) || 1;

  // Handle page changes
  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  // Toggle row details
  const toggleRow = (id) => {
    setExpandedRows(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  return (
    <div className="space-y-8 py-6">
      {/* Dashboard Top Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-border pb-6">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">WasteLens Analytics</h1>
          <p className="text-gray-400 text-sm">
            Intelligent multi-factor waste prioritization and right-sizing advisory panel.
          </p>
        </div>
        
        <Button
          variant="accent"
          onClick={getReport}
          disabled={loading}
          icon={<Download className="h-4 w-4" />}
        >
          Download PDF Report
        </Button>
      </div>

      {/* Grid of Executive Summary & KPI metrics */}
      <div className="grid lg:grid-cols-3 gap-8">
        {/* Executive Summary Card */}
        <Card hover={false} className="lg:col-span-2 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <TrendingDown className="h-5 w-5 text-accent-cyan" />
                Executive Summary
              </h2>
              <span className="text-xs bg-cyan-500/10 text-accent-cyan border border-cyan-500/20 px-2 py-0.5 rounded-full font-semibold">
                Decision Engine v1.0
              </span>
            </div>
            
            <p className="text-gray-300 text-sm leading-relaxed">
              {summary.short_summary || (
                <>
                  We analyzed a total of <span className="text-white font-semibold">{summary.total_resources}</span> resources. 
                  Our multi-factor engine flagged <span className="text-red-400 font-semibold">{summary.waste_candidates}</span> waste candidates 
                  with an estimated cost leakage of <span className="text-green-400 font-semibold">{formatCurrency(summary.potential_monthly_savings)}/month</span>. 
                  The highest impact target is <span className="text-white font-semibold">{summary.highest_priority_resource}</span> which accounts for a cost of <span className="text-orange-400 font-semibold">{formatCurrency(summary.highest_priority_cost)}/month</span>.
                </>
              )}
            </p>

            <div className="border-t border-gray-800 pt-4">
              <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Key Insights</h4>
              <ul className="space-y-2 text-xs text-gray-400">
                {summary.key_findings.map((finding, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-accent-cyan mt-0.5">&bull;</span>
                    <span>{finding}</span>
                  </li>
                ))}
                {summary.highest_waste_category && (
                  <li className="flex items-start gap-2">
                    <span className="text-orange-400 mt-0.5">&bull;</span>
                    <span>Highest Waste Category: <span className="text-white font-semibold">{summary.highest_waste_category}</span></span>
                  </li>
                )}
                {summary.highest_risk_resource && (
                  <li className="flex items-start gap-2">
                    <span className="text-red-400 mt-0.5">&bull;</span>
                    <span>Highest Risk Target: <span className="text-white font-semibold">{summary.highest_risk_resource}</span></span>
                  </li>
                )}
              </ul>
            </div>
          </div>
        </Card>

        {/* 4 Grid KPI Cards */}
        <div className="grid grid-cols-2 gap-4">
          <div className="glass-card rounded-xl p-4 flex flex-col justify-between h-[110px]">
            <span className="text-xs font-medium text-gray-400 flex items-center gap-1.5">
              <Layers className="h-3.5 w-3.5 text-blue-500" /> Analyzed Resources
            </span>
            <span className="text-2xl font-bold text-white">{summary.total_resources}</span>
          </div>

          <div className="glass-card rounded-xl p-4 flex flex-col justify-between h-[110px]">
            <span className="text-xs font-medium text-gray-400 flex items-center gap-1.5">
              <ShieldAlert className="h-3.5 w-3.5 text-red-500" /> Waste Candidates
            </span>
            <span className="text-2xl font-bold text-red-400">{summary.waste_candidates}</span>
          </div>

          <div className="glass-card rounded-xl p-4 flex flex-col justify-between h-[110px]">
            <span className="text-xs font-medium text-gray-400 flex items-center gap-1.5">
              <DollarSign className="h-3.5 w-3.5 text-green-500" /> Potential Savings
            </span>
            <div>
              <div className="text-xl font-bold text-green-400">{formatCurrency(summary.potential_monthly_savings)}<span className="text-xs font-normal text-gray-500">/mo</span></div>
              <div className="text-xs text-green-400/80 font-semibold">{formatCurrency(summary.potential_annual_savings)}<span className="text-[10px] font-normal text-gray-400">/yr</span></div>
            </div>
          </div>

          <div className="glass-card rounded-xl p-4 flex flex-col justify-between h-[110px]">
            <span className="text-xs font-medium text-gray-400 flex items-center gap-1.5">
              <Gauge className="h-3.5 w-3.5 text-yellow-500" /> Avg Waste Score
            </span>
            <span className="text-2xl font-bold text-yellow-400">{summary.average_waste_score}%</span>
          </div>
        </div>
      </div>

      {/* Top 5 Candidates and AI Panel Grid */}
      <div className="grid lg:grid-cols-3 gap-8">
        {/* Top 5 candidates panel */}
        <Card hover={false} className="lg:col-span-1 space-y-4">
          <div>
            <h3 className="text-lg font-bold text-white">Top 5 Waste Candidates</h3>
            <p className="text-xs text-gray-400">Sorted by financial waste density.</p>
          </div>
          
          <div className="space-y-3">
            {topFiveCandidates.map((res) => {
              const priorityStyles = getPriorityTheme(res.priority);
              const isSelected = selectedResource.resource_id === res.resource_id;
              
              return (
                <div
                  key={res.resource_id}
                  onClick={() => setSelectedResource(res)}
                  className={`p-3 rounded-lg border cursor-pointer transition-all duration-200 ${
                    isSelected 
                      ? 'border-accent-cyan bg-cyan-500/5' 
                      : 'border-gray-800 bg-slate-900/40 hover:border-gray-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-gray-200 max-w-[130px] truncate">
                      {res.resource_name}
                    </span>
                    <span className={`text-[10px] px-2 py-0.5 rounded border ${priorityStyles.bg} ${priorityStyles.text} ${priorityStyles.border}`}>
                      {res.priority}
                    </span>
                  </div>
                  <div className="flex items-center justify-between mt-2 text-xs">
                    <span className="text-gray-400 text-[10px]">{res.resource_type} &bull; {res.cloud_provider}</span>
                    <span className="text-red-400 font-semibold">{formatCurrency(res.monthly_cost)}/mo</span>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        {/* AI Advisory Panel */}
        <Card hover={false} className="lg:col-span-2 space-y-6 flex flex-col justify-between border border-accent-cyan/10">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-gray-800 pb-3">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <span className="flex h-2 w-2 rounded-full bg-cyan-400"></span>
                  AI Recommendation Panel
                </h3>
                <p className="text-xs text-gray-400">Multi-factor heuristic right-sizing advisories.</p>
              </div>
              <span className="text-xs font-semibold text-gray-300 flex flex-col items-end gap-0.5">
                <span>Confidence: <span className="text-accent-cyan font-bold">{selectedResource.confidence}%</span></span>
                <span className="text-[10px] text-green-400 font-semibold flex flex-col items-end">
                  <span>Monthly Savings: {formatCurrency(selectedResource.estimated_savings)}</span>
                  <span>Annual Savings: {formatCurrency(selectedResource.estimated_annual_savings)}</span>
                </span>
              </span>
            </div>

            {/* Metrics Breakdown Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-slate-950/50 p-4 rounded-xl border border-gray-800">
              <div className="space-y-1">
                <span className="text-[10px] font-medium text-gray-400 uppercase tracking-wider flex items-center gap-1">
                  <Server className="h-3 w-3" /> Resource ID
                </span>
                <p className="text-xs font-semibold text-white truncate">{selectedResource.resource_id}</p>
              </div>
              <div className="space-y-1">
                <span className="text-[10px] font-medium text-gray-400 uppercase tracking-wider flex items-center gap-1">
                  <User className="h-3 w-3" /> Owner
                </span>
                <p className="text-xs font-semibold text-white truncate">{selectedResource.owner}</p>
              </div>
              <div className="space-y-1">
                <span className="text-[10px] font-medium text-gray-400 uppercase tracking-wider flex items-center gap-1">
                  <Calendar className="h-3 w-3" /> Days Idle
                </span>
                <p className="text-xs font-semibold text-white">{selectedResource.days_idle} days</p>
              </div>
              <div className="space-y-1">
                <span className="text-[10px] font-medium text-gray-400 uppercase tracking-wider flex items-center gap-1">
                  <Layers2 className="h-3 w-3" /> Dependencies
                </span>
                <p className="text-xs font-semibold text-white">{selectedResource.dependency_count} relations</p>
              </div>
            </div>

            {/* Hardware Utilization Bars (only for non-licenses) */}
            {selectedResource.resource_type !== 'Software License' && (
              <div className="grid md:grid-cols-3 gap-4 pt-2">
                <div className="space-y-1.5">
                  <div className="flex justify-between text-[11px]">
                    <span className="text-gray-400">CPU Usage</span>
                    <span className="text-white font-medium">{formatPercent(selectedResource.cpu_usage)}</span>
                  </div>
                  <div className="h-1.5 w-full bg-gray-800 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full ${selectedResource.cpu_usage < 15 ? 'bg-red-400' : 'bg-green-400'}`} 
                      style={{ width: `${selectedResource.cpu_usage}%` }}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-[11px]">
                    <span className="text-gray-400">RAM Usage</span>
                    <span className="text-white font-medium">{formatPercent(selectedResource.ram_usage)}</span>
                  </div>
                  <div className="h-1.5 w-full bg-gray-800 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full ${selectedResource.ram_usage < 15 ? 'bg-red-400' : 'bg-green-400'}`} 
                      style={{ width: `${selectedResource.ram_usage}%` }}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-[11px]">
                    <span className="text-gray-400">Storage Usage</span>
                    <span className="text-white font-medium">{formatPercent(selectedResource.storage_usage)}</span>
                  </div>
                  <div className="h-1.5 w-full bg-gray-800 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full ${selectedResource.storage_usage < 30 ? 'bg-red-400' : 'bg-green-400'}`} 
                      style={{ width: `${selectedResource.storage_usage}%` }}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Explainability reasons list */}
            {selectedResource.why_flagged && selectedResource.why_flagged.length > 0 && (
              <div className="p-4 bg-slate-900/40 border border-gray-800 rounded-xl space-y-2 mt-4">
                <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Explainability Factors</h4>
                <ul className="list-disc pl-4 space-y-1 text-xs text-gray-300">
                  {selectedResource.why_flagged.map((reason, idx) => (
                    <li key={idx}>{reason}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Recommendation Advisor Text Box */}
            <div className="p-4 bg-blue-500/5 border border-blue-500/10 rounded-xl space-y-2 mt-4">
              <h4 className="text-xs font-semibold text-blue-400 uppercase tracking-wider">Advisor Decision Output</h4>
              <p className="text-gray-200 text-xs leading-relaxed">{selectedResource.recommendation}</p>
            </div>
          </div>
          
          <div className="flex items-center justify-between pt-4 border-t border-gray-800 text-[10px] text-gray-400">
            <span>Env: {selectedResource.environment} &bull; Proj Status: {selectedResource.project_status}</span>
            <span className="flex items-center gap-1">
              Waste Score: <WasteScoreBadge score={selectedResource.waste_score} />
            </span>
          </div>
        </Card>
      </div>

      {/* Visual Analytics Charts Grid */}
      <div className="grid md:grid-cols-3 gap-8">
        <Card hover={false} className="space-y-4">
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider text-gray-400">Resource Composition</h3>
            <p className="text-xs text-gray-500">Distribution of healthy vs. waste assets.</p>
          </div>
          <WastePieChart data={pieChartData} />
        </Card>

        <Card hover={false} className="space-y-4">
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider text-gray-400">Top cost-leakage assets</h3>
            <p className="text-xs text-gray-500">Monthly costs of the highest waste resources.</p>
          </div>
          <TopWasteBarChart data={barChartData} />
        </Card>

        <Card hover={false} className="space-y-4">
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider text-gray-400">Savings Opportunity Projection</h3>
            <p className="text-xs text-gray-500">Projected budget recovery over 6 months.</p>
          </div>
          <SavingsLineChart totalSavings={summary.potential_monthly_savings} />
        </Card>
      </div>

      {/* Interactive Main Resources Table */}
      <Card hover={false} className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-bold text-white">Analyzed Assets Database</h3>
            <p className="text-xs text-gray-400">Search and filter through all analyzed infrastructure assets.</p>
          </div>
          
          <div className="flex flex-wrap items-center gap-3">
            {/* Search Input */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
              <input
                type="text"
                placeholder="Search resources..."
                value={searchTerm}
                onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                className="pl-9 pr-4 py-2 w-48 rounded-lg bg-slate-950 border border-gray-800 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-accent-cyan"
              />
            </div>

            {/* Type Filter */}
            <div className="flex items-center space-x-2">
              <Filter className="h-3.5 w-3.5 text-gray-500" />
              <select
                value={typeFilter}
                onChange={(e) => { setTypeFilter(e.target.value); setCurrentPage(1); }}
                className="bg-slate-950 border border-gray-800 rounded-lg py-2 px-3 text-xs text-gray-300 focus:outline-none focus:border-accent-cyan"
              >
                {resourceTypes.map(t => (
                  <option key={t} value={t}>{t === 'ALL' ? 'All Types' : t}</option>
                ))}
              </select>
            </div>

            {/* Cloud Provider Filter */}
            <select
              value={providerFilter}
              onChange={(e) => { setProviderFilter(e.target.value); setCurrentPage(1); }}
              className="bg-slate-950 border border-gray-800 rounded-lg py-2 px-3 text-xs text-gray-300 focus:outline-none focus:border-accent-cyan"
            >
              {cloudProviders.map(p => (
                <option key={p} value={p}>{p === 'ALL' ? 'All Providers' : p}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Resources Table Container */}
        <div className="overflow-x-auto border border-gray-800 rounded-xl">
          <table className="min-w-full divide-y divide-gray-800 text-left text-xs text-gray-300">
            <thead className="bg-slate-950 text-gray-400 font-semibold">
              <tr>
                <th className="px-6 py-3.5">Resource</th>
                <th className="px-6 py-3.5">Type</th>
                <th className="px-6 py-3.5">Provider</th>
                <th className="px-6 py-3.5">Cost/mo</th>
                <th className="px-6 py-3.5">Savings/mo</th>
                <th className="px-6 py-3.5">Waste Score</th>
                <th className="px-6 py-3.5">Priority</th>
                <th className="px-6 py-3.5">Confidence</th>
                <th className="px-6 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800 bg-card/10">
              {paginatedResources.length > 0 ? (
                paginatedResources.map((res) => {
                  const priorityStyles = getPriorityTheme(res.priority);
                  const isInspected = selectedResource.resource_id === res.resource_id;
                  const isExpanded = !!expandedRows[res.resource_id];
                  
                  return (
                    <React.Fragment key={res.resource_id}>
                      <tr 
                        className={`hover:bg-slate-900/30 transition-colors ${isInspected ? 'bg-cyan-500/5' : ''}`}
                      >
                        <td className="px-6 py-4">
                          <div className="font-semibold text-white">{res.resource_name}</div>
                          <div className="text-[10px] text-text-muted mt-0.5">{res.resource_id}</div>
                        </td>
                        <td className="px-6 py-4">{res.resource_type}</td>
                        <td className="px-6 py-4">{res.cloud_provider}</td>
                        <td className="px-6 py-4 font-medium text-white">{formatCurrency(res.monthly_cost)}</td>
                        <td className="px-6 py-4">
                          <div className="font-semibold text-green-400">{formatCurrency(res.estimated_savings || 0)}/mo</div>
                          <div className="text-[10px] text-green-400/70">{formatCurrency(res.estimated_annual_savings || 0)}/yr</div>
                        </td>
                        <td className="px-6 py-4">
                          <WasteScoreBadge score={res.waste_score} />
                        </td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex px-2 py-0.5 rounded border text-[10px] ${priorityStyles.bg} ${priorityStyles.text} ${priorityStyles.border}`}>
                            {res.priority}
                          </span>
                        </td>
                        <td className="px-6 py-4">{res.confidence}%</td>
                        <td className="px-6 py-4 text-right">
                          <div className="inline-flex items-center space-x-2">
                            <button
                              onClick={() => toggleRow(res.resource_id)}
                              className="p-1.5 text-gray-500 hover:text-accent-cyan hover:bg-slate-800/40 rounded transition-colors"
                              title="Toggle explainability factors"
                            >
                              {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                            </button>
                            <button
                              onClick={() => setSelectedResource(res)}
                              className="p-1.5 text-gray-500 hover:text-accent-cyan hover:bg-slate-800/40 rounded transition-colors"
                              title="Inspect details"
                            >
                              <ArrowRight className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                      {isExpanded && (
                        <tr className="bg-slate-950/40">
                          <td colSpan={9} className="px-8 py-3.5 text-xs text-gray-400">
                            <div className="space-y-1.5">
                              <span className="font-semibold text-gray-300">Explainability Factors:</span>
                              <ul className="list-disc pl-5 space-y-1 text-gray-300 text-[11px]">
                                {res.why_flagged && res.why_flagged.length > 0 ? (
                                  res.why_flagged.map((reason, rIdx) => (
                                    <li key={rIdx}>{reason}</li>
                                  ))
                                ) : (
                                  <li>Telemetry aligns with normal operational patterns.</li>
                                )}
                              </ul>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="9" className="px-6 py-10 text-center text-gray-500 font-medium">
                    No resources matching filters found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Table Pagination controls */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-gray-800 pt-4">
            <span className="text-xs text-gray-400">
              Showing page {currentPage} of {totalPages}
            </span>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="px-3 py-1.5 text-xs bg-slate-950 border border-gray-800 rounded-lg text-gray-300 disabled:opacity-50 hover:bg-slate-900"
              >
                Previous
              </button>
              <button
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="px-3 py-1.5 text-xs bg-slate-950 border border-gray-800 rounded-lg text-gray-300 disabled:opacity-50 hover:bg-slate-900"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
};

export default DashboardPage;
