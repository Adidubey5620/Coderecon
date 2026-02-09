import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Layout, FileCode, MessageSquare, Shield, Upload, CheckCircle2, Zap, Share2, Clock, Settings, Sun, Moon, BookOpen, BarChart3, ChevronRight, Github, ExternalLink, Globe, Lightbulb, Lock, AlertCircle, ShieldAlert, Activity, HardDrive, RefreshCw, Menu, X } from 'lucide-react';
import ArchitectureMap from './ArchitectureMap';
import FileTree from './FileTree';
import CodeChat from './CodeChat';
import DocGenerator from './DocGenerator';
import QualityDashboard from './QualityDashboard';
import axios from 'axios';
import { useUser, UserButton, SignInButton } from '@clerk/clerk-react';
import { motion, AnimatePresence } from 'framer-motion';

const api = axios.create({ baseURL: 'http://localhost:8000' });

export default function Dashboard() {
    const [codebaseIngested, setCodebaseIngested] = useState(false);
    const [blueprint, setBlueprint] = useState('');
    const [analysis, setAnalysis] = useState('');
    const [insights, setInsights] = useState('');
    const [securityAudit, setSecurityAudit] = useState('');
    const [fileTree, setFileTree] = useState(null);
    const [loading, setLoading] = useState(false);
    const [insightsLoading, setInsightsLoading] = useState(false);
    const [securityLoading, setSecurityLoading] = useState(false);
    const [fileTreeLoading, setFileTreeLoading] = useState(false);
    const [tokenCount, setTokenCount] = useState(0);
    const darkMode = true; // Forced dark theme
    const [blueprintLoading, setBlueprintLoading] = useState(false);
    const [activeTab, setActiveTab] = useState('dashboard');
    const { user } = useUser();
    const [documentation, setDocumentation] = useState('');
    const [qualityMetrics, setQualityMetrics] = useState(null);
    const [githubUrl, setGithubUrl] = useState('');
    const [error, setError] = useState(null);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    useEffect(() => {
        if (darkMode) {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
    }, [darkMode]);

    const handleFileUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const formData = new FormData();
        formData.append('file', file);
        setLoading(true);
        try {
            const res = await api.post('/ingest', formData);
            setCodebaseIngested(true);
            setTokenCount(res.data.token_count);
            fetchFileTree();
        } catch (err) {
            alert(err.response?.data?.detail || 'Error ingesting codebase.');
        } finally {
            setLoading(false);
        }
    };

    const handleGithubIngest = async () => {
        if (!githubUrl) return;
        setLoading(true);
        setError(null);
        try {
            const response = await api.post('/github/ingest', { repo_url: githubUrl });
            setCodebaseIngested(true);
            setTokenCount(response.data.token_count);
            fetchFileTree();
            // Switch to a relevant tab after ingestion
            setActiveTab('insights');
        } catch (err) {
            setError(err.response?.data?.detail || "Failed to connect to GitHub repository.");
        } finally {
            setLoading(false);
        }
    };

    const fetchFileTree = async () => {
        setFileTreeLoading(true);
        try {
            const res = await api.get('/file-tree');
            setFileTree(res.data.tree);
        } catch (err) {
            console.error(err);
        } finally {
            setFileTreeLoading(false);
        }
    };


    const fetchBlueprint = async () => {
        setBlueprintLoading(true);
        setActiveTab('architecture');
        try {
            const res = await api.get('/blueprint');
            setBlueprint(res.data.blueprint);
        } catch (err) {
            alert(err.response?.data?.detail || 'Error fetching blueprint.');
        } finally {
            setBlueprintLoading(false);
        }
    };

    const fetchInsights = async () => {
        setInsightsLoading(true);
        setInsights('');
        try {
            const res = await api.post('/insights');
            setInsights(res.data.insights);
            setActiveTab('insights');
        } catch (err) {
            alert(err.response?.data?.detail || 'Error fetching insights.');
        } finally {
            setInsightsLoading(false);
        }
    };

    const fetchSecurityAudit = async () => {
        setSecurityLoading(true);
        setSecurityAudit('');
        try {
            const res = await api.post('/security-audit');
            setSecurityAudit(res.data.security_audit);
            setActiveTab('security');
        } catch (err) {
            alert(err.response?.data?.detail || 'Error fetching security audit');
        } finally {
            setSecurityLoading(false);
        }
    };

    const exportInsightsToPDF = async () => {
        try {
            const response = await api.post('/export-insights-pdf', { insights }, { responseType: 'blob' });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', 'AI_Insights_Report.pdf');
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (err) {
            alert('Error exporting to PDF');
        }
    };

    const exportSecurityToPDF = async () => {
        try {
            const response = await api.post('/export-security-pdf', { security_audit: securityAudit }, { responseType: 'blob' });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', 'Security_Audit_Report.pdf');
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (err) {
            alert('Error exporting to PDF');
        }
    };
    const scrollToUpload = () => {
        const element = document.getElementById('upload');
        if (element) {
            element.scrollIntoView({ behavior: 'smooth' });
        }
    };

    return (
        <div className={ `min-h-screen transition-all duration-500 font-sans ${darkMode ? 'bg-[#0a0e27] text-white' : 'bg-[#FAFAFB] text-slate-900'}` }>

            {/* Top Navigation Bar - Premium Style */ }
            <header className={ `sticky top-0 z-50 px-6 py-3.5 border-b backdrop-blur-md transition-colors ${darkMode ? 'bg-[#0a0e27]/95 border-[#1a1f3a]' : 'bg-white/80 border-slate-200'}` }>
                <div className="flex items-center justify-between">

                    {/* Left Side: Burger Menu (Mobile) + Logo + Navigation */ }
                    <div className="flex items-center space-x-4">
                        {/* Mobile Menu Button - Only visible on tablets and phones */ }
                        <button
                            onClick={ () => setMobileMenuOpen(!mobileMenuOpen) }
                            className={ `lg:hidden p-2.5 rounded-xl transition-colors ${darkMode ? 'hover:bg-slate-800 text-slate-400' : 'hover:bg-slate-100 text-slate-600'}` }
                        >
                            <Menu className="w-6 h-6" />
                        </button>

                        {/* Logo */ }
                        <div className="flex items-center space-x-2 group cursor-pointer">
                            <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-lg flex items-center justify-center shadow-lg shadow-purple-500/20 transform group-hover:scale-105 transition-transform">
                                <FileCode className="w-5 h-5 text-white" />
                            </div>
                            <span className="text-lg font-bold tracking-tight">RepoRecon</span>
                        </div>

                        {/* Desktop Navigation - Hidden on mobile/tablet */ }
                        <nav className="hidden lg:flex items-center space-x-1">
                            { [
                                { id: 'dashboard', label: 'Dashboard' },
                                { id: 'architecture', label: 'Architecture' },
                                { id: 'explorer', label: 'File Explorer' },
                                { id: 'chat', label: 'Code Chat' },
                                { id: 'quality', label: 'Code Quality' },
                                { id: 'docs', label: 'Documentation' },
                                { id: 'insights', label: 'AI Insights' },
                                { id: 'security', label: 'Security Audit' }
                            ].map((btn) => (
                                <button
                                    key={ btn.id }
                                    onClick={ () => setActiveTab(btn.id) }
                                    className={ `px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 whitespace-nowrap ${activeTab === btn.id
                                        ? darkMode ? 'bg-[#1a1f3a] text-white' : 'bg-white text-purple-600 shadow-sm'
                                        : darkMode ? 'text-slate-400 hover:text-white hover:bg-[#1a1f3a]/50' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                                        }` }
                                >
                                    { btn.label }
                                </button>
                            )) }
                        </nav>
                    </div>


                    {/* Right Side Actions */ }
                    <div className="flex items-center space-x-4">
                        <div className="hidden sm:flex items-center space-x-3">
                            { user ? (
                                <UserButton afterSignOutUrl="/" />
                            ) : (
                                <SignInButton mode="modal">
                                    <button className="px-4 py-1.5 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-lg text-xs font-semibold transition-all shadow-lg shadow-purple-500/20 hover:scale-105">
                                        Get Started
                                    </button>
                                </SignInButton>
                            ) }
                        </div>

                    </div>
                </div>
            </header>

            {/* Mobile Menu Slide-out Panel */ }
            <AnimatePresence>
                { mobileMenuOpen && (
                    <motion.div
                        initial={ { x: '-100%' } }
                        animate={ { x: 0 } }
                        exit={ { x: '-100%' } }
                        transition={ { type: 'spring', damping: 25, stiffness: 200 } }
                        className={ `fixed left-0 top-0 bottom-0 w-80 z-50 lg:hidden ${darkMode ? 'bg-[#0a0e27] border-r border-[#1a1f3a]' : 'bg-white border-r border-slate-200'}` }
                    >
                        {/* Mobile Menu Header */ }
                        <div className={ `flex items-center justify-between p-6 border-b ${darkMode ? 'border-[#1a1f3a]' : 'border-slate-200'}` }>
                            <div className="flex items-center space-x-3">
                                <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-purple-500/20">
                                    <FileCode className="w-6 h-6 text-white" />
                                </div>
                                <span className="text-lg font-black">Menu</span>
                            </div>
                            <button
                                onClick={ () => setMobileMenuOpen(false) }
                                className={ `p-2 rounded-xl transition-colors ${darkMode ? 'hover:bg-slate-800 text-slate-400' : 'hover:bg-slate-100 text-slate-600'}` }
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>


                        {/* Mobile Navigation Items */ }
                        <nav className="p-6 space-y-3">
                            { [
                                { id: 'dashboard', label: 'Dashboard' },
                                { id: 'architecture', label: 'Architecture' },
                                { id: 'explorer', label: 'File Explorer' },
                                { id: 'chat', label: 'Code Chat' },
                                { id: 'quality', label: 'Code Quality' },
                                { id: 'docs', label: 'Documentation' },
                                { id: 'insights', label: 'AI Insights' },
                                { id: 'security', label: 'Security Audit' }
                            ].map((btn) => (
                                <button
                                    key={ btn.id }
                                    onClick={ () => {
                                        setActiveTab(btn.id);
                                        setMobileMenuOpen(false);
                                    } }
                                    className={ `w-full text-left px-5 py-4 rounded-xl text-base font-bold transition-all duration-200 ${activeTab === btn.id
                                        ? darkMode ? 'bg-slate-800 text-white' : 'bg-purple-50 text-purple-600'
                                        : darkMode ? 'text-slate-400 hover:text-white hover:bg-slate-800/50' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                                        }` }
                                >
                                    { btn.label }
                                </button>
                            )) }
                        </nav>
                    </motion.div>
                ) }
            </AnimatePresence>

            <main className={ `max-w-[1400px] mx-auto px-6 py-12 ${mobileMenuOpen ? 'lg:block hidden' : ''}` }>

                <>
                    {/* Dashboard View - Premium Home */ }
                    { activeTab === 'dashboard' && (
                        <div className="space-y-24">

                            {/* Hero Section */ }
                            <section className="text-center space-y-8 py-12">
                                <motion.div
                                    initial={ { opacity: 0, y: 20 } }
                                    animate={ { opacity: 1, y: 0 } }
                                    className={ `inline-flex items-center px-4 py-1.5 rounded-full border text-[11px] font-black uppercase tracking-widest ${darkMode ? 'bg-purple-500/10 border-purple-500/20 text-purple-400' : 'bg-purple-50 border-purple-100 text-purple-600'}` }
                                >
                                    <Zap className="w-3.5 h-3.5 mr-2" />
                                    Powered by Advanced AI
                                </motion.div>

                                <motion.h1
                                    initial={ { opacity: 0, scale: 0.95 } }
                                    animate={ { opacity: 1, scale: 1 } }
                                    className="text-5xl md:text-7xl font-black tracking-tight"
                                >
                                    Analyze Your Code with <br />
                                    <span className="bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent">AI Intelligence</span>
                                </motion.h1>

                                <motion.p
                                    initial={ { opacity: 0 } }
                                    animate={ { opacity: 1 } }
                                    transition={ { delay: 0.2 } }
                                    className={ `text-lg md:text-xl max-w-3xl mx-auto leading-relaxed font-medium ${darkMode ? 'text-slate-400' : 'text-slate-500'}` }
                                >
                                    Upload your repository and get instant AI-powered insights, security <br className="hidden md:block" />
                                    audits, code quality metrics, and automated documentation.
                                </motion.p>

                                <motion.div
                                    initial={ { opacity: 0, y: 10 } }
                                    animate={ { opacity: 1, y: 0 } }
                                    transition={ { delay: 0.3 } }
                                    className="flex flex-wrap items-center justify-center gap-4"
                                >
                                    { user ? (
                                        <button
                                            onClick={ scrollToUpload }
                                            className="px-8 py-4 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-2xl font-bold shadow-xl shadow-purple-500/30 hover:scale-105 transition-transform flex items-center"
                                        >
                                            Get Started <ChevronRight className="ml-2 w-5 h-5" />
                                        </button>
                                    ) : (
                                        <SignInButton mode="modal">
                                            <button
                                                className="px-8 py-4 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-2xl font-bold shadow-xl shadow-purple-500/30 hover:scale-105 transition-transform flex items-center"
                                            >
                                                Get Started <ChevronRight className="ml-2 w-5 h-5" />
                                            </button>
                                        </SignInButton>
                                    ) }
                                    <button className={ `px-8 py-4 rounded-2xl font-bold border transition-all ${darkMode ? 'bg-white/5 border-white/10 hover:bg-white/10' : 'bg-white border-slate-200 hover:bg-slate-50 shadow-sm'}` }>
                                        View Demo
                                    </button>
                                </motion.div>

                                <motion.div
                                    initial={ { opacity: 0 } }
                                    animate={ { opacity: 1 } }
                                    transition={ { delay: 0.4 } }
                                    className="pt-12 grid grid-cols-2 md:grid-cols-3 gap-8 max-w-4xl mx-auto"
                                >
                                    { [
                                        { label: 'Repos Analyzed', value: '10K+' },
                                        { label: 'Issues Found', value: '500K+' },
                                        { label: 'Accuracy Rate', value: '99.9%' }
                                    ].map((stat, i) => (
                                        <motion.div
                                            key={ i }
                                            animate={ { y: [0, -5, 0] } }
                                            transition={ { duration: 4, repeat: Infinity, ease: "easeInOut", delay: i * 0.5 } }
                                            className="space-y-1"
                                        >
                                            <div className="text-3xl font-black text-purple-600">{ stat.value }</div>
                                            <div className={ `text-xs font-bold uppercase tracking-widest ${darkMode ? 'text-slate-400' : 'text-slate-500'}` }>{ stat.label }</div>
                                        </motion.div>
                                    )) }
                                </motion.div>
                            </section>

                            {/* Modern Upload Section */ }
                            <motion.section
                                id="upload"
                                initial={ { opacity: 0, y: 40 } }
                                whileInView={ { opacity: 1, y: 0 } }
                                viewport={ { once: true } }
                                transition={ { duration: 0.8, ease: "easeOut" } }
                                className="max-w-4xl mx-auto"
                            >
                                <div className={ `p-1.5 rounded-[40px] border transition-all duration-500 overflow-hidden ${darkMode ? 'bg-slate-900 shadow-2xl-purple border-slate-800' : 'bg-white shadow-2xl shadow-slate-200 border-slate-100'}` }>
                                    <div className={ `px-8 py-16 text-center space-y-10 rounded-[35px] ${darkMode ? 'bg-[#0B0B0E]' : 'bg-white'}` }>
                                        <h2 className="text-3xl font-black">Upload Your Repository</h2>

                                        {/* Drag & Drop Zone */ }
                                        { !codebaseIngested && !loading ? (
                                            <label className={ `block cursor-pointer group rounded-3xl border-2 border-dashed transition-all py-16 px-8 ${darkMode ? 'border-slate-800 hover:border-purple-500/50 bg-slate-900/50 hover:bg-purple-500/5' : 'border-slate-200 hover:border-purple-300 bg-slate-50/50 hover:bg-purple-50'}` }>
                                                <div className="space-y-4">
                                                    <div className="w-16 h-16 bg-purple-500/10 rounded-2xl flex items-center justify-center mx-auto transition-transform group-hover:scale-110">
                                                        <Upload className="w-8 h-8 text-purple-600" />
                                                    </div>
                                                    <div className="space-y-1">
                                                        <h3 className="text-xl font-bold">Drag & drop your project folder here</h3>
                                                        <p className={ `text-sm ${darkMode ? 'text-slate-400' : 'text-slate-500'}` }>or click to browse files</p>
                                                    </div>
                                                </div>
                                                <input type="file" className="hidden" onChange={ handleFileUpload } accept=".zip" />
                                            </label>
                                        ) : loading ? (
                                            <div className={ `rounded-3xl border-2 border-dashed py-16 px-8 ${darkMode ? 'border-slate-800 bg-slate-900/50' : 'border-slate-200 bg-slate-50/50'}` }>
                                                <div className="flex flex-col items-center space-y-4">
                                                    <div className="w-14 h-14 border-4 border-purple-500/20 border-t-purple-500 rounded-full animate-spin" />
                                                    <div className="text-center">
                                                        <h3 className="text-lg font-bold text-purple-600">Processing Repository...</h3>
                                                        <p className={ `text-sm mt-2 ${darkMode ? 'text-slate-400' : 'text-slate-500'}` }>Analyzing your codebase structure</p>
                                                    </div>
                                                </div>
                                            </div>
                                        ) : (
                                            <div className={ `rounded-3xl border-2 py-12 px-8 ${darkMode ? 'border-emerald-500/30 bg-emerald-500/5' : 'border-emerald-200 bg-emerald-50'}` }>
                                                <div className="flex flex-col items-center space-y-6">
                                                    <div className="w-16 h-16 bg-emerald-500/10 rounded-2xl flex items-center justify-center">
                                                        <CheckCircle2 className="w-10 h-10 text-emerald-500" />
                                                    </div>
                                                    <div className="text-center space-y-2">
                                                        <h3 className="text-2xl font-black text-emerald-600">Repository Uploaded Successfully!</h3>
                                                        <p className={ `text-sm ${darkMode ? 'text-slate-400' : 'text-slate-600'}` }>
                                                            <span className="font-semibold">{ tokenCount.toLocaleString() }</span> tokens indexed
                                                        </p>
                                                    </div>

                                                    {/* Action Buttons */ }
                                                    <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
                                                        <button
                                                            onClick={ fetchBlueprint }
                                                            className="px-8 py-3.5 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-2xl font-bold shadow-xl shadow-purple-500/30 hover:scale-105 transition-transform flex items-center"
                                                        >
                                                            <Layout className="w-5 h-5 mr-2" />
                                                            Generate Blueprint
                                                        </button>
                                                        <button
                                                            onClick={ fetchInsights }
                                                            className={ `px-8 py-3.5 rounded-2xl font-bold border-2 transition-all ${darkMode ? 'border-purple-500 text-purple-400 hover:bg-purple-500/10' : 'border-purple-600 text-purple-600 hover:bg-purple-50'}` }
                                                        >
                                                            <Zap className="w-5 h-5 inline mr-2" />
                                                            AI Insights
                                                        </button>
                                                        <button
                                                            onClick={ fetchSecurityAudit }
                                                            className={ `px-8 py-3.5 rounded-2xl font-bold border-2 transition-all ${darkMode ? 'border-red-500 text-red-400 hover:bg-red-500/10' : 'border-red-600 text-red-600 hover:bg-red-50'}` }
                                                        >
                                                            <Shield className="w-5 h-5 inline mr-2" />
                                                            Security Scan
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        ) }

                                        {/* URL Connection */ }
                                        <div className="space-y-8">
                                            <div className="relative flex items-center">
                                                <div className="flex-1 h-px bg-slate-200 dark:bg-slate-800" />
                                                <span className={ `px-4 text-xs font-bold uppercase tracking-widest ${darkMode ? 'text-slate-500' : 'text-slate-400'}` }>or connect via URL</span>
                                                <div className="flex-1 h-px bg-slate-200 dark:bg-slate-800" />
                                            </div>

                                            <div className="flex flex-col md:flex-row gap-3">
                                                <div className={ `flex-1 flex items-center px-4 py-3 rounded-2xl border transition-all ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-slate-50 border-slate-200'}` }>
                                                    <Github className="w-5 h-5 mr-3 text-slate-500" />
                                                    <input
                                                        type="text"
                                                        placeholder="Paste GitHub Repository URL (e.g., https://github.com/user/repo)"
                                                        value={ githubUrl }
                                                        onChange={ (e) => setGithubUrl(e.target.value) }
                                                        className="bg-transparent border-none focus:ring-0 text-sm w-full font-medium"
                                                    />
                                                </div>
                                                <button
                                                    onClick={ handleGithubIngest }
                                                    disabled={ loading || !githubUrl }
                                                    className="px-8 py-3 bg-gradient-to-r from-purple-500 to-indigo-600 text-white rounded-2xl font-bold shadow-lg shadow-purple-500/20 flex items-center justify-center disabled:opacity-50"
                                                >
                                                    { loading ? <RefreshCw className="w-4 h-4 animate-spin mr-2" /> : <Zap className="w-4 h-4 mr-2" /> }
                                                    { loading ? 'Connecting...' : 'Connect Repo' }
                                                </button>
                                            </div>

                                            { error && (
                                                <motion.div
                                                    initial={ { opacity: 0, y: -10 } }
                                                    animate={ { opacity: 1, y: 0 } }
                                                    className="p-4 bg-red-500/10 border border-red-500/20 text-red-500 rounded-2xl text-sm flex items-center justify-center"
                                                >
                                                    <AlertCircle className="w-5 h-5 mr-3 flex-shrink-0" />
                                                    { error }
                                                </motion.div>
                                            ) }

                                            <div className="flex flex-wrap items-center justify-center gap-4">
                                                <button className={ `flex items-center px-6 py-2.5 rounded-xl border text-xs font-bold transition-all ${darkMode ? 'bg-slate-900 border-slate-800 hover:bg-slate-800' : 'bg-white border-slate-200 hover:bg-slate-50 shadow-sm'}` }>
                                                    <Github className="w-4 h-4 mr-2" /> Connect GitHub
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </motion.section>

                            {/* Powerful Features Section */ }
                            <section className="space-y-16">
                                <div className="text-center space-y-4">
                                    <h2 className="text-4xl font-black">Powerful Features</h2>
                                    <p className={ `text-lg font-medium ${darkMode ? 'text-slate-400' : 'text-slate-500'}` }>Everything you need to maintain high-quality, secure codebases</p>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                                    { [
                                        { icon: Zap, color: 'purple', title: "AI Code Analysis", desc: "Get deep architectural insights and pattern identification." },
                                        { icon: Shield, color: 'red', title: "Security Audit", desc: "Detect vulnerabilities and security risks automatically." },
                                        { icon: BarChart3, color: 'blue', title: "Quality Metrics", desc: "Track maintainability, complexity and technical debt." },
                                        { icon: Share2, color: 'emerald', title: "Architecture Mapping", desc: "Visualize your system structure with interactive Mermaid diagrams." },
                                        { icon: Github, color: 'slate', title: "GitHub Integration", desc: "Directly connect repositories and automate PR reviews." },
                                        { icon: BookOpen, color: 'amber', title: "Automated Docs", desc: "Generate professional READMEs and technical documentation instantly." }
                                    ].map((feat, i) => (
                                        <motion.div
                                            key={ i }
                                            initial={ { opacity: 0, y: 30 } }
                                            whileInView={ { opacity: 1, y: 0 } }
                                            viewport={ { once: true } }
                                            transition={ { delay: i * 0.1, duration: 0.5 } }
                                            whileHover={ { y: -10, boxShadow: darkMode ? "0 20px 40px -20px rgba(139, 92, 246, 0.3)" : "0 20px 40px -20px rgba(0, 0, 0, 0.1)" } }
                                            className={ `p-8 rounded-3xl border transition-all ${darkMode ? 'bg-slate-900/50 border-slate-800' : 'bg-white border-slate-100 shadow-sm'}` }
                                        >
                                            <div className={ `w-14 h-14 rounded-2xl flex items-center justify-center mb-6 bg-${feat.color}-500/10` }>
                                                <feat.icon className={ `w-7 h-7 text-${feat.color}-500` } />
                                            </div>
                                            <h3 className="text-xl font-black mb-3">{ feat.title }</h3>
                                            <p className={ `text-sm leading-relaxed font-medium ${darkMode ? 'text-slate-500' : 'text-slate-500'}` }>{ feat.desc }</p>
                                        </motion.div>
                                    )) }
                                </div>
                            </section>
                        </div>
                    ) }

                    {/* File Explorer Tab Content */ }
                    { activeTab === 'explorer' && (
                        <motion.div initial={ { opacity: 0, y: 20 } } animate={ { opacity: 1, y: 0 } } className={ `rounded-3xl p-12 border transition-colors ${darkMode ? 'bg-[#0f1629] border-[#1a1f3a]' : 'bg-white border-gray-200 shadow-xl shadow-slate-100'}` }>
                            <h2 className="text-3xl font-black mb-8">File Explorer</h2>
                            { fileTreeLoading ? (
                                <div className="flex flex-col items-center py-20">
                                    <div className="w-12 h-12 border-4 border-purple-500/20 border-t-purple-500 rounded-full animate-spin mb-4" />
                                    <p className="text-sm font-bold text-purple-500">Loading file structure...</p>
                                </div>
                            ) : fileTree ? (
                                <FileTree tree={ fileTree } darkMode={ darkMode } />
                            ) : (
                                <div className="text-center py-20 bg-slate-50 dark:bg-slate-900/50 rounded-3xl border-2 border-dashed border-slate-200 dark:border-slate-800">
                                    <FileCode className="w-16 h-16 mx-auto mb-4 text-slate-300" />
                                    <p className="font-bold text-slate-400">Please upload a repository first</p>
                                </div>
                            ) }
                        </motion.div>
                    ) }

                    {/* Code Chat Tab Content */ }
                    { activeTab === 'chat' && (
                        <motion.div initial={ { opacity: 0, scale: 0.98 } } animate={ { opacity: 1, scale: 1 } } className={ `rounded-3xl border transition-all overflow-hidden ${darkMode ? 'bg-[#13131A] border-slate-800' : 'bg-white border-gray-200 shadow-2xl shadow-slate-200'}` }>
                            <div className="p-8 border-b dark:border-slate-800 flex items-center justify-between">
                                <h2 className="text-2xl font-black">Live Code Chat</h2>
                                <div className={ `px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${darkMode ? 'bg-purple-500/10 text-purple-400' : 'bg-purple-50 text-purple-600'}` }>LLM: Gemini 3.0</div>
                            </div>
                            { codebaseIngested ? (
                                <CodeChat darkMode={ darkMode } api={ api } />
                            ) : (
                                <div className="text-center py-32">
                                    <MessageSquare className="w-20 h-20 mx-auto mb-6 text-slate-200" />
                                    <p className="text-lg font-bold text-slate-400">Ingest a repository to start chatting</p>
                                </div>
                            ) }
                        </motion.div>
                    ) }

                    {/* AI Insights Tab Content */ }
                    { activeTab === 'insights' && (
                        <motion.div initial={ { opacity: 0, x: 20 } } animate={ { opacity: 1, x: 0 } } className={ `rounded-3xl p-12 border transition-all ${darkMode ? 'bg-[#13131A] border-slate-800' : 'bg-white border-gray-200 shadow-xl shadow-slate-100'}` }>
                            <div className="flex items-center justify-between mb-8">
                                <div className="flex items-center space-x-4">
                                    <div className="w-12 h-12 bg-purple-500/10 rounded-2xl flex items-center justify-center">
                                        <Zap className="w-7 h-7 text-purple-500" />
                                    </div>
                                    <div>
                                        <h2 className="text-3xl font-black">AI Insights</h2>
                                        <p className={ `text-sm ${darkMode ? 'text-slate-400' : 'text-slate-500'}` }>Intelligent analysis and recommendations for your codebase</p>
                                    </div>
                                </div>
                                <div className="flex items-center space-x-4">
                                    { insights && (
                                        <button onClick={ exportInsightsToPDF } className="px-6 py-2.5 bg-red-500 hover:bg-red-600 text-white text-xs font-bold rounded-xl shadow-lg transition-all flex items-center">
                                            <FileCode className="w-4 h-4 mr-2" /> Export PDF
                                        </button>
                                    ) }
                                    <button onClick={ fetchInsights } disabled={ insightsLoading || !codebaseIngested } className="px-6 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:shadow-purple-500/30 text-white text-xs font-bold rounded-xl shadow-lg transition-all flex items-center disabled:opacity-50">
                                        <Zap className="w-4 h-4 mr-2" /> Run Deep Analysis
                                    </button>
                                </div>
                            </div>

                            { insightsLoading ? (
                                <div className="flex flex-col items-center py-32">
                                    <div className="w-16 h-16 border-4 border-purple-500/10 border-t-purple-500 rounded-full animate-spin mb-6" />
                                    <p className="font-bold text-purple-500 text-lg">Scanning codebase patterns...</p>
                                </div>
                            ) : insights ? (
                                typeof insights === 'string' ? (
                                    <div className={ `p-8 rounded-3xl ${darkMode ? 'bg-slate-900/50' : 'bg-slate-50'}` }>
                                        <div className="prose prose-sm max-w-none dark:prose-invert">
                                            <p className="whitespace-pre-wrap leading-relaxed">{ insights }</p>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="space-y-12">
                                        {/* Stats Summary Row */ }
                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                            { [
                                                { icon: Lightbulb, label: 'Insights Generated', value: insights.summary?.insights_generated || 0, color: 'purple' },
                                                { icon: CheckCircle2, label: 'Issues Resolved', value: insights.summary?.issues_resolved || 0, color: 'emerald' },
                                                { icon: BarChart3, label: 'Quality Improvement', value: insights.summary?.quality_improvement || '0%', color: 'blue' }
                                            ].map((stat, i) => (
                                                <div key={ i } className={ `p-6 rounded-2xl border transition-all ${darkMode ? 'bg-slate-900/50 border-slate-800' : 'bg-white border-slate-100 shadow-sm'}` }>
                                                    <div className="flex items-center space-x-4">
                                                        <div className={ `w-12 h-12 rounded-xl flex items-center justify-center ${stat.color === 'purple' ? 'bg-purple-500/10' : stat.color === 'emerald' ? 'bg-emerald-500/10' : 'bg-blue-500/10'}` }>
                                                            <stat.icon className={ `w-6 h-6 ${stat.color === 'purple' ? 'text-purple-500' : stat.color === 'emerald' ? 'text-emerald-500' : 'text-blue-500'}` } />
                                                        </div>
                                                        <div>
                                                            <p className="text-2xl font-black">{ stat.value }</p>
                                                            <p className={ `text-xs font-bold ${darkMode ? 'text-slate-500' : 'text-slate-400'}` }>{ stat.label }</p>
                                                        </div>
                                                    </div>
                                                </div>
                                            )) }
                                        </div>

                                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                                            {/* Main Content: Priority Insights */ }
                                            <div className="lg:col-span-2 space-y-6">
                                                <h3 className="text-xl font-black">Priority Insights</h3>
                                                <div className="space-y-4">
                                                    { insights.priority_insights?.map((item, i) => (
                                                        <div key={ i } className={ `p-6 rounded-3xl border transition-all ${darkMode ? 'bg-slate-900/50 border-slate-800' : 'bg-white border-slate-100 shadow-sm'}` }>
                                                            <div className="flex items-start space-x-6">
                                                                <div className="w-12 h-12 bg-purple-500/10 rounded-2xl flex items-center justify-center flex-shrink-0">
                                                                    <Zap className="w-6 h-6 text-purple-500" />
                                                                </div>
                                                                <div className="flex-1 space-y-3">
                                                                    <div className="flex items-center justify-between">
                                                                        <div className="flex flex-wrap items-center gap-3">
                                                                            <h4 className="font-black text-lg">{ item.title }</h4>
                                                                            <div className="flex items-center space-x-2">
                                                                                <span className={ `px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tight bg-slate-100 dark:bg-slate-800 text-slate-500` }>{ item.category }</span>
                                                                                <span className={ `px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tight ${item.priority === 'high' ? 'bg-red-500/10 text-red-500' : 'bg-amber-500/10 text-amber-500'}` }>{ item.priority } priority</span>
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                    <p className={ `text-sm font-medium leading-relaxed ${darkMode ? 'text-slate-400' : 'text-slate-600'}` }>{ item.description }</p>
                                                                    <div className="flex items-center justify-between pt-2">
                                                                        <div className="flex-1 max-w-xs">
                                                                            <div className="flex items-center justify-between mb-2">
                                                                                <span className="text-[10px] font-bold text-slate-400">Impact</span>
                                                                                <span className="text-[10px] font-bold text-slate-400">{ item.impact }%</span>
                                                                            </div>
                                                                            <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                                                                <div className="h-full bg-purple-600 rounded-full" style={ { width: `${item.impact}%` } } />
                                                                            </div>
                                                                        </div>
                                                                        <button className="text-xs font-black text-purple-500 flex items-center hover:translate-x-1 transition-transform">
                                                                            { item.action_label } <ChevronRight className="w-4 h-4 ml-1" />
                                                                        </button>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    )) }
                                                </div>
                                            </div>

                                            {/* Sidebar */ }
                                            <div className="space-y-8">
                                                {/* Pattern Usage */ }
                                                <div className={ `p-8 rounded-3xl border ${darkMode ? 'bg-slate-900/50 border-slate-800' : 'bg-white border-slate-100 shadow-sm'}` }>
                                                    <div className="flex items-center space-x-3 mb-6">
                                                        <Layout className="w-5 h-5 text-purple-500" />
                                                        <h3 className="text-lg font-black">Pattern Usage</h3>
                                                    </div>
                                                    <div className="space-y-6">
                                                        { insights.pattern_usage?.map((pattern, i) => (
                                                            <div key={ i } className="space-y-2">
                                                                <div className="flex items-center justify-between">
                                                                    <span className="text-xs font-bold">{ pattern.label }</span>
                                                                    <span className="text-xs font-bold">{ pattern.value }%</span>
                                                                </div>
                                                                <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                                                    <div className="h-full bg-purple-600 rounded-full" style={ { width: `${pattern.value}%` } } />
                                                                </div>
                                                            </div>
                                                        )) }
                                                    </div>
                                                </div>

                                                {/* Quick Wins */ }
                                                <div className={ `p-8 rounded-3xl border ${darkMode ? 'bg-slate-900/50 border-slate-800' : 'bg-white border-slate-100 shadow-sm'}` }>
                                                    <div className="flex items-center space-x-3 mb-6">
                                                        <Zap className="w-5 h-5 text-amber-500" />
                                                        <h3 className="text-lg font-black">Quick Wins</h3>
                                                    </div>
                                                    <ul className="space-y-4">
                                                        { insights.quick_wins?.map((win, i) => (
                                                            <li key={ i } className="flex items-start space-x-3">
                                                                <div className="mt-1 w-4 h-4 rounded-full border-2 border-emerald-500 flex items-center justify-center flex-shrink-0">
                                                                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                                                </div>
                                                                <span className={ `text-xs font-medium leading-relaxed ${darkMode ? 'text-slate-400' : 'text-slate-600'}` }>{ win }</span>
                                                            </li>
                                                        )) }
                                                    </ul>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )
                            ) : (
                                <div className="text-center py-20 bg-slate-50 dark:bg-slate-900/50 rounded-[3rem] border-2 border-dashed border-slate-200 dark:border-slate-800">
                                    <div className="w-20 h-20 bg-white dark:bg-slate-900 rounded-3xl shadow-xl flex items-center justify-center mx-auto mb-6">
                                        <Zap className="w-10 h-10 text-purple-400" />
                                    </div>
                                    <h3 className="text-2xl font-black mb-2">No Insights Available</h3>
                                    <p className="text-slate-500 font-medium mb-8">Run a deep analysis to identify patterns and performance opportunities.</p>
                                    <button onClick={ fetchInsights } disabled={ !codebaseIngested } className="px-10 py-4 bg-purple-600 hover:bg-purple-500 text-white rounded-2xl font-bold transition-all disabled:opacity-50">Generate New Insights</button>
                                </div>
                            ) }
                        </motion.div>
                    ) }

                    {/* Documentation Tab Content */ }
                    { activeTab === 'docs' && (
                        <motion.div initial={ { opacity: 0, y: 20 } } animate={ { opacity: 1, y: 0 } } className={ `rounded-3xl p-12 border transition-colors ${darkMode ? 'bg-[#13131A] border-slate-800' : 'bg-white border-gray-200 shadow-xl shadow-slate-100'}` }>
                            <h2 className="text-3xl font-black mb-8">Auto-Generate Documentation</h2>
                            <DocGenerator
                                darkMode={ darkMode }
                                api={ api }
                                codebaseIngested={ codebaseIngested }
                                documentation={ documentation }
                                setDocumentation={ setDocumentation }
                            />
                        </motion.div>
                    ) }

                    {/* Code Quality Tab Content */ }
                    { activeTab === 'quality' && (
                        <motion.div initial={ { opacity: 0, y: 20 } } animate={ { opacity: 1, y: 0 } } className={ `rounded-3xl border transition-all ${darkMode ? 'bg-[#13131A] border-slate-800' : 'bg-white border-gray-200 shadow-xl shadow-slate-100'}` }>
                            <QualityDashboard
                                darkMode={ darkMode }
                                api={ api }
                                codebaseIngested={ codebaseIngested }
                                metrics={ qualityMetrics }
                                setMetrics={ setQualityMetrics }
                            />
                        </motion.div>
                    ) }

                    {/* Security Audit Tab Content */ }
                    { activeTab === 'security' && (
                        <motion.div initial={ { opacity: 0, x: -20 } } animate={ { opacity: 1, x: 0 } } className={ `rounded-3xl p-12 border transition-all ${darkMode ? 'bg-[#13131A] border-slate-800' : 'bg-white border-gray-200 shadow-xl shadow-slate-100'}` }>
                            <div className="flex items-center justify-between mb-8">
                                <div className="flex items-center space-x-4">
                                    <div className="w-12 h-12 bg-red-500/10 rounded-2xl flex items-center justify-center">
                                        <Shield className="w-7 h-7 text-red-500" />
                                    </div>
                                    <div>
                                        <h2 className="text-3xl font-black">Security Audit</h2>
                                        <p className={ `text-sm ${darkMode ? 'text-slate-400' : 'text-slate-500'}` }>Comprehensive security analysis of your codebase</p>
                                    </div>
                                </div>
                                <div className="flex items-center space-x-4">
                                    { securityAudit && (
                                        <button onClick={ exportSecurityToPDF } className="px-6 py-2.5 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl shadow-lg transition-all flex items-center">
                                            <Lock className="w-4 h-4 mr-2" /> Export Security Report
                                        </button>
                                    ) }
                                    <button onClick={ fetchSecurityAudit } disabled={ securityLoading || !codebaseIngested } className="px-6 py-2.5 bg-gradient-to-r from-red-600 to-rose-600 hover:shadow-red-500/30 text-white text-xs font-bold rounded-xl shadow-lg transition-all flex items-center disabled:opacity-50">
                                        <Lock className="w-4 h-4 mr-2" /> Run Full Scan
                                    </button>
                                </div>
                            </div>

                            { securityLoading ? (
                                <div className="flex flex-col items-center py-32">
                                    <div className="w-16 h-16 border-4 border-red-500/10 border-t-red-500 rounded-full animate-spin mb-6" />
                                    <p className="font-bold text-red-500 text-lg">Conducting deep security analysis...</p>
                                </div>
                            ) : securityAudit ? (
                                typeof securityAudit === 'string' ? (
                                    <div className={ `p-8 rounded-3xl ${darkMode ? 'bg-slate-900/50' : 'bg-red-50/50'}` }>
                                        <div className="prose prose-sm max-w-none dark:prose-invert">
                                            <p className="whitespace-pre-wrap leading-relaxed">{ securityAudit }</p>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="space-y-12">
                                        {/* Security Score Banner */ }
                                        <div className={ `p-8 rounded-[2rem] border transition-all ${darkMode ? 'bg-slate-900/50 border-slate-800' : 'bg-slate-50 border-slate-200'}` }>
                                            <div className="flex flex-wrap items-center justify-between gap-8">
                                                <div className="flex items-center space-x-8">
                                                    <div className="text-center">
                                                        <p className="text-5xl font-black text-blue-500 mb-1">{ securityAudit.summary?.grade || 'N/A' }</p>
                                                        <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Security Grade</p>
                                                    </div>
                                                    <div className="h-12 w-px bg-slate-200 dark:bg-slate-800" />
                                                    <div className="space-y-1">
                                                        <div className="flex items-center space-x-3">
                                                            <span className="text-4xl font-black">{ securityAudit.summary?.score || 0 }</span>
                                                            <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 text-[10px] font-black">{ securityAudit.summary?.improvement || '+0%' }</span>
                                                        </div>
                                                        <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Security Score</p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center space-x-8">
                                                    { [
                                                        { label: 'Critical', value: securityAudit.summary?.critical || 0, color: 'text-red-500' },
                                                        { label: 'High', value: securityAudit.summary?.high || 0, color: 'text-orange-500' },
                                                        { label: 'Medium', value: securityAudit.summary?.medium || 0, color: 'text-amber-500' },
                                                        { label: 'Low', value: securityAudit.summary?.low || 0, color: 'text-blue-500' }
                                                    ].map((stat, i) => (
                                                        <div key={ i } className="text-center">
                                                            <p className={ `text-xl font-black ${stat.color}` }>{ stat.value }</p>
                                                            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">{ stat.label }</p>
                                                        </div>
                                                    )) }
                                                </div>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                                            {/* Vulnerabilities List */ }
                                            <div className="lg:col-span-2 space-y-6">
                                                <div className="flex items-center space-x-3">
                                                    <ShieldAlert className="w-6 h-6 text-red-500" />
                                                    <h3 className="text-xl font-black">Vulnerabilities Found</h3>
                                                </div>
                                                <div className="space-y-4">
                                                    { securityAudit.vulnerabilities?.map((v, i) => (
                                                        <div key={ i } className={ `p-6 rounded-3xl border transition-all ${darkMode ? 'bg-slate-900/50 border-slate-800' : 'bg-white border-slate-100 shadow-sm'}` }>
                                                            <div className="flex items-start space-x-6">
                                                                <div className={ `w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 ${v.severity === 'CRITICAL' ? 'bg-red-500/10 text-red-500' : v.severity === 'HIGH' ? 'bg-orange-500/10 text-orange-500' : 'bg-amber-500/10 text-amber-500'}` }>
                                                                    <AlertCircle className="w-6 h-6" />
                                                                </div>
                                                                <div className="flex-1 space-y-2">
                                                                    <div className="flex items-center justify-between">
                                                                        <div>
                                                                            <h4 className="font-black text-lg">{ v.title }</h4>
                                                                            <p className="text-[10px] font-bold text-slate-400 font-mono">{ v.location }</p>
                                                                        </div>
                                                                        <span className={ `px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-tight ${v.severity === 'CRITICAL' ? 'bg-red-600 text-white' : v.severity === 'HIGH' ? 'bg-orange-500 text-white' : 'bg-blue-500 text-white'}` }>{ v.severity }</span>
                                                                    </div>
                                                                    <p className={ `text-sm font-medium leading-relaxed ${darkMode ? 'text-slate-400' : 'text-slate-600'}` }>{ v.description }</p>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    )) }
                                                </div>
                                            </div>

                                            {/* Sidebar */ }
                                            <div className="space-y-8">
                                                {/* Security Checklist */ }
                                                <div className={ `p-8 rounded-3xl border ${darkMode ? 'bg-slate-900/50 border-slate-800' : 'bg-white border-slate-100 shadow-sm'}` }>
                                                    <div className="flex items-center space-x-3 mb-6">
                                                        <Lock className="w-5 h-5 text-purple-500" />
                                                        <h3 className="text-lg font-black">Security Checklist</h3>
                                                    </div>
                                                    <div className="space-y-4">
                                                        { securityAudit.checklist?.map((item, i) => (
                                                            <div key={ i } className="flex items-center justify-between">
                                                                <span className="text-xs font-bold text-slate-500">{ item.label }</span>
                                                                { item.passed ? (
                                                                    <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                                                                ) : (
                                                                    <AlertCircle className="w-5 h-5 text-red-500" />
                                                                ) }
                                                            </div>
                                                        )) }
                                                    </div>
                                                </div>

                                                {/* Vulnerable Dependencies */ }
                                                <div className={ `p-8 rounded-3xl border ${darkMode ? 'bg-slate-900/50 border-slate-800' : 'bg-white border-slate-100 shadow-sm'}` }>
                                                    <div className="flex items-center space-x-3 mb-6">
                                                        <HardDrive className="w-5 h-5 text-amber-500" />
                                                        <h3 className="text-lg font-black">Vulnerable Dependencies</h3>
                                                    </div>
                                                    <div className="space-y-6">
                                                        { securityAudit.vulnerable_dependencies?.map((dep, i) => (
                                                            <div key={ i } className="flex items-center justify-between group">
                                                                <div>
                                                                    <p className="text-sm font-black">{ dep.name }</p>
                                                                    <p className="text-[10px] font-bold text-slate-400">v{ dep.version }</p>
                                                                </div>
                                                                <div className="flex items-center space-x-3">
                                                                    <span className="px-3 py-1 bg-red-500 text-white text-[10px] font-black rounded-full">{ dep.issues } issue{ dep.issues !== 1 ? 's' : '' }</span>
                                                                    <ExternalLink className="w-4 h-4 text-slate-300 group-hover:text-purple-500 transition-colors" />
                                                                </div>
                                                            </div>
                                                        )) }
                                                    </div>
                                                </div>

                                                {/* Scan Coverage */ }
                                                <div className={ `p-8 rounded-3xl border ${darkMode ? 'bg-slate-900/50 border-slate-800' : 'bg-white border-slate-100 shadow-sm'}` }>
                                                    <h3 className="text-lg font-black mb-6">Scan Coverage</h3>
                                                    <div className="space-y-6">
                                                        { [
                                                            { label: 'Files Scanned', value: securityAudit.coverage?.files?.scanned, total: securityAudit.coverage?.files?.total },
                                                            { label: 'Dependencies Checked', value: securityAudit.coverage?.dependencies?.scanned, total: securityAudit.coverage?.dependencies?.total },
                                                            { label: 'API Endpoints', value: securityAudit.coverage?.api_endpoints?.scanned, total: securityAudit.coverage?.api_endpoints?.total }
                                                        ].map((item, i) => (
                                                            <div key={ i } className="space-y-2">
                                                                <div className="flex items-center justify-between">
                                                                    <span className="text-xs font-bold text-slate-400">{ item.label }</span>
                                                                    <span className="text-xs font-black">{ item.value }/{ item.total }</span>
                                                                </div>
                                                                <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                                                    <div className="h-full bg-purple-600 rounded-full" style={ { width: `${(item.value / item.total) * 100}%` } } />
                                                                </div>
                                                            </div>
                                                        )) }
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )
                            ) : (
                                <div className="text-center py-20 bg-slate-50 dark:bg-slate-900/50 rounded-[3rem] border-2 border-dashed border-slate-200 dark:border-slate-800">
                                    <div className="w-20 h-20 bg-white dark:bg-slate-900 rounded-3xl shadow-xl flex items-center justify-center mx-auto mb-6">
                                        <Shield className="w-10 h-10 text-red-500/50" />
                                    </div>
                                    <h3 className="text-2xl font-black mb-2">Security Scan Required</h3>
                                    <p className="text-slate-500 font-medium mb-8">Run a full security audit to detect vulnerabilities and misconfigurations.</p>
                                    <button onClick={ fetchSecurityAudit } disabled={ !codebaseIngested } className="px-10 py-4 bg-red-600 hover:bg-red-700 text-white rounded-2xl font-bold transition-all disabled:opacity-50">Run Security Audit</button>
                                </div>
                            ) }
                        </motion.div>
                    ) }

                    {/* Architecture Tab Content */ }
                    { activeTab === 'architecture' && (
                        <motion.div initial={ { opacity: 0, y: 20 } } animate={ { opacity: 1, y: 0 } } className={ `rounded-3xl p-12 border transition-all ${darkMode ? 'bg-[#13131A] border-slate-800' : 'bg-white border-gray-200 shadow-xl shadow-slate-100'}` }>
                            <h2 className="text-3xl font-black mb-8">System Architecture</h2>
                            { blueprintLoading ? (
                                <div className="flex flex-col items-center py-32">
                                    <div className="w-16 h-16 border-4 border-purple-500/10 border-t-purple-500 rounded-full animate-spin mb-6" />
                                    <p className="font-bold text-purple-500 text-lg">Synthesizing Architectural Blueprint...</p>
                                </div>
                            ) : blueprint ? (
                                <ArchitectureMap chart={ blueprint } theme={ darkMode ? 'dark' : 'light' } />
                            ) : (
                                <div className="text-center py-20">
                                    <button onClick={ fetchBlueprint } disabled={ !codebaseIngested } className="px-10 py-4 bg-purple-600 hover:bg-purple-500 text-white rounded-2xl font-bold transition-all disabled:opacity-50">Generate Architectural Map</button>
                                </div>
                            ) }
                        </motion.div>
                    ) }

                    {/* GitHub Integration Tab Content */ }
                    { activeTab === 'github' && (
                        <motion.div initial={ { opacity: 0, scale: 0.95 } } animate={ { opacity: 1, scale: 1 } } className={ `rounded-3xl p-12 border transition-all ${darkMode ? 'bg-[#13131A] border-slate-800' : 'bg-white border-gray-200 shadow-xl shadow-slate-100'}` }>
                            <GitHubIntegration
                                darkMode={ darkMode }
                                api={ api }
                                codebaseIngested={ codebaseIngested }
                            />
                        </motion.div>
                    ) }
                </>
            </main>
        </div >
    );
}
