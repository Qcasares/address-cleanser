import { GoogleGenAI, Type } from "@google/genai";
import { FormattedAddress } from '../types';
import { verifyUkAddress } from './osPlacesService';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const addressSchema = {
  type: Type.OBJECT,
  properties: {
    streetAddress1: {
      type: Type.STRING,
      description: "The primary street address line (e.g., '123 Main St').",
    },
    streetAddress2: {
      type: Type.STRING,
      description: "The secondary address line (e.g., 'Apt 4B', 'Suite 100'). Should be an empty string if not present.",
    },
    city: {
      type: Type.STRING,
      description: "The city name (e.g., 'Anytown').",
    },
    stateOrProvince: {
      type: Type.STRING,
      description: "The state, province, or region abbreviation (e.g., 'CA', 'ON').",
    },
    postalCode: {
      type: Type.STRING,
      description: "The postal or ZIP code (e.g., '12345').",
    },
    country: {
      type: Type.STRING,
      description: "The full country name (e.g., 'United States').",
    },
  },
  required: ['streetAddress1', 'streetAddress2', 'city', 'stateOrProvince', 'postalCode', 'country'],
};

export const formatAddress = async (unformattedAddress: string): Promise<{ formattedAddress: FormattedAddress, rawJson: string, isUkVerified: boolean }> => {
  try {
    const prompt = `You are an expert address correction and standardization system. Your task is to take the following raw, potentially messy address string and convert it into a structured JSON format suitable for postal services. Accurately identify and extract the street address (including apartment or suite numbers as a separate line if applicable), city, state/province, postal code, and country.

For UK addresses, be particularly careful with the 'city' field. A borough or district (e.g., 'Harringay', 'Westminster') is not the city. The city should be the major postal town (e.g., 'London', 'Manchester').

Ensure there is no redundant or duplicate information across the different address fields. If a piece of information is missing, use an empty string for the corresponding JSON field.

Address to format: "${unformattedAddress}"`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: addressSchema,
        temperature: 0.1,
      },
    });

    const rawJson = response.text;
    let formattedAddress: FormattedAddress = JSON.parse(rawJson);
    if (!formattedAddress.streetAddress2) {
        delete formattedAddress.streetAddress2;
    }
    let isUkVerified = false;

    // Check if the country is UK and attempt verification with OS Places API
    if (formattedAddress.country && (
        formattedAddress.country.toLowerCase().includes('united kingdom') ||
        formattedAddress.country.toLowerCase().includes('great britain') ||
        unformattedAddress.toLowerCase().includes(' uk') || // space to avoid "ukraine"
        unformattedAddress.toLowerCase().startsWith('uk') ||
        unformattedAddress.toLowerCase().includes('london')
    )) {
        const verifiedAddress = await verifyUkAddress(unformattedAddress);
        if (verifiedAddress) {
            formattedAddress = verifiedAddress;
            isUkVerified = true;
        }
    }


    return { formattedAddress, rawJson, isUkVerified };
  } catch (error) {
    console.error("Error formatting address:", error);
    if (error instanceof Error) {
        throw new Error(`Failed to format address with Gemini API: ${error.message}`);
    }
    throw new Error("An unknown error occurred while formatting the address.");
  }
};

export const autoCleanseAddress = async (
  addressToCleanse: FormattedAddress,
  warnings: string[]
): Promise<{ formattedAddress: FormattedAddress, rawJson: string }> => {
  try {
    const prompt = `You are an expert address correction system. The following JSON address has been flagged with potential issues. Your task is to correct these issues and return a clean, valid address in the same JSON format.

Address with Issues:
${JSON.stringify(addressToCleanse, null, 2)}

Identified Issues:
- ${warnings.join('\n- ')}

Please analyze the address and the issues, then provide a corrected version. For UK addresses, ensure the 'city' field contains the major postal town (e.g., 'London') and not a smaller district or borough. If an issue cannot be resolved, make the most logical guess or leave the field as is. Return only the corrected JSON object.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: addressSchema,
        temperature: 0.0,
      },
    });

    const rawJson = response.text;
    const formattedAddress: FormattedAddress = JSON.parse(rawJson);
    if (!formattedAddress.streetAddress2) {
        delete formattedAddress.streetAddress2;
    }
    return { formattedAddress, rawJson };

  } catch (error) {
    console.error("Error auto-cleansing address:", error);
    if (error instanceof Error) {
        throw new Error(`Failed to auto-cleanse address with Gemini API: ${error.message}`);
    }
    throw new Error("An unknown error occurred while auto-cleansing the address.");
  }
};