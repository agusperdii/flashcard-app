import { useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, Check, Copy, Download, Upload, X } from 'lucide-react';
import {
  buildExportPayload,
  downloadExportJson,
  validateImportJson,
} from '../utils/storage.js';

export default function SyncModal({ isOpen, decks, cards, onClose, onImportData }) {
  const [activeTab, setActiveTab] = useState('export');
  const [copied, setCopied] = useState(false);
  const [importText, setImportText] = useState('');
  const [importMode, setImportMode] = useState('merge');
  const [importError, setImportError] = useState('');
  const [pendingReplaceData, setPendingReplaceData] = useState(null);

  const fileInputRef = useRef(null);

  const exportJsonText = useMemo(() => {
    if (!isOpen) return '';
    return JSON.stringify(buildExportPayload(decks, cards), null, 2);
  }, [isOpen, decks, cards]);

  useEffect(() => {
    if (isOpen) {
      setCopied(false);
      setImportError('');
      setPendingReplaceData(null);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(exportJsonText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = exportJsonText;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'absolute';
      textarea.style.left = '-9999px';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownloadJson = () => {
    downloadExportJson(decks, cards);
  };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (loadEvent) => {
      const text = typeof loadEvent.target?.result === 'string' ? loadEvent.target.result : '';
      setImportText(text);
      setImportError('');
      setPendingReplaceData(null);
    };
    reader.onerror = () => {
      setImportError('Failed to read file. Make sure the .json file is accessible.');
    };
    reader.readAsText(file);
    event.target.value = '';
  };

  const handleProcessImport = () => {
    setImportError('');
    const result = validateImportJson(importText);

    if (!result.valid) {
      setImportError(result.error);
      setPendingReplaceData(null);
      return;
    }

    if (importMode === 'replace') {
      setPendingReplaceData({
        decks: result.decks,
        cards: result.cards,
      });
      return;
    }

    onImportData({
      mode: 'merge',
      decks: result.decks,
      cards: result.cards,
    });
    setImportText('');
    setPendingReplaceData(null);
    onClose();
  };

  const handleConfirmReplace = () => {
    if (!pendingReplaceData) return;
    onImportData({
      mode: 'replace',
      decks: pendingReplaceData.decks,
      cards: pendingReplaceData.cards,
    });
    setImportText('');
    setPendingReplaceData(null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/40 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sync-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg bg-white border-t sm:border border-slate-200 rounded-t-2xl sm:rounded-xl p-5 sm:p-6 pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:pb-6 max-h-[90dvh] overflow-y-auto overflow-x-hidden"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <h2 id="sync-modal-title" className="text-base font-semibold text-slate-900">
            Sync Data
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Sync Data"
            title="Close"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
          >
            <X className="w-5 h-5" strokeWidth={1.75} />
          </button>
        </div>

        <div
          className="mt-4 grid grid-cols-2 bg-slate-100 p-1 rounded-lg border border-slate-200"
          role="tablist"
          aria-label="Sync Data tabs"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'export'}
            onClick={() => {
              setActiveTab('export');
              setPendingReplaceData(null);
            }}
            className={`min-h-[40px] py-2 text-sm font-medium rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 ${
              activeTab === 'export'
                ? 'bg-white text-slate-900 border border-slate-200'
                : 'text-slate-600 hover:text-slate-900 border border-transparent'
            }`}
          >
            Export
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'import'}
            onClick={() => setActiveTab('import')}
            className={`min-h-[40px] py-2 text-sm font-medium rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 ${
              activeTab === 'import'
                ? 'bg-white text-slate-900 border border-slate-200'
                : 'text-slate-600 hover:text-slate-900 border border-transparent'
            }`}
          >
            Import
          </button>
        </div>

        {activeTab === 'export' ? (
          <div className="mt-5 space-y-4">
            <textarea
              id="export-preview"
              aria-label="JSON Preview"
              readOnly
              value={exportJsonText}
              className="w-full h-36 sm:h-40 px-3.5 py-2.5 font-mono text-base sm:text-xs text-slate-800 bg-slate-50 border border-slate-200 rounded-lg resize-none overflow-x-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
            />

            <div className="grid grid-cols-2 gap-2.5 w-full pt-1">
              <button
                type="button"
                onClick={handleCopyJson}
                className="w-full min-h-[46px] inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 transition-all active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-green-700" strokeWidth={1.75} />
                    <span className="text-green-700">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" strokeWidth={1.75} />
                    <span>Copy</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleDownloadJson}
                className="w-full min-h-[46px] inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-medium text-white bg-slate-800 border border-slate-800 rounded-lg hover:bg-slate-900 transition-all active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
              >
                <Download className="w-4 h-4" strokeWidth={1.75} />
                <span>Download .JSON</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-5 space-y-4">
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleFileChange}
                className="sr-only"
                id="import-file-input"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium text-slate-700 bg-slate-50 border border-dashed border-slate-300 rounded-lg hover:bg-slate-100 transition-all active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
              >
                <Upload className="w-4 h-4 text-slate-600" strokeWidth={1.75} />
                <span>Upload .JSON File</span>
              </button>
            </div>

            <textarea
              id="import-json-text"
              aria-label="Paste JSON text"
              rows={4}
              value={importText}
              onChange={(event) => {
                setImportText(event.target.value);
                if (importError) setImportError('');
                if (pendingReplaceData) setPendingReplaceData(null);
              }}
              placeholder='{"appName": "FlashcardApp", "schemaVersion": "1.0", "data": { "decks": [], "cards": [] }}'
              className="w-full px-3.5 py-2.5 font-mono text-base sm:text-sm text-slate-900 bg-white border border-slate-200 rounded-lg placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
            />

            <fieldset>
              <legend className="text-xs font-medium text-slate-700 mb-2">Import Mode</legend>
              <div className="grid grid-cols-2 gap-2.5 w-full">
                <label className="min-h-[46px] flex items-start gap-2.5 p-3 bg-white border border-slate-200 rounded-lg cursor-pointer hover:bg-slate-50">
                  <input
                    type="radio"
                    name="import-mode"
                    value="merge"
                    checked={importMode === 'merge'}
                    onChange={() => {
                      setImportMode('merge');
                      setPendingReplaceData(null);
                    }}
                    className="mt-0.5 accent-slate-800 shrink-0"
                  />
                  <div className="text-xs min-w-0">
                    <p className="font-semibold text-slate-900">Merge</p>
                    <p className="mt-0.5 text-slate-600">Keep existing local data.</p>
                  </div>
                </label>

                <label className="min-h-[46px] flex items-start gap-2.5 p-3 bg-white border border-slate-200 rounded-lg cursor-pointer hover:bg-slate-50">
                  <input
                    type="radio"
                    name="import-mode"
                    value="replace"
                    checked={importMode === 'replace'}
                    onChange={() => setImportMode('replace')}
                    className="mt-0.5 accent-slate-800 shrink-0"
                  />
                  <div className="text-xs min-w-0">
                    <p className="font-semibold text-slate-900">Replace All</p>
                    <p className="mt-0.5 text-slate-600">Overwrite all local data.</p>
                  </div>
                </label>
              </div>
            </fieldset>

            {importError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 p-3 text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.75} />
                <span className="break-words">{importError}</span>
              </div>
            )}

            {pendingReplaceData ? (
              <div className="p-4 bg-red-50 border border-red-200 rounded-lg space-y-3">
                <p className="text-xs text-red-700 leading-relaxed">
                  Confirm: All current local data ({decks.length} decks, {cards.length} cards) will
                  be replaced with {pendingReplaceData.decks.length} decks and{' '}
                  {pendingReplaceData.cards.length} cards from the import file.
                </p>
                <div className="grid grid-cols-2 gap-2.5 w-full">
                  <button
                    type="button"
                    onClick={() => setPendingReplaceData(null)}
                    className="w-full min-h-[44px] px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 transition-all active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmReplace}
                    className="w-full min-h-[44px] px-3.5 py-2 text-xs font-medium text-red-700 bg-white border border-red-300 rounded-lg hover:bg-red-100 transition-all active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
                  >
                    Confirm Replace
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2.5 w-full pt-1">
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full min-h-[46px] px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 transition-all active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleProcessImport}
                  className="w-full min-h-[46px] px-4 py-2.5 text-sm font-medium text-white bg-slate-800 border border-slate-800 rounded-lg hover:bg-slate-900 transition-all active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
                >
                  Import JSON
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
