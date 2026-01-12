"use client";

import { Trash2, Edit2, Check, X, Calendar, ChevronRight } from 'lucide-react';
import { useState, useMemo } from 'react';

// Helper to parse our custom date format
const parseCustomDate = (dateStr) => {
    if (!dateStr || typeof dateStr !== 'string') {
        return { year: 2025, month: 1, day: 1, time: '', display: dateStr || 'Unknown' };
    }

    const trimmed = dateStr.trim();
    const currentYear = new Date().getFullYear(); // 2026

    // Try YYYY/M/D format
    const fullMatch = trimmed.match(/^(\d{4})\/(\d{1,2})\/(\d{1,2})/);
    if (fullMatch) {
        return {
            year: parseInt(fullMatch[1], 10),
            month: parseInt(fullMatch[2], 10),
            day: parseInt(fullMatch[3], 10),
            time: trimmed.split(' ')[1] || '',
            display: trimmed
        };
    }

    // Try M/D HH:MM format
    const shortMatch = trimmed.match(/^(\d{1,2})\/(\d{1,2})\s*(\d{1,2}:\d{2})?/);
    if (shortMatch) {
        const month = parseInt(shortMatch[1], 10);
        // If month is 1 (January) and current month is also 1, it's current year
        // Otherwise, assume it's the previous year (2025)
        const currentMonth = new Date().getMonth() + 1;
        const year = (month === 1 && currentMonth === 1) ? currentYear : 2025;

        return {
            year: year,
            month: month,
            day: parseInt(shortMatch[2], 10),
            time: shortMatch[3] || '',
            display: trimmed
        };
    }

    return { year: 2025, month: 1, day: 1, time: '', display: trimmed };
};

export default function TransactionList({ transactions, onDelete, onUpdate }) {
    const [editingId, setEditingId] = useState(null);
    const [editForm, setEditForm] = useState({});
    const [collapsedGroups, setCollapsedGroups] = useState({});

    const groupedTransactions = useMemo(() => {
        if (!transactions || transactions.length === 0) return [];

        const groups = {};

        // Parse and sort
        const withParsedDate = transactions.map(t => ({
            ...t,
            parsedDate: parseCustomDate(t.date)
        }));

        // Sort by year desc, then month desc, then day desc
        withParsedDate.sort((a, b) => {
            const yearDiff = b.parsedDate.year - a.parsedDate.year;
            if (yearDiff !== 0) return yearDiff;
            const monthDiff = b.parsedDate.month - a.parsedDate.month;
            if (monthDiff !== 0) return monthDiff;
            return b.parsedDate.day - a.parsedDate.day;
        });

        withParsedDate.forEach(t => {
            const key = `${t.parsedDate.year}-${String(t.parsedDate.month).padStart(2, '0')}`;
            if (!groups[key]) {
                groups[key] = {
                    key,
                    year: t.parsedDate.year,
                    month: t.parsedDate.month,
                    total: 0,
                    items: []
                };
            }
            groups[key].items.push(t);
            groups[key].total += t.amount;
        });

        // Sort groups by key desc
        return Object.values(groups).sort((a, b) => b.key.localeCompare(a.key));
    }, [transactions]);

    if (!transactions || transactions.length === 0) return null;

    const toggleGroup = (key) => {
        setCollapsedGroups(prev => ({
            ...prev,
            [key]: !prev[key]
        }));
    };

    const startEdit = (t) => {
        setEditingId(t.id);
        setEditForm({ ...t });
    };

    const saveEdit = () => {
        onUpdate(editingId, editForm);
        setEditingId(null);
    };

    const cancelEdit = () => {
        setEditingId(null);
        setEditForm({});
    };

    const handleChange = (field, value) => {
        setEditForm(prev => ({ ...prev, [field]: value }));
    };

    return (
        <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 600, margin: 0 }}>交易记录</h2>
                <span className="text-sm text-muted">{transactions.length} 笔</span>
            </div>

            {groupedTransactions.map(group => {
                const isCollapsed = collapsedGroups[group.key];

                return (
                    <div
                        key={group.key}
                        style={{
                            background: 'var(--bg-card)',
                            borderRadius: '16px',
                            border: '1px solid var(--border)',
                            overflow: 'hidden'
                        }}
                    >
                        {/* Month Header - Clickable */}
                        <div
                            onClick={() => toggleGroup(group.key)}
                            style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                padding: '16px 20px',
                                background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.1), rgba(99, 102, 241, 0.05))',
                                borderBottom: isCollapsed ? 'none' : '1px solid var(--border)',
                                cursor: 'pointer',
                                transition: 'background 0.2s ease'
                            }}
                        >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <div style={{
                                    width: 40,
                                    height: 40,
                                    borderRadius: 10,
                                    background: 'linear-gradient(135deg, #8b5cf6, #6366f1)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    boxShadow: '0 4px 12px rgba(139, 92, 246, 0.3)'
                                }}>
                                    <Calendar size={18} color="white" />
                                </div>
                                <div>
                                    <div style={{ fontWeight: 600, fontSize: '1rem', color: 'var(--text-primary)' }}>
                                        {group.year}年{group.month}月
                                    </div>
                                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                        {group.items.length} 笔交易
                                    </div>
                                </div>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <span style={{
                                    fontWeight: 600,
                                    fontSize: '1.1rem',
                                    color: group.total < 0 ? 'var(--danger)' : 'var(--success)'
                                }}>
                                    {group.total < 0 ? '-' : '+'}¥{Math.abs(group.total).toFixed(2)}
                                </span>
                                <ChevronRight
                                    size={20}
                                    style={{
                                        color: 'var(--text-muted)',
                                        transform: isCollapsed ? 'rotate(0deg)' : 'rotate(90deg)',
                                        transition: 'transform 0.2s ease'
                                    }}
                                />
                            </div>
                        </div>

                        {/* Transactions */}
                        {!isCollapsed && (
                            <div>
                                {group.items.map((t, idx) => {
                                    const isEditing = editingId === t.id;

                                    return (
                                        <div
                                            key={t.id}
                                            style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'space-between',
                                                padding: '14px 20px',
                                                borderBottom: idx < group.items.length - 1 ? '1px solid var(--border)' : 'none',
                                                transition: 'background 0.2s ease'
                                            }}
                                        >
                                            {/* Left: Merchant & Info */}
                                            <div style={{ flex: 1, minWidth: 0, marginRight: '16px' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                                                    {isEditing ? (
                                                        <input
                                                            className="input"
                                                            style={{ padding: '4px 8px', fontSize: '0.9rem' }}
                                                            value={editForm.merchant}
                                                            onChange={(e) => handleChange('merchant', e.target.value)}
                                                            autoFocus
                                                        />
                                                    ) : (
                                                        <span style={{ fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                                            {t.merchant}
                                                        </span>
                                                    )}

                                                    {!isEditing && t.tag && (
                                                        <span
                                                            style={{
                                                                fontSize: '0.7rem',
                                                                padding: '2px 8px',
                                                                borderRadius: '9999px',
                                                                backgroundColor: t.tagColor ? `${t.tagColor}20` : 'var(--bg-tertiary)',
                                                                color: t.tagColor || 'var(--text-secondary)',
                                                                border: `1px solid ${t.tagColor || 'var(--border)'}40`,
                                                                flexShrink: 0
                                                            }}
                                                        >
                                                            {t.tag}
                                                        </span>
                                                    )}
                                                </div>
                                                {/* Show day and time */}
                                                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                                    {t.parsedDate.day}日 {t.parsedDate.time}
                                                </div>
                                            </div>

                                            {/* Right: Amount & Actions */}
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                                                {isEditing ? (
                                                    <input
                                                        className="input"
                                                        type="number"
                                                        step="0.01"
                                                        style={{ padding: '4px 8px', textAlign: 'right', width: '90px' }}
                                                        value={editForm.amount}
                                                        onChange={(e) => handleChange('amount', parseFloat(e.target.value))}
                                                    />
                                                ) : (
                                                    <span style={{
                                                        fontWeight: 600,
                                                        whiteSpace: 'nowrap',
                                                        color: t.amount < 0 ? 'var(--danger)' : 'var(--success)'
                                                    }}>
                                                        {t.amount < 0 ? '' : '+'}{t.amount.toFixed(2)}
                                                    </span>
                                                )}

                                                <div style={{ display: 'flex', gap: '4px' }}>
                                                    {isEditing ? (
                                                        <>
                                                            <button onClick={saveEdit} className="btn btn-ghost btn-icon" style={{ color: 'var(--success)' }}>
                                                                <Check size={16} />
                                                            </button>
                                                            <button onClick={cancelEdit} className="btn btn-ghost btn-icon" style={{ color: 'var(--danger)' }}>
                                                                <X size={16} />
                                                            </button>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <button onClick={() => startEdit(t)} className="btn btn-ghost btn-icon">
                                                                <Edit2 size={14} />
                                                            </button>
                                                            {onDelete && (
                                                                <button onClick={() => onDelete(t.id)} className="btn btn-ghost btn-icon" style={{ color: 'var(--danger)' }}>
                                                                    <Trash2 size={14} />
                                                                </button>
                                                            )}
                                                        </>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                );
            })}
        </div>
    );
}
