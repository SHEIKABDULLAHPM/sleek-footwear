import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, MessageCircle, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { STORE } from '../config/store';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../lib/shop';
import { useLockBodyScroll } from '../lib/useLockBodyScroll';

const FREE_SHIPPING_THRESHOLD = 2999;

export function CartDrawer() {
  const {
    cart,
    cartOpen,
    closeCart,
    removeFromCart,
    updateCartQty,
    clearCart,
    cartCount,
    cartSubtotal,
  } = useStore();

  const [step, setStep] = useState<'bag' | 'checkout' | 'confirmed'>('bag');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'card' | 'cod'>('upi');
  const [orderId, setOrderId] = useState('');

  useLockBodyScroll(cartOpen);

  useEffect(() => {
    if (!cartOpen) {
      if (step === 'confirmed') setStep('bag');
      return;
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeCart();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [cartOpen, closeCart, step]);

  const shippingFee = cartSubtotal >= FREE_SHIPPING_THRESHOLD || cartSubtotal === 0 ? 0 : 149;
  const total = cartSubtotal + shippingFee;
  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - cartSubtotal);
  const shippingProgress = Math.min(100, (cartSubtotal / FREE_SHIPPING_THRESHOLD) * 100);

  const whatsappOrderUrl = () => {
    const lines = cart.map(
      (item, idx) =>
        `${idx + 1}. ${item.name} (${item.colour}, Size ${item.size}) x${item.qty} — ${formatINR(item.price * item.qty)}`,
    );
    const message = [
      `Hello ${STORE.brand} ${STORE.city}, I would like to place an order:`,
      '',
      ...lines,
      '',
      `Subtotal: ${formatINR(cartSubtotal)}`,
      `Shipping: ${shippingFee === 0 ? 'Free' : formatINR(shippingFee)}`,
      `Total: ${formatINR(total)}`,
    ].join('\n');
    return `https://wa.me/${STORE.whatsapp.number}?text=${encodeURIComponent(message)}`;
  };

  const handleCheckoutSubmit = (event: FormEvent) => {
    event.preventDefault();
    const generatedId = `SLK-${Math.floor(100000 + Math.random() * 900000)}`;
    setOrderId(generatedId);
    clearCart();
    setStep('confirmed');
  };

  return (
    <AnimatePresence>
      {cartOpen && (
        <motion.div
          className="cart-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={closeCart}
        >
          <motion.aside
            className="cart-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Shopping bag"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="cart-drawer__head">
              <div className="cart-drawer__title-wrap">
                <ShoppingBag size={18} strokeWidth={1.7} aria-hidden="true" />
                <h2 className="cart-drawer__title">
                  {step === 'bag' && `Your Bag (${cartCount})`}
                  {step === 'checkout' && 'Checkout'}
                  {step === 'confirmed' && 'Order Confirmed'}
                </h2>
              </div>
              <button
                type="button"
                className="cart-drawer__close"
                onClick={closeCart}
                aria-label="Close shopping bag"
              >
                <X size={20} strokeWidth={1.6} />
              </button>
            </div>

            {step === 'bag' && (
              <>
                {cart.length > 0 && (
                  <div className="cart-shipping">
                    <p className="cart-shipping__text">
                      {remainingForFreeShipping === 0
                        ? 'You have unlocked complimentary express shipping.'
                        : `Add ${formatINR(remainingForFreeShipping)} more for complimentary express shipping.`}
                    </p>
                    <div className="cart-shipping__bar" aria-hidden="true">
                      <span style={{ width: `${shippingProgress}%` }} />
                    </div>
                  </div>
                )}

                <div className="cart-drawer__body">
                  {cart.length === 0 ? (
                    <div className="cart-empty">
                      <ShoppingBag size={36} strokeWidth={1.2} aria-hidden="true" />
                      <p className="cart-empty__title">Your bag is empty</p>
                      <p className="cart-empty__copy">
                        Explore our footwear, bags, and travel essentials to add items to your bag.
                      </p>
                      <Link
                        to="/collections"
                        className="btn btn--dark"
                        onClick={closeCart}
                      >
                        Browse collections <ArrowRight size={14} strokeWidth={1.8} />
                      </Link>
                    </div>
                  ) : (
                    <ul className="cart-list">
                      {cart.map((item) => (
                        <li key={item.key} className="cart-item">
                          <Link
                            to={`/products/${item.slug}`}
                            className="cart-item__img"
                            onClick={closeCart}
                          >
                            <img src={item.image} alt={item.name} width={88} height={110} />
                          </Link>
                          <div className="cart-item__info">
                            <p className="cart-item__brand">{item.brand}</p>
                            <Link
                              to={`/products/${item.slug}`}
                              className="cart-item__name"
                              onClick={closeCart}
                            >
                              {item.name}
                            </Link>
                            <p className="cart-item__variant">
                              {item.colour} · Size {item.size}
                            </p>
                            <div className="cart-item__bottom">
                              <div className="cart-qty" aria-label={`Quantity for ${item.name}`}>
                                <button
                                  type="button"
                                  onClick={() => updateCartQty(item.key, item.qty - 1)}
                                  aria-label="Decrease quantity"
                                >
                                  <Minus size={12} strokeWidth={1.8} />
                                </button>
                                <span>{item.qty}</span>
                                <button
                                  type="button"
                                  onClick={() => updateCartQty(item.key, item.qty + 1)}
                                  aria-label="Increase quantity"
                                >
                                  <Plus size={12} strokeWidth={1.8} />
                                </button>
                              </div>
                              <span className="cart-item__price">
                                {formatINR(item.price * item.qty)}
                              </span>
                              <button
                                type="button"
                                className="cart-item__remove"
                                onClick={() => removeFromCart(item.key)}
                                aria-label={`Remove ${item.name}`}
                              >
                                <Trash2 size={14} strokeWidth={1.6} />
                              </button>
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {cart.length > 0 && (
                  <div className="cart-drawer__foot">
                    <div className="cart-summary">
                      <div className="cart-summary__row">
                        <span>Subtotal</span>
                        <span>{formatINR(cartSubtotal)}</span>
                      </div>
                      <div className="cart-summary__row">
                        <span>Shipping</span>
                        <span>{shippingFee === 0 ? 'Free' : formatINR(shippingFee)}</span>
                      </div>
                      <div className="cart-summary__row cart-summary__row--total">
                        <span>Total</span>
                        <span>{formatINR(total)}</span>
                      </div>
                    </div>
                    <div className="cart-drawer__actions">
                      <button
                        type="button"
                        className="btn btn--dark"
                        onClick={() => setStep('checkout')}
                      >
                        Proceed to checkout <ArrowRight size={14} strokeWidth={1.8} />
                      </button>
                      <a
                        className="btn btn--outline"
                        href={whatsappOrderUrl()}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <MessageCircle size={14} strokeWidth={1.8} /> Order via WhatsApp
                      </a>
                    </div>
                  </div>
                )}
              </>
            )}

            {step === 'checkout' && (
              <form className="cart-checkout" onSubmit={handleCheckoutSubmit}>
                <div className="cart-drawer__body">
                  <button
                    type="button"
                    className="cart-back"
                    onClick={() => setStep('bag')}
                  >
                    ← Back to bag
                  </button>
                  <div className="cart-form-group">
                    <label htmlFor="checkout-name">Full name</label>
                    <input
                      id="checkout-name"
                      type="text"
                      required
                      placeholder="Aarav Nair"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                    />
                  </div>
                  <div className="cart-form-group">
                    <label htmlFor="checkout-phone">Phone number</label>
                    <input
                      id="checkout-phone"
                      type="tel"
                      required
                      placeholder="+91 98765 43210"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                    />
                  </div>
                  <div className="cart-form-group">
                    <label htmlFor="checkout-address">Delivery address</label>
                    <textarea
                      id="checkout-address"
                      rows={3}
                      required
                      placeholder="House / Street, Nagercoil, Tamil Nadu 629001"
                      value={customerAddress}
                      onChange={(e) => setCustomerAddress(e.target.value)}
                    />
                  </div>
                  <div className="cart-form-group">
                    <label>Payment method</label>
                    <div className="cart-payment-options">
                      {[
                        { id: 'upi', label: 'UPI / GPay / PhonePe' },
                        { id: 'card', label: 'Credit / Debit Card' },
                        { id: 'cod', label: 'Cash on Delivery' },
                      ].map((opt) => (
                        <label key={opt.id} className="cart-payment-option">
                          <input
                            type="radio"
                            name="paymentMethod"
                            value={opt.id}
                            checked={paymentMethod === opt.id}
                            onChange={() => setPaymentMethod(opt.id as 'upi' | 'card' | 'cod')}
                          />
                          <span>{opt.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="cart-drawer__foot">
                  <div className="cart-summary">
                    <div className="cart-summary__row cart-summary__row--total">
                      <span>Order Total</span>
                      <span>{formatINR(total)}</span>
                    </div>
                  </div>
                  <button type="submit" className="btn btn--dark" style={{ width: '100%' }}>
                    Place order · {formatINR(total)}
                  </button>
                </div>
              </form>
            )}

            {step === 'confirmed' && (
              <div className="cart-drawer__body cart-confirmed">
                <CheckCircle2 size={44} strokeWidth={1.4} className="cart-confirmed__icon" />
                <h3>Thank you, {customerName || 'Guest'}!</h3>
                <p className="cart-confirmed__id">Order #{orderId}</p>
                <p className="cart-confirmed__copy">
                  Your order has been received. Our Nagercoil team will confirm dispatch details on{' '}
                  <strong>{customerPhone}</strong> shortly.
                </p>
                <button
                  type="button"
                  className="btn btn--dark"
                  onClick={() => {
                    setStep('bag');
                    closeCart();
                  }}
                >
                  Continue shopping
                </button>
              </div>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
