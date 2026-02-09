import React, { useState } from 'react';
import { ChevronRight, ChevronDown, File, Folder, FolderOpen } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const FileTreeNode = ({ node, level = 0, darkMode }) => {
    const [isExpanded, setIsExpanded] = useState(level === 0); // Root expanded by default

    const isFolder = node.type === 'folder';
    const hasChildren = isFolder && node.children && node.children.length > 0;

    const toggleExpand = () => {
        if (hasChildren) {
            setIsExpanded(!isExpanded);
        }
    };

    const getFileIcon = () => {
        if (isFolder) {
            return isExpanded ? (
                <FolderOpen className="w-4 h-4 text-yellow-500" />
            ) : (
                <Folder className="w-4 h-4 text-yellow-500" />
            );
        }
        return <File className="w-4 h-4 text-blue-400" />;
    };

    const formatSize = (bytes) => {
        if (!bytes) return '';
        if (bytes < 1024) return `${bytes}B`;
        if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)}KB`;
        return `${(bytes / (1024 * 1024)).toFixed(1)}MB`;
    };

    return (
        <div>
            <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.2 }}
                className={`flex items-center py-1.5 px-2 rounded-md cursor-pointer transition-colors ${darkMode
                        ? 'hover:bg-slate-800/50'
                        : 'hover:bg-gray-100'
                    }`}
                style={{ paddingLeft: `${level * 20 + 8}px` }}
                onClick={toggleExpand}
            >
                {hasChildren && (
                    <span className="mr-1">
                        {isExpanded ? (
                            <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
                        ) : (
                            <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
                        )}
                    </span>
                )}
                {!hasChildren && <span className="w-3.5 mr-1" />}

                <span className="mr-2">{getFileIcon()}</span>

                <span className={`text-sm flex-1 ${darkMode ? 'text-slate-300' : 'text-gray-700'}`}>
                    {node.name}
                </span>

                {isFolder && hasChildren && (
                    <span className={`text-xs ${darkMode ? 'text-slate-600' : 'text-gray-400'}`}>
                        {node.count} {node.count === 1 ? 'item' : 'items'}
                    </span>
                )}

                {!isFolder && node.size && (
                    <span className={`text-xs ${darkMode ? 'text-slate-600' : 'text-gray-400'}`}>
                        {formatSize(node.size)}
                    </span>
                )}
            </motion.div>

            <AnimatePresence>
                {isExpanded && hasChildren && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.2 }}
                    >
                        {node.children.map((child, index) => (
                            <FileTreeNode
                                key={child.path || index}
                                node={child}
                                level={level + 1}
                                darkMode={darkMode}
                            />
                        ))}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default function FileTree({ tree, darkMode }) {
    if (!tree) {
        return (
            <div className={`text-sm ${darkMode ? 'text-slate-500' : 'text-gray-500'}`}>
                No file tree available
            </div>
        );
    }

    return (
        <div className={`rounded-xl p-4 ${darkMode ? 'bg-[#1C1C24]' : 'bg-gray-50'}`}>
            <FileTreeNode node={tree} darkMode={darkMode} />
        </div>
    );
}
