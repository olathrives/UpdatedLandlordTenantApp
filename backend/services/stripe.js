import Stripe from 'stripe'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY)

export async function createPaymentIntent(amount, currency = 'usd', metadata = {}) {
  try {
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100), // convert to cents
      currency,
      metadata
    })
    return paymentIntent
  } catch (err) {
    console.error('Stripe payment intent error:', err)
    throw err
  }
}

export async function createSubscription(customerId, priceId) {
  try {
    const subscription = await stripe.subscriptions.create({
      customer: customerId,
      items: [{ price: priceId }],
      payment_behavior: 'default_incomplete',
      expand: ['latest_invoice.payment_intent']
    })
    return subscription
  } catch (err) {
    console.error('Stripe subscription error:', err)
    throw err
  }
}

export async function createCustomer(email, name, metadata = {}) {
  try {
    const customer = await stripe.customers.create({
      email,
      name,
      metadata
    })
    return customer
  } catch (err) {
    console.error('Stripe customer error:', err)
    throw err
  }
}

export async function getSubscription(subscriptionId) {
  try {
    const subscription = await stripe.subscriptions.retrieve(subscriptionId)
    return subscription
  } catch (err) {
    console.error('Stripe retrieve subscription error:', err)
    throw err
  }
}

export async function cancelSubscription(subscriptionId) {
  try {
    const subscription = await stripe.subscriptions.del(subscriptionId)
    return subscription
  } catch (err) {
    console.error('Stripe cancel subscription error:', err)
    throw err
  }
}

export function constructWebhookEvent(rawBody, signature) {
  try {
    const event = stripe.webhooks.constructEvent(rawBody, signature, process.env.STRIPE_WEBHOOK_SECRET)
    return event
  } catch (err) {
    console.error('Stripe webhook error:', err.message)
    throw err
  }
}

export default { createPaymentIntent, createSubscription, createCustomer, getSubscription, cancelSubscription, constructWebhookEvent }
