import ApiKey from '../models/ApiKey.js';
import Webhook from '../models/Webhook.js';
import crypto from 'crypto';

// API Keys
export const getApiKeys = async (req, res) => {
    try {
        const keys = await ApiKey.find({ tenantId: req.user.tenantId }).populate('createdBy', 'name');
        res.json(keys);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const createApiKey = async (req, res) => {
    try {
        const { name } = req.body;
        // Generate a secure API prefix and secret
        const key = `pk_test_${crypto.randomBytes(24).toString('hex')}`;
        
        const apiKey = await ApiKey.create({
            name,
            key,
            tenantId: req.user.tenantId,
            createdBy: req.user._id
        });

        res.status(201).json(apiKey);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const deleteApiKey = async (req, res) => {
    try {
        await ApiKey.findOneAndDelete({ _id: req.params.id, tenantId: req.user.tenantId });
        res.json({ message: 'API key revoked' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


// Webhooks
export const getWebhooks = async (req, res) => {
    try {
        const webhooks = await Webhook.find({ tenantId: req.user.tenantId });
        res.json(webhooks);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const createWebhook = async (req, res) => {
    try {
        const { name, url, eventTypes } = req.body;
        const webhook = await Webhook.create({
            name,
            url,
            eventTypes,
            tenantId: req.user.tenantId,
            createdBy: req.user._id
        });
        res.status(201).json(webhook);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const deleteWebhook = async (req, res) => {
    try {
        await Webhook.findOneAndDelete({ _id: req.params.id, tenantId: req.user.tenantId });
        res.json({ message: 'Webhook deleted' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
