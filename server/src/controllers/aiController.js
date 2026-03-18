import { generateChatResponse, suggestTasks, generateReportSummary } from '../services/aiService.js';
import ActivityLog from '../models/ActivityLog.js';

/**
 * Handle direct AI chat logic
 */
export const handleAIChat = async (req, res) => {
    try {
        const { message, context } = req.body;
        
        if (!message) return res.status(400).json({ message: "Prompt message is required." });

        const systemPrompt = context || "You are a helpful SaaS assistant guiding a user within a project management and analytics platform.";
        const reply = await generateChatResponse(message, systemPrompt);

        res.json({ reply });
    } catch (error) {
        res.status(500).json({ message: error.message || 'AI request failed' });
    }
};

/**
 * Handle intelligent broken-down task suggestions based on project goals
 */
export const handleAITaskSuggestions = async (req, res) => {
    try {
        const { goal } = req.body;
        
        if (!goal) return res.status(400).json({ message: "Task/Project goal is required to generate suggestions." });

        const suggestions = await suggestTasks(goal);

        res.json({ tasks: suggestions?.tasks || [] });
    } catch (error) {
        res.status(500).json({ message: error.message || 'AI suggest request failed' });
    }
};

/**
 * Handle AI analyzing platform statistics to provide an intelligent summary
 */
export const handleAIReportGeneration = async (req, res) => {
    try {
        const { dateRange } = req.body; // e.g., 'last 7 days'
        const tenantId = req.user.tenantId;

        // Fetch user's recent activities as context data for the AI to "analyze"
        const recentActivities = await ActivityLog.find({ tenantId })
                                .sort({ createdAt: -1 })
                                .limit(20)
                                .select('entity featureName action createdAt');

        if (!recentActivities.length) {
            return res.json({ report: "No significant activity found to generate a report." });
        }

        const metricsData = recentActivities.map(log => `[${log.createdAt.toISOString()}] user generated a ${log.action} event on ${log.featureName} related to ${log.entity}`);

        const aiSummary = await generateReportSummary(metricsData);

        res.json({ report: aiSummary });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: error.message || 'AI generate report failed' });
    }
};
