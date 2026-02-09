import React, { useState, useEffect } from 'react';
import { Github, GitPullRequest, MessageSquare, Zap, ExternalLink, RefreshCw, CheckCircle2, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const GitHubIntegration = ({ darkMode, api, codebaseIngested }) => {
    const [prs, setPrs] = useState([]);
    const [loading, setLoading] = useState(false);
    const [analyzingPr, setAnalyzingPr] = useState(null);
    const [analysisResults, setAnalysisResults] = useState({});
    const [error, setError] = useState(null);

    const fetchPrs = async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await api.get('/github/pull-requests');
            setPrs(response.data.pull_requests);
        } catch (err) {
            setError(err.response?.data?.detail || "Failed to fetch Pull Requests. Make sure a GitHub repo is connected.");
        } finally {
            setLoading(false);
        }
    };

    const analyzePr = async (prNumber) => {
        setAnalyzingPr(prNumber);
        try {
            const response = await api.post('/github/analyze-pr', {
                pr_number: prNumber,
                post_comment: false
            });
            setAnalysisResults(prev => ({
                ...prev,
                [prNumber]: response.data.analysis
            }));
        } catch (err) {
            console.error("Analysis failed", err);
        } finally {
            setAnalyzingPr(null);
        }
    };

    const postComment = async (prNumber) => {
        try {
            await api.post('/github/analyze-pr', {
                pr_number: prNumber,
                post_comment: true
            });
            alert("Comment posted to GitHub successfully!");
        } catch (err) {
            alert("Failed to post comment.");
        }
    };

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h3 className="text-2xl font-black mb-1 flex items-center">
                        <Github className="w-6 h-6 mr-2" /> Pull Request Analysis
                    </h3>
                    <p className={`text-sm ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                        Review and comment on open PRs with AI insights.
                    </p>
                </div>
                <button
                    onClick={fetchPrs}
                    disabled={!codebaseIngested || loading}
                    className="flex items-center space-x-2 px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-sm font-bold transition-all disabled:opacity-50"
                >
                    <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                    <span>Refresh PRs</span>
                </button>
            </div>

            {!codebaseIngested && (
                <div className={`p-8 rounded-3xl border-2 border-dashed text-center ${darkMode ? 'border-slate-800 bg-slate-900/50' : 'border-slate-200 bg-slate-50'}`}>
                    <Github className="w-12 h-12 mx-auto mb-4 text-slate-400" />
                    <p className="font-bold text-slate-500">Connect a GitHub repository to see Pull Requests.</p>
                </div>
            )}

            {error && (
                <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-500 rounded-2xl text-sm flex items-center">
                    <AlertCircle className="w-5 h-5 mr-3 flex-shrink-0" />
                    {error}
                </div>
            )}

            <div className="grid gap-6">
                <AnimatePresence>
                    {prs.map((pr) => (
                        <motion.div
                            key={pr.number}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className={`p-6 rounded-3xl border transition-all ${darkMode ? 'bg-slate-900/50 border-slate-800' : 'bg-white border-slate-100 shadow-sm'}`}
                        >
                            <div className="flex items-start justify-between mb-6">
                                <div className="flex items-start space-x-4">
                                    <div className="w-10 h-10 bg-purple-500/10 rounded-xl flex items-center justify-center flex-shrink-0 text-purple-500">
                                        <GitPullRequest className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-lg leading-tight">{pr.title}</h4>
                                        <div className="flex items-center space-x-3 mt-1 text-xs font-medium text-slate-400">
                                            <span>#{pr.number}</span>
                                            <span>•</span>
                                            <span>{pr.user}</span>
                                            <span>•</span>
                                            <a href={pr.url} target="_blank" rel="noopener noreferrer" className="flex items-center text-purple-500 hover:underline">
                                                View on GitHub <ExternalLink className="w-3 h-3 ml-1" />
                                            </a>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex items-center space-x-2">
                                    {analysisResults[pr.number] ? (
                                        <button
                                            onClick={() => postComment(pr.number)}
                                            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl transition-all flex items-center"
                                        >
                                            <MessageSquare className="w-3 h-4 mr-2" /> Post to GitHub
                                        </button>
                                    ) : (
                                        <button
                                            onClick={() => analyzePr(pr.number)}
                                            disabled={analyzingPr === pr.number}
                                            className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold rounded-xl transition-all flex items-center disabled:opacity-50"
                                        >
                                            {analyzingPr === pr.number ? (
                                                <RefreshCw className="w-3 h-3 mr-2 animate-spin" />
                                            ) : (
                                                <Zap className="w-3 h-3 mr-2 text-yellow-400 fill-yellow-400" />
                                            )}
                                            Analyze PR
                                        </button>
                                    )}
                                </div>
                            </div>

                            {analysisResults[pr.number] && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    className={`mt-4 p-5 rounded-2xl text-sm font-medium leading-relaxed border ${darkMode ? 'bg-slate-900 border-slate-800 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-600'}`}
                                >
                                    <div className="flex items-center space-x-2 mb-3 text-purple-500 font-bold uppercase tracking-wider text-[10px]">
                                        <Zap className="w-3 h-3" />
                                        <span>AI Review Insights</span>
                                    </div>
                                    <p className="whitespace-pre-wrap">{analysisResults[pr.number]}</p>
                                </motion.div>
                            )}
                        </motion.div>
                    ))}
                </AnimatePresence>

                {prs.length === 0 && !loading && codebaseIngested && !error && (
                    <div className="text-center py-12 opacity-50">
                        <CheckCircle2 className="w-12 h-12 mx-auto mb-4" />
                        <p className="font-bold">No open pull requests found.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default GitHubIntegration;
