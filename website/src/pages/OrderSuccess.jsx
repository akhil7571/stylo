
import { Link, Navigate, useLocation } from 'react-router-dom';
import { money } from '../api.js';

const colors = [
  '#ff3f6c',
  '#22c55e',
  '#facc15',
  '#3b82f6',
  '#a855f7',
  '#f97316'
];

export default function OrderSuccess() {
  const order = useLocation().state?.order;

  if (!order) return <Navigate to="/" replace />;

  const address = order.address;

  return (
    <main className="page order-success-page">

      <style>{`
        .order-success-page {
          min-height: 85vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 40px 15px;
          box-sizing: border-box;
          position: relative;
          overflow: hidden;
          background: #f8fafc;
        }

        .order-success-page .success-card {
          width: 100%;
          max-width: 540px;
          background: #ffffff;
          padding: 35px;
          border-radius: 20px;
          text-align: center;
          box-sizing: border-box;
          box-shadow: 0 15px 50px rgba(0, 0, 0, 0.08);
          animation: styloCardEntry 0.7s ease both;
          position: relative;
          z-index: 2;
        }

        @keyframes styloCardEntry {
          from {
            opacity: 0;
            transform: translateY(35px) scale(0.95);
          }

          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        .order-success-page .success-icon {
          width: 95px;
          height: 95px;
          margin: 0 auto 20px;
          background: #dcfce7;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          animation: styloIconPop 0.6s ease both;
        }

        .order-success-page .success-icon svg {
          width: 65px;
          height: 65px;
        }

        .order-success-page .success-circle {
          stroke: #22c55e;
          stroke-width: 3;
          stroke-dasharray: 151;
          stroke-dashoffset: 151;
          animation: styloDrawCircle 0.7s ease forwards;
        }

        .order-success-page .success-check {
          stroke: #16a34a;
          stroke-width: 4;
          stroke-linecap: round;
          stroke-linejoin: round;
          stroke-dasharray: 40;
          stroke-dashoffset: 40;
          animation: styloDrawCheck 0.5s 0.6s ease forwards;
        }

        @keyframes styloDrawCircle {
          to {
            stroke-dashoffset: 0;
          }
        }

        @keyframes styloDrawCheck {
          to {
            stroke-dashoffset: 0;
          }
        }

        @keyframes styloIconPop {
          0% {
            transform: scale(0);
          }

          70% {
            transform: scale(1.15);
          }

          100% {
            transform: scale(1);
          }
        }

        .order-success-page .congrats-title {
          font-size: 34px;
          font-weight: 800;
          margin: 12px 0;
          background: linear-gradient(
            90deg,
            #ff3f6c,
            #a855f7,
            #3b82f6,
            #ff3f6c
          );
          background-size: 300%;
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
          animation: styloGradientMove 3s linear 2;
        }

        @keyframes styloGradientMove {
          from {
            background-position: 0%;
          }

          to {
            background-position: 300%;
          }
        }

        .order-success-page .success-title {
          color: #16a34a;
          font-size: 21px;
          margin: 8px 0;
        }

        .order-success-page .success-message {
          color: #64748b;
          font-size: 14px;
          line-height: 1.7;
          margin: 12px 0 25px;
        }

        .order-success-page .order-details {
          padding: 18px;
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          margin-bottom: 20px;
        }

        .order-success-page .order-detail-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          padding: 11px 0;
          border-bottom: 1px solid #e2e8f0;
          font-size: 14px;
          text-align: left;
          color: #64748b;
        }

        .order-success-page .order-detail-row:last-child {
          border-bottom: none;
        }

        .order-success-page .order-detail-row strong {
          color: #1e293b;
          text-align: right;
        }

        .order-success-page .confirmed-badge {
          background: #dcfce7;
          color: #15803d;
          padding: 5px 13px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 600;
        }

        .order-success-page .success-address {
          border: 1px solid #e2e8f0;
          padding: 18px;
          border-radius: 12px;
          text-align: left;
          margin-bottom: 25px;
          color: #334155;
        }

        .order-success-page .success-address h3 {
          margin: 0 0 15px;
          font-size: 16px;
        }

        .order-success-page .success-address-heading {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 10px;
        }

        .order-success-page .success-address-type {
          font-size: 11px;
          background: #dcfce7;
          color: #15803d;
          border-radius: 20px;
          padding: 4px 12px;
        }

        .order-success-page .success-address p {
          font-size: 14px;
          line-height: 1.6;
          color: #64748b;
          margin: 5px 0;
          overflow-wrap: anywhere;
        }

        .order-success-page .success-buttons {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .order-success-page .continue-shopping,
        .order-success-page .view-orders {
          display: block;
          padding: 14px;
          border-radius: 8px;
          font-weight: 600;
          text-decoration: none;
          font-size: 14px;
          transition: 0.25s ease;
        }

        .order-success-page .continue-shopping {
          background: #ff3f6c;
          color: white;
        }

        .order-success-page .continue-shopping:hover {
          background: #e8325d;
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(255, 63, 108, 0.2);
        }

        .order-success-page .view-orders {
          border: 1px solid #ff3f6c;
          color: #ff3f6c;
        }

        .order-success-page .view-orders:hover {
          background: #fff1f5;
        }

        .order-success-page .thank-you {
          font-size: 13px;
          color: #94a3b8;
          margin-top: 22px;
        }

        .order-success-page .confetti-container {
          position: fixed;
          inset: 0;
          pointer-events: none;
          overflow: hidden;
          z-index: 9999;
        }

        .order-success-page .confetti {
          position: absolute;
          top: -20px;
          width: 9px;
          height: 15px;
          border-radius: 2px;
          opacity: 0;
          animation-name: styloConfettiFall;
          animation-timing-function: linear;
          animation-fill-mode: forwards;
        }

        .order-success-page .confetti:nth-child(3n) {
          border-radius: 50%;
          width: 10px;
          height: 10px;
        }

        @keyframes styloConfettiFall {
          0% {
            transform: translate(0, -20px) rotate(0deg);
            opacity: 1;
          }

          80% {
            opacity: 1;
          }

          100% {
            transform: translate(var(--drift), 110vh)
              rotate(var(--rotation));
            opacity: 0;
          }
        }

        @media (max-width: 480px) {
          .order-success-page .success-card {
            padding: 22px;
            border-radius: 14px;
          }

          .order-success-page .congrats-title {
            font-size: 27px;
          }

          .order-success-page .success-title {
            font-size: 18px;
          }

          .order-success-page .order-detail-row {
            font-size: 13px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .order-success-page .success-card,
          .order-success-page .success-icon,
          .order-success-page .congrats-title {
            animation: none;
          }

          .order-success-page .success-circle,
          .order-success-page .success-check {
            animation: none;
            stroke-dashoffset: 0;
          }

          .order-success-page .confetti-container {
            display: none;
          }
        }
      `}</style>

      <div className="confetti-container" aria-hidden="true">

        {Array.from({ length: 100 }, (_, i) => (
          <span
            key={i}
            className="confetti"
            style={{
              left: `${(i * 37) % 100}%`,
              backgroundColor: colors[i % colors.length],
              animationDelay: `${(i % 20) * 0.08}s`,
              animationDuration: `${2.5 + (i % 5) * 0.4}s`,
              '--rotation': `${360 + i * 25}deg`,
              '--drift': `${
                (i % 2 === 0 ? 1 : -1) * (i % 100)
              }px`
            }}
          />
        ))}

      </div>

      <div className="success-card">

        <div className="success-icon" aria-hidden="true">

          <svg viewBox="0 0 52 52">

            <circle
              className="success-circle"
              cx="26"
              cy="26"
              r="24"
              fill="none"
            />

            <path
              className="success-check"
              fill="none"
              d="M14 27 L22 35 L39 17"
            />

          </svg>

        </div>

        <h1 className="congrats-title">
          Congratulations!
        </h1>

        <h2 className="success-title">
          Order Placed Successfully
        </h2>

        <p className="success-message">
          Thank you for shopping with us.
          <br />
          Your order has been confirmed!
        </p>

        <div className="order-details">

          <div className="order-detail-row">
            <span>Order ID</span>
            <strong>
              #{order._id.slice(-6).toUpperCase()}
            </strong>
          </div>

          <div className="order-detail-row">
            <span>Total Amount</span>
            <strong>{money(order.total)}</strong>
          </div>

          <div className="order-detail-row">
            <span>Payment Method</span>
            <strong>
              {order.payment || 'Cash on Delivery'}
            </strong>
          </div>

          <div className="order-detail-row">
            <span>Order Status</span>
            <span className="confirmed-badge">
              {order.status || 'Placed'}
            </span>
          </div>

        </div>

        <div className="success-address">

          <h3>Delivery Address</h3>

          {typeof address === 'string' ? (

            <p>{address}</p>

          ) : address ? (

            <>

              <div className="success-address-heading">

                <strong>{address.name}</strong>

                {address.type && (
                  <span className="success-address-type">
                    {address.type}
                  </span>
                )}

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

              <p>Mobile: {address.mobile}</p>

            </>

          ) : (

            <p>Address not available</p>

          )}

        </div>

        <div className="success-buttons">

          <Link
            className="continue-shopping"
            to="/shop"
          >
            Continue Shopping
          </Link>

          <Link
            className="view-orders"
            to="/orders"
          >
            View My Orders
          </Link>

        </div>

        <p className="thank-you">
          Thank you for choosing STYLO ❤️
        </p>

      </div>

    </main>
  );
}
