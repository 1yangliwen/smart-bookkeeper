"use client";

import { useState, useRef, useEffect } from 'react';
import { Upload, X, Image as ImageIcon } from 'lucide-react';

export default function FileUpload({ onFileSelect, isProcessing }) {
    const [dragActive, setDragActive] = useState(false);
    const [preview, setPreview] = useState(null);
    const [wasProcessing, setWasProcessing] = useState(false);
    const inputRef = useRef(null);

    // Auto-reset after processing completes
    useEffect(() => {
        if (isProcessing) {
            setWasProcessing(true);
        } else if (wasProcessing && !isProcessing) {
            setPreview(null);
            setWasProcessing(false);
            if (inputRef.current) inputRef.current.value = '';
        }
    }, [isProcessing, wasProcessing]);

    const handleDrag = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else if (e.type === "dragleave") {
            setDragActive(false);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFiles(e.dataTransfer.files[0]);
        }
    };

    const handleChange = (e) => {
        e.preventDefault();
        if (e.target.files && e.target.files[0]) {
            handleFiles(e.target.files[0]);
        }
    };

    const handleFiles = (file) => {
        const reader = new FileReader();
        reader.onloadend = () => {
            setPreview(reader.result);
        };
        reader.readAsDataURL(file);
        onFileSelect(file);
    };

    const clearFile = () => {
        setPreview(null);
        onFileSelect(null);
        if (inputRef.current) inputRef.current.value = '';
    };

    return (
        <div className="w-full">
            {!preview ? (
                <div
                    style={{
                        height: '160px',
                        border: `2px dashed ${dragActive ? 'var(--accent)' : 'var(--border)'}`,
                        borderRadius: 'var(--radius-lg)',
                        background: dragActive ? 'rgba(139, 92, 246, 0.05)' : 'transparent',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '0.75rem'
                    }}
                    onDragEnter={handleDrag}
                    onDragLeave={handleDrag}
                    onDragOver={handleDrag}
                    onDrop={handleDrop}
                    onClick={() => inputRef.current.click()}
                >
                    <input
                        ref={inputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleChange}
                        style={{ display: 'none' }}
                    />
                    <div style={{
                        width: 48,
                        height: 48,
                        borderRadius: 12,
                        background: 'var(--bg-tertiary)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                    }}>
                        <Upload size={24} className="text-muted" />
                    </div>
                    <div className="text-center">
                        <p className="font-medium" style={{ color: 'var(--text-primary)' }}>
                            点击或拖拽上传截图
                        </p>
                        <p className="text-xs text-muted" style={{ marginTop: '0.25rem' }}>
                            支持 JPG、PNG 格式
                        </p>
                    </div>
                </div>
            ) : (
                <div
                    className="flex items-center justify-between animate-fade-in"
                    style={{
                        padding: '1rem',
                        background: 'var(--bg-tertiary)',
                        borderRadius: 'var(--radius-md)',
                        border: '1px solid var(--border)'
                    }}
                >
                    <div className="flex items-center gap-3">
                        <div style={{
                            width: 56,
                            height: 56,
                            borderRadius: 8,
                            overflow: 'hidden',
                            backgroundImage: `url(${preview})`,
                            backgroundSize: 'cover',
                            backgroundPosition: 'center',
                            border: '1px solid var(--border)'
                        }} />
                        <div>
                            <p className="font-medium text-sm">已上传图片</p>
                            <p className="text-xs text-muted">
                                {isProcessing ? '正在识别...' : '识别完成'}
                            </p>
                        </div>
                    </div>
                    <button
                        className="btn btn-ghost btn-icon"
                        onClick={clearFile}
                        disabled={isProcessing}
                    >
                        <X size={18} />
                    </button>
                </div>
            )}
        </div>
    );
}
