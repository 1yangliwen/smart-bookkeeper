"use client";

import { useMemo, useState } from 'react';
import { TrendingUp } from 'lucide-react';

export default function MonthlyStats({ transactions }) {
    const currentYear = new Date().getFullYear();
    const [selectedYear, setSelectedYear] = useState(2025);

    const stats = useMemo(() => {
        const monthlyData = new Array(12).fill(0);
        let maxExpense = 0;
        let totalYearlyExpense = 0;
        const availableYears = new Set([currentYear, 2025]);

        transactions.forEach(t => {
            // Parse date from format like "1/21 23:38" or "2025/1/21"
            let year = 2025;
            let month = 0;
            const currentMonth = new Date().getMonth() + 1; // 1-indexed

            if (t.date && typeof t.date === 'string') {
                const dateStr = t.date.trim();

                // Try to match YYYY/M/D format
                const fullDateMatch = dateStr.match(/^(\d{4})\/(\d{1,2})\/(\d{1,2})/);
                if (fullDateMatch) {
                    year = parseInt(fullDateMatch[1], 10);
                    month = parseInt(fullDateMatch[2], 10) - 1; // 0-indexed
                } else {
                    // Try to match M/D format
                    const shortDateMatch = dateStr.match(/^(\d{1,2})\/(\d{1,2})/);
                    if (shortDateMatch) {
                        month = parseInt(shortDateMatch[1], 10) - 1; // 0-indexed
                        // If month is January (0) and current month is also January, use current year
                        year = (month === 0 && currentMonth === 1) ? currentYear : 2025;
                    }
                }
            }

            // Validate year and month
            if (isNaN(year) || year < 2000) year = 2025;
            if (isNaN(month) || month < 0 || month > 11) month = 0;

            availableYears.add(year);

            if (year === selectedYear && t.amount < 0) {
                const expense = Math.abs(t.amount);
                monthlyData[month] += expense;
                totalYearlyExpense += expense;
                if (monthlyData[month] > maxExpense) {
                    maxExpense = monthlyData[month];
                }
            }
        });

        return {
            monthlyData,
            maxExpense,
            totalYearlyExpense,
            years: Array.from(availableYears).filter(y => !isNaN(y) && y >= 2000).sort((a, b) => b - a)
        };
    }, [transactions, selectedYear, currentYear]);

    const months = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];

    return (
        <div style={{
            background: 'linear-gradient(145deg, rgba(30, 30, 40, 0.9), rgba(20, 20, 30, 0.95))',
            borderRadius: '20px',
            padding: '24px',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.05)'
        }}>
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
                <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                        <div style={{
                            width: '36px',
                            height: '36px',
                            borderRadius: '10px',
                            background: 'linear-gradient(135deg, #8b5cf6, #6366f1)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            boxShadow: '0 4px 12px rgba(139, 92, 246, 0.4)'
                        }}>
                            <TrendingUp size={18} color="white" />
                        </div>
                        <span style={{ fontSize: '18px', fontWeight: '700', color: '#fff' }}>月度支出</span>
                    </div>
                    <p style={{
                        fontSize: '28px',
                        fontWeight: '800',
                        color: '#fff',
                        margin: 0,
                        letterSpacing: '-0.5px'
                    }}>
                        ¥{stats.totalYearlyExpense.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}
                    </p>
                    <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.5)', marginTop: '4px' }}>
                        {selectedYear} 年累计支出
                    </p>
                </div>

                {/* Year Tabs */}
                <div style={{
                    display: 'flex',
                    gap: '4px',
                    background: 'rgba(255, 255, 255, 0.06)',
                    padding: '4px',
                    borderRadius: '12px'
                }}>
                    {stats.years.map(year => (
                        <button
                            key={year}
                            onClick={() => setSelectedYear(year)}
                            style={{
                                padding: '6px 14px',
                                borderRadius: '8px',
                                border: 'none',
                                fontSize: '13px',
                                fontWeight: '600',
                                cursor: 'pointer',
                                transition: 'all 0.2s ease',
                                background: selectedYear === year
                                    ? 'linear-gradient(135deg, #8b5cf6, #6366f1)'
                                    : 'transparent',
                                color: selectedYear === year ? '#fff' : 'rgba(255,255,255,0.5)',
                                boxShadow: selectedYear === year ? '0 2px 8px rgba(139, 92, 246, 0.4)' : 'none'
                            }}
                        >
                            {year}
                        </button>
                    ))}
                </div>
            </div>

            {/* Chart */}
            <div style={{
                display: 'flex',
                alignItems: 'flex-end',
                gap: '8px',
                height: '160px',
                paddingTop: '20px'
            }}>
                {stats.monthlyData.map((amount, index) => {
                    const heightPercentage = stats.maxExpense > 0
                        ? (amount / stats.maxExpense) * 100
                        : 0;
                    const isActive = amount > 0;

                    return (
                        <div
                            key={index}
                            style={{
                                flex: 1,
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                gap: '8px',
                                height: '100%',
                                justifyContent: 'flex-end'
                            }}
                        >
                            {/* Bar */}
                            <div
                                style={{
                                    width: '100%',
                                    maxWidth: '32px',
                                    height: `${Math.max(heightPercentage, 6)}%`,
                                    borderRadius: '6px',
                                    background: isActive
                                        ? 'linear-gradient(180deg, #a78bfa, #8b5cf6)'
                                        : 'rgba(255, 255, 255, 0.06)',
                                    boxShadow: isActive ? '0 4px 12px rgba(139, 92, 246, 0.3)' : 'none',
                                    transition: 'all 0.4s ease',
                                    position: 'relative'
                                }}
                                title={`${months[index]}: ¥${amount.toFixed(2)}`}
                            >
                                {/* Glow Effect */}
                                {isActive && (
                                    <div style={{
                                        position: 'absolute',
                                        top: 0,
                                        left: '50%',
                                        transform: 'translateX(-50%)',
                                        width: '60%',
                                        height: '4px',
                                        borderRadius: '2px',
                                        background: 'rgba(255, 255, 255, 0.4)'
                                    }} />
                                )}
                            </div>

                            {/* Month Label */}
                            <span style={{
                                fontSize: '11px',
                                color: isActive ? 'rgba(255,255,255,0.8)' : 'rgba(255,255,255,0.3)',
                                fontWeight: isActive ? '600' : '400'
                            }}>
                                {index + 1}
                            </span>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
