import express from 'express'
import auth from '../middleware/auth.js'
import User from '../models/User.js'
import { createAudit } from '../middleware/audit.js'
import * as stripeService from '../services/stripe.js'

const router = express.Router()

// Create a payment intent for one-time payment
router.post('/intent', auth, async (req, res) => {
  try {
    const { amount, description } = req.body
    if (!amount || amount <= 0) {
      return res.status(400).json({ message: 'Invalid amount' })
    }

    const paymentIntent = await stripeService.createPaymentIntent(amount, 'usd', {
      userId: req.user.id,
      description: description || 'Payment'
    })

    await createAudit(req, 'payment_intent_created', { amount, description })

    res.json({
      clientSecret: paymentIntent.client_secret,
      id: paymentIntent.id
    })
  } catch (err) {
    console.error('Payment intent error:', err.message)
    res.status(500).json({ message: 'Failed to create payment intent' })
  }
})

// Subscribe to a plan
router.post('/subscribe', auth, async (req, res) => {
  try {
    const { priceId } = req.body
    if (!priceId) {
      return res.status(400).json({ message: 'priceId required' })
    }

    const user = await User.findById(req.user.id)
    if (!user) return res.status(404).json({ message: 'User not found' })

    let customerId = user.stripeCustomerId
    if (!customerId) {
      const customer = await stripeService.createCustomer(user.email, user.name, { userId: req.user.id })
      customerId = customer.id
      user.stripeCustomerId = customerId
      await user.save()
    }

    const subscription = await stripeService.createSubscription(customerId, priceId)

    await createAudit(req, 'subscription_created', { priceId, subscriptionId: subscription.id })

    res.json({
      subscriptionId: subscription.id,
      clientSecret: subscription.latest_invoice?.payment_intent?.client_secret
    })
  } catch (err) {
    console.error('Subscription error:', err.message)
    res.status(500).json({ message: 'Failed to create subscription' })
  }
})

// Get user's subscription
router.get('/subscription', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
    if (!user || !user.stripeSubscriptionId) {
      return res.json({ subscription: null })
    }

    const subscription = await stripeService.getSubscription(user.stripeSubscriptionId)
    res.json({ subscription })
  } catch (err) {
    console.error('Get subscription error:', err.message)
    res.status(500).json({ message: 'Failed to fetch subscription' })
  }
})

// Cancel subscription
router.post('/cancel-subscription', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
    if (!user || !user.stripeSubscriptionId) {
      return res.status(404).json({ message: 'No active subscription' })
    }

    await stripeService.cancelSubscription(user.stripeSubscriptionId)
    user.stripeSubscriptionId = null
    await user.save()

    await createAudit(req, 'subscription_cancelled', { subscriptionId: user.stripeSubscriptionId })

    res.json({ message: 'Subscription cancelled' })
  } catch (err) {
    console.error('Cancel subscription error:', err.message)
    res.status(500).json({ message: 'Failed to cancel subscription' })
  }
})

// Webhook handler for Stripe events
router.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  const sig = req.headers['stripe-signature']
  try {
    const event = stripeService.constructWebhookEvent(req.body, sig)

    switch (event.type) {
      case 'payment_intent.succeeded':
        console.log('Payment succeeded:', event.data.object.id)
        break
      case 'customer.subscription.updated':
        console.log('Subscription updated:', event.data.object.id)
        // Update user subscription in DB
        const customerId = event.data.object.customer
        const subscriptionId = event.data.object.id
        await User.updateOne({ stripeCustomerId: customerId }, { stripeSubscriptionId: subscriptionId })
        break
      case 'customer.subscription.deleted':
        console.log('Subscription deleted:', event.data.object.id)
        await User.updateOne({ stripeSubscriptionId: event.data.object.id }, { stripeSubscriptionId: null })
        break
      default:
        console.log(`Unhandled event type ${event.type}`)
    }

    res.json({ received: true })
  } catch (err) {
    console.error('Webhook error:', err.message)
    res.status(400).send(`Webhook Error: ${err.message}`)
  }
})

export default router
