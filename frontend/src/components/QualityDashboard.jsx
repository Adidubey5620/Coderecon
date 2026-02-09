import React, { useState } from 'react';
import { TrendingUp, AlertTriangle, CheckCircle, XCircle, Loader, BarChart3, Activity } from 'lucide-react';
import { motion } from 'framer-motion';

export default function QualityDashboard({ darkMode, api, codebaseIngested, metrics, setMetrics }) {
    const [loading, setLoading] = useState(false);

    const fetchMetrics = async () => {
        setLoading(true);
        try {
            const res = await api.get('/quality-metrics');
            setMetrics(res.data);
        } catch (err) {
            console.error(err);
            alert(err.response?.data?.detail || 'Error fetching quality metrics');
        } finally {
            setLoading(false);
        }
    };

    const getScoreColor = (score) => {
        if (score >= 80) return 'text-green-500';
        if (score >= 60) return 'text-yellow-500';
        return 'text-red-500';
    };

    const getScoreBg = (score) => {
        if (score >= 80) return 'bg-green-500';
        if (score >= 60) return 'bg-yellow-500';
        return 'bg-red-500';
    };

    const MetricCard = ({ label, value, max = 100 }) => {
        const percentage = (value / max) * 100;
        return (
            <div className={`p-4 rounded-xl ${darkMode ? 'bg-slate-800/50' : 'bg-gray-50'}`}>
                <div className="flex justify-between items-center mb-2">
                    <span className={`text-sm font-medium ${darkMode ? 'text-slate-400' : 'text-gray-600'}`}>
                        {label}
                    </span>
                    <span className={`text-lg font-bold ${getScoreColor(value)}`}>
                        {value}
                    </span>
                </div>
                <div className={`h-2 rounded-full overflow-hidden ${darkMode ? 'bg-slate-700' : 'bg-gray-200'}`}>
                    <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${percentage}%` }}
                        transition={{ duration: 1, ease: 'easeOut' }}
                        className={`h-full ${getScoreBg(value)}`}
                    />
                </div>
            </div>
        );
    };

    return (
        <div className="space-y-6">
            {!metrics && !loading && (
                <div className="text-center py-12">
                    <button
                        onClick={fetchMetrics}
                        disabled={!codebaseIngested}
                        className={`px-8 py-4 rounded-xl font-semibold transition-all flex items-center justify-center space-x-2 mx-auto ${codebaseIngested
                            ? 'bg-purple-600 hover:bg-purple-500 text-white'
                            : 'bg-gray-600 cursor-not-allowed opacity-50 text-white'
                            }`}
                    >
                        <BarChart3 className="w-5 h-5" />
                        <span>Analyze Code Quality</span>
                    </button>
                    {!codebaseIngested && (
                        <p className={`text-sm mt-4 ${darkMode ? 'text-slate-500' : 'text-gray-500'}`}>
                            Upload a repository first to analyze code quality
                        </p>
                    )}
                </div>
            )}

            {loading && (
                <div className="flex flex-col items-center py-12">
                    <Loader className="w-12 h-12 text-purple-500 animate-spin mb-4" />
                    <p className="text-sm font-semibold text-purple-500">Analyzing code quality...</p>
                    <p className={`text-xs mt-2 ${darkMode ? 'text-slate-500' : 'text-gray-500'}`}>
                        This may take a moment
                    </p>
                </div>
            )}

            {metrics && !loading && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="space-y-6"
                >
                    {/* Overall Score */}
                    <div className={`p-8 rounded-2xl border-2 ${metrics.overall_score >= 80
                        ? 'border-green-500 bg-green-500/10'
                        : metrics.overall_score >= 60
                            ? 'border-yellow-500 bg-yellow-500/10'
                            : 'border-red-500 bg-red-500/10'
                        }`}>
                        <div className="flex items-center justify-between">
                            <div>
                                <h3 className={`text-sm font-semibold mb-1 ${darkMode ? 'text-slate-400' : 'text-gray-600'}`}>
                                    Overall Code Quality
                                </h3>
                                <p className={`text-5xl font-bold ${getScoreColor(metrics.overall_score)}`}>
                                    {metrics.overall_score}
                                    <span className="text-2xl">/100</span>
                                </p>
                            </div>
                            <Activity className={`w-16 h-16 ${getScoreColor(metrics.overall_score)}`} />
                        </div>
                    </div>

                    {/* Metrics Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        <MetricCard label="Code Quality" value={metrics.metrics.code_quality} />
                        <MetricCard label="Maintainability" value={metrics.metrics.maintainability} />
                        <MetricCard label="Security" value={metrics.metrics.security} />
                        <MetricCard label="Performance" value={metrics.metrics.performance} />
                        <MetricCard label="Documentation" value={metrics.metrics.documentation} />
                        <MetricCard label="Test Coverage" value={metrics.metrics.test_coverage} />
                    </div>

                    {/* Issues Breakdown */}
                    <div className={`p-6 rounded-xl ${darkMode ? 'bg-slate-800/50' : 'bg-gray-50'}`}>
                        <h3 className={`text-lg font-bold mb-4 flex items-center ${darkMode ? 'text-slate-200' : 'text-gray-800'}`}>
                            <AlertTriangle className="w-5 h-5 mr-2 text-yellow-500" />
                            Issues Found
                        </h3>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <div className="text-center">
                                <div className="text-3xl font-bold text-red-500">{metrics.issues.critical}</div>
                                <div className={`text-xs mt-1 ${darkMode ? 'text-slate-500' : 'text-gray-500'}`}>Critical</div>
                            </div>
                            <div className="text-center">
                                <div className="text-3xl font-bold text-orange-500">{metrics.issues.high}</div>
                                <div className={`text-xs mt-1 ${darkMode ? 'text-slate-500' : 'text-gray-500'}`}>High</div>
                            </div>
                            <div className="text-center">
                                <div className="text-3xl font-bold text-yellow-500">{metrics.issues.medium}</div>
                                <div className={`text-xs mt-1 ${darkMode ? 'text-slate-500' : 'text-gray-500'}`}>Medium</div>
                            </div>
                            <div className="text-center">
                                <div className="text-3xl font-bold text-blue-500">{metrics.issues.low}</div>
                                <div className={`text-xs mt-1 ${darkMode ? 'text-slate-500' : 'text-gray-500'}`}>Low</div>
                            </div>
                        </div>
                    </div>

                    {/* Strengths & Improvements */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Strengths */}
                        <div className={`p-6 rounded-xl ${darkMode ? 'bg-slate-800/50' : 'bg-gray-50'}`}>
                            <h3 className={`text-lg font-bold mb-4 flex items-center text-green-500`}>
                                <CheckCircle className="w-5 h-5 mr-2" />
                                Strengths
                            </h3>
                            <ul className="space-y-2">
                                {metrics.strengths.map((strength, idx) => (
                                    <li key={idx} className={`text-sm flex items-start ${darkMode ? 'text-slate-300' : 'text-gray-700'}`}>
                                        <span className="text-green-500 mr-2">✓</span>
                                        {strength}
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {/* Improvements */}
                        <div className={`p-6 rounded-xl ${darkMode ? 'bg-slate-800/50' : 'bg-gray-50'}`}>
                            <h3 className={`text-lg font-bold mb-4 flex items-center text-yellow-500`}>
                                <TrendingUp className="w-5 h-5 mr-2" />
                                Improvements
                            </h3>
                            <ul className="space-y-2">
                                {metrics.improvements.map((improvement, idx) => (
                                    <li key={idx} className={`text-sm flex items-start ${darkMode ? 'text-slate-300' : 'text-gray-700'}`}>
                                        <span className="text-yellow-500 mr-2">→</span>
                                        {improvement}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>

                    {/* Tech Debt & Complexity */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className={`p-6 rounded-xl ${darkMode ? 'bg-slate-800/50' : 'bg-gray-50'}`}>
                            <h3 className={`text-sm font-semibold mb-2 ${darkMode ? 'text-slate-400' : 'text-gray-600'}`}>
                                Technical Debt
                            </h3>
                            <div className={`inline-block px-3 py-1 rounded-full text-xs font-semibold mb-2 ${metrics.tech_debt.level === 'low'
                                ? 'bg-green-500/20 text-green-500'
                                : metrics.tech_debt.level === 'medium'
                                    ? 'bg-yellow-500/20 text-yellow-500'
                                    : 'bg-red-500/20 text-red-500'
                                }`}>
                                {metrics.tech_debt.level.toUpperCase()}
                            </div>
                            <p className={`text-sm ${darkMode ? 'text-slate-300' : 'text-gray-700'}`}>
                                {metrics.tech_debt.description}
                            </p>
                        </div>

                        <div className={`p-6 rounded-xl ${darkMode ? 'bg-slate-800/50' : 'bg-gray-50'}`}>
                            <h3 className={`text-sm font-semibold mb-2 ${darkMode ? 'text-slate-400' : 'text-gray-600'}`}>
                                Code Complexity
                            </h3>
                            <div className={`inline-block px-3 py-1 rounded-full text-xs font-semibold mb-2 ${metrics.complexity.average === 'low'
                                ? 'bg-green-500/20 text-green-500'
                                : metrics.complexity.average === 'medium'
                                    ? 'bg-yellow-500/20 text-yellow-500'
                                    : 'bg-red-500/20 text-red-500'
                                }`}>
                                {metrics.complexity.average.toUpperCase()}
                            </div>
                            <p className={`text-xs ${darkMode ? 'text-slate-500' : 'text-gray-500'}`}>
                                Hotspots: {metrics.complexity.hotspots.join(', ')}
                            </p>
                        </div>
                    </div>

                    {/* Refresh Button */}
                    <button
                        onClick={fetchMetrics}
                        className={`w-full py-3 rounded-xl font-semibold transition-colors ${darkMode
                            ? 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                            : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
                            }`}
                    >
                        Refresh Analysis
                    </button>
                </motion.div>
            )}
        </div>
    );
}
