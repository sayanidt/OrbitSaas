import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';
dotenv.config();

const getApiKey = () => {
    return process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY || "mock_key";
};

// Helper function to try generating content across multiple models gracefully
const generateWithModelFallback = async (prompt, systemContext = null, isJson = false) => {
    const apiKey = getApiKey();
    const fallbackGenAI = new GoogleGenerativeAI(apiKey);
    
    // Ordered list of models to attempt. 
    // Gemini 1.5 versions support JSON and advanced features better, but 1.0 pro is widely available.
    const modelsToTry = ["gemini-1.5-flash", "gemini-1.5-flash-latest", "gemini-1.5-pro", "gemini-pro"];
    
    let lastError = null;
    
    for (const modelName of modelsToTry) {
        try {
            const config = { model: modelName };
            
            // Only add system configuration if supported (1.5 models generally support this)
            if (systemContext && modelName.includes('1.5')) {
                config.systemInstruction = systemContext;
            }
            if (isJson && modelName.includes('1.5')) {
                config.generationConfig = { responseMimeType: "application/json" };
            }
            
            const model = fallbackGenAI.getGenerativeModel(config);
            const result = await model.generateContent(prompt);
            return result.response.text();
        } catch (error) {
            console.error(`Model ${modelName} failed:`, error.message);
            lastError = error;
            // 404 or 403 means that specific model is unavailable for this key/region, we should skip to the next
            if (error.status === 404 || error.message.includes('not found') || error.message.includes('not supported') || error.message.includes('User location is not supported')) {
                continue; 
            }
            // If it's a quota or Auth error, don't keep trying models
            throw error;
        }
    }
    
    throw new Error(lastError?.message || "All Gemini models are unavailable for this API key/region.");
};

/**
 * Generate AI-based chat responses
 * @param {string} prompt - User message or intent
 * @param {string} systemContext - Role definition and strict instructions for AI
 * @returns {Promise<string>}
 */
export const generateChatResponse = async (prompt, systemContext = "You are a helpful SaaS assistant.") => {
    const apiKey = getApiKey();
    if (apiKey === 'your_openai_api_key_here' || apiKey === 'mock_key' || apiKey.startsWith('sk-')) {
        return "This is a mocked AI Assistant response because no valid Gemini API key was found in the environment variables! In a production app with a real key, I would dynamically respond to: '" + prompt + "'";
    }

    try {
        return await generateWithModelFallback(prompt, systemContext, false);
    } catch (error) {
        console.error("AI Service Error:", error);
        throw new Error(error.message || 'AI Service temporarily unavailable. Please check your API key.');
    }
};

/**
 * Generate AI-based Task suggestions or breakdowns
 * @param {string} context - The goal or project context
 * @returns {Promise<string>}
 */
export const suggestTasks = async (context) => {
    const apiKey = getApiKey();
    if (apiKey === 'your_openai_api_key_here' || apiKey === 'mock_key' || apiKey.startsWith('sk-')) {
        return { tasks: [
            "Mock Task 1: Initialize the project repository.",
            "Mock Task 2: Configure the cloud provider resources.",
            "Mock Task 3: Setup database schemas and seed data."
        ]};
    }

    const prompt = `Based on the following project context or goal, suggest 3-5 actionable sub-tasks formatted as a JSON array of strings.\nContext: ${context}\n\nReturn a JSON object in this format EXACTLY:\n{"tasks": ["Task 1", "Task 2"]}`;
    
    try {
        const textResponse = await generateWithModelFallback(prompt, null, true);
        
        // Ensure it is valid JSON, sometimes older models (gemini-pro) wrap in markdown backticks
        const cleanResponse = textResponse.replace(/```json/gi, '').replace(/```/g, '').trim();
        return JSON.parse(cleanResponse);
    } catch (error) {
        console.error("AI Service Error:", error);
        return { tasks: [] };
    }
};

/**
 * Summarize and generate a high-level report from an array of text values
 * @param {Array<string>} data - Raw metrics or activity logs
 * @returns {Promise<string>}
 */
export const generateReportSummary = async (data) => {
    const apiKey = getApiKey();
    if (apiKey === 'your_openai_api_key_here' || apiKey === 'mock_key' || apiKey.startsWith('sk-')) {
        return "Executive Mock Report: Your SaaS metrics are demonstrating strong growth this timeframe. Multiple projects were accessed and files were successfully extracted. (To see real AI analysis mapped to your database logs, please insert an active Google Gemini API key into your server env configuration).";
    }

    try {
        const prompt = `Summarize this raw activity data into a concise 1-paragraph business report.\n\nData:\n${JSON.stringify(data)}`;
        return await generateWithModelFallback(prompt, null, false);
    } catch (error) {
        console.error("AI Service Error:", error);
        throw new Error(error.message || 'Could not generate report. Please verify API key.');
    }
};
