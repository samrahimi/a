/**
 * Image Generation Service
 * 
 * Integrates with Google Gemini Flash 2.5 for AI image generation.
 * Handles prompt processing, API calls, and image extraction.
 */

import { GoogleGenAI } from '@google/genai';
import { config } from '../config';

/**
 * Initialize Gemini AI client
 */
const ai = new GoogleGenAI({
  apiKey: config.geminiApiKey,
});

/**
 * Generate image from text prompt using Gemini AI
 * 
 * @param prompt - The text description for image generation
 * @param styleInstructions - Optional custom style instructions to apply
 * @returns Promise resolving to image buffer
 * @throws Error if generation fails or no images are returned
 */
export async function generateImage(
  prompt: string,
  styleInstructions?: string
): Promise<Buffer> {
  try {
    // Combine prompt with style instructions if provided
    const fullPrompt = styleInstructions
      ? `${styleInstructions}\n\n${prompt}`
      : prompt;

    console.log('Generating image with Gemini AI', {
      prompt: fullPrompt.substring(0, 100) + (fullPrompt.length > 100 ? '...' : ''),
      hasStyleInstructions: !!styleInstructions,
      timestamp: new Date().toISOString(),
    });

    const modelConfig = {
      responseModalities: ['IMAGE', 'TEXT'],
    };
    
    const model = 'gemini-2.5-flash-image';
    
    const contents = [
      {
        role: 'user',
        parts: [
          {
            text: fullPrompt,
          },
        ],
      },
    ];

    // Generate content using streaming API
    const response = await ai.models.generateContentStream({
      model,
      config: modelConfig,
      contents,
    });

    let imageBuffer: Buffer | null = null;

    // Process the stream to extract image data
    for await (const chunk of response) {
      if (!chunk.candidates || !chunk.candidates[0]?.content?.parts) {
        continue;
      }

      // Check if this chunk contains image data
      if (chunk.candidates[0].content.parts[0]?.inlineData) {
        const inlineData = chunk.candidates[0].content.parts[0].inlineData;
        
        // Convert base64 image data to buffer
        if (inlineData.data) {
          imageBuffer = Buffer.from(inlineData.data, 'base64');
          break; // We only need the first image
        }
      }
    }

    if (!imageBuffer) {
      throw new Error('No image found in Gemini response');
    }

    console.log('Image generated successfully', {
      bufferSize: imageBuffer.length,
      timestamp: new Date().toISOString(),
    });

    return imageBuffer;
  } catch (error) {
    console.error('Image generation failed:', {
      error: error instanceof Error ? error.message : error,
      prompt: prompt.substring(0, 100) + (prompt.length > 100 ? '...' : ''),
      timestamp: new Date().toISOString(),
    });

    // Re-throw with more context
    if (error instanceof Error) {
      throw new Error(`Image generation failed: ${error.message}`);
    }
    throw new Error('Image generation failed: Unknown error');
  }
}