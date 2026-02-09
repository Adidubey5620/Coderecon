import React, { useState, useEffect } from 'react';
import { Search, Filter, Download, Eye, Calendar, FileText } from 'lucide-react';
import { getAnalysisHistory } from '../lib/supabase';

const AnalysisHistory = ({ projectId }) => {
  const [analyses, setAnalyses] = useState([]);
  const [filteredAnalyses, setFilteredAnalyses] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalyses();
  }, [projectId]);

  useEffect(() => {
    filterAnalyses();
  }, [analyses, searchTerm, filterType]);

  const fetchAnalyses = async () => {
    try {
      const { data, error } = await getAnalysisHistory(projectId);
      if (error) throw error;
      setAnalyses(data || []);
    } catch (error) {
      console.error('Failed to fetch analyses:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterAnalyses = () => {
    let filtered = analyses;

    if (filterType !== 'all') {
      filtered = filtered.filter(analysis => analysis.analysis_type === filterType);
    }

    if (searchTerm) {
      filtered = filtered.filter(analysis =>
        analysis.analysis_type.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (analysis.version_tag && analysis.version_tag.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    setFilteredAnalyses(filtered);
  };

  const getAnalysisIcon = (type) => {
    const icons = {
      blueprint: '📊',
      security: '🔒',
      insights: '🤖',
      quality: '📈',
      documentation: '📚',
      architecture: '🏗️'
    };
    return icons[type] || '📄';
  };

  const getAnalysisColor = (type) => {
    const colors = {
      blueprint: 'bg-blue-100 text-blue-800',
      security: 'bg-red-100 text-red-800',
      insights: 'bg-purple-100 text-purple-800',
      quality: 'bg-green-100 text-green-800',
      documentation: 'bg-yellow-100 text-yellow-800',
      architecture: 'bg-indigo-100 text-indigo-800'
    };
    return colors[type] || 'bg-gray-100 text-gray-800';
  };

  const exportAnalysis = async (analysisId) => {
    try {
      const response = await fetch(`/api/analyses/${analysisId}/export`);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `analysis-${analysisId}.pdf`;
      a.click();
    } catch (error) {
      console.error('Failed to export analysis:', error);
    }
  };

  if (loading) return <div className="p-6">Loading analysis history...</div>;

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Analysis History</h2>
        <div className="text-sm text-gray-600">
          {filteredAnalyses.length} of {analyses.length} analyses
        </div>
      </div>

      {/* Search and Filter */}
      <div className="flex gap-4 items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Search analyses..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 pr-4 py-2 border rounded-lg w-full focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
          className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="all">All Types</option>
          <option value="blueprint">Blueprint</option>
          <option value="security">Security</option>
          <option value="insights">AI Insights</option>
          <option value="quality">Quality</option>
          <option value="documentation">Documentation</option>
          <option value="architecture">Architecture</option>
        </select>
      </div>

      {/* Analysis List */}
      <div className="space-y-4">
        {filteredAnalyses.map((analysis) => (
          <div key={analysis.id} className="bg-white border rounded-lg p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="text-2xl">{getAnalysisIcon(analysis.analysis_type)}</div>
                <div>
                  <div className="flex items-center space-x-2">
                    <h3 className="font-semibold capitalize">{analysis.analysis_type} Analysis</h3>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getAnalysisColor(analysis.analysis_type)}`}>
                      {analysis.analysis_type}
                    </span>
                  </div>
                  <div className="flex items-center space-x-4 text-sm text-gray-600 mt-1">
                    <div className="flex items-center">
                      <Calendar className="w-4 h-4 mr-1" />
                      {new Date(analysis.created_at).toLocaleString()}
                    </div>
                    {analysis.file_count && (
                      <div className="flex items-center">
                        <FileText className="w-4 h-4 mr-1" />
                        {analysis.file_count} files
                      </div>
                    )}
                    {analysis.lines_of_code && (
                      <div>{analysis.lines_of_code.toLocaleString()} lines</div>
                    )}
                  </div>
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => window.open(`/analysis/${analysis.id}`, '_blank')}
                  className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                  title="View Analysis"
                >
                  <Eye className="w-4 h-4" />
                </button>
                <button
                  onClick={() => exportAnalysis(analysis.id)}
                  className="p-2 text-gray-600 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                  title="Export Analysis"
                >
                  <Download className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Metrics Preview */}
            {analysis.metrics && (
              <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                {analysis.metrics.security_issues !== undefined && (
                  <div className="text-center p-2 bg-red-50 rounded">
                    <div className="font-semibold text-red-600">{analysis.metrics.security_issues}</div>
                    <div className="text-red-500">Security Issues</div>
                  </div>
                )}
                {analysis.metrics.code_quality_score !== undefined && (
                  <div className="text-center p-2 bg-green-50 rounded">
                    <div className="font-semibold text-green-600">{analysis.metrics.code_quality_score.toFixed(1)}</div>
                    <div className="text-green-500">Quality Score</div>
                  </div>
                )}
                {analysis.metrics.complexity_score !== undefined && (
                  <div className="text-center p-2 bg-yellow-50 rounded">
                    <div className="font-semibold text-yellow-600">{analysis.metrics.complexity_score.toFixed(1)}</div>
                    <div className="text-yellow-500">Complexity</div>
                  </div>
                )}
                {analysis.token_usage && (
                  <div className="text-center p-2 bg-blue-50 rounded">
                    <div className="font-semibold text-blue-600">{analysis.token_usage.toLocaleString()}</div>
                    <div className="text-blue-500">Tokens Used</div>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      {filteredAnalyses.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          <FileText className="w-12 h-12 mx-auto mb-4 opacity-50" />
          <p>No analyses found matching your criteria.</p>
        </div>
      )}
    </div>
  );
};

export default AnalysisHistory;