
import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useStore } from '../store.jsx';

const Icon = ({ d }) => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d={d} />
  </svg>
);

const icons = {
  user: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',

  heart: 'M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z',

  bag: 'M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4zM3 6h18M16 10a4 4 0 0 1-8 0',

  search: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.3-4.3',

  order: 'M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5M12 12v10M7.5 4.5l9 5',

  logout: 'M10 17l5-5-5-5M15 12H3M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4'
};

const links = [
  ['Men', '/shop?gender=Men'],
  ['Women', '/shop?gender=Women'],
  ['Kids', '/shop?gender=Kids'],
  ['Sale', '/shop?minDiscount=50'],
];

export default function Header() {
  const { user, bag, wishlist, logout } = useStore();

  const [q, setQ] = useState('');

  const navigate = useNavigate();

  const search = (e) => {
    e.preventDefault();

    navigate(
      `/shop?search=${encodeURIComponent(q.trim())}`
    );
  };

  return (
    <header className="header">

      <style>{`
        .header .profile .dropdown a,
        .header .profile .dropdown button {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .header .profile .dropdown svg {
          width: 18px;
          height: 18px;
          flex-shrink: 0;
        }
      `}</style>

      <div className="header-in">

        <Link to="/" className="logo">
          Stylo
        </Link>

        <nav className="main-nav" aria-label="Main">

          {links.map(([label, to]) => (
            <Link
              key={label}
              to={to}
              className={label === 'Sale' ? 'sale' : ''}
            >
              {label}
            </Link>
          ))}

        </nav>

        <form
          className="search"
          onSubmit={search}
          role="search"
        >

          <Icon d={icons.search} />

          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search for products, brands and more"
            aria-label="Search"
          />

        </form>

        <div className="actions">

          {user ? (

            <div className="profile">

              <button
                className="act"
                aria-haspopup="true"
              >

                <Icon d={icons.user} />

                <span>
                  {user.name.split(' ')[0]}
                </span>

              </button>

              <div className="dropdown">

                <strong>
                  Hello {user.name}
                </strong>

                <Link to="/orders">

                  <Icon d={icons.order} />

                  <span>My Orders</span>

                </Link>

                <Link to="/wishlist">

                  <Icon d={icons.heart} />

                  <span>Wishlist</span>

                </Link>

                <Link to="/bag">

                  <Icon d={icons.bag} />

                  <span>Bag</span>

                </Link>

                <button onClick={logout}>

                  <Icon d={icons.logout} />

                  <span>Log out</span>

                </button>

              </div>

            </div>

          ) : (

            <NavLink to="/login" className="act">

              <Icon d={icons.user} />

              <span>Log in</span>

            </NavLink>

          )}

          <Link to="/wishlist" className="act">

            <Icon d={icons.heart} />

            <span>Wishlist</span>

            {wishlist.length > 0 && (
              <i className="count">
                {wishlist.length}
              </i>
            )}

          </Link>

          <Link to="/bag" className="act">

            <Icon d={icons.bag} />

            <span>Bag</span>

            {bag.length > 0 && (
              <i className="count">
                {bag.length}
              </i>
            )}

          </Link>

        </div>

      </div>

    </header>
  );
}
