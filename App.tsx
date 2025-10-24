import React, { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import { formatAddress, autoCleanseAddress } from './services/geminiService';
import { findUkAddressSuggestions } from './services/osPlacesService';
import type { FormattedAddress, AddressSuggestion } from './types';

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

const TrashIcon = ({ className = "h-4 w-4" }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M8.75 1A2.75 2.75 0 006 3.75v.443c-.795.077-1.58.22-2.365.468a.75.75 0 10.23 1.482l.149-.022.841 10.518A2.75 2.75 0 007.596 19h4.807a2.75 2.75 0 002.742-2.53l.841-10.52.149.023a.75.75 0 00.23-1.482A41.03 41.03 0 0014 4.193V3.75A2.75 2.75 0 0011.25 1h-2.5zM10 4c.84 0 1.673.025 2.5.075V3.75c0-.69-.56-1.25-1.25-1.25h-2.5c-.69 0-1.25.56-1.25 1.25v.325C8.327 4.025 9.16 4 10 4zM8.58 7.72a.75.75 0 00-1.5.06l.3 7.5a.75.75 0 101.5-.06l-.3-7.5zm4.34.06a.75.75 0 10-1.5-.06l-.3 7.5a.75.75 0 101.5.06l.3-7.5z" clipRule="evenodd" />
    </svg>
);

const VerifiedIcon = ({ className = 'h-5 w-5' }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 20 20" fill="currentColor">
      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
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
    isUkVerified?: boolean;
}

interface Preset {
  name: string;
  columns: string[];
  createdAt: string;
}


// --- HELPER FUNCTIONS ---

const levenshteinDistance = (s1: string, s2: string): number => {
  s1 = s1.toLowerCase();
  s2 = s2.toLowerCase();
  
  const m = s1.length;
  const n = s2.length;
  const dp = Array(m + 1).fill(null).map(() => Array(n + 1).fill(0));

  for (let i = 0; i <= m; i++) {
    dp[i][0] = i;
  }
  for (let j = 0; j <= n; j++) {
    dp[0][j] = j;
  }

  for (let j = 1; j <= n; j++) {
    for (let i = 1; i <= m; i++) {
      const cost = s1[i - 1] === s2[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,      // deletion
        dp[i][j - 1] + 1,      // insertion
        dp[i - 1][j - 1] + cost // substitution
      );
    }
  }
  return dp[m][n];
};

const findBestHeaderMatch = (presetColumn: string, csvHeaders: string[], threshold = 0.7): string | null => {
    let bestMatch: string | null = null;
    let highestSimilarity = -1;

    for (const header of csvHeaders) {
        const distance = levenshteinDistance(presetColumn, header);
        const maxLength = Math.max(presetColumn.length, header.length);
        if (maxLength === 0) { // both are empty strings
             if (distance === 0 && 1 > highestSimilarity) {
                highestSimilarity = 1;
                bestMatch = header;
             }
             continue;
        }
        
        const similarity = (maxLength - distance) / maxLength;

        if (similarity > highestSimilarity) {
            highestSimilarity = similarity;
            bestMatch = header;
        }
    }

    if (highestSimilarity >= threshold) {
        return bestMatch;
    }

    return null;
};

const parseCsv = (text: string, headerRowIndex: number): { headers: string[], data: Record<string, string>[] } => {
    const lines = text.trim().split(/\r\n|\n/);
    if (lines.length <= headerRowIndex) return { headers: [], data: [] };

    const headers = lines[headerRowIndex].split(',').map(h => h.trim().replace(/^"|"$/g, ''));
    const data = lines.slice(headerRowIndex + 1).map(line => {
        // Simple split by comma might fail with quoted commas. This is a basic implementation.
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
        'formattedStateOrProvince', 'formattedPostalCode', 'formattedCountry', 'processingStatus', 'isUkVerified', 'processingError', 'processingWarnings'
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
            `"${row.isUkVerified ? 'Yes' : 'No'}"`,
            `"${(row.error || '').replace(/"/g, '""')}"`,
            `"${(row.warnings?.join('; ') || '').replace(/"/g, '""')}"`
        ];
        return [...originalValues, ...formattedValues].join(',');
    });

    return [headerRow, ...dataRows].join('\n');
};

const postalCodePatterns: { [country: string]: RegExp } = {
    'United States': /^\d{5}(-\d{4})?$/,
    'United Kingdom': /^[A-Z]{1,2}\d[A-Z\d]? ?\d[A-Z]{2}$/i,
    'Canada': /^[A-Z]\d[A-Z] ?\d[A-Z]\d$/i,
};

const validateAddress = (address: FormattedAddress): string[] => {
    const warnings: string[] = [];
    if (!/\d/.test(address.streetAddress1) && !address.streetAddress1.toLowerCase().includes('po box')) {
        warnings.push("Street number may be missing.");
    }

    // Enhanced Postal Code Validation
    if (!address.postalCode) {
        warnings.push("Postal code is missing.");
    } else {
        const country = address.country || '';
        // Find a matching country key from our patterns (case-insensitive search)
        const countryKey = Object.keys(postalCodePatterns).find(key => 
            country.toLowerCase().includes(key.toLowerCase())
        );
        
        if (countryKey && postalCodePatterns[countryKey]) {
            if (!postalCodePatterns[countryKey].test(address.postalCode)) {
                warnings.push(`Postal code "${address.postalCode}" does not match the expected format for ${countryKey}.`);
            }
        } else {
            // Fallback for other countries
            if (!/^[a-zA-Z0-9\s-]{3,}/.test(address.postalCode)) {
                warnings.push("Postal code appears invalid.");
            }
        }
    }

    if (!address.city) warnings.push("City is missing.");
    // UK addresses often don't have a state/province, so we skip this check for them.
    if (!address.stateOrProvince && address.country.toLowerCase() !== 'united kingdom') {
         warnings.push("State/Province is missing.");
    }
    if (!address.country) warnings.push("Country is missing.");

    // Enhanced duplicate check
    const valueMap: { [key: string]: string[] } = {};
    Object.entries(address).forEach(([key, value]) => {
        if (value && typeof value === 'string' && value.trim() !== '') {
            const lcValue = value.trim().toLowerCase();
            if (!valueMap[lcValue]) {
                valueMap[lcValue] = [];
            }
            valueMap[lcValue].push(key);
        }
    });

    Object.entries(valueMap).forEach(([value, keys]) => {
        if (keys.length > 1) {
            // Ignore cases like City: Singapore, Country: Singapore, which are valid.
            const isCityCountryDup = keys.includes('city') && keys.includes('country') && keys.length === 2;
            if (!isCityCountryDup) {
                warnings.push(`Duplicate value "${value}" found in fields: ${keys.join(', ')}.`);
            }
        }
    });

    return warnings;
};

// --- UI COMPONENTS ---

const AddressOutputCard: React.FC<{ address: FormattedAddress; isUkVerified: boolean }> = ({ address, isUkVerified }) => (
    <div className="bg-slate-700/50 p-6 rounded-lg border border-slate-600 space-y-4">
        <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold text-slate-100">Formatted Address</h3>
            {isUkVerified && (
                <div className="flex items-center text-xs bg-sky-800 text-sky-200 px-2 py-1 rounded-full" title="Address verified for accuracy by Ordnance Survey">
                    <VerifiedIcon className="h-4 w-4" />
                    <span className="ml-1.5 font-semibold">UK Verified</span>
                </div>
            )}
        </div>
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
                <p className="text-lg text-white">{address.stateOrProvince || 'N/A'}</p>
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
    const [unformattedAddress, setUnformattedAddress] = useState<string>("85 King William St, London");
    const [formattedAddress, setFormattedAddress] = useState<FormattedAddress | null>(null);
    const [isUkVerified, setIsUkVerified] = useState<boolean>(false);
    const [validationWarnings, setValidationWarnings] = useState<string[]>([]);
    const [rawJson, setRawJson] = useState<string>('');
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [isCleansing, setIsCleansing] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    const [suggestions, setSuggestions] = useState<AddressSuggestion[]>([]);
    const [isFetchingSuggestions, setIsFetchingSuggestions] = useState<boolean>(false);
    const [showSuggestions, setShowSuggestions] = useState<boolean>(false);
    const suggestionContainerRef = useRef<HTMLDivElement>(null);
    const debounceTimeoutRef = useRef<number | null>(null);

    useEffect(() => {
        if (debounceTimeoutRef.current) {
            clearTimeout(debounceTimeoutRef.current);
        }

        if (unformattedAddress.trim().length < 3) {
            setShowSuggestions(false);
            setSuggestions([]);
            return;
        }

        debounceTimeoutRef.current = window.setTimeout(async () => {
            setIsFetchingSuggestions(true);
            const results = await findUkAddressSuggestions(unformattedAddress);
            setSuggestions(results);
            setShowSuggestions(true);
            setIsFetchingSuggestions(false);
        }, 300); // 300ms debounce delay

        return () => {
            if (debounceTimeoutRef.current) {
                clearTimeout(debounceTimeoutRef.current);
            }
        };
    }, [unformattedAddress]);
    
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (suggestionContainerRef.current && !suggestionContainerRef.current.contains(event.target as Node)) {
                setShowSuggestions(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const handleSuggestionClick = (suggestion: AddressSuggestion) => {
        setUnformattedAddress(suggestion.displayAddress);
        setFormattedAddress(suggestion.formattedAddress);
        setIsUkVerified(true);
        setValidationWarnings([]);
        setError(null);
        setRawJson('');
        setShowSuggestions(false);
    };

    const handleFormatAddress = useCallback(async () => {
        if (!unformattedAddress.trim()) {
            setError("Please enter an address to format.");
            return;
        }
        setShowSuggestions(false);
        setIsLoading(true);
        setError(null);
        setFormattedAddress(null);
        setIsUkVerified(false);
        setValidationWarnings([]);
        setRawJson('');

        try {
            const result = await formatAddress(unformattedAddress);
            setFormattedAddress(result.formattedAddress);
            setRawJson(result.rawJson);
            setIsUkVerified(result.isUkVerified);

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
            setIsUkVerified(false); // Cleansing reverts to non-verified status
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
                <div className="relative flex-grow">
                    <textarea
                        id="address-input"
                        value={unformattedAddress}
                        onChange={(e) => {
                            setUnformattedAddress(e.target.value);
                            setFormattedAddress(null);
                            setIsUkVerified(false);
                        }}
                        onFocus={() => {
                            if (suggestions.length > 0) {
                                setShowSuggestions(true);
                            }
                        }}
                        placeholder="e.g., 456 oak avenue, suite 200, springfield, il, united states 62704"
                        className="w-full bg-slate-900 border border-slate-600 rounded-md p-4 focus:ring-2 focus:ring-blue-500 focus:outline-none transition text-slate-200 min-h-[200px]"
                        rows={8}
                        aria-label="Unstructured Address Input"
                    />
                     {showSuggestions && (
                        <div
                            ref={suggestionContainerRef}
                            className="absolute z-20 w-full mt-1 bg-slate-800 border border-slate-600 rounded-md shadow-lg max-h-60 overflow-y-auto"
                        >
                            {isFetchingSuggestions ? (
                                <div className="p-4 text-center text-slate-400">
                                    <LoadingSpinner className="h-5 w-5 mx-auto" />
                                </div>
                            ) : suggestions.length > 0 ? (
                                <ul>
                                    {suggestions.map((suggestion, index) => (
                                        <li key={index}>
                                            <button
                                                onClick={() => handleSuggestionClick(suggestion)}
                                                className="w-full text-left px-4 py-3 text-sm text-slate-200 hover:bg-slate-700 transition"
                                            >
                                                {suggestion.displayAddress}
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <div className="p-4 text-center text-slate-500 text-sm">
                                    No UK address suggestions found.
                                </div>
                            )}
                        </div>
                    )}
                </div>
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
            <div className="bg-slate-800/50 p-6 rounded-xl shadow-2xl border border-slate-700 flex flex-col">
                <h2 className="text-lg font-semibold mb-3 text-slate-100">
                    Formatted Output
                </h2>
                <div className="min-h-[320px] flex-grow flex">
                    {isLoading && (
                        <div className="w-full flex items-center justify-center h-full">
                            <div className="text-center">
                                <LoadingSpinner className="h-8 w-8 mx-auto" />
                                <p className="mt-2 text-slate-400">AI is working its magic...</p>
                            </div>
                        </div>
                    )}
                    {error && (
                        <div className="w-full bg-red-900/50 border border-red-700 text-red-300 p-4 rounded-lg h-full flex items-center justify-center">
                            <p>{error}</p>
                        </div>
                    )}
                    {!isLoading && !error && formattedAddress && (
                        <div className="w-full">
                            <AddressOutputCard address={formattedAddress} isUkVerified={isUkVerified} />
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
                            {rawJson && !isUkVerified && <JsonDisplay json={rawJson} />}
                        </div>
                    )}
                    {!isLoading && !error && !formattedAddress && (
                        <div className="w-full flex items-center justify-center h-full text-center text-slate-500 border-2 border-dashed border-slate-700 rounded-lg p-8">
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
    const [isProcessing, setIsProcessing] = useState<boolean>(false);
    const [isCleansing, setIsCleansing] = useState<boolean>(false);
    const [retryingIndex, setRetryingIndex] = useState<number | null>(null);
    const [progress, setProgress] = useState({ current: 0, total: 0 });
    const [processedData, setProcessedData] = useState<ProcessedRow[]>([]);
    const [error, setError] = useState<string | null>(null);

    // Preset management state
    const [presets, setPresets] = useState<Preset[]>([]);
    const [showSavePresetModal, setShowSavePresetModal] = useState(false);
    const [showManagePresetsModal, setShowManagePresetsModal] = useState(false);
    const [presetToDelete, setPresetToDelete] = useState<Preset | null>(null);
    const [newPresetName, setNewPresetName] = useState('');
    const [presetError, setPresetError] = useState('');

    const PRESET_STORAGE_KEY = 'csvAddressPresets';

    const isProcessingComplete = useMemo(() => 
        !isProcessing && progress.total > 0 && progress.current === progress.total, 
        [isProcessing, progress]
    );

    const summaryStats = useMemo(() => {
        if (!isProcessingComplete) return null;
        return {
            success: processedData.filter(r => r.status === 'success' || r.status === 'cleansed').length,
            warnings: processedData.filter(r => r.status === 'success-with-warnings').length,
            errors: processedData.filter(r => r.status === 'error').length,
            total: processedData.length
        };
    }, [processedData, isProcessingComplete]);


    useEffect(() => {
        try {
            const savedPresets = localStorage.getItem(PRESET_STORAGE_KEY);
            if (savedPresets) {
                 const parsedPresets: Preset[] = JSON.parse(savedPresets).map((p: any) => ({
                    ...p,
                    createdAt: p.createdAt || new Date(0).toISOString() // Backfill for old presets
                }));
                setPresets(parsedPresets);
            }
        } catch (e) {
            console.error("Failed to load presets from localStorage", e);
        }
    }, []);

    const updateAndSavePresets = (newPresets: Preset[]) => {
        setPresets(newPresets);
        localStorage.setItem(PRESET_STORAGE_KEY, JSON.stringify(newPresets));
    };

    const handleSavePreset = () => {
        if (!newPresetName.trim()) {
            setPresetError("Preset name cannot be empty.");
            return;
        }
        if (presets.some(p => p.name.toLowerCase() === newPresetName.trim().toLowerCase())) {
            setPresetError("A preset with this name already exists.");
            return;
        }
        
        const newPreset: Preset = { name: newPresetName.trim(), columns: selectedColumns, createdAt: new Date().toISOString() };
        updateAndSavePresets([...presets, newPreset].sort((a, b) => a.name.localeCompare(b.name)));
        
        setShowSavePresetModal(false);
        setNewPresetName('');
        setPresetError('');
    };
    
    const handleDeletePreset = (presetNameToDelete: string) => {
        const newPresets = presets.filter(p => p.name !== presetNameToDelete);
        updateAndSavePresets(newPresets);
    };

    const handleApplyPreset = (presetName: string) => {
        if (!presetName) {
            setSelectedColumns([]);
            return;
        }
        const preset = presets.find(p => p.name === presetName);
        if (preset) {
            const matchedColumns = new Set<string>();
            for (const presetColumn of preset.columns) {
                // Find the best fuzzy match for the preset column in the current CSV headers
                const bestMatch = findBestHeaderMatch(presetColumn, csvHeaders);
                if (bestMatch) {
                    matchedColumns.add(bestMatch);
                }
            }
            setSelectedColumns(Array.from(matchedColumns));
        }
    };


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
        }
    }, [fileContent, selectedHeaderIndex]);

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
                setProcessedData(prev => prev.map((item, index) => index === i ? { ...item, formatted: result.formattedAddress, status, warnings: warnings.length > 0 ? warnings : undefined, isUkVerified: result.isUkVerified } : item));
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
                ? { ...item, formatted: result.formattedAddress, status, warnings: warnings.length > 0 ? warnings : undefined, error: undefined, isUkVerified: result.isUkVerified } 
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
                    ? { ...item, formatted: result.formattedAddress, status, warnings: newWarnings.length > 0 ? newWarnings : undefined, error: undefined, isUkVerified: false }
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
    
    const VerifiedBadge = () => (
        <div className="flex items-center text-xs bg-sky-800 text-sky-200 px-1.5 py-0.5 rounded-full" title="Address verified for accuracy by Ordnance Survey">
            <VerifiedIcon className="h-3 w-3" />
            <span className="ml-1 font-semibold">UK Verified</span>
        </div>
    );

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
                return <div className="flex items-center gap-2"><span className="font-semibold text-green-400">Success</span> {row.isUkVerified && <VerifiedBadge />}</div>;
            case 'cleansed':
                return <div className="flex items-center gap-2"><span className="font-semibold text-teal-400">Cleansed</span></div>;
            case 'success-with-warnings':
                return (
                    <div className="flex items-center gap-2">
                        <div className="flex items-center font-semibold text-yellow-400" title={row.warnings?.join('\n')}>
                            <WarningIcon className="h-4 w-4 mr-1"/>
                            Warnings
                        </div>
                        {row.isUkVerified && <VerifiedBadge />}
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
            {showSavePresetModal && (
                <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
                    <div className="bg-slate-800 p-6 rounded-lg shadow-xl border border-slate-700 w-full max-w-sm">
                        <h3 className="text-lg font-bold mb-4 text-slate-100">Save Column Preset</h3>
                        <p className="text-sm text-slate-400 mb-3">Save the current selection ({selectedColumns.length} columns) as a reusable preset.</p>
                        <input
                            type="text"
                            value={newPresetName}
                            onChange={(e) => { setNewPresetName(e.target.value); setPresetError(''); }}
                            placeholder="e.g., USPS Standard"
                            className="w-full bg-slate-900 border border-slate-600 rounded-md p-2 focus:ring-2 focus:ring-blue-500 focus:outline-none transition text-slate-200"
                        />
                         {presetError && <p className="text-red-400 text-xs mt-1">{presetError}</p>}
                        <div className="flex justify-end gap-2 mt-4">
                            <button onClick={() => { setShowSavePresetModal(false); setNewPresetName(''); setPresetError(''); }} className="px-4 py-2 bg-slate-600 hover:bg-slate-500 text-white font-semibold rounded-lg text-sm transition">Cancel</button>
                            <button onClick={handleSavePreset} className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg text-sm transition">Save</button>
                        </div>
                    </div>
                </div>
            )}
            {showManagePresetsModal && (
                 <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
                    <div className="bg-slate-800 p-6 rounded-lg shadow-xl border border-slate-700 w-full max-w-lg">
                        <h3 className="text-lg font-bold mb-4 text-slate-100">Manage Presets</h3>
                        <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-2">
                            {presets.length > 0 ? presets.map(p => (
                                <div key={p.name} className="bg-slate-700/50 p-4 rounded-lg flex justify-between items-start">
                                    <div className="flex-1 overflow-hidden">
                                        <p className="font-semibold text-slate-200">{p.name}</p>
                                        <p className="text-xs text-slate-400 mt-1">
                                            Created: {new Date(p.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
                                        </p>
                                        <div className="mt-2 text-xs text-slate-300 bg-slate-900/50 p-2 rounded-md border border-slate-600">
                                            <p className="font-bold uppercase tracking-wider text-slate-400">Columns:</p>
                                            <p className="mt-1 break-words leading-relaxed font-mono">
                                                {p.columns.join(', ')}
                                            </p>
                                        </div>
                                    </div>
                                    <button onClick={() => setPresetToDelete(p)} className="ml-4 p-2 text-slate-400 hover:text-red-400 hover:bg-red-900/50 rounded-full transition flex-shrink-0">
                                        <TrashIcon />
                                    </button>
                                </div>
                            )) : <p className="text-slate-500 text-center py-8">No presets saved yet.</p>}
                        </div>
                        <div className="flex justify-end mt-6">
                            <button onClick={() => setShowManagePresetsModal(false)} className="px-4 py-2 bg-slate-600 hover:bg-slate-500 text-white font-semibold rounded-lg text-sm transition">Close</button>
                        </div>
                    </div>
                </div>
            )}
            {presetToDelete && (
                <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-60 p-4">
                    <div className="bg-slate-800 p-6 rounded-lg shadow-xl border border-slate-700 w-full max-w-sm text-center">
                        <h3 className="text-lg font-bold mb-2 text-slate-100">Confirm Deletion</h3>
                        <p className="text-sm text-slate-400 mb-6">
                            Are you sure you want to delete the preset <strong className="text-slate-200">"{presetToDelete.name}"</strong>? This action cannot be undone.
                        </p>
                        <div className="flex justify-center gap-4">
                            <button 
                                onClick={() => setPresetToDelete(null)} 
                                className="px-6 py-2 bg-slate-600 hover:bg-slate-500 text-white font-semibold rounded-lg text-sm transition"
                            >
                                Cancel
                            </button>
                            <button 
                                onClick={() => {
                                    handleDeletePreset(presetToDelete.name);
                                    setPresetToDelete(null);
                                }} 
                                className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg text-sm transition"
                            >
                                Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}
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
                         <div>
                             <label htmlFor="preset-select" className="block text-sm font-medium text-slate-400 mb-1">Apply a preset:</label>
                             <div className="flex items-center gap-2">
                                <select 
                                    id="preset-select"
                                    onChange={(e) => handleApplyPreset(e.target.value)}
                                    disabled={presets.length === 0}
                                    className="flex-grow w-full bg-slate-900 border border-slate-600 rounded-md p-2 focus:ring-2 focus:ring-blue-500 focus:outline-none transition text-slate-200 disabled:bg-slate-800 disabled:cursor-not-allowed"
                                >
                                    <option value="">{presets.length > 0 ? "Select a preset..." : "No presets saved"}</option>
                                    {presets.map(p => <option key={p.name} value={p.name}>{p.name}</option>)}
                                </select>
                                <button onClick={() => setShowManagePresetsModal(true)} className="px-3 py-2 bg-slate-600 hover:bg-slate-500 text-white font-semibold rounded-lg text-sm transition">
                                    Manage
                                </button>
                             </div>
                         </div>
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
                                    onClick={() => setShowSavePresetModal(true)}
                                    disabled={selectedColumns.length === 0}
                                    className="px-3 py-2 bg-slate-600 hover:bg-slate-500 disabled:bg-slate-700 disabled:cursor-not-allowed text-white font-semibold rounded-lg text-sm transition flex items-center"
                                    title="Save current column selection as a new preset"
                                >
                                    <SaveIcon className="h-4 w-4" />
                                    <span className="ml-2">Save as Preset</span>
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
                    <h2 className="text-xl font-semibold text-slate-100 mb-4">Results</h2>
                    
                    {summaryStats && (
                        <div className="bg-slate-900/50 border border-slate-700 rounded-lg p-6 mb-6 text-center space-y-4">
                            <div>
                                <h3 className="text-2xl font-bold text-green-400">Processing Complete!</h3>
                                <p className="text-slate-400 mt-1">
                                    {summaryStats.success} successful, {summaryStats.warnings} with warnings, and {summaryStats.errors} errors out of {summaryStats.total} total rows.
                                </p>
                            </div>
                            
                            <div className="flex justify-center items-center gap-4 flex-wrap">
                                {rowsWithWarnings.length > 0 && (
                                    <button
                                        onClick={handleAutoCleanseAll}
                                        disabled={isProcessing || retryingIndex !== null || isCleansing}
                                        className="bg-yellow-600 hover:bg-yellow-700 disabled:bg-slate-500 text-white font-bold py-2 px-4 rounded-lg flex items-center justify-center transition"
                                    >
                                        {isCleansing ? <LoadingSpinner /> : <MagicWandIcon />}
                                        {isCleansing ? `Cleansing ${progress.current}/${progress.total}` : `Auto-Cleanse All Warnings (${rowsWithWarnings.length})`}
                                    </button>
                                )}

                                <button
                                    onClick={handleDownload}
                                    disabled={isProcessing || retryingIndex !== null || isCleansing}
                                    className="bg-green-600 hover:bg-green-700 disabled:bg-slate-500 text-white font-bold py-2 px-4 rounded-lg flex items-center justify-center transition"
                                >
                                    <DownloadIcon />
                                    Download Results CSV
                                </button>
                            </div>
                        </div>
                    )}
                    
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
                                        <td className="px-6 py-4">{row.formatted?.stateOrProvince || (row.formatted?.country === 'United Kingdom' ? 'N/A' : '')}</td>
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
                    Q's AI Address Formatter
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

            <footer className="text-center mt-10 py-4 border-t border-slate-700/50 w-full max-w-6xl">
                <p className="text-sm text-slate-500">
                    © 2025 Quentin Casares. All Rights Reserved.
                </p>
            </footer>
        </div>
    );
};

export default App;