import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  Banknote,
  Building2,
  CreditCard,
  Lock,
  ShoppingCart,
} from 'lucide-react'
import { EmptyState } from '../components/ui/EmptyState'
import { NIGERIA_STATES } from '../data/nigeriaStates'
import { DELIVERY_METHODS } from '../data/promos'
import { useAuth } from '../hooks/useAuth'
import { useCart } from '../hooks/useCart'
import { useToast } from '../hooks/useToast'
import { formatNaira } from '../utils/formatters'
import styles from './CheckoutPage.module.css'

const PAYMENT_OPTIONS = [
  {
    id: 'card',
    label: 'Debit / credit card',
    subtitle: 'Visa, Mastercard, Verve',
    icon: CreditCard,
  },
  {
    id: 'transfer',
    label: 'Bank transfer',
    subtitle: 'Transfer to a one-time account number',
    icon: Building2,
  },
  {
    id: 'pod',
    label: 'Pay on delivery',
    subtitle: 'Pay cash or by transfer when it arrives',
    icon: Banknote,
  },
]

function formatCardNumber(value) {
  return value
    .replace(/\D/g, '')
    .slice(0, 16)
    .replace(/(\d{4})(?=\d)/g, '$1 ')
}

function formatExpiry(value) {
  const digits = value.replace(/\D/g, '').slice(0, 4)
  if (digits.length >= 3) {
    return `${digits.slice(0, 2)}/${digits.slice(2)}`
  }
  return digits
}

export function CheckoutPage() {
  const navigate = useNavigate()
  const { items, summary, deliveryMethodId, setDeliveryMethod, clearCart } = useCart()
  const { user, createOrder } = useAuth()
  const { showToast } = useToast()

  const [form, setForm] = useState({
    fullName: user?.name || '',
    phone: user?.phone || '',
    street: user?.address || '',
    city: user?.city || '',
    state: user?.state || '',
    paymentMethod: 'card',
    cardNumber: '',
    expiry: '',
    cvv: '',
  })

  const [errors, setErrors] = useState({})

  if (items.length === 0) {
    return (
      <div className={`container ${styles.page}`}>
        <EmptyState
          icon={<ShoppingCart size={28} />}
          title="Nothing to check out yet"
          description="Add a few items to your EasyBuyy cart before heading to checkout."
          actionLabel="Browse products"
          actionTo="/shop"
        />
      </div>
    )
  }

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }))
    }
  }

  function validate() {
    const nextErrors = {}
    if (!form.fullName.trim()) nextErrors.fullName = 'Full name is required.'
    if (form.phone.replace(/\D/g, '').length < 10) {
      nextErrors.phone = 'Enter a valid phone number (e.g. 0803 456 7890).'
    }
    if (!form.street.trim()) nextErrors.street = 'Street address is required.'
    if (!form.city.trim()) nextErrors.city = 'City is required.'
    if (!form.state) nextErrors.state = 'Please select a state.'

    if (form.paymentMethod === 'card') {
      if (form.cardNumber.replace(/\D/g, '').length < 16) {
        nextErrors.cardNumber = 'Enter a valid 16-digit card number.'
      }
      if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(form.expiry)) {
        nextErrors.expiry = 'Use MM/YY format.'
      }
      if (!/^\d{3,4}$/.test(form.cvv)) {
        nextErrors.cvv = 'Enter 3 or 4 digit CVV.'
      }
    }

    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  function handleSubmit(event) {
    event.preventDefault()
    if (!validate()) {
      showToast('Please fix the highlighted checkout fields.', 'error')
      return
    }

    const deliveryObj =
      DELIVERY_METHODS.find((m) => m.id === deliveryMethodId) || DELIVERY_METHODS[0]
    const paymentObj =
      PAYMENT_OPTIONS.find((p) => p.id === form.paymentMethod) || PAYMENT_OPTIONS[0]

    const order = createOrder({
      items,
      summary: {
        itemCount: summary.itemCount,
        subtotal: summary.subtotal,
        deliveryFee: summary.deliveryFee,
        discount: summary.discount,
        total: summary.total,
        promoCode: summary.activePromo?.code || null,
      },
      shipping: {
        fullName: form.fullName.trim(),
        phone: form.phone.trim(),
        street: form.street.trim(),
        city: form.city.trim(),
        state: form.state,
      },
      deliveryMethod: {
        id: deliveryObj.id,
        name: deliveryObj.name,
        eta: deliveryObj.eta,
      },
      paymentMethod: {
        id: paymentObj.id,
        label: paymentObj.label,
      },
    })

    clearCart()
    showToast(`Order ${order.id} confirmed!`, 'success')
    navigate(`/order-confirmation/${order.id}`, { replace: true })
  }

  return (
    <div className={`container ${styles.page}`}>
      <Link to="/cart" className={styles.backLink}>
        <ArrowLeft size={15} />
        Back to cart
      </Link>

      <h1 className={styles.title}>Checkout</h1>

      <form onSubmit={handleSubmit} className={styles.layout} noValidate>
        <div className={styles.leftCol}>
          {/* 1. Delivery address */}
          <section className={styles.card}>
            <h2 className={styles.sectionTitle}>1. Delivery address</h2>

            <div className={styles.twoCol}>
              <div className={styles.field}>
                <label htmlFor="fullName">Full name</label>
                <input
                  id="fullName"
                  type="text"
                  placeholder="e.g. Ada Okafor"
                  value={form.fullName}
                  onChange={(e) => updateField('fullName', e.target.value)}
                  className={errors.fullName ? styles.inputError : ''}
                />
                {errors.fullName && (
                  <span className={styles.errorText}>{errors.fullName}</span>
                )}
              </div>

              <div className={styles.field}>
                <label htmlFor="phone">Phone number</label>
                <input
                  id="phone"
                  type="tel"
                  placeholder="080..."
                  value={form.phone}
                  onChange={(e) => updateField('phone', e.target.value)}
                  className={errors.phone ? styles.inputError : ''}
                />
                {errors.phone && (
                  <span className={styles.errorText}>{errors.phone}</span>
                )}
              </div>
            </div>

            <div className={styles.field}>
              <label htmlFor="street">Street address</label>
              <input
                id="street"
                type="text"
                placeholder="House number and street"
                value={form.street}
                onChange={(e) => updateField('street', e.target.value)}
                className={errors.street ? styles.inputError : ''}
              />
              {errors.street && (
                <span className={styles.errorText}>{errors.street}</span>
              )}
            </div>

            <div className={styles.twoCol}>
              <div className={styles.field}>
                <label htmlFor="city">City</label>
                <input
                  id="city"
                  type="text"
                  placeholder="e.g. Lekki, Ikeja, Wuse"
                  value={form.city}
                  onChange={(e) => updateField('city', e.target.value)}
                  className={errors.city ? styles.inputError : ''}
                />
                {errors.city && (
                  <span className={styles.errorText}>{errors.city}</span>
                )}
              </div>

              <div className={styles.field}>
                <label htmlFor="state">State</label>
                <select
                  id="state"
                  value={form.state}
                  onChange={(e) => updateField('state', e.target.value)}
                  className={errors.state ? styles.inputError : ''}
                >
                  <option value="">Select state</option>
                  {NIGERIA_STATES.map((stateName) => (
                    <option key={stateName} value={stateName}>
                      {stateName}
                    </option>
                  ))}
                </select>
                {errors.state && (
                  <span className={styles.errorText}>{errors.state}</span>
                )}
              </div>
            </div>
          </section>

          {/* 2. Delivery method */}
          <section className={styles.card}>
            <h2 className={styles.sectionTitle}>2. Delivery method</h2>
            <div className={styles.radioList}>
              {DELIVERY_METHODS.map((method) => {
                const selected = deliveryMethodId === method.id
                const isFree =
                  summary.qualifiesFreeDelivery ||
                  summary.activePromo?.type === 'shipping'
                return (
                  <label
                    key={method.id}
                    className={`${styles.radioCard} ${
                      selected ? styles.radioSelected : ''
                    }`}
                  >
                    <input
                      type="radio"
                      name="deliveryMethod"
                      checked={selected}
                      onChange={() => setDeliveryMethod(method.id)}
                    />
                    <div className={styles.radioCopy}>
                      <strong>{method.name}</strong>
                      <span>{method.description}</span>
                    </div>
                    <span className={styles.radioFee}>
                      {isFree ? (
                        <span className={styles.freeTag}>FREE</span>
                      ) : (
                        formatNaira(method.fee)
                      )}
                    </span>
                  </label>
                )
              })}
            </div>
          </section>

          {/* 3. Payment method */}
          <section className={styles.card}>
            <h2 className={styles.sectionTitle}>3. Payment method</h2>
            <div className={styles.radioList}>
              {PAYMENT_OPTIONS.map(({ id, label, subtitle, icon: Icon }) => {
                const selected = form.paymentMethod === id
                return (
                  <label
                    key={id}
                    className={`${styles.radioCard} ${
                      selected ? styles.radioSelected : ''
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={selected}
                      onChange={() => updateField('paymentMethod', id)}
                    />
                    <div className={styles.radioCopy}>
                      <strong>{label}</strong>
                      <span>{subtitle}</span>
                    </div>
                    <Icon size={18} className={styles.payIcon} />
                  </label>
                )
              })}
            </div>

            {form.paymentMethod === 'card' && (
              <div className={styles.paymentDetails}>
                <div className={styles.field}>
                  <label htmlFor="cardNumber">Card number</label>
                  <input
                    id="cardNumber"
                    type="text"
                    inputMode="numeric"
                    placeholder="0000 0000 0000 0000"
                    value={form.cardNumber}
                    onChange={(e) =>
                      updateField('cardNumber', formatCardNumber(e.target.value))
                    }
                    className={errors.cardNumber ? styles.inputError : ''}
                  />
                  {errors.cardNumber && (
                    <span className={styles.errorText}>{errors.cardNumber}</span>
                  )}
                </div>

                <div className={styles.twoCol}>
                  <div className={styles.field}>
                    <label htmlFor="expiry">Expiry</label>
                    <input
                      id="expiry"
                      type="text"
                      inputMode="numeric"
                      placeholder="MM/YY"
                      value={form.expiry}
                      onChange={(e) =>
                        updateField('expiry', formatExpiry(e.target.value))
                      }
                      className={errors.expiry ? styles.inputError : ''}
                    />
                    {errors.expiry && (
                      <span className={styles.errorText}>{errors.expiry}</span>
                    )}
                  </div>

                  <div className={styles.field}>
                    <label htmlFor="cvv">CVV</label>
                    <input
                      id="cvv"
                      type="password"
                      inputMode="numeric"
                      maxLength={4}
                      placeholder="123"
                      value={form.cvv}
                      onChange={(e) =>
                        updateField('cvv', e.target.value.replace(/\D/g, '').slice(0, 4))
                      }
                      className={errors.cvv ? styles.inputError : ''}
                    />
                    {errors.cvv && (
                      <span className={styles.errorText}>{errors.cvv}</span>
                    )}
                  </div>
                </div>
              </div>
            )}

            {form.paymentMethod === 'transfer' && (
              <div className={styles.infoPanel}>
                <p>
                  <strong>One-Time Transfer Account (Demo)</strong>
                </p>
                <p>
                  Bank: <strong>EasyBuyy Paystack-Titan</strong> · Account:{' '}
                  <strong>9048 2219 04</strong>
                </p>
                <p className={styles.infoSub}>
                  Click the button on the right to simulate instant transfer confirmation.
                </p>
              </div>
            )}

            {form.paymentMethod === 'pod' && (
              <div className={styles.infoPanel}>
                <p>
                  <strong>Pay on Delivery Selected</strong>
                </p>
                <p className={styles.infoSub}>
                  Inspect your package at the door and pay via cash, POS card, or instant
                  transfer when our courier arrives.
                </p>
              </div>
            )}
          </section>
        </div>

        {/* Sticky Order Summary */}
        <aside className={styles.summaryCard} aria-label="Order summary">
          <h2>Order summary</h2>

          <ul className={styles.miniItems}>
            {items.map((item) => (
              <li key={item.lineKey} className={styles.miniRow}>
                <img src={item.image} alt={item.name} className={styles.miniThumb} />
                <div className={styles.miniCopy}>
                  <span className={styles.miniName}>
                    {item.name} × {item.quantity}
                  </span>
                  {item.selectedColor && (
                    <span className={styles.miniVar}>{item.selectedColor}</span>
                  )}
                </div>
                <span className={styles.miniPrice}>
                  {formatNaira(item.price * item.quantity)}
                </span>
              </li>
            ))}
          </ul>

          <div className={styles.totals}>
            <div className={styles.totalLine}>
              <span>Subtotal</span>
              <strong>{formatNaira(summary.subtotal)}</strong>
            </div>
            <div className={styles.totalLine}>
              <span>Delivery</span>
              <strong>
                {summary.deliveryFee === 0 ? (
                  <span className={styles.freeTag}>FREE</span>
                ) : (
                  formatNaira(summary.deliveryFee)
                )}
              </strong>
            </div>
            {summary.discount > 0 && (
              <div className={`${styles.totalLine} ${styles.discountLine}`}>
                <span>Discount ({summary.activePromo?.code})</span>
                <strong>−{formatNaira(summary.discount)}</strong>
              </div>
            )}
          </div>

          <div className={styles.grandRow}>
            <span>Total</span>
            <strong>{formatNaira(summary.total)}</strong>
          </div>

          <button type="submit" className={styles.payBtn}>
            <Lock size={15} />
            {form.paymentMethod === 'pod'
              ? `Place order (${formatNaira(summary.total)})`
              : `Pay ${formatNaira(summary.total)}`}
          </button>

          <p className={styles.terms}>
            By placing your order you agree to EasyBuyy&apos;s terms &amp; 14-day return
            policy.
          </p>
        </aside>
      </form>
    </div>
  )
}
