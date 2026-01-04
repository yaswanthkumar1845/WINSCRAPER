// services/geminiService.ts
import { GoogleGenAI, GenerateContentResponse, Type } from "@google/genai";
import { GEMINI_MODEL_TEXT_TASK, API_KEY_BILLING_DOC_LINK } from '../constants';

interface AiTextAnalysisResult {
  summary: string;
  entities: { name: string; type: string }[];
}

interface AiSuggestedField {
  fieldName: string;
  fieldType: string;
  xpathSelector: string;
  confidenceScore: number;
}

// Helper to ensure API key is available and prompt if not (for paid models)
const getGenerativeModelWithApiKeyCheck = async (modelName: string) => {
  if (modelName.startsWith('veo-') || modelName.startsWith('gemini-3-pro-image-preview')) {
    const hasSelectedKey = await (window.aistudio?.hasSelectedApiKey() || Promise.resolve(false));
    if (!hasSelectedKey) {
      console.warn('Paid model detected, but no API key selected. Prompting user.');
      alert(
        `To use advanced models like ${modelName}, you need to select an API key from a paid Google Cloud project.` +
        `\nMore info: ${API_KEY_BILLING_DOC_LINK}`
      );
      await (window.aistudio?.openSelectKey() || Promise.resolve());
      // Re-check after prompt
      const recheckKey = await (window.aistudio?.hasSelectedApiKey() || Promise.resolve(false));
      if (!recheckKey) {
        throw new Error('API Key not selected. Cannot proceed with paid model.');
      }
    }
  }

  // Create a new instance every time to ensure the latest API key is used
  // This is crucial to avoid stale API keys after a user selects a new one via openSelectKey()
  const apiKey = process.env.API_KEY;
  if (!apiKey || apiKey === 'YOUR_GEMINI_API_KEY_HERE') {
    throw new Error(
      'Gemini API Key is not configured. Please set process.env.API_KEY or select one via the settings.'
    );
  }
  return new GoogleGenAI({ apiKey });
};


/**
 * Analyzes the content of a given URL using Gemini to provide a summary and extract entities.
 * This function is a simulation and in a real app, it would involve fetching the URL content first.
 *
 * @param url The URL to analyze.
 * @returns A promise that resolves to an object containing a summary and extracted entities.
 */
export const analyzeUrlContent = async (url: string): Promise<AiTextAnalysisResult> => {
  try {
    const ai = await getGenerativeModelWithApiKeyCheck(GEMINI_MODEL_TEXT_TASK);
    const prompt = `Analyze the potential content of the URL "${url}" as if you were a web scraper. Identify the main purpose or topic of the page and extract any key entities (people, organizations, locations, dates, currencies) that would typically be present. Summarize the content in one paragraph. Return the response in JSON format.`;

    const response: GenerateContentResponse = await ai.models.generateContent({
      model: GEMINI_MODEL_TEXT_TASK,
      contents: [{ parts: [{ text: prompt }] }],
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            entities: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  type: { type: Type.STRING },
                },
              },
            },
          },
          propertyOrdering: ['summary', 'entities'],
        },
      },
    });

    const text = response.text;
    if (!text) {
      throw new Error('No text response from Gemini API for analysis.');
    }

    try {
      const parsed = JSON.parse(text) as AiTextAnalysisResult;
      return parsed;
    } catch (parseError) {
      console.error('Failed to parse Gemini response as JSON:', text, parseError);
      // Fallback for non-JSON responses
      return {
        summary: `Could not parse structured analysis. Raw response: ${text.substring(0, 200)}...`,
        entities: [],
      };
    }

  } catch (error: any) {
    console.error('Error analyzing URL content with Gemini:', error);
    if (error.message.includes("Requested entity was not found.")) {
      // Specific error handling for API key issues
      console.warn("API key might be invalid or not selected. Please try selecting a key in settings.");
      // Optionally, trigger a re-selection or show a user-friendly message
      alert("There was an issue with the API key. Please re-select it in Settings and ensure it's from a paid project.");
      return {
        summary: 'Error: API key issue. Please check settings. ' + error.message,
        entities: [],
      };
    }
    return {
      summary: `Failed to analyze URL content: ${error.message || 'Unknown error'}`,
      entities: [],
    };
  }
};

/**
 * Simulates suggesting extraction fields based on sample content using Gemini.
 *
 * @param sampleContent A string representing sample content from a webpage.
 * @returns A promise that resolves to an array of suggested data fields.
 */
export const suggestExtractionFields = async (sampleContent: string): Promise<AiSuggestedField[]> => {
  try {
    const ai = await getGenerativeModelWithApiKeyCheck(GEMINI_MODEL_TEXT_TASK);
    const prompt = `Based on the following sample webpage content, suggest 3-5 relevant data fields that an AI web scraper could extract. For each field, provide a logical field name, its probable data type (e.g., text, number, date, url, email), a very simple placeholder XPath selector (e.g., '//h1', '//p[1]', '//a[@class="product-link"]'), and a confidence score (0.0-1.0) indicating how likely this field is to be found and extracted reliably. Return the response in JSON format.

    Sample Content:
    ${sampleContent.substring(0, 1000)}...
    `;

    const response: GenerateContentResponse = await ai.models.generateContent({
      model: GEMINI_MODEL_TEXT_TASK,
      contents: [{ parts: [{ text: prompt }] }],
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              fieldName: { type: Type.STRING },
              fieldType: { type: Type.STRING, enum: ['text', 'number', 'date', 'url', 'email'] },
              xpathSelector: { type: Type.STRING },
              confidenceScore: { type: Type.NUMBER },
            },
          },
        },
      },
    });

    const text = response.text;
    if (!text) {
      throw new Error('No text response from Gemini API for field suggestion.');
    }

    try {
      const parsed = JSON.parse(text) as AiSuggestedField[];
      return parsed;
    } catch (parseError) {
      console.error('Failed to parse Gemini response as JSON for field suggestions:', text, parseError);
      return []; // Return empty array on parse error
    }

  } catch (error: any) {
    console.error('Error suggesting extraction fields with Gemini:', error);
    if (error.message.includes("Requested entity was not found.")) {
      alert("There was an issue with the API key for field suggestions. Please re-select it in Settings and ensure it's from a paid project.");
    }
    return [];
  }
};

/**
 * Generates a mock summary of a webpage's content, simulating a real-time extraction.
 * This is a basic text generation using Gemini.
 * @param url The URL of the webpage.
 * @returns A promise that resolves to a string summary.
 */
export const getMockWebpageSummary = async (url: string): Promise<string> => {
  try {
    const ai = await getGenerativeModelWithApiKeyCheck(GEMINI_MODEL_TEXT_TASK);
    const prompt = `Provide a concise summary of what a typical webpage like "${url}" would contain, focusing on key content elements relevant for data extraction.`;

    const response: GenerateContentResponse = await ai.models.generateContent({
      model: GEMINI_MODEL_TEXT_TASK,
      contents: [{ parts: [{ text: prompt }] }],
    });

    return response.text || 'No summary available.';
  } catch (error: any) {
    console.error('Error getting mock webpage summary:', error);
    return `Error: Could not get summary. ${error.message}`;
  }
};
