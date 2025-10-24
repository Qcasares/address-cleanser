import { FormattedAddress, AddressSuggestion } from '../types';

// NOTE: This service requires the OS_PLACES_API_KEY environment variable to be set.
// If it is not set, the UK address verification will be skipped gracefully.
const OS_API_KEY = process.env.OS_PLACES_API_KEY;

interface OsDpaResult {
    ADDRESS: string;
    BUILDING_NUMBER?: string;
    THOROUGHFARE_NAME?: string;
    POST_TOWN: string;
    POSTCODE: string;
}

interface OsResult {
    DPA: OsDpaResult;
}

interface OsPlacesResponse {
    header: {
        uri: string;
        query: string;
        offset: number;
        totalresults: number;
        format: string;
        dataset: string;
        lr: string;
        maxresults: number;
        epoch: string;
        output_srs: string;
    };
    results: OsResult[];
}

const titleCase = (str: string): string => {
    if (!str) return '';
    return str.replace(
        /\w\S*/g,
        (txt) => txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase()
    );
};

const mapOsResultToFormattedAddress = (osResult: OsDpaResult): FormattedAddress => {
    // The DPA.ADDRESS field is a comma-separated string, e.g., "FLAT 1, 85, KING WILLIAM STREET, LONDON, EC4N 7BL"
    const addressParts = osResult.ADDRESS.split(',').map(p => p.trim());
    const postTown = osResult.POST_TOWN.toUpperCase();
    const postcode = osResult.POSTCODE.toUpperCase();

    // Filter out post town and postcode to get only the street-level information.
    const streetInfoParts = addressParts.filter(p => {
        const upperP = p.toUpperCase();
        // Also filter out empty strings that might result from trailing commas
        return upperP && upperP !== postTown && upperP !== postcode;
    });

    let streetAddress1 = '';
    let streetAddress2 = '';

    if (streetInfoParts.length === 1) {
        // If there's only one part, it's the full street address.
        // e.g., "BUCKINGHAM PALACE" or "10 DOWNING STREET"
        streetAddress1 = titleCase(streetInfoParts[0]);
    } else if (streetInfoParts.length > 1) {
        // More than one part, we need to distinguish primary (streetAddress1) from secondary (streetAddress2) lines.
        // The convention is streetAddress1 = '123 Main St', streetAddress2 = 'Apt 4B' or 'The Plaza'.
        const lastPartIndex = streetInfoParts.length - 1;
        const secondToLastPartIndex = streetInfoParts.length - 2;

        const streetName = streetInfoParts[lastPartIndex];
        const potentialBuildingNumber = streetInfoParts[secondToLastPartIndex];

        // Check if the part before the street name looks like a building number (e.g., "10", "85").
        if (/^\d/.test(potentialBuildingNumber)) {
            // It's likely a building number. Combine it with the street name for streetAddress1.
            // e.g., ["FLAT 1", "85", "KING WILLIAM STREET"] -> streetAddress1: "85 King William Street"
            streetAddress1 = titleCase(`${potentialBuildingNumber} ${streetName}`);
            // The remaining parts form streetAddress2.
            // e.g., ["FLAT 1"] -> streetAddress2: "Flat 1"
            streetAddress2 = titleCase(streetInfoParts.slice(0, secondToLastPartIndex).join(', '));
        } else {
            // It's likely a building name, not a number. The street name is the primary address line.
            // e.g., ["THE OLD VIC", "THE CUT"] -> streetAddress1: "The Cut"
            streetAddress1 = titleCase(streetName);
            // The remaining parts (the building name) form streetAddress2.
            // e.g., ["THE OLD VIC"] -> streetAddress2: "The Old Vic"
            streetAddress2 = titleCase(streetInfoParts.slice(0, lastPartIndex).join(', '));
        }
    }

    const result: FormattedAddress = {
        streetAddress1: streetAddress1,
        city: titleCase(osResult.POST_TOWN),
        stateOrProvince: '', // Not typically used for UK addresses
        postalCode: osResult.POSTCODE,
        country: 'United Kingdom',
    };

    if (streetAddress2) {
        result.streetAddress2 = streetAddress2;
    }

    return result;
};

export const verifyUkAddress = async (query: string): Promise<FormattedAddress | null> => {
    if (!OS_API_KEY) {
        return null; // Skip silently if key is not configured
    }

    try {
        const url = `https://api.os.uk/search/places/v1/find?query=${encodeURIComponent(query)}&key=${OS_API_KEY}`;
        const response = await fetch(url);
        
        if (!response.ok) {
            console.error(`OS Places API request failed with status ${response.status}`);
            return null; // Fail gracefully
        }
        
        const data: OsPlacesResponse = await response.json();

        if (data.results && data.results.length > 0) {
            const bestResult = data.results[0].DPA;
            return mapOsResultToFormattedAddress(bestResult);
        }
        
        return null;
    } catch (error) {
        console.error("Error verifying UK address with OS Places API:", error);
        return null; // Fail gracefully on any error
    }
};

export const findUkAddressSuggestions = async (query: string): Promise<AddressSuggestion[]> => {
    if (!OS_API_KEY || query.trim().length < 3) {
        return []; // Skip if key is not configured or query is too short
    }

    try {
        const url = `https://api.os.uk/search/places/v1/find?query=${encodeURIComponent(query)}&key=${OS_API_KEY}&maxresults=5`;
        const response = await fetch(url);
        
        if (!response.ok) {
            console.error(`OS Places API request failed with status ${response.status}`);
            return []; // Fail gracefully
        }
        
        const data: OsPlacesResponse = await response.json();

        if (data.results && data.results.length > 0) {
            return data.results.map(result => {
                const dpa = result.DPA;
                return {
                    displayAddress: titleCase(dpa.ADDRESS),
                    formattedAddress: mapOsResultToFormattedAddress(dpa)
                };
            });
        }
        
        return [];
    } catch (error) {
        console.error("Error finding UK address suggestions with OS Places API:", error);
        return []; // Fail gracefully on any error
    }
};