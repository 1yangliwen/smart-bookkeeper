"use client";

import { useState } from 'react';
import { X, Plus } from 'lucide-react';
import { getAllTags } from '@/utils/merchants';

export default function AddTransactionModal({ isOpen, onClose, onAdd }) {
    const [form, setForm] = useState({
        merchant: '',
        amount: '',
        date: new Date().toLocaleDateString('zh-CN', { month: 'numeric', day: 'numeric' }),
        tag: '其他'
    });

    const tags = getAllTags();

    const handleSubmit = (e) => {
        e.preventDefault();

        if (!form.merchant || !form.amount) {
            return;
        }

        const tag = tags.find(t => t.tag === form.tag) || tags[tags.length - 1];

        onAdd({
            id: Math.random().toString(36).substr(2, 9),
            merchant: form.merchant,
            amount: parseFloat(form.amount),
            date: form.date,
            tag: tag.tag,
            tagColor: tag.color,
            rawMerchant: form.merchant,
            originalText: 'Manual entry'
        });

        // Reset form
        setForm({
            merchant: '',
            amount: '',
            date: new Date().toLocaleDateString('zh-CN', { month: 'numeric', day: 'numeric' }),
            tag: '其他'
        });
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div
            style={{
                position: 'fixed',
                inset: 0,
                background: 'rgba(0, 0, 0, 0.7)',
                backdropFilter: 'blur(4px)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 1000,
                padding: '1rem'
            }}
            onClick={onClose}
        >
            <div
                className="card animate-fade-in"
                style={{
                    width: '100%',
                    maxWidth: '420px',
                    padding: '1.5rem'
                }}
                onClick={e => e.stopPropagation()}
            >
                <div className="flex justify-between items-center" style={{ marginBottom: '1.5rem' }}>
                    <h2 style={{ margin: 0 }}>添加交易</h2>
                    <button className="btn btn-ghost btn-icon" onClick={onClose}>
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div style={{ marginBottom: '1rem' }}>
                        <label className="text-sm text-muted" style={{ display: 'block', marginBottom: '0.5rem' }}>
                            商户名称 *
                        </label>
                        <input
                            className="input"
                            type="text"
                            placeholder="例如：拼多多平台商户"
                            value={form.merchant}
                            onChange={e => setForm({ ...form, merchant: e.target.value })}
                            required
                        />
                    </div>

                    <div style={{ marginBottom: '1rem' }}>
                        <label className="text-sm text-muted" style={{ display: 'block', marginBottom: '0.5rem' }}>
                            金额 * <span className="text-xs">(支出填负数，如 -35.90)</span>
                        </label>
                        <input
                            className="input"
                            type="number"
                            step="0.01"
                            placeholder="-35.90"
                            value={form.amount}
                            onChange={e => setForm({ ...form, amount: e.target.value })}
                            required
                        />
                    </div>

                    <div style={{ marginBottom: '1rem' }}>
                        <label className="text-sm text-muted" style={{ display: 'block', marginBottom: '0.5rem' }}>
                            日期
                        </label>
                        <input
                            className="input"
                            type="text"
                            placeholder="1/21 23:38"
                            value={form.date}
                            onChange={e => setForm({ ...form, date: e.target.value })}
                        />
                    </div>

                    <div style={{ marginBottom: '1.5rem' }}>
                        <label className="text-sm text-muted" style={{ display: 'block', marginBottom: '0.5rem' }}>
                            标签
                        </label>
                        <div className="flex gap-2 flex-wrap">
                            {tags.map(tag => (
                                <button
                                    key={tag.tag}
                                    type="button"
                                    className="tag"
                                    onClick={() => setForm({ ...form, tag: tag.tag })}
                                    style={{
                                        background: form.tag === tag.tag ? `${tag.color}30` : 'var(--bg-tertiary)',
                                        color: form.tag === tag.tag ? tag.color : 'var(--text-secondary)',
                                        borderColor: form.tag === tag.tag ? tag.color : 'transparent',
                                        cursor: 'pointer'
                                    }}
                                >
                                    {tag.tag}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="flex gap-3">
                        <button type="button" className="btn btn-secondary flex-1" onClick={onClose}>
                            取消
                        </button>
                        <button type="submit" className="btn btn-primary flex-1">
                            <Plus size={18} />
                            添加
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
