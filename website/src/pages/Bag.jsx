
import { useState, useEffect, useRef } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { api, money } from '../api.js';
import { useStore } from '../store.jsx';
import '../Css/bag.css';

const loadRazorpay = () => {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const script = document.createElement('script');

    script.src = 'https://checkout.razorpay.com/v1/checkout.js';

    script.onload = () => resolve(true);
    script.onerror = () => {
      script.remove();
      resolve(false);
    };

    document.body.appendChild(script);
  });
};

const initialAddress = {
  name: '',
  mobile: '',
  pincode: '',
  house: '',
  street: '',
  city: '',
  state: '',
  landmark: '',
  type: 'Home'
};

const paymentMethods = [
  {
    id: 'cod',
    name: 'Cash on Delivery',
    description: 'Pay when your order arrives',
    icon: '💵'
  },
  {
    id: 'upi',
    name: 'UPI Payment',
    description: 'Google Pay, PhonePe, Paytm',
    icon: '📱'
  },
  {
    id: 'card',
    name: 'Credit / Debit Card',
    description: 'Visa, Mastercard, RuPay',
    icon: '💳'
  },
  {
    id: 'netbanking',
    name: 'Net Banking',
    description: 'Pay using your bank account',
    icon: '🏦'
  }
];

export default function Bag() {

  const {
    user,
    bag,
    updateQty,
    removeItem,
    placeOrder
  } = useStore();

  const navigate = useNavigate();

  const [address, setAddress] = useState(null);
  const [form, setForm] = useState({ ...initialAddress });
  const [showPopup, setShowPopup] = useState(false);
  const [error, setError] = useState('');
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);
  const [payment, setPayment] = useState('cod');
  const [paymentPending, setPaymentPending] = useState(false);

  const processing = useRef(false);

  const userId = user?._id || user?.id || user?.email;

  const storageKey = userId
    ? `address_${userId}`
    : null;

  const pendingKey = userId
    ? `payment_pending_${userId}`
    : null;

  useEffect(() => {

    setAddress(null);
    setShowPopup(false);
    setForm({ ...initialAddress });
    setPayment('cod');
    setPaymentPending(false);

    if (!storageKey) return;

    try {

      const savedAddress = localStorage.getItem(storageKey);

      if (savedAddress) {
        setAddress(JSON.parse(savedAddress));
      }

      if (localStorage.getItem(pendingKey)) {
        setPaymentPending(true);
      }

    } catch {
      setAddress(null);
    }

  }, [storageKey, pendingKey]);

  if (!user) {
    return (
      <Navigate
        to="/login"
        state={{ from: '/bag' }}
        replace
      />
    );
  }

  if (bag.length === 0) {
    return (
      <main className="page empty">

        <h2>Your bag is empty</h2>

        <p>
          Add something you love and it will show up here.
        </p>

        <Link className="btn" to="/shop">
          Continue shopping
        </Link>

      </main>
    );
  }

  const totalMrp = bag.reduce(
    (s, i) => s + (i.product.mrp || i.product.price) * i.qty,
    0
  );

  const total = bag.reduce(
    (s, i) => s + i.product.price * i.qty,
    0
  );

  const saved = totalMrp - total;

  const totalItems = bag.reduce(
    (sum, item) => sum + item.qty,
    0
  );

  const handleChange = (e) => {

    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value
    }));

  };

  const openPopup = () => {

    setForm(
      address ? { ...address } : { ...initialAddress }
    );

    setFormError('');
    setShowPopup(true);

  };

  const closePopup = () => {

    setShowPopup(false);
    setFormError('');

  };

  const saveAddress = (e) => {

    e.preventDefault();

    const newAddress = Object.fromEntries(
      Object.entries(form).map(([key, value]) => [
        key,
        value.trim()
      ])
    );

    const requiredFields = [
      'name',
      'mobile',
      'pincode',
      'house',
      'street',
      'city',
      'state'
    ];

    if (requiredFields.some((field) => !newAddress[field])) {

      setFormError('Please fill all required fields');
      return;

    }

    if (!/^[6-9][0-9]{9}$/.test(newAddress.mobile)) {

      setFormError('Enter a valid 10 digit mobile number');
      return;

    }

    if (!/^[1-9][0-9]{5}$/.test(newAddress.pincode)) {

      setFormError('Enter a valid 6 digit PIN code');
      return;

    }

    setAddress(newAddress);

    try {

      if (storageKey) {

        localStorage.setItem(
          storageKey,
          JSON.stringify(newAddress)
        );

      }

    } catch {}

    setError('');
    setFormError('');
    setShowPopup(false);

  };

  const removeAddress = () => {

    setAddress(null);
    setForm({ ...initialAddress });

    try {

      if (storageKey) {
        localStorage.removeItem(storageKey);
      }

    } catch {}

  };

  const stopProcessing = () => {
    processing.current = false;
    setBusy(false);
  };

  const confirmOrder = (o) => {

    navigate('/order-success', {
      state: { order: o },
      replace: true
    });

  };

  const order = async () => {

    if (processing.current || paymentPending) return;

    if (!address) {

      openPopup();
      return;

    }

    setError('');
    setBusy(true);
    processing.current = true;

    try {

      if (payment === 'cod') {

        const o = await placeOrder(address);

        confirmOrder(o);

        stopProcessing();
        return;

      }

      const loaded = await loadRazorpay();

      if (!loaded) {

        throw new Error(
          'Unable to load Razorpay. Check your internet connection.'
        );

      }

      const data = await api('/payment/create-order', {

        method: 'POST',

        body: JSON.stringify({
          address,
          payment
        })

      });

      if (!data.id || !data.key || !data.amount) {

        throw new Error('Invalid payment order');

      }

      let verifying = false;

      const options = {

        key: data.key,

        amount: data.amount,

        currency: data.currency || 'INR',

        name: 'STYLO',

        description: 'STYLO Shopping Payment',

        order_id: data.id,

        prefill: {

          name: address.name,

          email: user.email,

          contact: address.mobile

        },

        theme: {
          color: '#ff3f6c'
        },

        handler: async function (response) {

          verifying = true;

          setPaymentPending(true);

          try {

            localStorage.setItem(
              pendingKey,
              response.razorpay_order_id
            );

          } catch {}

          try {

            const verified = await api('/payment/verify', {

              method: 'POST',

              body: JSON.stringify({

                razorpay_order_id:
                  response.razorpay_order_id,

                razorpay_payment_id:
                  response.razorpay_payment_id,

                razorpay_signature:
                  response.razorpay_signature

              })

            });

            if (!verified.success || !verified.order) {

              throw new Error(
                'Payment verification incomplete'
              );

            }

            try {
              localStorage.removeItem(pendingKey);
            } catch {}

            setPaymentPending(false);

            confirmOrder(verified.order);

          } catch (err) {

            setError(
              'Payment confirmation pending. Do not pay again until your payment status is checked.'
            );

          } finally {

            verifying = false;

            stopProcessing();

          }

        },

        modal: {

          ondismiss: function () {

            if (!verifying) {

              stopProcessing();

            }

          }

        }

      };

      const razorpay = new window.Razorpay(options);

      razorpay.on('payment.failed', function () {

        setError(
          'Payment failed. Please check the payment status before retrying.'
        );

      });

      razorpay.open();

    } catch (err) {

      setError(

        err.response?.data?.message ||
        err.message ||
        'Unable to process payment'

      );

      stopProcessing();

    }

  };

  return (

    <main className="page">

      <style>{`

        .bag-payment-section {
          margin: 22px 0;
        }

        .bag-payment-section .payment-heading {
          font-size: 16px;
          font-weight: 700;
          margin-bottom: 6px;
        }

        .bag-payment-section .payment-subtitle {
          font-size: 12px;
          color: #878787;
          margin: 0 0 15px;
        }

        .bag-payment-section .payment-options {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .bag-payment-section .payment-option {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 13px;
          border: 1px solid #e0e0e0;
          border-radius: 8px;
          cursor: pointer;
          background: #ffffff;
          transition: all 0.2s ease;
          box-sizing: border-box;
        }

        .bag-payment-section .payment-option:hover {
          border-color: #ff3f6c;
          background: #fff8fa;
        }

        .bag-payment-section .payment-option.selected {
          border-color: #ff3f6c;
          background: #fff1f5;
          box-shadow: 0 0 0 1px #ff3f6c;
        }

        .bag-payment-section .payment-icon {
          width: 38px;
          height: 38px;
          background: #f5f5f6;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 21px;
          flex-shrink: 0;
        }

        .bag-payment-section .payment-info {
          flex: 1;
          min-width: 0;
        }

        .bag-payment-section .payment-name {
          font-size: 13px;
          font-weight: 700;
          color: #282c3f;
          margin: 0 0 5px;
        }

        .bag-payment-section .payment-description {
          font-size: 11px;
          color: #878787;
          line-height: 1.5;
          margin: 0;
        }

        .bag-payment-section .payment-radio {
          width: 17px;
          height: 17px;
          accent-color: #ff3f6c;
          cursor: pointer;
          flex-shrink: 0;
          margin: 0;
        }

        .bag-payment-section .payment-notice {
          display: flex;
          align-items: center;
          gap: 8px;
          background: #f0fdf4;
          color: #15803d;
          border-radius: 6px;
          padding: 11px;
          font-size: 12px;
          line-height: 1.5;
          margin-top: 12px;
        }

        .bag-payment-section .payment-notice.pending {
          background: #fff7ed;
          color: #b45309;
        }

        .bag-payment-section .payment-amount {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: 15px;
          padding: 13px 0;
          border-top: 1px dashed #ddd;
          font-size: 14px;
          color: #282c3f;
        }

        .bag-payment-section .payment-amount strong {
          font-size: 18px;
        }

        .bag-payment-section .secure-payment {
          text-align: center;
          font-size: 11px;
          color: #878787;
          margin-top: 12px;
        }

        .bag-payment-section .razorpay-brand {
          color: #2563eb;
          font-weight: 700;
        }

        .bag-payment-spinner {
          display: inline-block;
          width: 16px;
          height: 16px;
          border: 2px solid rgba(255,255,255,.4);
          border-top-color: white;
          border-radius: 50%;
          animation: bagPaymentSpin .7s linear infinite;
          vertical-align: middle;
          margin-right: 8px;
        }

        @keyframes bagPaymentSpin {
          to {
            transform: rotate(360deg);
          }
        }

        @media (max-width: 480px) {

          .bag-payment-section .payment-option {
            padding: 11px;
            gap: 9px;
          }

          .bag-payment-section .payment-icon {
            width: 32px;
            height: 32px;
            font-size: 18px;
          }

        }

      `}</style>

      <h1>

        Shopping bag

        <span className="muted small">
          {' '}{totalItems} items
        </span>

      </h1>

      <div className="bag-grid">

        <section>

          {bag.map((i) => (

            <article className="bag-item" key={i._id}>

              <Link to={`/product/${i.product._id}`}>

                <img
                  src={i.product.image}
                  alt={i.product.name}
                />

              </Link>

              <div className="bag-info">

                <h3>{i.product.brand}</h3>

                <p>{i.product.name}</p>

                <div className="bag-meta">

                  {i.size && (

                    <span className="chip">
                      Size: {i.size}
                    </span>

                  )}

                  <label className="chip">

                    Qty:{' '}

                    <select

                      value={i.qty}

                      disabled={busy || paymentPending}

                      onChange={(e) =>
                        updateQty(
                          i._id,
                          Number(e.target.value)
                        )
                      }

                    >

                      {Array.from(
                        { length: 10 },
                        (_, n) => n + 1
                      ).map((n) => (

                        <option key={n} value={n}>
                          {n}
                        </option>

                      ))}

                    </select>

                  </label>

                </div>

                <p className="pprice">

                  <strong>
                    {money(i.product.price * i.qty)}
                  </strong>

                  {i.product.discount > 0 && (

                    <>

                      <s>

                        {money(
                          (i.product.mrp || i.product.price)
                          * i.qty
                        )}

                      </s>

                      <span className="off">

                        ({i.product.discount}% OFF)

                      </span>

                    </>

                  )}

                </p>

                <button

                  className="link danger"

                  disabled={busy || paymentPending}

                  onClick={() => removeItem(i._id)}

                >

                  Remove

                </button>

              </div>

            </article>

          ))}

        </section>

        <aside className="summary">

          <h3>Delivery Address</h3>

          {address ? (

            <div className="saved-address">

              <div className="address-heading">

                <strong>{address.name}</strong>

                <span className="address-type">

                  {address.type}

                </span>

              </div>

              <p>
                {address.house}, {address.street}
              </p>

              {address.landmark && (

                <p>{address.landmark}</p>

              )}

              <p>

                {address.city}, {address.state}
                {' - '}{address.pincode}

              </p>

              <p>

                Mobile: {address.mobile}

              </p>

              <div className="address-actions">

                <button

                  className="edit-address"

                  onClick={openPopup}

                  disabled={busy || paymentPending}

                >

                  Edit

                </button>

                <button

                  className="delete-address"

                  onClick={removeAddress}

                  disabled={busy || paymentPending}

                >

                  Remove

                </button>

              </div>

            </div>

          ) : (

            <button

              className="add-address-btn"

              onClick={openPopup}

              disabled={busy || paymentPending}

            >

              + Add Delivery Address

            </button>

          )}

          <h3>Price details ({totalItems} items)</h3>

          <div className="line">

            <span>Total MRP</span>

            <span>{money(totalMrp)}</span>

          </div>

          {saved > 0 && (

            <div className="line save">

              <span>Discount on MRP</span>

              <span>-{money(saved)}</span>

            </div>

          )}

          <div className="line">

            <span>Delivery</span>

            <span className="save">FREE</span>

          </div>

          <div className="line total">

            <span>Total amount</span>

            <span>{money(total)}</span>

          </div>

          <div className="bag-payment-section">

            <h3 className="payment-heading">

              Payment Method

            </h3>

            <p className="payment-subtitle">

              Choose your preferred payment option

            </p>

            <div

              className="payment-options"

              role="radiogroup"

              aria-label="Payment method"

            >

              {paymentMethods.map((method) => (

                <label

                  key={method.id}

                  className={`payment-option ${
                    payment === method.id
                      ? 'selected'
                      : ''
                  }`}

                >

                  <span

                    className="payment-icon"

                    aria-hidden="true"

                  >

                    {method.icon}

                  </span>

                  <div className="payment-info">

                    <p className="payment-name">

                      {method.name}

                    </p>

                    <p className="payment-description">

                      {method.description}

                    </p>

                  </div>

                  <input

                    className="payment-radio"

                    type="radio"

                    name="payment"

                    value={method.id}

                    checked={payment === method.id}

                    disabled={busy || paymentPending}

                    onChange={() => {

                      setPayment(method.id);

                      setError('');

                    }}

                  />

                </label>

              ))}

            </div>

            {payment === 'cod' ? (

              <div className="payment-notice">

                <span>✓</span>

                Pay at the time of delivery.

              </div>

            ) : (

              <div className="payment-notice">

                <span>🔒</span>

                Secure checkout powered by Razorpay.

              </div>

            )}

            {paymentPending && (

              <div className="payment-notice pending">

                Payment confirmation pending.
                Please check your payment status before
                placing another order.

              </div>

            )}

            <div className="payment-amount">

              <span>Amount Payable</span>

              <strong>{money(total)}</strong>

            </div>

            {payment !== 'cod' && (

              <p className="secure-payment">

                🔒 Payments powered by{' '}

                <span className="razorpay-brand">

                  Razorpay

                </span>

              </p>

            )}

          </div>

          {error && (

            <p className="field-error" role="alert">

              {error}

            </p>

          )}

          <button

            className="btn wide"

            onClick={order}

            disabled={busy || paymentPending}

          >

            {busy ? (

              <>

                <span className="bag-payment-spinner" />

                Processing...

              </>

            ) : paymentPending ? (

              'Payment Confirmation Pending'

            ) : payment === 'cod' ? (

              'Place order (Cash on Delivery)'

            ) : (

              `Pay ${money(total)}`

            )}

          </button>

        </aside>

      </div>

      {showPopup && (

        <div

          className="address-overlay"

          onClick={closePopup}

        >

          <div

            className="address-modal"

            role="dialog"

            aria-modal="true"

            aria-labelledby="address-title"

            onClick={(e) => e.stopPropagation()}

            onKeyDown={(e) => {

              if (e.key === 'Escape') closePopup();

            }}

          >

            <div className="modal-header">

              <h2 id="address-title">

                {address ? 'Edit Address' : 'Add New Address'}

              </h2>

              <button

                type="button"

                className="close-modal"

                onClick={closePopup}

                aria-label="Close popup"

              >

                &times;

              </button>

            </div>

            <form onSubmit={saveAddress}>

              <h4>Contact Details</h4>

              <input

                type="text"

                name="name"

                placeholder="Full Name"

                aria-label="Full Name"

                value={form.name}

                onChange={handleChange}

                autoComplete="name"

                autoFocus

                required

              />

              <input

                type="tel"

                name="mobile"

                placeholder="Mobile Number"

                aria-label="Mobile Number"

                value={form.mobile}

                onChange={handleChange}

                maxLength={10}

                autoComplete="tel"

                required

              />

              <h4>Address Details</h4>

              <input

                type="text"

                name="pincode"

                placeholder="PIN Code"

                aria-label="PIN Code"

                value={form.pincode}

                onChange={handleChange}

                maxLength={6}

                inputMode="numeric"

                autoComplete="postal-code"

                required

              />

              <input

                type="text"

                name="house"

                placeholder="House No. / Flat No."

                aria-label="House Number"

                value={form.house}

                onChange={handleChange}

                required

              />

              <input

                type="text"

                name="street"

                placeholder="Street / Area / Colony"

                aria-label="Street"

                value={form.street}

                onChange={handleChange}

                required

              />

              <div className="address-row">

                <input

                  type="text"

                  name="city"

                  placeholder="City / District"

                  aria-label="City"

                  value={form.city}

                  onChange={handleChange}

                  required

                />

                <input

                  type="text"

                  name="state"

                  placeholder="State"

                  aria-label="State"

                  value={form.state}

                  onChange={handleChange}

                  required

                />

              </div>

              <input

                type="text"

                name="landmark"

                placeholder="Landmark (Optional)"

                aria-label="Landmark"

                value={form.landmark}

                onChange={handleChange}

              />

              <h4>Save Address As</h4>

              <div className="address-options">

                {['Home', 'Work', 'Other'].map((type) => (

                  <button

                    type="button"

                    key={type}

                    className={
                      form.type === type
                        ? 'type-btn active'
                        : 'type-btn'
                    }

                    aria-pressed={form.type === type}

                    onClick={() =>

                      setForm((prev) => ({

                        ...prev,

                        type

                      }))

                    }

                  >

                    {type}

                  </button>

                ))}

              </div>

              {formError && (

                <p className="field-error">

                  {formError}

                </p>

              )}

              <button

                type="submit"

                className="save-address-btn"

              >

                Save Address

              </button>

            </form>

          </div>

        </div>

      )}

    </main>

  );

}
