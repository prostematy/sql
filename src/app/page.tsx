"use client";

import React, { useState, useEffect, useRef } from 'react';
import Editor from '@monaco-editor/react';
import { Database, Play, AlertCircle, CheckCircle2, ChevronRight, ChevronDown, Table2, Type, LayoutTemplate, BookOpen, HelpCircle, Eye, EyeOff, XCircle } from 'lucide-react';
import { questions } from '@/data/questions';

type ColumnDef = { name: string; type: string };
type SchemaDef = Record<string, ColumnDef[]>;
type QueryResult = {
  command?: string;
  rowCount?: number;
  columns?: { name: string; type: number }[];
  rows?: any[];
};

export default function PostgreSQLTrainer() {
  const [schema, setSchema] = useState<SchemaDef>({});
  const editorRef = useRef<any>(null);
  const [query, setQuery] = useState('SELECT * FROM tpavilon LIMIT 10;');
  const [results, setResults] = useState<QueryResult[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [expandedTables, setExpandedTables] = useState<Record<string, boolean>>({});

  // States for interactive questions
  const [selectedQuestionId, setSelectedQuestionId] = useState<number | ''>('');
  const [showHint, setShowHint] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);
  const [checkResult, setCheckResult] = useState<{ isCorrect: boolean, message: string } | null>(null);

  useEffect(() => {
    fetch('/api/schema')
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setSchema(data.schema);
        }
      })
      .catch(err => console.error('Failed to fetch schema:', err));
  }, []);

  const toggleTable = (tableName: string) => {
    setExpandedTables(prev => ({ ...prev, [tableName]: !prev[tableName] }));
  };

  const handleQuestionChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    setSelectedQuestionId(val === '' ? '' : Number(val));
    setShowHint(false);
    setShowAnswer(false);
    setCheckResult(null);
    setResults(null);
    setError(null);
  };

  const runQuery = async () => {
    setLoading(true);
    setError(null);
    setResults(null);
    setCheckResult(null);

    const currentQuery = editorRef.current?.getValue() || query;

    try {
      const endpoint = selectedQuestionId !== '' ? '/api/check' : '/api/query';
      const body = selectedQuestionId !== '' 
        ? { query: currentQuery, questionId: selectedQuestionId }
        : { query: currentQuery };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      const data = await res.json();
      
      if (data.success) {
        setResults(data.results);
        if (selectedQuestionId !== '') {
          setCheckResult({ isCorrect: data.isCorrect, message: data.message });
        }
      } else {
        setError(data.error);
      }
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  const activeQuestion = questions.find(q => q.id === selectedQuestionId);

  return (
    <div className="flex h-screen w-full bg-[#0a0a0f] text-slate-200 overflow-hidden font-sans selection:bg-indigo-500/30">
      
      {/* Sidebar - Schema Browser */}
      <div className="w-72 flex-shrink-0 border-r border-slate-800 bg-[#0d0d14]/80 backdrop-blur-xl flex flex-col z-10 shadow-2xl">
        <div className="p-4 border-b border-slate-800/60 bg-gradient-to-br from-indigo-500/10 to-transparent flex items-center gap-3">
          <div className="p-2 bg-indigo-500/20 rounded-lg shadow-[0_0_15px_rgba(99,102,241,0.2)]">
            <Database className="w-5 h-5 text-indigo-400" />
          </div>
          <div>
            <h1 className="font-bold text-slate-100 tracking-tight">PostgreTrainer</h1>
            <p className="text-xs text-slate-400 font-medium">ZOO Database Model</p>
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto p-3 space-y-1 scrollbar-thin scrollbar-thumb-slate-800 scrollbar-track-transparent">
          <div className="text-xs font-semibold text-slate-500 mb-3 px-2 uppercase tracking-wider">Tables</div>
          {Object.entries(schema).map(([tableName, columns]) => (
            <div key={tableName} className="rounded-lg overflow-hidden bg-slate-800/10 border border-slate-700/30 hover:border-slate-600/50 transition-colors">
              <button 
                onClick={() => toggleTable(tableName)}
                className="w-full flex items-center justify-between p-2.5 text-sm font-medium hover:bg-slate-800/40 transition-colors"
              >
                <div className="flex items-center gap-2">
                  <Table2 className="w-4 h-4 text-emerald-400" />
                  <span className="text-slate-200 tracking-wide">{tableName}</span>
                </div>
                {expandedTables[tableName] ? <ChevronDown className="w-4 h-4 text-slate-500" /> : <ChevronRight className="w-4 h-4 text-slate-500" />}
              </button>
              
              {expandedTables[tableName] && (
                <div className="bg-slate-900/50 p-2 border-t border-slate-800/50 text-xs">
                  {columns.map(col => (
                    <div key={col.name} className="flex justify-between items-center py-1.5 px-2 hover:bg-slate-800/50 rounded-md group">
                      <span className="text-slate-300 font-mono group-hover:text-indigo-300 transition-colors">{col.name}</span>
                      <span className="text-slate-500 font-mono text-[10px] bg-slate-800/60 px-1.5 py-0.5 rounded">{col.type}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
          {Object.keys(schema).length === 0 && (
            <div className="text-center p-4 text-slate-500 text-sm animate-pulse">Loading schema...</div>
          )}
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 bg-gradient-to-br from-[#0c0c12] to-[#050508]">
        
        {/* SQL Editor Area */}
        <div className="flex-1 flex flex-col border-b border-slate-800/80 shadow-lg relative min-h-0 basis-1/2">
          
          {/* Question Bar */}
          <div className="bg-[#0f0f16] border-b border-indigo-500/20 px-4 py-3 flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <div className="p-1.5 bg-indigo-500/20 rounded-md">
                <BookOpen className="w-4 h-4 text-indigo-400" />
              </div>
              <select 
                className="flex-1 bg-[#1a1a24] border border-slate-700/50 text-slate-200 text-sm rounded-md px-3 py-1.5 outline-none focus:border-indigo-500/50 transition-colors cursor-pointer"
                value={selectedQuestionId}
                onChange={handleQuestionChange}
              >
                <option value="">-- Volný režim (bez kontroly úkolu) --</option>
                {questions.map(q => (
                  <option key={q.id} value={q.id}>Úkol {q.id}: {q.task.substring(0, 70)}{q.task.length > 70 ? '...' : ''}</option>
                ))}
              </select>
            </div>
            
            {activeQuestion && (
              <div className="bg-slate-800/20 border border-slate-700/30 rounded-lg p-3.5 text-sm animate-in fade-in slide-in-from-top-2">
                <p className="text-slate-300 mb-3 leading-relaxed">
                  <strong className="text-indigo-400 font-semibold mb-1 mr-2 tracking-wide uppercase text-xs inline-block">Zadání:</strong> 
                  {activeQuestion.task}
                </p>
                
                <div className="flex gap-2 mb-1">
                  <button onClick={() => setShowHint(!showHint)} className="flex items-center gap-1.5 px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs rounded transition-colors duration-200">
                    <HelpCircle className="w-3.5 h-3.5" />
                    {showHint ? 'Skrýt nápovědu' : 'Nápověda'}
                  </button>
                  <button onClick={() => setShowAnswer(!showAnswer)} className="flex items-center gap-1.5 px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs rounded transition-colors duration-200">
                    {showAnswer ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    {showAnswer ? 'Skrýt řešení' : 'Ukázat řešení'}
                  </button>
                </div>

                {showHint && (
                  <div className="mt-3 p-3 bg-amber-500/10 border border-amber-500/20 rounded-md text-amber-200 shadow-inner animate-in fade-in slide-in-from-top-1">
                    <strong className="block text-[10px] uppercase tracking-wider text-amber-400/80 mb-1.5 border-b border-amber-500/20 pb-1">Záchytný bod</strong>
                    {activeQuestion.hint}
                  </div>
                )}
                
                {showAnswer && (
                  <div className="mt-3 p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-md text-emerald-200 font-mono text-xs overflow-x-auto whitespace-pre shadow-inner animate-in fade-in slide-in-from-top-1">
                    <strong className="block text-[10px] uppercase font-sans tracking-wider text-emerald-400/80 mb-1.5 border-b border-emerald-500/20 pb-1">Správná Query</strong>
                    {activeQuestion.answer}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="flex items-center justify-between px-4 py-2.5 bg-[#0a0a0f] border-b border-slate-800/50">
            <div className="flex items-center gap-2 text-sm font-medium text-indigo-400">
              <Type className="w-4 h-4" />
              SQL Editor
            </div>
            
            <button 
              onClick={runQuery}
              disabled={loading}
              className="flex items-center gap-2 px-5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-md font-semibold text-sm transition-all shadow-[0_0_15px_rgba(99,102,241,0.4)] disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-[0_0_20px_rgba(99,102,241,0.6)] active:scale-95"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <Play className="w-4 h-4 fill-current" />
              )}
              {selectedQuestionId !== '' ? 'Zkontrolovat' : 'Spustit'}
            </button>
          </div>
          <div className="flex-1 overflow-hidden bg-[#1e1e1e]">
            <Editor
              height="100%"
              defaultLanguage="pgsql"
              theme="vs-dark"
              defaultValue={query}
              onMount={(editor) => {
                editorRef.current = editor;
              }}
              options={{
                minimap: { enabled: false },
                fontSize: 14,
                fontFamily: "var(--font-mono), 'JetBrains Mono', 'Fira Code', monospace",
                lineHeight: 1.6,
                padding: { top: 16 },
                cursorSmoothCaretAnimation: "on",
                smoothScrolling: true,
                scrollbar: {
                    verticalScrollbarSize: 8,
                    horizontalScrollbarSize: 8,
                }
              }}
            />
          </div>
        </div>

        {/* Results Area */}
        <div className="flex-1 flex flex-col relative overflow-hidden bg-[url('/noise.png')] bg-repeat opacity-[0.99] basis-1/2">
          <div className="px-4 py-2 border-b border-slate-800 bg-[#0d0d14]/90 backdrop-blur flex justify-between items-center">
            <div className="flex items-center gap-2 text-sm text-slate-300 font-medium">
              <LayoutTemplate className="w-4 h-4 text-emerald-400" />
              Results output
            </div>
            {results && Array.isArray(results) && (
              <span className="text-xs bg-slate-800 text-slate-300 px-2 py-0.5 rounded border border-slate-700">
                 Statements Executed: {results.length}
              </span>
            )}
          </div>
          
          <div className="flex-1 overflow-auto p-4 custom-scrollbar">
            
            {checkResult && (
              <div className={`mb-6 border rounded-xl p-5 shadow-lg backdrop-blur-sm animate-in fade-in slide-in-from-top-4 ${checkResult.isCorrect ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-rose-500/10 border-rose-500/30'}`}>
                <div className="flex items-start gap-4">
                  <div className={`mt-0.5 p-2 rounded-full ${checkResult.isCorrect ? 'bg-emerald-500/20 shadow-[0_0_15px_rgba(52,211,153,0.3)]' : 'bg-rose-500/20 shadow-[0_0_15px_rgba(225,29,72,0.3)]'}`}>
                    {checkResult.isCorrect ? <CheckCircle2 className="w-6 h-6 text-emerald-500" /> : <XCircle className="w-6 h-6 text-rose-500" />}
                  </div>
                  <div>
                    <h3 className={`font-bold mb-1 text-lg tracking-wide ${checkResult.isCorrect ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {checkResult.isCorrect ? 'Skvělá práce!' : 'Něco je špatně...'}
                    </h3>
                    <p className={`font-medium ${checkResult.isCorrect ? 'text-emerald-200/80' : 'text-rose-200/80'}`}>
                      {checkResult.message}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {error ? (
              <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-6 shadow-lg backdrop-blur-sm animate-in fade-in slide-in-from-bottom-4">
                <div className="flex items-start gap-4">
                  <div className="mt-1 p-2 bg-red-500/20 rounded-full shadow-[0_0_15px_rgba(239,68,68,0.3)]">
                    <AlertCircle className="w-6 h-6 text-red-500" />
                  </div>
                  <div>
                    <h3 className="text-red-400 font-semibold mb-1 text-lg tracking-wide">Chyba v SQL příkazu</h3>
                    <p className="text-red-300/80 font-mono text-sm break-words relative pl-4 border-l-2 border-red-500/50 py-1">
                      {error}
                    </p>
                  </div>
                </div>
              </div>
            ) : results ? (
              <div className="space-y-8 animate-in fade-in">
                {results.map((result, idx) => (
                  <div key={idx} className="space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-2 text-slate-300 text-sm font-semibold bg-slate-800 px-3 py-1.5 rounded-full border border-slate-700 shadow-sm">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        Success
                      </div>
                      <span className="text-slate-400 text-xs font-mono bg-slate-800/80 px-2 py-1 rounded border border-slate-700/50">
                         {result.rowCount !== undefined ? `${result.rowCount} rows affected` : 'Executed'}
                      </span>
                    </div>

                    {result.columns && result.columns.length > 0 && result.rows && (
                      <div className="rounded-xl overflow-hidden border border-slate-700/80 shadow-2xl bg-[#0a0a0f]/80 backdrop-blur-sm">
                        <div className="overflow-x-auto custom-scrollbar">
                          <table className="w-full text-sm text-left">
                            <thead className="bg-[#12121a] text-slate-300 text-xs uppercase tracking-wider border-b border-slate-700">
                              <tr>
                                {result.columns.map((col, i) => (
                                  <th key={col.name + i} className="px-4 py-3 font-semibold whitespace-nowrap">
                                    {col.name}
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-800/60 text-slate-300 font-mono text-xs">
                              {result.rows.length === 0 ? (
                                <tr>
                                  <td colSpan={result.columns.length} className="px-4 py-8 text-center text-slate-500 bg-slate-900/20">
                                    No rows returned.
                                  </td>
                                </tr>
                              ) : (
                                result.rows.map((row, rIdx) => (
                                  <tr key={rIdx} className="hover:bg-indigo-500/5 transition-colors group">
                                    {result.columns!.map((col, cIdx) => (
                                      <td key={cIdx} className="px-4 py-2.5 whitespace-nowrap border-r border-slate-800/40 last:border-0 group-hover:text-indigo-200 truncate max-w-[400px]">
                                        {row[col.name] === null ? <span className="text-slate-600 italic">null</span> : String(row[col.name])}
                                      </td>
                                    ))}
                                  </tr>
                                ))
                              )}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-slate-500 space-y-4">
                <div className="w-16 h-16 rounded-2xl bg-slate-800/50 border border-slate-700 flex items-center justify-center rotate-3 shadow-inner">
                  <Play className="w-8 h-8 text-slate-600" />
                </div>
                <p className="text-sm font-medium tracking-wide">
                  {selectedQuestionId !== '' ? 'Přečti zadání, napiš dotaz a stiskni Zkontrolovat.' : 'Napiš SQL dotaz a stiskni Spustit pro zobrazení výsledků.'}
                </p>
              </div>
            )}
          </div>
        </div>
        
      </div>
      
      <style dangerouslySetInnerHTML={{__html:`
        .custom-scrollbar::-webkit-scrollbar {
          width: 8px;
          height: 8px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent; 
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #334155; 
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #475569; 
        }
      `}} />
    </div>
  );
}
