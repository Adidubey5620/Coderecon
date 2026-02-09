import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Loader } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function CodeChat({ darkMode, api }) {
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const sendMessage = async () => {
        if (!input.trim() || loading) return;

        const userMessage = { role: 'user', content: input };
        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setLoading(true);

        try {
            const res = await api.post('/chat', { message: input });
            const aiMessage = { role: 'assistant', content: res.data.response };
            setMessages(prev => [...prev, aiMessage]);
        } catch (err) {
            console.error(err);
            const errorMessage = {
                role: 'assistant',
                content: err.response?.data?.detail || 'Error communicating with AI. Please try again.'
            };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setLoading(false);
        }
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    };

    return (
        <div className="flex flex-col h-[600px]">
            {/* Chat Header */}
            <div className={`p-4 border-b ${darkMode ? 'border-slate-800' : 'border-gray-200'}`}>
                <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center">
                        <Bot className="w-5 h-5 text-white" />
                    </div>
                    <div>
                        <h3 className="font-semibold">AI Code Assistant</h3>
                        <p className={`text-xs ${darkMode ? 'text-slate-500' : 'text-gray-500'}`}>
                            Ask me anything about your codebase
                        </p>
                    </div>
                </div>
            </div>

            {/* Messages Container */}
            <div className={`flex-1 overflow-y-auto p-6 space-y-4 ${darkMode ? 'bg-[#0D0D12]' : 'bg-gray-50'}`}>
                {messages.length === 0 && (
                    <div className="flex flex-col items-center justify-center h-full">
                        <Bot className={`w-16 h-16 mb-4 ${darkMode ? 'text-slate-700' : 'text-gray-300'}`} />
                        <p className={`text-sm ${darkMode ? 'text-slate-500' : 'text-gray-500'}`}>
                            Start a conversation about your codebase
                        </p>
                        <div className="mt-6 grid grid-cols-1 gap-2 max-w-md">
                            {[
                                "How does authentication work?",
                                "Where is the database configured?",
                                "What API endpoints are available?",
                                "Explain the main architecture"
                            ].map((suggestion, idx) => (
                                <button
                                    key={idx}
                                    onClick={() => setInput(suggestion)}
                                    className={`text-xs text-left px-4 py-2 rounded-lg transition-colors ${darkMode
                                            ? 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                                            : 'bg-white hover:bg-gray-100 text-gray-700 border border-gray-200'
                                        }`}
                                >
                                    {suggestion}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                <AnimatePresence>
                    {messages.map((msg, idx) => (
                        <motion.div
                            key={idx}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.3 }}
                            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                        >
                            <div className={`flex items-start space-x-3 max-w-[80%] ${msg.role === 'user' ? 'flex-row-reverse space-x-reverse' : ''}`}>
                                {/* Avatar */}
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${msg.role === 'user'
                                        ? 'bg-purple-600'
                                        : 'bg-gradient-to-br from-blue-600 to-purple-600'
                                    }`}>
                                    {msg.role === 'user' ? (
                                        <User className="w-4 h-4 text-white" />
                                    ) : (
                                        <Bot className="w-4 h-4 text-white" />
                                    )}
                                </div>

                                {/* Message Bubble */}
                                <div className={`rounded-2xl px-4 py-3 ${msg.role === 'user'
                                        ? 'bg-purple-600 text-white'
                                        : darkMode
                                            ? 'bg-slate-800 text-slate-200'
                                            : 'bg-white text-gray-800 border border-gray-200'
                                    }`}>
                                    <p className="text-sm whitespace-pre-wrap leading-relaxed">
                                        {msg.content}
                                    </p>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </AnimatePresence>

                {loading && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="flex items-start space-x-3"
                    >
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center">
                            <Bot className="w-4 h-4 text-white" />
                        </div>
                        <div className={`rounded-2xl px-4 py-3 ${darkMode ? 'bg-slate-800' : 'bg-white border border-gray-200'}`}>
                            <div className="flex items-center space-x-2">
                                <Loader className="w-4 h-4 animate-spin text-purple-500" />
                                <span className={`text-sm ${darkMode ? 'text-slate-400' : 'text-gray-600'}`}>
                                    Thinking...
                                </span>
                            </div>
                        </div>
                    </motion.div>
                )}

                <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className={`p-4 border-t ${darkMode ? 'border-slate-800 bg-[#13131A]' : 'border-gray-200 bg-white'}`}>
                <div className="flex items-end space-x-3">
                    <textarea
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyPress={handleKeyPress}
                        placeholder="Ask about your codebase..."
                        rows={1}
                        className={`flex-1 px-4 py-3 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all ${darkMode
                                ? 'bg-slate-800 text-slate-200 placeholder-slate-500'
                                : 'bg-gray-100 text-gray-800 placeholder-gray-400'
                            }`}
                        style={{ minHeight: '48px', maxHeight: '120px' }}
                    />
                    <button
                        onClick={sendMessage}
                        disabled={!input.trim() || loading}
                        className={`px-4 py-3 rounded-xl transition-all ${!input.trim() || loading
                                ? 'bg-gray-600 cursor-not-allowed opacity-50'
                                : 'bg-purple-600 hover:bg-purple-500'
                            } text-white font-semibold flex items-center space-x-2`}
                    >
                        <Send className="w-4 h-4" />
                        <span>Send</span>
                    </button>
                </div>
                <p className={`text-xs mt-2 ${darkMode ? 'text-slate-600' : 'text-gray-400'}`}>
                    Press Enter to send, Shift+Enter for new line
                </p>
            </div>
        </div>
    );
}
