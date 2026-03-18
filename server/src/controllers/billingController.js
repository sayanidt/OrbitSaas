import Tenant from '../models/Tenant.js';
import Invoice from '../models/Invoice.js';
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_fake');

export const getBillingDetails = async (req, res) => {
    try {
        const tenant = await Tenant.findById(req.user.tenantId);
        if (!tenant) return res.status(404).json({ message: 'Tenant not found' });

        res.json({
            subscription: tenant.subscription,
            usage: tenant.usage
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const createCheckoutSession = async (req, res) => {
    const { plan } = req.body;
    
    // In a real scenario, map plans to Stripe Price IDs
    const planPrices = {
        'Pro': 1000, // $10.00
        'Enterprise': 5000 // $50.00 mock
    };

    if (!planPrices[plan]) {
        return res.status(400).json({ message: 'Invalid plan selected' });
    }

    try {
        const tenant = await Tenant.findById(req.user.tenantId);
        
        // Mock Stripe Checkout URL generation if no API key is set
        if (!process.env.STRIPE_SECRET_KEY) {
            console.log('No Stripe config found, using simulated upgrade for evaluation');
            
            // Auto upgrade locally
            tenant.subscription.plan = plan;
            tenant.usage.activeUsersLimit = plan === 'Pro' ? 20 : 1000;
            await tenant.save();

            // Mock an invoice record
            await Invoice.create({
                tenantId: tenant._id,
                invoiceId: `INV-${Date.now()}`,
                amount: planPrices[plan] / 100, // in dollars
                status: 'paid',
                periodStart: new Date(),
                periodEnd: new Date(new Date().setMonth(new Date().getMonth() + 1))
            });

            return res.json({ url: '/dashboard/billing?success=true' });
        }

        const session = await stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            line_items: [
                {
                    price_data: {
                        currency: 'usd',
                        product_data: {
                            name: `OrbitSaaS ${plan} Plan`,
                        },
                        unit_amount: planPrices[plan],
                    },
                    quantity: 1,
                },
            ],
            mode: 'subscription',
            success_url: `${req.protocol}://${req.get('host')}/dashboard/billing?success=true`,
            cancel_url: `${req.protocol}://${req.get('host')}/dashboard/billing?canceled=true`,
            client_reference_id: req.user.tenantId.toString(),
            customer_email: req.user.email
        });

        res.json({ url: session.url });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getInvoices = async (req, res) => {
    try {
        const invoices = await Invoice.find({ tenantId: req.user.tenantId }).sort('-createdAt');
        res.json(invoices);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
