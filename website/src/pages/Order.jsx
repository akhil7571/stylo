
import { useState, useEffect } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useStore } from '../store.jsx';
import { api, money } from '../api.js';

export default function Order() {
  const { user } = useStore();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expanded, setExpanded] = useState(null);

  const steps = ['Placed', 'Shipped', 'Delivered'];

  useEffect(() => {
    if (!user) return;

    async function fetchOrders() {
      try {
        setLoading(true);
        setError('');

        const data = await api('/orders/mine');

        setOrders(data);
      } catch (err) {
        setError(err.message || 'Unable to load orders');
      } finally {
        setLoading(false);
      }
    }

    fetchOrders();
  }, [user]);

  if (!user) return <Navigate to="/login" replace />;

  return (
    <main className="page my-orders-page">

      <style>{`
        .my-orders-page {
          max-width: 1100px;
          margin: auto;
          padding: 35px 20px;
          min-height: 80vh;
          box-sizing: border-box;
          color: #282c3f;
        }

        .my-orders-page * {
          box-sizing: border-box;
        }

        .my-orders-page .orders-heading {
          margin-bottom: 30px;
        }

        .my-orders-page .orders-heading h1 {
          font-size: 28px;
          margin: 0 0 8px;
          font-weight: 700;
        }

        .my-orders-page .orders-heading p {
          font-size: 14px;
          color: #878787;
          margin: 0;
        }

        .my-orders-page .order-card {
          border: 1px solid #eaeaec;
          border-radius: 12px;
          background: #fff;
          margin-bottom: 25px;
          overflow: hidden;
          animation: orderEntry .5s ease both;
          transition: box-shadow .3s;
        }

        .my-orders-page .order-card:hover {
          box-shadow: 0 8px 25px rgba(0,0,0,.06);
        }

        @keyframes orderEntry {
          from {
            opacity: 0;
            transform: translateY(15px);
          }

          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .my-orders-page .order-header {
          background: #f8f8fa;
          padding: 20px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 15px;
          border-bottom: 1px solid #eaeaec;
        }

        .my-orders-page .order-id {
          font-size: 15px;
          font-weight: 700;
          margin: 0 0 7px;
        }

        .my-orders-page .order-date {
          font-size: 12px;
          color: #878787;
          margin: 0;
        }

        .my-orders-page .order-status {
          padding: 7px 15px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 600;
        }

        .my-orders-page .status-placed {
          background: #fff4d6;
          color: #b7791f;
        }

        .my-orders-page .status-shipped {
          background: #e0edff;
          color: #2563eb;
        }

        .my-orders-page .status-delivered {
          background: #dcfce7;
          color: #15803d;
        }

        .my-orders-page .status-cancelled {
          background: #fee2e2;
          color: #dc2626;
        }

        .my-orders-page .order-body {
          padding: 22px;
        }

        .my-orders-page .order-product {
          display: flex;
          gap: 18px;
          padding: 15px 0;
          border-bottom: 1px solid #eaeaec;
          align-items: center;
        }

        .my-orders-page .order-product:last-child {
          border-bottom: none;
        }

        .my-orders-page .product-image {
          width: 95px;
          height: 120px;
          object-fit: cover;
          border-radius: 7px;
          background: #f5f5f6;
          flex-shrink: 0;
        }

        .my-orders-page .product-info {
          flex: 1;
          min-width: 0;
        }

        .my-orders-page .product-brand {
          font-size: 16px;
          font-weight: 700;
          margin: 0 0 6px;
        }

        .my-orders-page .product-name {
          font-size: 14px;
          color: #535766;
          margin: 0 0 10px;
          overflow-wrap: anywhere;
        }

        .my-orders-page .product-meta {
          display: flex;
          flex-wrap: wrap;
          gap: 15px;
          color: #878787;
          font-size: 13px;
        }

        .my-orders-page .product-price {
          font-weight: 700;
          font-size: 15px;
          margin-top: 10px;
        }

        .my-orders-page .product-mrp {
          color: #94969f;
          text-decoration: line-through;
          font-size: 12px;
          margin-left: 8px;
          font-weight: 400;
        }

        .my-orders-page .tracking-section {
          margin: 25px 0;
          padding: 20px 10px;
          border-radius: 10px;
          background: #f9fafb;
        }

        .my-orders-page .tracking-title {
          font-size: 15px;
          font-weight: 700;
          margin: 0 0 25px 10px;
        }

        .my-orders-page .tracking-steps {
          display: flex;
          position: relative;
          justify-content: space-between;
          align-items: flex-start;
        }

        .my-orders-page .tracking-line {
          position: absolute;
          top: 16px;
          left: 16.666%;
          right: 16.666%;
          height: 4px;
          background: #e5e7eb;
          border-radius: 5px;
          overflow: hidden;
        }

        .my-orders-page .tracking-progress {
          height: 100%;
          background: #22c55e;
          border-radius: 5px;
          animation: orderProgress 1s ease both;
          transform-origin: left;
        }

        @keyframes orderProgress {
          from {
            transform: scaleX(0);
          }

          to {
            transform: scaleX(1);
          }
        }

        .my-orders-page .tracking-step {
          width: 33.333%;
          text-align: center;
          position: relative;
          z-index: 1;
        }

        .my-orders-page .step-circle {
          width: 36px;
          height: 36px;
          margin: auto;
          border-radius: 50%;
          background: #e5e7eb;
          color: #878787;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 16px;
          font-weight: 700;
          border: 3px solid #f9fafb;
        }

        .my-orders-page .step-circle.completed {
          background: #22c55e;
          color: white;
        }

        .my-orders-page .step-label {
          font-size: 12px;
          margin-top: 9px;
          color: #878787;
        }

        .my-orders-page .step-label.completed {
          color: #16a34a;
          font-weight: 600;
        }

        .my-orders-page .cancelled-message {
          padding: 16px;
          background: #fff1f2;
          color: #dc2626;
          border-radius: 8px;
          font-size: 14px;
          margin: 20px 0;
        }

        .my-orders-page .order-summary {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
          flex-wrap: wrap;
          padding: 18px 0;
          border-top: 1px solid #eaeaec;
        }

        .my-orders-page .total-label {
          font-size: 12px;
          color: #878787;
          margin: 0 0 6px;
        }

        .my-orders-page .total-price {
          font-size: 20px;
          font-weight: 700;
          margin: 0;
        }

        .my-orders-page .details-btn {
          background: white;
          border: 1px solid #ff3f6c;
          color: #ff3f6c;
          padding: 11px 18px;
          border-radius: 6px;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          transition: .2s;
        }

        .my-orders-page .details-btn:hover {
          background: #fff1f5;
        }

        .my-orders-page .delivery-details {
          padding: 20px;
          border: 1px solid #eaeaec;
          border-radius: 8px;
          margin-top: 10px;
          animation: orderEntry .3s ease;
        }

        .my-orders-page .delivery-details h3 {
          font-size: 15px;
          margin: 0 0 15px;
        }

        .my-orders-page .delivery-details p {
          font-size: 13px;
          line-height: 1.7;
          color: #535766;
          margin: 4px 0;
          overflow-wrap: anywhere;
        }

        .my-orders-page .address-type {
          background: #dcfce7;
          color: #15803d;
          font-size: 11px;
          border-radius: 15px;
          padding: 4px 10px;
          margin-left: 10px;
        }

        .my-orders-page .payment-info {
          border-top: 1px solid #eaeaec;
          padding-top: 15px;
          margin-top: 15px;
        }

        .my-orders-page .empty-orders {
          text-align: center;
          padding: 70px 20px;
        }

        .my-orders-page .empty-icon {
          font-size: 75px;
          margin-bottom: 20px;
        }

        .my-orders-page .empty-orders h2 {
          font-size: 23px;
          margin-bottom: 10px;
        }

        .my-orders-page .empty-orders p {
          color: #878787;
          font-size: 14px;
          margin-bottom: 25px;
        }

        .my-orders-page .shop-btn {
          display: inline-block;
          background: #ff3f6c;
          color: white;
          text-decoration: none;
          padding: 13px 25px;
          border-radius: 6px;
          font-size: 14px;
          font-weight: 600;
        }

        .my-orders-page .loading-box {
          text-align: center;
          padding: 80px 20px;
          color: #878787;
        }

        .my-orders-page .loader {
          width: 42px;
          height: 42px;
          border: 4px solid #ffe0e8;
          border-top-color: #ff3f6c;
          border-radius: 50%;
          margin: 0 auto 20px;
          animation: orderSpin .8s linear infinite;
        }

        @keyframes orderSpin {
          to {
            transform: rotate(360deg);
          }
        }

        .my-orders-page .error-box {
          padding: 20px;
          background: #fff1f2;
          color: #dc2626;
          border-radius: 8px;
        }

        @media (max-width: 600px) {
          .my-orders-page {
            padding: 20px 12px;
          }

          .my-orders-page .order-header {
            padding: 15px;
          }

          .my-orders-page .order-body {
            padding: 15px;
          }

          .my-orders-page .product-image {
            width: 75px;
            height: 100px;
          }

          .my-orders-page .order-product {
            gap: 12px;
          }

          .my-orders-page .product-brand {
            font-size: 14px;
          }

          .my-orders-page .product-name {
            font-size: 12px;
          }

          .my-orders-page .product-meta {
            font-size: 11px;
            gap: 8px;
          }

          .my-orders-page .orders-heading h1 {
            font-size: 24px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .my-orders-page .order-card,
          .my-orders-page .tracking-progress,
          .my-orders-page .delivery-details,
          .my-orders-page .loader {
            animation: none;
          }
        }
      `}</style>

      <div className="orders-heading">
        <h1>My Orders</h1>
        <p>View and track all your orders</p>
      </div>

      {loading ? (

        <div className="loading-box">
          <div className="loader"></div>
          <p>Loading your orders...</p>
        </div>

      ) : error ? (

        <div className="error-box">
          {error}
        </div>

      ) : orders.length === 0 ? (

        <div className="empty-orders">
          <div className="empty-icon">📦</div>
          <h2>No Orders Yet</h2>
          <p>You haven't placed any orders yet.</p>

          <Link className="shop-btn" to="/shop">
            Start Shopping
          </Link>
        </div>

      ) : (

        orders.map((order) => {
          const currentStep = steps.indexOf(order.status);
          const address = order.address;

          return (
            <div className="order-card" key={order._id}>

              <div className="order-header">

                <div>
                  <p className="order-id">
                    Order #{order._id.slice(-6).toUpperCase()}
                  </p>

                  <p className="order-date">
                    Ordered on{' '}
                    {new Date(order.createdAt).toLocaleDateString(
                      'en-IN',
                      {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric'
                      }
                    )}
                  </p>
                </div>

                <span
                  className={`order-status status-${order.status.toLowerCase()}`}
                >
                  {order.status}
                </span>

              </div>

              <div className="order-body">

                {order.items.map((item, index) => (

                  <div
                    className="order-product"
                    key={item._id || index}
                  >

                    <img
                      className="product-image"
                      src={item.image}
                      alt={item.name}
                      loading="lazy"
                    />

                    <div className="product-info">

                      <h3 className="product-brand">
                        {item.brand}
                      </h3>

                      <p className="product-name">
                        {item.name}
                      </p>

                      <div className="product-meta">
                        <span>Size: {item.size}</span>
                        <span>Qty: {item.qty}</span>
                      </div>

                      <div className="product-price">

                        {money(item.price * item.qty)}

                        {item.mrp > item.price && (
                          <span className="product-mrp">
                            {money(item.mrp * item.qty)}
                          </span>
                        )}

                      </div>

                    </div>

                  </div>

                ))}

                {order.status === 'Cancelled' ? (

                  <div className="cancelled-message">
                    This order has been cancelled.
                  </div>

                ) : (

                  <div className="tracking-section">

                    <h3 className="tracking-title">
                      Track Your Order
                    </h3>

                    <div className="tracking-steps">

                      <div className="tracking-line">

                        <div
                          className="tracking-progress"
                          style={{
                            width: `${Math.max(0, currentStep) * 50}%`
                          }}
                        />

                      </div>

                      {steps.map((step, index) => (

                        <div
                          className="tracking-step"
                          key={step}
                        >

                          <div
                            className={`step-circle ${
                              index <= currentStep
                                ? 'completed'
                                : ''
                            }`}
                          >
                            {index <= currentStep
                              ? '✓'
                              : index + 1}
                          </div>

                          <div
                            className={`step-label ${
                              index <= currentStep
                                ? 'completed'
                                : ''
                            }`}
                          >
                            {step}
                          </div>

                        </div>

                      ))}

                    </div>

                  </div>

                )}

                <div className="order-summary">

                  <div>

                    <p className="total-label">
                      Total Amount
                    </p>

                    <p className="total-price">
                      {money(order.total)}
                    </p>

                  </div>

                  <button
                    className="details-btn"
                    aria-expanded={expanded === order._id}
                    onClick={() =>
                      setExpanded(
                        expanded === order._id
                          ? null
                          : order._id
                      )
                    }
                  >
                    {expanded === order._id
                      ? 'Hide Details'
                      : 'View Details'}
                  </button>

                </div>

                {expanded === order._id && (

                  <div className="delivery-details">

                    <h3>Delivery Address</h3>

                    {typeof address === 'string' ? (

                      <p>{address}</p>

                    ) : address ? (

                      <>

                        <strong>{address.name}</strong>

                        {address.type && (
                          <span className="address-type">
                            {address.type}
                          </span>
                        )}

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

                        <p>Mobile: {address.mobile}</p>

                      </>

                    ) : (

                      <p>Address not available</p>

                    )}

                    <div className="payment-info">

                      <h3>Payment Details</h3>

                      <p>
                        Payment Method:{' '}
                        {order.payment || 'Cash on delivery'}
                      </p>

                      <p>
                        Total Amount: {money(order.total)}
                      </p>

                    </div>

                  </div>

                )}

              </div>

            </div>
          );
        })

      )}

    </main>
  );
}
