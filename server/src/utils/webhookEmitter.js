import axios from 'axios';
import Webhook from '../models/Webhook.js';

export const emitWebhook = async (tenantId, eventType, payload) => {
    try {
        const webhooks = await Webhook.find({ 
            tenantId, 
            isActive: true, 
            eventTypes: eventType 
        });

        // Fire and forget webhook dispatches
        webhooks.forEach(async (webhook) => {
            try {
                await axios.post(webhook.url, {
                    event: eventType,
                    payload,
                    timestamp: new Date().toISOString()
                }, {
                    headers: {
                        'User-Agent': 'OrbitSaaS-Webhook/1.0',
                        'Content-Type': 'application/json'
                    },
                    timeout: 5000 // Don't hang indefinitely
                });
                console.log(`[Webhook] Successfully delivered '${eventType}' to ${webhook.url}`);
            } catch (err) {
                console.error(`[Webhook] Failed delivery of '${eventType}' to ${webhook.url}:`, err.message);
                // Production systems would typically mark a failure count here or add to a DLQ retry queue.
            }
        });
    } catch (error) {
        console.error('Error executing webhooks:', error);
    }
};
