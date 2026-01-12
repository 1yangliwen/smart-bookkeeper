"use client";

import { useState, useMemo, useEffect, useCallback } from 'react';
import {
  Wallet,
  TrendingDown,
  Calendar,
  Plus,
  Filter,
  Download,
  Trash2,
  Sparkles,
  RefreshCw
} from 'lucide-react';
import FileUpload from '@/components/FileUpload';
import MonthlyStats from '@/components/MonthlyStats';
import TransactionList from '@/components/TransactionList';


import LoadingSpinner from '@/components/LoadingSpinner';
import AddTransactionModal from '@/components/AddTransactionModal';
import { useToast } from '@/components/Toast';
import { parseTransactions } from '@/utils/parser';
import { getAllTags } from '@/utils/merchants';
import { exportToCSV } from '@/utils/export';

export default function Home() {
  const [transactions, setTransactions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState(null);
  const [rawText, setRawText] = useState("");
  const [filterTag, setFilterTag] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const { addToast } = useToast();

  // Fetch transactions from database on mount
  const fetchTransactions = useCallback(async () => {
    try {
      const response = await fetch('/api/transactions');
      const data = await response.json();
      if (response.ok) {
        setTransactions(data);
      }
    } catch (err) {
      console.error('Failed to fetch transactions:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  // Save new transactions to database
  const saveTransactions = async (newTransactions) => {
    try {
      const response = await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newTransactions)
      });

      if (response.ok) {
        const result = await response.json();
        // Refresh from database to get proper IDs
        await fetchTransactions();
        return result;
      }
    } catch (err) {
      console.error('Failed to save transactions:', err);
      addToast("保存失败", "error");
      return false;
    }
  };

  const handleFileSelect = async (file) => {
    if (!file) return;

    setIsProcessing(true);
    setError(null);
    setRawText("");

    try {
      const formData = new FormData();
      formData.append('image', file);

      const response = await fetch('/api/ocr', {
        method: 'POST',
        body: formData
      });

      const result = await response.json();

      if (!response.ok || result.error) {
        throw new Error(result.error || 'OCR failed');
      }

      setRawText(result.text);
      const parsedData = parseTransactions(result.text);

      if (parsedData.length === 0) {
        setError("No transactions found. Please ensure the image is clear.");
        addToast("未识别到交易记录", "warning");
      } else {
        const result = await saveTransactions(parsedData);
        if (result) {
          if (result.skipped > 0) {
            addToast(`成功导入 ${result.count} 条，跳过 ${result.skipped} 条重复记录`, "success");
          } else {
            addToast(`成功导入 ${result.count} 条交易记录`, "success");
          }
        }
      }
    } catch (err) {
      console.error(err);
      setError(err.message || "Failed to process image");
      addToast(err.message || "处理失败", "error");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      const response = await fetch(`/api/transactions/${id}`, { method: 'DELETE' });
      if (response.ok) {
        setTransactions(prev => prev.filter(t => t.id !== id));
        addToast("已删除", "success");
      }
    } catch (err) {
      console.error('Failed to delete:', err);
      addToast("删除失败", "error");
    }
  };

  const handleUpdate = async (id, updatedTransaction) => {
    try {
      const response = await fetch(`/api/transactions/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedTransaction)
      });

      if (response.ok) {
        const updated = await response.json();
        setTransactions(prev => prev.map(t => (t.id === id ? updated : t)));
        addToast("已更新", "success");
      }
    } catch (err) {
      console.error('Failed to update:', err);
      addToast("更新失败", "error");
    }
  };

  const handleClearAll = async () => {
    if (window.confirm("确定要清空所有交易记录吗？此操作不可恢复！")) {
      try {
        const response = await fetch('/api/transactions', { method: 'DELETE' });
        if (response.ok) {
          setTransactions([]);
          addToast("已清空所有记录", "success");
        }
      } catch (err) {
        console.error('Failed to clear:', err);
        addToast("清空失败", "error");
      }
    }
  };

  const handleAddManual = async (transaction) => {
    try {
      const response = await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(transaction)
      });

      if (response.ok) {
        const newTransaction = await response.json();
        setTransactions(prev => [newTransaction, ...prev]);
        addToast("已添加交易", "success");
      }
    } catch (err) {
      console.error('Failed to add:', err);
      addToast("添加失败", "error");
    }
  };

  const stats = useMemo(() => {
    const data = filterTag
      ? transactions.filter(t => t.tag === filterTag)
      : transactions;

    let expense = 0;
    data.forEach(t => {
      if (t.amount < 0) expense += Math.abs(t.amount);
    });
    return { expense, count: data.length };
  }, [transactions, filterTag]);

  const filteredTransactions = useMemo(() => {
    if (!filterTag) return transactions;
    return transactions.filter(t => t.tag === filterTag);
  }, [transactions, filterTag]);

  const tags = getAllTags();

  if (isLoading) {
    return (
      <main className="container flex items-center justify-center" style={{ minHeight: '100vh' }}>
        <LoadingSpinner size={40} />
      </main>
    );
  }

  return (
    <>
      <main className="container" style={{ paddingTop: '2rem', paddingBottom: '4rem' }}>
        {/* Header */}
        <header className="flex justify-between items-center" style={{ marginBottom: '2rem' }}>
          <div className="flex items-center gap-3">
            <div style={{
              width: 48,
              height: 48,
              background: 'linear-gradient(135deg, var(--accent), var(--accent-hover))',
              borderRadius: 12,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: 'var(--shadow-glow)'
            }}>
              <Wallet size={24} color="white" />
            </div>
            <div>
              <h1 style={{ margin: 0, fontSize: '1.5rem' }}>SmartBookkeeper</h1>
              <p className="text-sm text-muted">AI 智能记账助手</p>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              className="btn btn-ghost btn-icon"
              onClick={fetchTransactions}
              title="刷新数据"
            >
              <RefreshCw size={18} />
            </button>
            {transactions.length > 0 && (
              <>
                <button
                  className="btn btn-ghost btn-icon"
                  onClick={() => {
                    exportToCSV(transactions);
                    addToast("已导出 CSV 文件", "success");
                  }}
                  title="导出 CSV"
                >
                  <Download size={18} />
                </button>
                <button className="btn btn-ghost btn-icon" onClick={handleClearAll} title="清空所有">
                  <Trash2 size={18} />
                </button>
              </>
            )}
          </div>
        </header>

        {/* Stats Section */}
        <section className="flex gap-4 flex-wrap" style={{ marginBottom: '2rem' }}>
          <div className="card flex-1" style={{ minWidth: '200px' }}>
            <div className="flex items-center gap-3">
              <div style={{
                width: 44,
                height: 44,
                borderRadius: 12,
                background: 'var(--danger-bg)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <TrendingDown size={22} color="var(--danger)" />
              </div>
              <div>
                <p className="text-sm text-muted">总支出</p>
                <p className="font-semibold" style={{ fontSize: '1.5rem' }}>
                  ¥{stats.expense.toFixed(2)}
                </p>
              </div>
            </div>
          </div>

          <div className="card flex-1" style={{ minWidth: '200px' }}>
            <div className="flex items-center gap-3">
              <div style={{
                width: 44,
                height: 44,
                borderRadius: 12,
                background: 'rgba(139, 92, 246, 0.15)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <Calendar size={22} color="var(--accent)" />
              </div>
              <div>
                <p className="text-sm text-muted">交易笔数</p>
                <p className="font-semibold" style={{ fontSize: '1.5rem' }}>
                  {stats.count}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Monthly Stats Chart */}
        {transactions.length > 0 && (
          <section style={{ marginBottom: '2rem' }}>
            <MonthlyStats transactions={transactions} />
          </section>
        )}

        {/* Upload Section */}
        <section className="card" style={{ marginBottom: '2rem' }}>
          <div className="flex items-center gap-2" style={{ marginBottom: '1rem' }}>
            <Sparkles size={20} color="var(--accent)" />
            <h2 style={{ margin: 0 }}>AI 导入</h2>
          </div>
          <p className="text-sm text-muted" style={{ marginBottom: '1rem' }}>
            上传微信/支付宝账单截图，AI 自动识别并导入
          </p>
          <FileUpload onFileSelect={handleFileSelect} isProcessing={isProcessing} />
          {isProcessing && (
            <div className="flex items-center gap-2 text-muted" style={{ marginTop: '1rem' }}>
              <LoadingSpinner size={16} />
              <span className="text-sm">正在识别中...</span>
            </div>
          )}
          {error && (
            <div style={{
              marginTop: '1rem',
              padding: '0.75rem 1rem',
              background: 'var(--danger-bg)',
              color: 'var(--danger)',
              borderRadius: 8,
              fontSize: '0.9rem'
            }}>
              {error}
            </div>
          )}
        </section>

        {/* Filter Tags */}
        {transactions.length > 0 && (
          <section className="flex items-center justify-between" style={{ marginBottom: '1.5rem' }}>
            <div className="flex items-center gap-3 flex-wrap">
              <div className="flex items-center gap-2 text-muted">
                <Filter size={16} />
                <span className="text-sm">筛选:</span>
              </div>
              <button
                className={`tag ${!filterTag ? 'active' : ''}`}
                onClick={() => setFilterTag(null)}
                style={{
                  background: !filterTag ? 'var(--accent)' : 'var(--bg-tertiary)',
                  color: !filterTag ? 'white' : 'var(--text-secondary)',
                  cursor: 'pointer',
                  border: 'none'
                }}
              >
                全部
              </button>
              {tags.map(tag => (
                <button
                  key={tag.tag}
                  className="tag"
                  onClick={() => setFilterTag(tag.tag === filterTag ? null : tag.tag)}
                  style={{
                    background: filterTag === tag.tag ? `${tag.color}30` : 'var(--bg-tertiary)',
                    color: filterTag === tag.tag ? tag.color : 'var(--text-secondary)',
                    borderColor: filterTag === tag.tag ? tag.color : 'transparent',
                    cursor: 'pointer'
                  }}
                >
                  {tag.tag}
                </button>
              ))}
            </div>
            <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>
              <Plus size={18} />
              手动添加
            </button>
          </section>
        )}

        {/* Transactions List */}
        <TransactionList
          transactions={filteredTransactions}
          onDelete={handleDelete}
          onUpdate={handleUpdate}
        />

        {/* Empty State */}
        {transactions.length === 0 && (
          <div className="card text-center" style={{ padding: '4rem 2rem' }}>
            <div style={{
              width: 80,
              height: 80,
              margin: '0 auto 1.5rem',
              borderRadius: '50%',
              background: 'var(--bg-tertiary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <Wallet size={36} className="text-muted" />
            </div>
            <h3 style={{ marginBottom: '0.5rem' }}>还没有交易记录</h3>
            <p className="text-muted text-sm" style={{ marginBottom: '1rem' }}>上传账单截图开始记账吧</p>
            <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>
              <Plus size={18} />
              手动添加
            </button>
          </div>
        )}

        {/* Debug Section (collapsible) */}
        {rawText && (
          <details style={{ marginTop: '2rem' }}>
            <summary className="text-sm text-muted" style={{ cursor: 'pointer', marginBottom: '0.5rem' }}>
              Debug: OCR 原始文本
            </summary>
            <div className="card" style={{ padding: '1rem', background: '#000' }}>
              <pre style={{
                whiteSpace: 'pre-wrap',
                fontFamily: 'monospace',
                fontSize: '11px',
                color: '#0f0',
                margin: 0
              }}>
                {rawText}
              </pre>
            </div>
          </details>
        )}
      </main>

      {/* Add Transaction Modal */}
      <AddTransactionModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onAdd={handleAddManual}
      />
    </>
  );
}
