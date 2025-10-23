import React, { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import { formatAddress, autoCleanseAddress } from './services/geminiService';
import type { FormattedAddress } from './types';

// --- ICONS ---

const MagicWandIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
    <path fillRule="evenodd" d="M11.3 1.046A1 1 0 0112 2v1.126a9.002 9.002 0 00-1.944 14.24l-7.73-7.731A9.002 9.002 0 0011.3 1.046zM4.773 8.232l7.73 7.73a9.002 9.002 0 01-12.457-5.234 1 1 0 01.44-1.2l3.433-2.146a1 1 0 011.2.441zM18 12a1 1 0 01-1 1h-1.126a9.002 9.002 0 00-1.34-2.327l2.146-3.434a1 1 0 011.2.441l.154.247a1 1 0 01-.44 1.2z" clipRule="evenodd" />
    <path d="M12.5 15a1.5 1.5 0 100-3 1.5 1.5 0 000 3zM5 7.5a1.5 1.5 0 100-3 1.5 1.5 0 000 3zM7.5 5a1.5 1.5 0 10-3 0 1.5 1.5 0 003 0z" />
  </svg>
);

const LoadingSpinner = ({ className = 'h-5 w-5' }: { className?: string }) => (
    <svg className={`animate-spin text-white ${className}`} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
);

const UploadCloudIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-slate-500 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
    </svg>
);

const FileTextIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
    </svg>
);

const DownloadIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
    </svg>
);

const RetryIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h5M20 20v-5h-5M4 4a14.95 14.95 0 0113.296 6.704M20 20a14.95 14.95 0 01-13.296-6.704" />
    </svg>
);

const ChevronDownIcon = ({ className = 'h-5 w-5' }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
    </svg>
);

const SaveIcon = ({ className = "h-4 w-4 mr-2"}: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 20 20" fill="currentColor">
        <path d="M7.5 2.75a.75.75 0 00-1.5 0v2.5h-2.5a.75.75 0 000 1.5h2.5v2.5a.75.75 0 001.5 0v-2.5h2.5a.75.75 0 000-1.5h-2.5v-2.5z" />
        <path fillRule="evenodd" d="M3.5 2A1.5 1.5 0 002 3.5v13A1.5 1.5 0 003.5 18h13a1.5 1.5 0 001.5-1.5V8.25a.75.75 0 00-1.5 0V16.5a.5.5 0 01-.5.5h-13a.5.5 0 01-.5-.5v-13a.5.5 0 01.5-.5H10a.75.75 0 000-1.5H3.5z" clipRule="evenodd" />
    </svg>
);

const WarningIcon = ({ className = "h-5 w-5" }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M8.257 3.099c.636-1.1 2.15-1.1 2.786 0l5.45 9.537c.636 1.1-.176 2.514-1.393 2.514H4.2c-1.217 0-2.029-1.414-1.393-2.514l5.45-9.537zM9 11a1 1 0 112 0v2a1 1 0 11-2 0v-2zm1-4a1 1 0 00-1 1v1a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
    </svg>
);

// --- TYPE DEFINITIONS ---

type ProcessStatus = 'success' | 'error' | 'pending' | 'success-with-warnings' | 'cleansed';

interface ProcessedRow {
    original: Record<string, string>;
    formatted: FormattedAddress | null;
    status: ProcessStatus;
    error?: string;
    warnings?: string[];
}

// --- HELPER FUNCTIONS ---

const parseCsv = (text: string, headerRowIndex: number): { headers: string[], data: Record<string, string>[] } => {
    const lines = text.trim().split(/\r\n|\n/);
    if (lines.length <= headerRowIndex) return { headers: [], data: [] };

    const headers = lines[headerRowIndex].split(',').map(h => h.trim().replace(/^"|"$/g, ''));
    const data = lines.slice(headerRowIndex + 1).map(line => {
        const values = line.split(',');
        return headers.reduce((obj, header, index) => {
            obj[header] = (values[index]?.trim() || '').replace(/^"|"$/g, '');
            return obj;
        }, {} as Record<string, string>);
    });

    return { headers, data };
};

const generateCsvForDownload = (processedData: ProcessedRow[]): string => {
    if (processedData.length === 0) return "";

    const originalHeaders = Object.keys(processedData[0].original);
    const newHeaders = [
        ...originalHeaders,
        'formattedStreetAddress1', 'formattedStreetAddress2', 'formattedCity',
        'formattedStateOrProvince', 'formattedPostalCode', 'formattedCountry', 'processingStatus', 'processingError', 'processingWarnings'
    ];

    const headerRow = newHeaders.map(h => `"${h}"`).join(',');

    const dataRows = processedData.map(row => {
        const originalValues = originalHeaders.map(h => `"${row.original[h] || ''}"`);
        const formattedValues = [
            `"${row.formatted?.streetAddress1 || ''}"`,
            `"${row.formatted?.streetAddress2 || ''}"`,
            `"${row.formatted?.city || ''}"`,
            `"${row.formatted?.stateOrProvince || ''}"`,
            `"${row.formatted?.postalCode || ''}"`,
            `"${row.formatted?.country || ''}"`,
            `"${row.status}"`,
            `"${(row.error || '').replace(/"/g, '""')}"`,
            `"${(row.warnings?.join('; ') || '').replace(/"/g, '""')}"`
        ];
        return [...originalValues, ...formattedValues].join(',');
    });

    return [headerRow, ...dataRows].join('\n');
};

const validateAddress = (address: FormattedAddress): string[] => {
    const warnings: string[] = [];
    if (!/\d/.test(address.streetAddress1)) {
        warnings.push("Street number may be missing.");
    }
    if (!address.postalCode || !/^[a-zA-Z0-9\s-]{3,}/.test(address.postalCode)) {
        warnings.push("Postal code appears invalid or is missing.");
    }
    if (!address.city) warnings.push("City is missing.");
    if (!address.stateOrProvince) warnings.push("State/Province is missing.");
    if (!address.country) warnings.push("Country is missing.");

    const values = [address.city, address.stateOrProvince, address.country, address.postalCode].filter(Boolean);
    const uniqueValues = new Set(values);
    if (values.length > uniqueValues.size) {
        warnings.push("Potential duplicate data in address fields.");
    }
    return warnings;
};


// --- CONFIG STORAGE HELPERS ---

const generateConfigKey = (headers: string[]): string => {
    return 'csvConfig_' + headers.slice().sort().join('|');
};

const saveCsvConfig = (headers: string[], selectedColumns: string[]): void => {
    if (headers.length === 0 || selectedColumns.length === 0) return;
    const key = generateConfigKey(headers);
    localStorage.setItem(key, JSON.stringify(selectedColumns));
};

const loadCsvConfig = (headers: string[]): string[] | null => {
    if (headers.length === 0) return null;
    const key = generateConfigKey(headers);
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : null;
};

// --- UI COMPONENTS ---

const AddressOutputCard: React.FC<{ address: FormattedAddress }> = ({ address }) => (
    <div className="bg-slate-700/50 p-6 rounded-lg border border-slate-600 space-y-4">
        <h3 className="text-lg font-semibold text-slate-100">Formatted Address</h3>
        <div>
            <p className="text-sm text-slate-400">Street Address</p>
            <p className="text-lg text-white">{address.streetAddress1}</p>
            {address.streetAddress2 && <p className="text-lg text-white">{address.streetAddress2}</p>}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
                <p className="text-sm text-slate-400">City</p>
                <p className="text-lg text-white">{address.city}</p>
            </div>
            <div>
                <p className="text-sm text-slate-400">State / Province</p>
                <p className="text-lg text-white">{address.stateOrProvince}</p>
            </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
                <p className="text-sm text-slate-400">Postal Code</p>
                <p className="text-lg text-white">{address.postalCode}</p>
            </div>
            <div>
                <p className="text-sm text-slate-400">Country</p>
                <p className="text-lg text-white">{address.country}</p>
            </div>
        </div>
    </div>
);

const JsonDisplay: React.FC<{ json: string }> = ({ json }) => (
    <div className="mt-6">
        <h3 className="text-lg font-semibold text-slate-100 mb-2">Raw JSON Response</h3>
        <pre className="bg-slate-900/70 p-4 rounded-md overflow-x-auto text-sm text-cyan-300 border border-slate-700">
            <code>{JSON.stringify(JSON.parse(json), null, 2)}</code>
        </pre>
    </div>
);

const MultiSelectDropdown: React.FC<{
    headers: string[];
    selectedHeaders: string[];
    setSelectedHeaders: (headers: string[]) => void;
    disabled: boolean;
}> = ({ headers, selectedHeaders, setSelectedHeaders, disabled }) => {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const handleHeaderToggle = (header: string) => {
        const newSelected = selectedHeaders.includes(header)
            ? selectedHeaders.filter(h => h !== header)
            : [...selectedHeaders, header];
        setSelectedHeaders(newSelected);
    };

    const displayValue = selectedHeaders.length > 0
        ? selectedHeaders.join(', ')
        : "Select columns...";

    return (
        <div className="relative" ref={dropdownRef}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                disabled={disabled}
                className="w-full bg-slate-900 border border-slate-600 rounded-md p-2 focus:ring-2 focus:ring-blue-500 focus:outline-none transition flex justify-between items-center disabled:bg-slate-800 disabled:cursor-not-allowed"
            >
                <span className={`truncate ${selectedHeaders.length === 0 ? 'text-slate-400' : 'text-slate-200'}`}>{displayValue}</span>
                <ChevronDownIcon className={`h-5 w-5 text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
            </button>
            {isOpen && (
                <div className="absolute z-10 w-full mt-1 bg-slate-800 border border-slate-600 rounded-md shadow-lg max-h-60 overflow-y-auto">
                    {headers.map(header => (
                        <label key={header} className="flex items-center px-3 py-2 text-sm text-slate-200 hover:bg-slate-700 cursor-pointer">
                            <input
                                type="checkbox"
                                checked={selectedHeaders.includes(header)}
                                onChange={() => handleHeaderToggle(header)}
                                className="h-4 w-4 rounded bg-slate-900 border-slate-500 text-blue-600 focus:ring-blue-500"
                            />
                            <span className="ml-3">{header}</span>
                        </label>
                    ))}
                </div>
            )}
        </div>
    );
};


// --- APP MODES ---

const SingleAddressMode: React.FC = () => {
    const [unformattedAddress, setUnformattedAddress] = useState<string>("123 main st, anytown, 90210 usa apt 4b");
    const [formattedAddress, setFormattedAddress] = useState<FormattedAddress | null>(null);
    const [validationWarnings, setValidationWarnings] = useState<string[]>([]);
    const [rawJson, setRawJson] = useState<string>('');
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [isCleansing, setIsCleansing] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    const handleFormatAddress = useCallback(async () => {
        if (!unformattedAddress.trim()) {
            setError("Please enter an address to format.");
            return;
        }

        setIsLoading(true);
        setError(null);
        setFormattedAddress(null);
        setValidationWarnings([]);
        setRawJson('');

        try {
            const result = await formatAddress(unformattedAddress);
            setFormattedAddress(result.formattedAddress);
            setRawJson(result.rawJson);

            const warnings = validateAddress(result.formattedAddress);
            setValidationWarnings(warnings);

        } catch (err) {
            setError(err instanceof Error ? err.message : "An unexpected error occurred.");
        } finally {
            setIsLoading(false);
        }
    }, [unformattedAddress]);
    
    const handleAutoCleanse = useCallback(async () => {
        if (!formattedAddress || validationWarnings.length === 0) return;

        setIsCleansing(true);
        setError(null);

        try {
            const result = await autoCleanseAddress(formattedAddress, validationWarnings);
            setFormattedAddress(result.formattedAddress);
            setRawJson(result.rawJson);
            setValidationWarnings([]); // Clear warnings after cleansing attempt
        } catch (err) {
            setError(err instanceof Error ? err.message : "An unexpected error occurred during cleansing.");
        } finally {
            setIsCleansing(false);
        }
    }, [formattedAddress, validationWarnings]);

    return (
        <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-slate-800/50 p-6 rounded-xl shadow-2xl border border-slate-700 flex flex-col">
                <label htmlFor="address-input" className="text-lg font-semibold mb-3 text-slate-100">
                    Unstructured Address
                </label>
                <textarea
                    id="address-input"
                    value={unformattedAddress}
                    onChange={(e) => setUnformattedAddress(e.target.value)}
                    placeholder="e.g., 456 oak avenue, suite 200, springfield, il, united states 62704"
                    className="flex-grow w-full bg-slate-900 border border-slate-600 rounded-md p-4 focus:ring-2 focus:ring-blue-500 focus:outline-none transition text-slate-200 min-h-[200px]"
                    rows={8}
                    aria-label="Unstructured Address Input"
                />
                <button
                    onClick={handleFormatAddress}
                    disabled={isLoading || isCleansing}
                    className="mt-6 w-full bg-blue-600 hover:bg-blue-700 disabled:bg-slate-500 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-lg flex items-center justify-center transition-all duration-300 shadow-lg hover:shadow-blue-500/50"
                >
                    {isLoading ? <LoadingSpinner className="h-5 w-5 mr-2" /> : <MagicWandIcon />}
                    {isLoading ? 'Formatting...' : 'Format Address'}
                </button>
                {isLoading && (
                    <div className="mt-4 w-full bg-slate-700 rounded-full h-2.5 overflow-hidden">
                        <div className="bg-blue-500 h-2.5 rounded-full animate-indeterminate" style={{ width: '50%' }}></div>
                    </div>
                )}
            </div>
            <div className="bg-slate-800/50 p-6 rounded-xl shadow-2xl border border-slate-700">
                <h2 className="text-lg font-semibold mb-3 text-slate-100">
                    Formatted Output
                </h2>
                <div className="min-h-[320px]">
                    {isLoading && (
                        <div className="flex items-center justify-center h-full">
                            <div className="text-center">
                                <LoadingSpinner className="h-8 w-8 mx-auto" />
                                <p className="mt-2 text-slate-400">AI is working its magic...</p>
                            </div>
                        </div>
                    )}
                    {error && (
                        <div className="bg-red-900/50 border border-red-700 text-red-300 p-4 rounded-lg h-full flex items-center justify-center">
                            <p>{error}</p>
                        </div>
                    )}
                    {!isLoading && !error && formattedAddress && (
                        <div>
                            <AddressOutputCard address={formattedAddress} />
                             {validationWarnings.length > 0 && (
                                <div className="mt-4 bg-yellow-900/30 border border-yellow-700 text-yellow-300 p-4 rounded-lg">
                                    <div className="flex items-start">
                                        <WarningIcon className="h-5 w-5 mr-3 mt-0.5 flex-shrink-0" />
                                        <div>
                                            <h4 className="font-bold">Potential Issues Detected</h4>
                                            <ul className="list-disc list-inside text-sm mt-1">
                                                {validationWarnings.map((w, i) => <li key={i}>{w}</li>)}
                                            </ul>
                                            <button
                                                onClick={handleAutoCleanse}
                                                disabled={isCleansing}
                                                className="mt-3 bg-yellow-600 hover:bg-yellow-700 disabled:bg-yellow-800 text-white font-bold py-2 px-3 rounded-lg text-sm flex items-center transition"
                                            >
                                                {isCleansing ? <LoadingSpinner className="h-4 w-4 mr-2"/> : <MagicWandIcon />}
                                                {isCleansing ? 'Cleansing...' : 'Auto-Cleanse Address'}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            )}
                            {rawJson && <JsonDisplay json={rawJson} />}
                        </div>
                    )}
                    {!isLoading && !error && !formattedAddress && (
                        <div className="flex items-center justify-center h-full text-center text-slate-500 border-2 border-dashed border-slate-700 rounded-lg p-8">
                            <p>Your formatted address will appear here.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

const CsvBatchMode: React.FC = () => {
    const [csvFile, setCsvFile] = useState<File | null>(null);
    const [fileContent, setFileContent] = useState<string | null>(null);
    const [csvPreviewLines, setCsvPreviewLines] = useState<string[]>([]);
    const [selectedHeaderIndex, setSelectedHeaderIndex] = useState<number | null>(null);
    const [csvHeaders, setCsvHeaders] = useState<string[]>([]);
    const [selectedColumns, setSelectedColumns] = useState<string[]>([]);
    const [foundSavedConfig, setFoundSavedConfig] = useState(false);
    const [configSaveStatus, setConfigSaveStatus] = useState<'idle' | 'saved'>('idle');
    const [isProcessing, setIsProcessing] = useState<boolean>(false);
    const [isCleansing, setIsCleansing] = useState<boolean>(false);
    const [retryingIndex, setRetryingIndex] = useState<number | null>(null);
    const [progress, setProgress] = useState({ current: 0, total: 0 });
    const [processedData, setProcessedData] = useState<ProcessedRow[]>([]);
    const [error, setError] = useState<string | null>(null);

    const rowsWithWarnings = useMemo(() => processedData.filter(row => row.status === 'success-with-warnings'), [processedData]);

    const resetCsvState = useCallback(() => {
        setCsvFile(null);
        setFileContent(null);
        setCsvPreviewLines([]);
        setSelectedHeaderIndex(null);
        setCsvHeaders([]);
        setSelectedColumns([]);
        setProcessedData([]);
        setError(null);
        setFoundSavedConfig(false);
        setConfigSaveStatus('idle');
    }, []);

    const handleFileChange = useCallback((file: File | null) => {
        if (file && file.type === 'text/csv') {
            resetCsvState();
            setCsvFile(file);
            const reader = new FileReader();
            reader.onload = (e) => {
                const text = e.target?.result as string;
                setFileContent(text);
                const lines = text.trim().split(/\r\n|\n/).slice(0, 10);
                setCsvPreviewLines(lines);
                if (lines.length > 0) {
                    setSelectedHeaderIndex(0);
                }
            };
            reader.readAsText(file);
        } else {
            setError('Please upload a valid .csv file.');
            setCsvFile(null);
        }
    }, [resetCsvState]);

    const handleConfirmHeaders = useCallback(() => {
        if (fileContent !== null && selectedHeaderIndex !== null) {
            const { headers } = parseCsv(fileContent, selectedHeaderIndex);
            setCsvHeaders(headers);

            const savedColumns = loadCsvConfig(headers);
            if (savedColumns) {
                setFoundSavedConfig(true);
            } else {
                setFoundSavedConfig(false);
            }
        }
    }, [fileContent, selectedHeaderIndex]);

    const handleLoadConfig = useCallback(() => {
        const savedColumns = loadCsvConfig(csvHeaders);
        if (savedColumns) {
            setSelectedColumns(savedColumns);
            setFoundSavedConfig(false); // Hide button after use
        }
    }, [csvHeaders]);

    const handleSaveConfig = useCallback(() => {
        if (csvHeaders.length > 0 && selectedColumns.length > 0) {
            saveCsvConfig(csvHeaders, selectedColumns);
            setConfigSaveStatus('saved');
            setTimeout(() => setConfigSaveStatus('idle'), 2500);
        }
    }, [csvHeaders, selectedColumns]);

    const handleProcessCsv = useCallback(async () => {
        if (!csvFile || selectedColumns.length === 0 || fileContent === null || selectedHeaderIndex === null) return;

        setIsProcessing(true);
        setError(null);
        
        const { data } = parseCsv(fileContent, selectedHeaderIndex);

        setProgress({ current: 0, total: data.length });
        const initialData: ProcessedRow[] = data.map(original => ({ original, formatted: null, status: 'pending' }));
        setProcessedData(initialData);

        for (let i = 0; i < data.length; i++) {
            const row = data[i];
            const addressToFormat = selectedColumns.map(col => row[col]).filter(Boolean).join(', ');
            try {
                if (!addressToFormat?.trim()) {
                     throw new Error("Combined address fields are empty.");
                }
                const result = await formatAddress(addressToFormat);
                const warnings = validateAddress(result.formattedAddress);
                const status: ProcessStatus = warnings.length > 0 ? 'success-with-warnings' : 'success';
                setProcessedData(prev => prev.map((item, index) => index === i ? { ...item, formatted: result.formattedAddress, status, warnings: warnings.length > 0 ? warnings : undefined } : item));
            } catch (err) {
                const errorMessage = err instanceof Error ? err.message : "An unknown error occurred.";
                setProcessedData(prev => prev.map((item, index) => index === i ? { ...item, status: 'error', error: errorMessage } : item));
            }
            setProgress({ current: i + 1, total: data.length });
        }
        setIsProcessing(false);

    }, [csvFile, selectedColumns, fileContent, selectedHeaderIndex]);

    const handleRetryRow = useCallback(async (rowIndex: number) => {
        if (selectedColumns.length === 0 || retryingIndex !== null || isProcessing || isCleansing) return;

        setRetryingIndex(rowIndex);
        const rowToRetry = processedData[rowIndex];
        const addressToFormat = selectedColumns.map(col => rowToRetry.original[col]).filter(Boolean).join(', ');

        try {
            if (!addressToFormat?.trim()) {
                throw new Error("Combined address fields are empty.");
            }
            const result = await formatAddress(addressToFormat);
            const warnings = validateAddress(result.formattedAddress);
            const status: ProcessStatus = warnings.length > 0 ? 'success-with-warnings' : 'success';
            setProcessedData(prev => prev.map((item, index) => 
                index === rowIndex 
                ? { ...item, formatted: result.formattedAddress, status, warnings: warnings.length > 0 ? warnings : undefined, error: undefined } 
                : item
            ));
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : "An unknown error occurred.";
            setProcessedData(prev => prev.map((item, index) => 
                index === rowIndex 
                ? { ...item, status: 'error', error: errorMessage } 
                : item
            ));
        } finally {
            setRetryingIndex(null);
        }
    }, [processedData, selectedColumns, isProcessing, isCleansing, retryingIndex]);
    
    const handleAutoCleanseAll = useCallback(async () => {
        if (isProcessing || isCleansing || rowsWithWarnings.length === 0) return;

        setIsCleansing(true);
        setProgress({ current: 0, total: rowsWithWarnings.length });
        
        const rowsToCleanse = processedData
            .map((row, index) => ({...row, originalIndex: index}))
            .filter(row => row.status === 'success-with-warnings');

        for (let i = 0; i < rowsToCleanse.length; i++) {
            const row = rowsToCleanse[i];
            try {
                if (!row.formatted || !row.warnings) throw new Error("Missing data for cleansing.");
                const result = await autoCleanseAddress(row.formatted, row.warnings);
                const newWarnings = validateAddress(result.formattedAddress);
                const status: ProcessStatus = newWarnings.length > 0 ? 'success-with-warnings' : 'cleansed';
                setProcessedData(prev => prev.map((item, index) =>
                    index === row.originalIndex
                    ? { ...item, formatted: result.formattedAddress, status, warnings: newWarnings.length > 0 ? newWarnings : undefined, error: undefined }
                    : item
                ));
            } catch (err) {
                const errorMessage = err instanceof Error ? err.message : "An unknown cleansing error occurred.";
                 setProcessedData(prev => prev.map((item, index) =>
                    index === row.originalIndex
                    ? { ...item, status: 'error', error: errorMessage }
                    : item
                ));
            }
            setProgress({ current: i + 1, total: rowsToCleanse.length });
        }
        setIsCleansing(false);
    }, [processedData, isProcessing, isCleansing, rowsWithWarnings]);

    const handleDownload = useCallback(() => {
        const csvString = generateCsvForDownload(processedData);
        const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);

        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const originalFilename = csvFile?.name.replace(/\.csv$/i, '') || 'addresses';
        const downloadFilename = `formatted_${originalFilename}_${timestamp}.csv`;

        link.setAttribute('href', url);
        link.setAttribute('download', downloadFilename);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }, [processedData, csvFile]);

    const getStatusComponent = (row: ProcessedRow, index: number) => {
        if (retryingIndex === index) {
            return (
                <div className="flex items-center text-yellow-400">
                    <LoadingSpinner className="h-4 w-4 mr-2" />
                    Retrying...
                </div>
            );
        }

        switch (row.status) {
            case 'success':
                return <span className="font-semibold text-green-400">Success</span>;
            case 'cleansed':
                return <span className="font-semibold text-teal-400">Cleansed</span>;
            case 'success-with-warnings':
                return (
                    <div className="flex items-center font-semibold text-yellow-400" title={row.warnings?.join('\n')}>
                        <WarningIcon className="h-4 w-4 mr-1"/>
                        Warnings
                    </div>
                );
            case 'pending':
                return <span className="text-slate-400">Pending</span>;
            case 'error':
                return (
                    <div className="flex flex-col items-start">
                        <span className="font-semibold text-red-400">Error</span>
                        <p className="text-xs text-slate-400 my-1 max-w-[200px] whitespace-normal" title={row.error}>{row.error}</p>
                        <button 
                            onClick={() => handleRetryRow(index)}
                            disabled={isProcessing || retryingIndex !== null || isCleansing}
                            className="flex items-center text-xs bg-blue-600 hover:bg-blue-700 disabled:bg-slate-500 disabled:cursor-not-allowed text-white font-bold py-1 px-2 rounded mt-1 transition"
                        >
                            <RetryIcon />
                            Retry
                        </button>
                    </div>
                );
            default: return null;
        }
    };
    
    const getRowClass = (status: ProcessStatus) => {
         switch (status) {
            case 'error': return 'bg-red-900/20';
            case 'success-with-warnings': return 'bg-yellow-900/20';
            default: return 'bg-slate-800';
         }
    };

    return (
        <div className="w-full space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="bg-slate-800/50 p-6 rounded-xl shadow-2xl border border-slate-700">
                    <h2 className="text-lg font-semibold mb-3 text-slate-100">1. Upload & Select Header</h2>
                    <div 
                        className="border-2 border-dashed border-slate-600 rounded-lg p-8 text-center bg-slate-900/50 cursor-pointer hover:border-blue-500 transition"
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={(e) => { e.preventDefault(); handleFileChange(e.dataTransfer.files[0]); }}
                    >
                        <input type="file" id="csv-upload" className="hidden" accept=".csv" onChange={(e) => handleFileChange(e.target.files ? e.target.files[0] : null)} />
                        <label htmlFor="csv-upload" className="cursor-pointer">
                            <UploadCloudIcon />
                            <p className="text-slate-400">
                                <span className="font-semibold text-blue-400">Click to upload</span> or drag and drop
                            </p>
                            <p className="text-xs text-slate-500 mt-1">CSV files only</p>
                        </label>
                    </div>
                    {csvFile && (
                        <div className="mt-4 bg-slate-700/50 p-3 rounded-lg flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <FileTextIcon />
                                <span className="text-slate-300 font-medium">{csvFile.name}</span>
                            </div>
                            <button onClick={resetCsvState} className="text-slate-500 hover:text-slate-300">&times;</button>
                        </div>
                    )}
                    {csvPreviewLines.length > 0 && csvHeaders.length === 0 && (
                        <div className="mt-4">
                            <h3 className="text-md font-semibold text-slate-300 mb-2">Select Header Row</h3>
                            <p className="text-xs text-slate-500 mb-3">Choose the row containing your column titles. This will ignore any metadata rows above it.</p>
                            <div className="bg-slate-900/70 p-2 rounded-md border border-slate-700 max-h-48 overflow-y-auto">
                                <table className="w-full text-xs whitespace-nowrap">
                                    <tbody>
                                        {csvPreviewLines.map((line, index) => (
                                            <tr key={index} className="border-b border-slate-700 last:border-b-0">
                                                <td className="p-2 w-10 text-center">
                                                    <input
                                                        type="radio"
                                                        name="header-row"
                                                        id={`header-row-${index}`}
                                                        checked={selectedHeaderIndex === index}
                                                        onChange={() => setSelectedHeaderIndex(index)}
                                                        className="h-4 w-4 bg-slate-800 border-slate-500 text-blue-600 focus:ring-blue-500 cursor-pointer"
                                                    />
                                                </td>
                                                <td className="p-2 text-slate-400 font-mono">
                                                    <label htmlFor={`header-row-${index}`} className="block w-full cursor-pointer truncate">{line}</label>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            <button onClick={handleConfirmHeaders} disabled={selectedHeaderIndex === null} className="mt-3 w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-500 text-white font-bold py-2 px-4 rounded-lg text-sm transition">
                                Confirm Headers
                            </button>
                        </div>
                    )}
                </div>

                <div className={`bg-slate-800/50 p-6 rounded-xl shadow-2xl border border-slate-700 transition ${csvHeaders.length === 0 ? 'opacity-50 pointer-events-none' : ''}`}>
                     <h2 className="text-lg font-semibold mb-3 text-slate-100">2. Configure & Process</h2>
                     <div className="space-y-4">
                        {foundSavedConfig && (
                            <button
                                onClick={handleLoadConfig}
                                className="w-full bg-teal-600 hover:bg-teal-700 text-white font-bold py-2 px-4 rounded-lg flex items-center justify-center text-sm transition"
                            >
                                <MagicWandIcon /> Load Saved Selection
                            </button>
                        )}
                         <div>
                             <label htmlFor="column-select" className="block text-sm font-medium text-slate-400 mb-1">Select address columns:</label>
                             <div className="flex items-center gap-2">
                                <div className="flex-grow">
                                    <MultiSelectDropdown
                                        headers={csvHeaders}
                                        selectedHeaders={selectedColumns}
                                        setSelectedHeaders={setSelectedColumns}
                                        disabled={csvHeaders.length === 0}
                                    />
                                </div>
                                <button
                                    onClick={handleSaveConfig}
                                    disabled={selectedColumns.length === 0 || configSaveStatus === 'saved'}
                                    className="px-3 py-2 bg-slate-600 hover:bg-slate-500 disabled:bg-slate-700 disabled:cursor-not-allowed text-white font-semibold rounded-lg text-sm transition flex items-center"
                                    title="Save current column selection for this file structure"
                                >
                                    <SaveIcon className="h-4 w-4" />
                                    <span className="ml-2">{configSaveStatus === 'saved' ? 'Saved!' : 'Save'}</span>
                                </button>
                             </div>
                         </div>
                         <button
                            onClick={handleProcessCsv}
                            disabled={!csvFile || selectedColumns.length === 0 || isProcessing || retryingIndex !== null || isCleansing}
                            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-slate-500 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-lg flex items-center justify-center transition-all duration-300 shadow-lg hover:shadow-blue-500/50"
                        >
                            {isProcessing ? <LoadingSpinner className="h-5 w-5 mr-2" /> : <MagicWandIcon />}
                            {isProcessing ? `Processing ${progress.current}/${progress.total}...` : 'Format All Addresses'}
                        </button>
                         {isProcessing && (
                             <div className="w-full bg-slate-700 rounded-full h-2.5">
                                 <div className="bg-blue-600 h-2.5 rounded-full" style={{ width: `${(progress.current / progress.total) * 100}%` }}></div>
                             </div>
                         )}
                     </div>
                </div>
            </div>
            
            {error && <div className="bg-red-900/50 border border-red-700 text-red-300 p-4 rounded-lg text-center"><p>{error}</p></div>}

            {processedData.length > 0 && (
                <div className="bg-slate-800/50 p-6 rounded-xl shadow-2xl border border-slate-700">
                    <div className="flex justify-between items-center mb-4 flex-wrap gap-4">
                        <h2 className="text-xl font-semibold text-slate-100">Results</h2>
                        <div className="flex items-center gap-4">
                            {rowsWithWarnings.length > 0 && (
                                <button
                                    onClick={handleAutoCleanseAll}
                                    disabled={isProcessing || retryingIndex !== null || isCleansing}
                                    className="bg-yellow-600 hover:bg-yellow-700 disabled:bg-slate-500 text-white font-bold py-2 px-4 rounded-lg flex items-center justify-center transition"
                                >
                                    {isCleansing ? <LoadingSpinner /> : <MagicWandIcon />}
                                    {isCleansing ? `Cleansing ${progress.current}/${progress.total}` : `Auto-Cleanse All (${rowsWithWarnings.length})`}
                                </button>
                            )}
                            <button
                                onClick={handleDownload}
                                disabled={isProcessing || retryingIndex !== null || isCleansing}
                                className="bg-green-600 hover:bg-green-700 disabled:bg-slate-500 text-white font-bold py-2 px-4 rounded-lg flex items-center justify-center transition"
                            >
                                <DownloadIcon />
                                Download CSV
                            </button>
                        </div>
                    </div>
                     {isCleansing && (
                         <div className="w-full bg-slate-700 rounded-full h-2.5 my-4">
                             <div className="bg-yellow-500 h-2.5 rounded-full" style={{ width: `${(progress.current / progress.total) * 100}%` }}></div>
                         </div>
                     )}
                    <div className="overflow-x-auto max-h-[500px] relative">
                        <table className="w-full text-sm text-left text-slate-300">
                            <thead className="text-xs text-slate-400 uppercase bg-slate-900 sticky top-0">
                                <tr>
                                    <th scope="col" className="px-6 py-3">Original Address</th>
                                    <th scope="col" className="px-6 py-3">Street 1</th>
                                    <th scope="col" className="px-6 py-3">City</th>
                                    <th scope="col" className="px-6 py-3">State</th>
                                    <th scope="col" className="px-6 py-3">Postal Code</th>
                                    <th scope="col" className="px-6 py-3">Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {processedData.map((row, index) => (
                                    <tr key={index} className={`border-b border-slate-700 ${getRowClass(row.status)}`}>
                                        <td className="px-6 py-4 font-medium text-slate-200">{selectedColumns.map(col => row.original[col]).filter(Boolean).join(', ')}</td>
                                        <td className="px-6 py-4">{row.formatted?.streetAddress1}</td>
                                        <td className="px-6 py-4">{row.formatted?.city}</td>
                                        <td className="px-6 py-4">{row.formatted?.stateOrProvince}</td>
                                        <td className="px-6 py-4">{row.formatted?.postalCode}</td>
                                        <td className="px-6 py-4 align-top">
                                            {getStatusComponent(row, index)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
};

const App: React.FC = () => {
    const [mode, setMode] = useState<'single' | 'csv'>('single');

    const activeBtnClass = "bg-blue-600 text-white";
    const inactiveBtnClass = "bg-transparent text-slate-400 hover:bg-slate-700";

    return (
        <div className="min-h-screen bg-slate-900 text-slate-200 font-sans p-4 sm:p-8 flex flex-col items-center">
            <header className="text-center mb-10">
                <h1 className="text-4xl sm:text-5xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-500 pb-2">
                    AI Address Formatter
                </h1>
                <p className="text-slate-400 max-w-2xl mx-auto">
                    Clean, structure, and format addresses individually or in bulk with a CSV file.
                </p>
            </header>

            <main className="w-full max-w-6xl">
                <div className="flex justify-center mb-8">
                    <div className="bg-slate-800 p-1 rounded-lg flex space-x-1 border border-slate-700">
                        <button onClick={() => setMode('single')} className={`px-4 py-2 text-sm font-semibold rounded-md transition ${mode === 'single' ? activeBtnClass : inactiveBtnClass}`}>
                            Single Address
                        </button>
                        <button onClick={() => setMode('csv')} className={`px-4 py-2 text-sm font-semibold rounded-md transition ${mode === 'csv' ? activeBtnClass : inactiveBtnClass}`}>
                            Batch CSV Upload
                        </button>
                    </div>
                </div>
                
                {mode === 'single' ? <SingleAddressMode /> : <CsvBatchMode />}
            </main>
        </div>
    );
};

export default App;
