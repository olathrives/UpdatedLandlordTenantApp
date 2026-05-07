import React, { useState, useEffect } from 'react'
import api from '../api'
import { useUI } from '../contexts/UIContext'
import { loadStripe } from '@stripe/js'
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js'

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || 'pk_test_')

function CheckoutForm({ priceId, onSuccess }) {
  const stripe = useStripe()
  const elements = useElements()
  const { showToast, setLoading, loading } = useUI()

  async function handleSubmit(e) {
    e.preventDefault()
    if (!stripe || !elements) return

    setLoading(true)
    try {
      const res = await api.post('/stripe/subscribe', { priceId })
      const { clientSecret } = res.data

      if (clientSecret) {
        const { error, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
          payment_method: { card: elements.getElement(CardElement) }
        })

        if (error) {
          showToast(error.message, 'error')
        } else if (paymentIntent.status === 'succeeded') {
          showToast('Subscription activated!', 'success')
          onSuccess && onSuccess()
        }
      } else {
        showToast('Subscription created!', 'success')
        onSuccess && onSuccess()
      }
    } catch (err) {
      showToast(err.message || 'Subscription failed', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <CardElement />
      <button type="submit" disabled={!stripe || loading}>
        {loading ? 'Processing...' : 'Subscribe'}
      </button>
    </form>
  )
}

export default function StripeSubscription() {
  const [subscription, setSubscription] = useState(null)
  const [showCheckout, setShowCheckout] = useState(false)
  const [selectedPrice, setSelectedPrice] = useState('price_tenant_monthly')
  const { showToast, setLoading, loading } = useUI()

  const plans = [
    { id: 'price_tenant_monthly', name: 'Tenant Monthly', price: 9.99, features: ['Unlimited documents', 'PDF reports', 'Monthly audit'] },
    { id: 'price_landlord_monthly', name: 'Landlord Monthly', price: 29.99, features: ['Unlimited properties', 'Tenant management', 'Document sharing'] },
    { id: 'price_enterprise_monthly', name: 'Enterprise', price: 99.99, features: ['Custom integrations', '24/7 support', 'Dedicated account'] }
  ]

  useEffect(() => {
    loadSubscription()
  }, [])

  async function loadSubscription() {
    setLoading(true)
    try {
      const res = await api.get('/stripe/subscription')
      setSubscription(res.data.subscription)
    } catch (err) {
      console.error('Failed to load subscription:', err.message)
    } finally {
      setLoading(false)
    }
  }

  async function cancelSubscription() {
    if (!window.confirm('Are you sure? You will lose access to premium features.')) return
    setLoading(true)
    try {
      await api.post('/stripe/cancel-subscription')
      setSubscription(null)
      showToast('Subscription cancelled', 'success')
    } catch (err) {
      showToast(err.message || 'Cancel failed', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ maxWidth: 800, margin: '0 auto' }}>
      <h2>Billing & Subscription</h2>

      {subscription && subscription.status === 'active' ? (
        <div style={{ background: '#e8f5e9', padding: 16, borderRadius: 6, marginBottom: 16 }}>
          <h3>✓ Active Subscription</h3>
          <p>Plan: {subscription.items.data[0]?.price?.nickname || 'Premium'}</p>
          <p>Status: {subscription.status}</p>
          <button onClick={cancelSubscription} disabled={loading} style={{ marginTop: 8 }}>
            {loading ? 'Cancelling...' : 'Cancel Subscription'}
          </button>
        </div>
      ) : (
        <>
          <h3>Choose a Plan</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 16, marginBottom: 16 }}>
            {plans.map(plan => (
              <div key={plan.id} style={{ border: '1px solid #ddd', padding: 16, borderRadius: 6, cursor: 'pointer', opacity: selectedPrice === plan.id ? 1 : 0.7 }} onClick={() => setSelectedPrice(plan.id)}>
                <h4>{plan.name}</h4>
                <p style={{ fontSize: 24, fontWeight: 'bold' }}>${plan.price}<span style={{ fontSize: 12 }}>/mo</span></p>
                <ul style={{ listStyle: 'none', padding: 0 }}>
                  {plan.features.map((f, i) => <li key={i}>✓ {f}</li>)}
                </ul>
                <button onClick={() => setShowCheckout(true)} style={{ marginTop: 8, width: '100%' }}>
                  Select Plan
                </button>
              </div>
            ))}
          </div>

          {showCheckout && (
            <div style={{ background: '#f5f5f5', padding: 16, borderRadius: 6 }}>
              <h3>Complete Payment</h3>
              <Elements stripe={stripePromise}>
                <CheckoutForm priceId={selectedPrice} onSuccess={() => { setShowCheckout(false); loadSubscription() }} />
              </Elements>
            </div>
          )}
        </>
      )}
    </div>
  )
}
