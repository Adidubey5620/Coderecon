import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    X, Download, FileText, Shield, Lightbulb, BarChart3,
    BookOpen, FileCode, Copy, Check, Search, Calendar,
    ExternalLink, ChevronDown, ChevronUp
} from 'lucide-react';

const ANALYSIS_TYPES = {
    blueprint: { icon: FileCode, label: 'System Blueprint', color: 'blue' },
    insights: { icon: Lightbulb, label: 'AI Insights', color: 'purple' },
    security: { icon: Shield, label: 'Security Audit', color: 'red' },
    quality: { icon: BarChart3, label: 'Code Quality', color: 'green' },
    documentation: { icon: BookOpen, label: 'Documentation', color: 'indigo' },
    architecture: { icon: FileText, label: 'Architecture', color: 'orange' }
};

export default function AnalysisViewer({ analysis, onClose, darkMode }) {
    const [copied, setCopied] = useState(false);
    const [expandedSections, setExpandedSections] = useState({});
    const [searchQuery, setSearchQuery] = useState('');

    if (!analysis) return null;

    const typeInfo = ANALYSIS_TYPES[analysis.analysis_type] || ANALYSIS_TYPES.blueprint;
    const Icon = typeInfo.icon;
    const result = analysis.result || {};

    // Toggle section expansion
    const toggleSection = (section) => {
        setExpandedSections(prev => ({
            ...prev,
            [section]: !prev[section]
        }));
    };

    // Copy analysis to clipboard
    const copyToClipboard = () => {
        const text = JSON.stringify(result, null, 2);
        navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    // Download as JSON
    const downloadJSON = () => {
        const dataStr = JSON.stringify(result, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${analysis.analysis_type}_${new Date(analysis.created_at).toISOString().split('T')[0]}.json`;
        link.click();
        URL.revokeObjectURL(url);
    };

    // Download as Text
    const downloadText = () => {
        let text = `${typeInfo.label}\n`;
        text += `Generated: ${new Date(analysis.created_at).toLocaleString()}\n`;
        text += `${'='.repeat(50)}\n\n`;
        text += formatResultAsText(result);

        const dataBlob = new Blob([text], { type: 'text/plain' });
        const url = URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${analysis.analysis_type}_${new Date(analysis.created_at).toISOString().split('T')[0]}.txt`;
        link.click();
        URL.revokeObjectURL(url);
    };

    // Format result as readable text
    const formatResultAsText = (obj, indent = 0) => {
        let text = '';
        const spaces = '  '.repeat(indent);

        for (const [key, value] of Object.entries(obj)) {
            if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
                text += `${spaces}${key}:\n`;
                text += formatResultAsText(value, indent + 1);
            } else if (Array.isArray(value)) {
                text += `${spaces}${key}:\n`;
                value.forEach((item, i) => {
                    if (typeof item === 'object') {
                        text += `${spaces}  ${i + 1}.\n`;
                        text += formatResultAsText(item, indent + 2);
                    } else {
                        text += `${spaces}  - ${item}\n`;
                    }
                });
            } else {
                text += `${spaces}${key}: ${value}\n`;
            }
        }
        return text;
    };

    // Search through analysis content
    const searchInContent = (obj, query) => {
        const lowerQuery = query.toLowerCase();
        const matches = [];

        const search = (data, path = []) => {
            if (typeof data === 'string' && data.toLowerCase().includes(lowerQuery)) {
                matches.push({ path: path.join(' > '), value: data });
            } else if (typeof data === 'object' && data !== null) {
                Object.entries(data).forEach(([key, value]) => {
                    search(value, [...path, key]);
                });
            }
        };

        search(obj);
        return matches;
    };

    const searchResults = searchQuery ? searchInContent(result, searchQuery) : [];

    // Render different analysis types
    const renderAnalysisContent = () => {
        switch (analysis.analysis_type) {
            case 'blueprint':
                return renderBlueprint();
            case 'security':
                return renderSecurity();
            case 'insights':
                return renderInsights();
            case 'quality':
                return renderQuality();
            case 'documentation':
                return renderDocumentation();
            default:
                return renderGeneric();
        }
    };

    const renderBlueprint = () => (
        <div className="space-y-6">
            {result.architecture && (
                <Section title="System Architecture" icon={FileCode}>
                    <pre className="text-sm whitespace-pre-wrap">{result.architecture}</pre>
                </Section>
            )}
            {result.components && (
                <Section title="Components" icon={FileCode}>
                    <div className="space-y-2">
                        {Array.isArray(result.components) ? (
                            result.components.map((comp, i) => (
                                <div key={i} className="p-3 bg-slate-50 dark:bg-slate-900 rounded-lg">
                                    <p className="font-bold">{comp.name || comp}</p>
                                    {comp.description && <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{comp.description}</p>}
                                </div>
                            ))
                        ) : (
                            <pre className="text-sm whitespace-pre-wrap">{JSON.stringify(result.components, null, 2)}</pre>
                        )}
                    </div>
                </Section>
            )}
        </div>
    );

    const renderSecurity = () => (
        <div className="space-y-6">
            {result.vulnerabilities && (
                <Section title="Security Vulnerabilities" icon={Shield}>
                    <div className="space-y-3">
                        {Array.isArray(result.vulnerabilities) ? (
                            result.vulnerabilities.map((vuln, i) => (
                                <div key={i} className={`p-4 rounded-lg border-l-4 ${vuln.severity === 'high' || vuln.severity === 'critical'
                                        ? 'border-red-500 bg-red-50 dark:bg-red-900/20'
                                        : vuln.severity === 'medium'
                                            ? 'border-orange-500 bg-orange-50 dark:bg-orange-900/20'
                                            : 'border-yellow-500 bg-yellow-50 dark:bg-yellow-900/20'
                                    }`}>
                                    <div className="flex items-start justify-between">
                                        <div className="flex-1">
                                            <p className="font-bold">{vuln.title || vuln.name || 'Security Issue'}</p>
                                            <p className="text-sm mt-1">{vuln.description || vuln.message}</p>
                                            {vuln.file && <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">File: {vuln.file}</p>}
                                        </div>
                                        {vuln.severity && (
                                            <span className={`px-2 py-1 text-xs font-bold rounded uppercase ${vuln.severity === 'high' || vuln.severity === 'critical'
                                                    ? 'bg-red-500 text-white'
                                                    : vuln.severity === 'medium'
                                                        ? 'bg-orange-500 text-white'
                                                        : 'bg-yellow-500 text-white'
                                                }`}>
                                                {vuln.severity}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            ))
                        ) : (
                            <p className="text-sm">{result.vulnerabilities}</p>
                        )}
                    </div>
                </Section>
            )}
            {result.recommendations && (
                <Section title="Security Recommendations" icon={Shield}>
                    <div className="space-y-2">
                        {Array.isArray(result.recommendations) ? (
                            result.recommendations.map((rec, i) => (
                                <div key={i} className="flex items-start space-x-2">
                                    <span className="text-green-500 mt-1">✓</span>
                                    <p className="text-sm">{rec}</p>
                                </div>
                            ))
                        ) : (
                            <p className="text-sm">{result.recommendations}</p>
                        )}
                    </div>
                </Section>
            )}
        </div>
    );

    const renderInsights = () => (
        <div className="space-y-6">
            {result.insights && (
                <Section title="AI Insights" icon={Lightbulb}>
                    <pre className="text-sm whitespace-pre-wrap">{result.insights}</pre>
                </Section>
            )}
            {result.suggestions && (
                <Section title="Improvement Suggestions" icon={Lightbulb}>
                    <div className="space-y-2">
                        {Array.isArray(result.suggestions) ? (
                            result.suggestions.map((suggestion, i) => (
                                <div key={i} className="p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                                    <p className="text-sm">{suggestion}</p>
                                </div>
                            ))
                        ) : (
                            <p className="text-sm">{result.suggestions}</p>
                        )}
                    </div>
                </Section>
            )}
        </div>
    );

    const renderQuality = () => (
        <div className="space-y-6">
            {result.quality_score !== undefined && (
                <Section title="Quality Score" icon={BarChart3}>
                    <div className="flex items-center space-x-4">
                        <div className="text-5xl font-black text-green-500">{result.quality_score}</div>
                        <div className="flex-1">
                            <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-gradient-to-r from-green-500 to-emerald-500 transition-all"
                                    style={{ width: `${result.quality_score}%` }}
                                />
                            </div>
                        </div>
                    </div>
                </Section>
            )}
            {result.metrics && (
                <Section title="Code Metrics" icon={BarChart3}>
                    <div className="grid grid-cols-2 gap-4">
                        {Object.entries(result.metrics).map(([key, value]) => (
                            <div key={key} className="p-3 bg-slate-50 dark:bg-slate-900 rounded-lg">
                                <p className="text-xs text-slate-500 dark:text-slate-400 uppercase">{key.replace(/_/g, ' ')}</p>
                                <p className="text-2xl font-bold mt-1">{value}</p>
                            </div>
                        ))}
                    </div>
                </Section>
            )}
        </div>
    );

    const renderDocumentation = () => (
        <div className="space-y-6">
            {result.documentation && (
                <Section title="Generated Documentation" icon={BookOpen}>
                    <pre className="text-sm whitespace-pre-wrap">{result.documentation}</pre>
                </Section>
            )}
        </div>
    );

    const renderGeneric = () => (
        <div className="space-y-6">
            <Section title="Analysis Results" icon={FileText}>
                <pre className="text-sm whitespace-pre-wrap">{JSON.stringify(result, null, 2)}</pre>
            </Section>
        </div>
    );

    const Section = ({ title, icon: SectionIcon, children }) => {
        const isExpanded = expandedSections[title] !== false; // Default to expanded

        return (
            <div className="border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden">
                <button
                    onClick={() => toggleSection(title)}
                    className="w-full p-4 bg-slate-50 dark:bg-slate-900 flex items-center justify-between hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                    <div className="flex items-center space-x-3">
                        <SectionIcon className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                        <h3 className="font-bold text-slate-900 dark:text-white">{title}</h3>
                    </div>
                    {isExpanded ? (
                        <ChevronUp className="w-5 h-5 text-slate-400" />
                    ) : (
                        <ChevronDown className="w-5 h-5 text-slate-400" />
                    )}
                </button>
                {isExpanded && (
                    <div className="p-4">
                        {children}
                    </div>
                )}
            </div>
        );
    };

    return (
        <AnimatePresence>
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-6 z-50 overflow-y-auto">
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className={`w-full max-w-4xl max-h-[90vh] flex flex-col ${darkMode ? 'bg-slate-800' : 'bg-white'} rounded-2xl shadow-2xl`}
                    onClick={(e) => e.stopPropagation()}
                >
                    {/* Header */}
                    <div className={`p-6 border-b ${darkMode ? 'border-slate-700' : 'border-slate-200'}`}>
                        <div className="flex items-start justify-between mb-4">
                            <div className="flex items-center space-x-4">
                                <div className={`w-14 h-14 bg-${typeInfo.color}-500/10 rounded-xl flex items-center justify-center`}>
                                    <Icon className={`w-8 h-8 text-${typeInfo.color}-600 dark:text-${typeInfo.color}-400`} />
                                </div>
                                <div>
                                    <h2 className={`text-2xl font-black ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                                        {typeInfo.label}
                                    </h2>
                                    <div className="flex items-center space-x-3 mt-1">
                                        <div className="flex items-center space-x-1 text-sm text-slate-500 dark:text-slate-400">
                                            <Calendar className="w-4 h-4" />
                                            <span>{new Date(analysis.created_at).toLocaleString()}</span>
                                        </div>
                                        {analysis.token_count && (
                                            <span className="text-xs text-slate-500 dark:text-slate-400">
                                                {analysis.token_count.toLocaleString()} tokens
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>
                            <button
                                onClick={onClose}
                                className={`p-2 rounded-xl transition-colors ${darkMode ? 'hover:bg-slate-700' : 'hover:bg-slate-100'}`}
                            >
                                <X className="w-6 h-6" />
                            </button>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center space-x-3">
                            <div className="flex-1 relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                <input
                                    type="text"
                                    placeholder="Search in analysis..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className={`w-full pl-10 pr-4 py-2 rounded-lg border text-sm ${darkMode
                                            ? 'bg-slate-900 border-slate-700 text-white'
                                            : 'bg-slate-50 border-slate-200 text-slate-900'
                                        } focus:outline-none focus:ring-2 focus:ring-purple-500`}
                                />
                            </div>
                            <button
                                onClick={copyToClipboard}
                                className="px-4 py-2 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 rounded-lg transition-colors flex items-center space-x-2"
                            >
                                {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                                <span className="text-sm font-bold">{copied ? 'Copied!' : 'Copy'}</span>
                            </button>
                            <button
                                onClick={downloadJSON}
                                className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors flex items-center space-x-2"
                            >
                                <Download className="w-4 h-4" />
                                <span className="text-sm font-bold">JSON</span>
                            </button>
                            <button
                                onClick={downloadText}
                                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors flex items-center space-x-2"
                            >
                                <FileText className="w-4 h-4" />
                                <span className="text-sm font-bold">TXT</span>
                            </button>
                        </div>

                        {/* Search Results */}
                        {searchQuery && searchResults.length > 0 && (
                            <div className="mt-4 p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                                <p className="text-sm font-bold text-purple-900 dark:text-purple-300 mb-2">
                                    Found {searchResults.length} match{searchResults.length !== 1 ? 'es' : ''}
                                </p>
                                <div className="space-y-2 max-h-32 overflow-y-auto">
                                    {searchResults.slice(0, 5).map((match, i) => (
                                        <div key={i} className="text-xs">
                                            <span className="text-slate-500 dark:text-slate-400">{match.path}:</span>
                                            <span className="ml-2 text-slate-900 dark:text-white">{match.value.substring(0, 100)}...</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Content */}
                    <div className="flex-1 overflow-y-auto p-6">
                        {renderAnalysisContent()}
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
}
