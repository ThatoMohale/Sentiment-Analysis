
import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const analysisSchema = {
  type: Type.OBJECT,
  properties: {
    sentiment: {
      type: Type.STRING,
      description: 'Sentiment of the text, must be "positive", "neutral", or "negative".',
      enum: ["positive", "neutral", "negative"],
    },
    confidence: {
      type: Type.NUMBER,
      description: 'Confidence score from 0.0 to 1.0 for the sentiment classification.',
    },
    keywords: {
      type: Type.ARRAY,
      description: 'List of 3-5 keywords driving the sentiment.',
      items: { type: Type.STRING },
    },
    explanation: {
      type: Type.STRING,
      description: 'A one-sentence explanation of the sentiment choice.',
    },
    highlighted_text: {
        type: Type.STRING,
        description: 'The original text with influential positive words wrapped in <pos>...</pos> tags and negative words in <neg>...</neg> tags. Neutral words should not be tagged. Keep the original punctuation and spacing.'
    }
  },
  required: ['sentiment', 'confidence', 'keywords', 'explanation', 'highlighted_text']
};

const performAnalysis = async (text: string): Promise<Omit<AnalysisResult, 'id' | 'originalText'>> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Analyze the sentiment of the following text: "${text}"`,
      config: {
        responseMimeType: "application/json",
        responseSchema: analysisSchema,
        temperature: 0.2,
      },
    });

    const jsonText = response.text.trim();
    const parsed = JSON.parse(jsonText);
    
    // Validate the parsed object shape
    if (
      typeof parsed.sentiment === 'string' &&
      typeof parsed.confidence === 'number' &&
      Array.isArray(parsed.keywords) &&
      typeof parsed.explanation === 'string' &&
      typeof parsed.highlighted_text === 'string'
    ) {
      return {
        sentiment: parsed.sentiment,
        confidence: parsed.confidence,
        keywords: parsed.keywords,
        explanation: parsed.explanation,
        highlightedText: parsed.highlighted_text,
      };
    } else {
        throw new Error("Received malformed JSON object from API.");
    }
  } catch (error) {
    console.error(`Error analyzing text: "${text}"`, error);
    // Return a structured error object or rethrow
    throw new Error(`Failed to analyze text due to an API error. Details: ${error instanceof Error ? error.message : String(error)}`);
  }
};


export const analyzeTexts = async (
  texts: string[],
  onProgress?: (progress: number) => void
): Promise<AnalysisResult[]> => {
  const results: AnalysisResult[] = [];
  let completedCount = 0;

  // Process texts in parallel with a concurrency limit to avoid overwhelming the browser/API
  const concurrencyLimit = 5;
  const chunks = [];
  for (let i = 0; i < texts.length; i += concurrencyLimit) {
    chunks.push(texts.slice(i, i + concurrencyLimit));
  }

  for (const chunk of chunks) {
    await Promise.all(
      chunk.map(async (text, index) => {
        try {
          const analysis = await performAnalysis(text);
          results.push({
            id: results.length,
            originalText: text,
            ...analysis,
          });
        } catch(error) {
          // In case of an error for a single text, we create a placeholder result
          console.error(`Could not process text: "${text}"`, error);
          results.push({
            id: results.length,
            originalText: text,
            sentiment: 'neutral',
            confidence: 0,
            keywords: [],
            explanation: `Error: ${error instanceof Error ? error.message : 'Analysis failed'}`,
            highlightedText: text,
          });
        }
        completedCount++;
        if (onProgress) {
          onProgress(Math.round((completedCount / texts.length) * 100));
        }
      })
    );
  }

  return results.sort((a, b) => a.id - b.id); // Ensure original order is preserved
};
