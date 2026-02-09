import React, { useEffect, useRef, useState } from 'react';
import mermaid from 'mermaid';
import { motion } from 'framer-motion';
import { ZoomIn, ZoomOut, Maximize2 } from 'lucide-react';

export default function ArchitectureMap({ chart, theme }) {
    const ref = useRef(null);
    const [zoom, setZoom] = useState(100);

    useEffect(() => {
        mermaid.initialize({
            startOnLoad: false,
            theme: theme === 'dark' ? 'dark' : 'default',
            securityLevel: 'loose',
            fontFamily: 'Inter',
            themeVariables: {
                primaryColor: '#7c3aed',
                primaryTextColor: '#fff',
                primaryBorderColor: '#7c3aed',
                lineColor: theme === 'dark' ? '#6366f1' : '#cbd5e1',
                secondaryColor: '#1e1b4b',
                tertiaryColor: '#f5f3ff',
                mainBkg: theme === 'dark' ? '#0f172a' : '#ffffff',
                nodeBorder: '#7c3aed',
                clusterBkg: theme === 'dark' ? 'rgba(30, 27, 75, 0.3)' : '#f5f3ff'
            }
        });

        if (chart && ref.current) {
            ref.current.innerHTML = '';
            const cleanChart = chart.replace(/```mermaid/g, '').replace(/```/g, '').trim();

            if (cleanChart.startsWith("Error:") || cleanChart.includes("API quota")) {
                ref.current.innerHTML = `<div class="text-red-400 bg-red-950/20 p-6 rounded-[2rem] border border-red-900/30 font-bold text-xs">${cleanChart}</div>`;
                return;
            }

            mermaid.render('mermaid-svg-' + Math.random().toString(36).substr(2, 9), cleanChart).then(({ svg }) => {
                if (ref.current) {
                    ref.current.innerHTML = svg;
                    // Apply basic styling to the SVG for scaling
                    const svgEl = ref.current.querySelector('svg');
                    if (svgEl) {
                        svgEl.style.width = '100%';
                        svgEl.style.height = 'auto';
                        svgEl.style.maxWidth = '1000px';
                    }
                }
            }).catch(err => {
                console.error('Mermaid rendering failed:', err);
                if (ref.current) {
                    ref.current.innerHTML = '<div class="text-red-400 bg-red-950/20 p-6 rounded-[2rem] border border-red-900/30 font-bold text-xs">Failed to render architectural nexus. Please check syntax.</div>';
                }
            });
        }
    }, [chart, theme]);

    const handleZoomIn = () => {
        setZoom(prev => Math.min(prev + 25, 200));
    };

    const handleZoomOut = () => {
        setZoom(prev => Math.max(prev - 25, 50));
    };

    const handleZoomReset = () => {
        setZoom(100);
    };

    return (
        <div className="relative">
            {/* Zoom Controls */}
            <div className="absolute top-4 right-4 z-10 flex items-center space-x-2">
                <button
                    onClick={handleZoomOut}
                    disabled={zoom <= 50}
                    className={`p-2 rounded-lg transition-all ${theme === 'dark'
                            ? 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                            : 'bg-white hover:bg-gray-100 text-gray-700 border border-gray-200'
                        } ${zoom <= 50 ? 'opacity-50 cursor-not-allowed' : ''}`}
                    title="Zoom Out"
                >
                    <ZoomOut className="w-4 h-4" />
                </button>

                <button
                    onClick={handleZoomReset}
                    className={`px-3 py-2 rounded-lg text-xs font-semibold transition-all ${theme === 'dark'
                            ? 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                            : 'bg-white hover:bg-gray-100 text-gray-700 border border-gray-200'
                        }`}
                    title="Reset Zoom"
                >
                    {zoom}%
                </button>

                <button
                    onClick={handleZoomIn}
                    disabled={zoom >= 200}
                    className={`p-2 rounded-lg transition-all ${theme === 'dark'
                            ? 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                            : 'bg-white hover:bg-gray-100 text-gray-700 border border-gray-200'
                        } ${zoom >= 200 ? 'opacity-50 cursor-not-allowed' : ''}`}
                    title="Zoom In"
                >
                    <ZoomIn className="w-4 h-4" />
                </button>
            </div>

            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                className="w-full flex justify-center"
            >
                <div
                    ref={ref}
                    className="mermaid-wrapper w-full overflow-auto flex justify-center py-8 h-fit min-h-[500px] transition-transform duration-300"
                    style={{ transform: `scale(${zoom / 100})`, transformOrigin: 'top center' }}
                />
            </motion.div>
        </div>
    );
}
