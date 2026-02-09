import React, { useState } from 'react';
import { FileText, Download, Loader, BookOpen, Code, Settings as SettingsIcon } from 'lucide-react';
import { motion } from 'framer-motion';

export default function DocGenerator({ darkMode, api, codebaseIngested, documentation, setDocumentation }) {
    const [selectedDocType, setSelectedDocType] = useState('readme');
    const [loading, setLoading] = useState(false);

    const docTypes = [
        { id: 'readme', label: 'README.md', icon: FileText, description: 'Comprehensive project documentation' },
        { id: 'api', label: 'API Docs', icon: Code, description: 'API endpoints and usage' },
        { id: 'setup', label: 'Setup Guide', icon: SettingsIcon, description: 'Installation and deployment' }
    ];

    const generateDocs = async () => {
        setLoading(true);
        setDocumentation('');
        try {
            const res = await api.post('/generate-docs', { doc_type: selectedDocType });
            setDocumentation(res.data.documentation);
        } catch (err) {
            console.error(err);
            alert(err.response?.data?.detail || 'Error generating documentation');
        } finally {
            setLoading(false);
        }
    };

    const downloadDocs = async () => {
        try {
            const response = await api.post('/download-docs',
                { documentation, doc_type: selectedDocType },
                { responseType: 'blob' }
            );
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            const filenames = {
                readme: 'README.md',
                api: 'API_DOCUMENTATION.md',
                setup: 'SETUP_GUIDE.md'
            };
            link.setAttribute('download', filenames[selectedDocType]);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (err) {
            console.error(err);
            alert('Error downloading documentation');
        }
    };

    return (
        <div className="space-y-6">
            {/* Doc Type Selection */}
            <div>
                <h3 className={`text-sm font-semibold mb-3 ${darkMode ? 'text-slate-300' : 'text-gray-700'}`}>
                    Select Documentation Type
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {docTypes.map((type) => (
                        <button
                            key={type.id}
                            onClick={() => setSelectedDocType(type.id)}
                            className={`p-4 rounded-xl border-2 transition-all text-left ${selectedDocType === type.id
                                ? 'border-purple-500 bg-purple-500/10'
                                : darkMode
                                    ? 'border-slate-800 bg-slate-800/30 hover:border-slate-700'
                                    : 'border-gray-200 bg-white hover:border-gray-300'
                                }`}
                        >
                            <div className="flex items-start space-x-3">
                                <type.icon className={`w-5 h-5 mt-0.5 ${selectedDocType === type.id ? 'text-purple-500' : darkMode ? 'text-slate-400' : 'text-gray-500'
                                    }`} />
                                <div className="flex-1">
                                    <div className={`font-semibold text-sm ${selectedDocType === type.id ? 'text-purple-500' : ''
                                        }`}>
                                        {type.label}
                                    </div>
                                    <div className={`text-xs mt-1 ${darkMode ? 'text-slate-500' : 'text-gray-500'}`}>
                                        {type.description}
                                    </div>
                                </div>
                            </div>
                        </button>
                    ))}
                </div>
            </div>

            {/* Generate Button */}
            {!documentation && !loading && (
                <button
                    onClick={generateDocs}
                    disabled={!codebaseIngested}
                    className={`w-full py-4 rounded-xl font-semibold transition-all flex items-center justify-center space-x-2 ${codebaseIngested
                        ? 'bg-purple-600 hover:bg-purple-500 text-white'
                        : 'bg-gray-600 cursor-not-allowed opacity-50 text-white'
                        }`}
                >
                    <FileText className="w-5 h-5" />
                    <span>Generate Documentation</span>
                </button>
            )}

            {/* Loading State */}
            {loading && (
                <div className="flex flex-col items-center py-12">
                    <Loader className="w-12 h-12 text-purple-500 animate-spin mb-4" />
                    <p className="text-sm font-semibold text-purple-500">Generating documentation...</p>
                    <p className={`text-xs mt-2 ${darkMode ? 'text-slate-500' : 'text-gray-500'}`}>
                        This may take a moment
                    </p>
                </div>
            )}

            {/* Documentation Display */}
            {documentation && !loading && (
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-4"
                >
                    {/* Action Buttons */}
                    <div className="flex items-center justify-between">
                        <h3 className={`text-sm font-semibold ${darkMode ? 'text-slate-300' : 'text-gray-700'}`}>
                            Generated Documentation
                        </h3>
                        <div className="flex space-x-2">
                            <button
                                onClick={downloadDocs}
                                className="px-4 py-2 bg-green-600 hover:bg-green-500 text-white text-sm font-semibold rounded-lg flex items-center space-x-2 transition-colors"
                            >
                                <Download className="w-4 h-4" />
                                <span>Download .md</span>
                            </button>
                            <button
                                onClick={() => setDocumentation('')}
                                className={`px-4 py-2 text-sm font-semibold rounded-lg transition-colors ${darkMode
                                    ? 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                                    : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
                                    }`}
                            >
                                Generate New
                            </button>
                        </div>
                    </div>

                    {/* Documentation Content */}
                    <div className={`rounded-xl p-8 ${darkMode ? 'bg-[#1C1C24]' : 'bg-gray-50'}`}>
                        <div className={`prose prose-sm max-w-none ${darkMode ? 'prose-invert' : ''}`}>
                            <div className={`whitespace-pre-wrap font-sans leading-loose text-sm ${darkMode ? 'text-slate-200' : 'text-gray-800'
                                }`}>
                                {documentation}
                            </div>
                        </div>
                    </div>
                </motion.div>
            )}

            {/* Empty State */}
            {!documentation && !loading && !codebaseIngested && (
                <div className="text-center py-12">
                    <BookOpen className={`w-16 h-16 mx-auto mb-4 ${darkMode ? 'text-slate-700' : 'text-gray-300'}`} />
                    <p className={`text-sm ${darkMode ? 'text-slate-500' : 'text-gray-500'}`}>
                        Upload a repository to generate professional documentation
                    </p>
                </div>
            )}
        </div>
    );
}
