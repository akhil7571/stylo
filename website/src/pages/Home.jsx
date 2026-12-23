import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import ProductCard from '../components/ProductCard.jsx';

const Anchor = ({ to, children, ...rest }) =>
  !to ? <div {...rest}>{children}</div> : to.startsWith('/') ? <Link to={to} {...rest}>{children}</Link> : <a href={to} {...rest}>{children}</a>;

function Slider({ slides }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (slides.length < 2) return;
    const t = setInterval(() => setI((n) => (n + 1) % slides.length), 4500);
    return () => clearInterval(t);
  }, [slides.length]);
  if (!slides.length) return null;
  const s = slides[i];
  return (
    <section className="slider" aria-label="Offers">
      <Anchor to={s.link} className="slide">
        <img src={s.image} alt={s.title} />
        <span>{s.title}</span>
      </Anchor>
      {slides.length > 1 && (
        <div className="dots">
          {slides.map((x, n) => (
            <button key={x._id} className={n === i ? 'on' : ''} onClick={() => setI(n)} aria-label={`Show offer ${n + 1}`} />
          ))}
        </div>
      )}
    </section>
  );
}

export default function Home() {
  const [hero, setHero] = useState(null);
  const [slides, setSlides] = useState([]);
  const [categories, setCategories] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [deals, setDeals] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([api('/hero'), api('/sliders'), api('/categories'), api('/products?featured=1'), api('/products?minDiscount=50&sort=discount')])
      .then(([h, s, c, f, d]) => { setHero(h); setSlides(s); setCategories(c); setFeatured(f); setDeals(d.slice(0, 8)); })
      .catch((e) => setError(e.message));
  }, []);

  if (error) return <div className="page empty"><h2>Could not load the store</h2><p>{error}. Check that the backend is running.</p></div>;

  return (
    <main>
      {hero && (
        <section className="hero" style={hero.image ? { backgroundImage: `linear-gradient(90deg, rgba(40,44,63,.82), rgba(40,44,63,.15)), url(${hero.image})` } : undefined}>
          <div className="hero-in">
            <h1>{hero.title}</h1>
            <p>{hero.subtitle}</p>
            <Anchor to={hero.buttonLink || '/shop'} className="btn">{hero.buttonText}</Anchor>
          </div>
        </section>
      )}

      <Slider slides={slides} />

      <section className="block">
        <h2 className="block-title">Shop by category</h2>
        <div className="cat-grid">
          {categories.map((c) => (
            <Link key={c._id} to={`/shop?category=${c._id}`} className="cat-tile">
              {c.image && <img src={c.image} alt="" loading="lazy" />}
              <span>{c.name}</span>
            </Link>
          ))}
        </div>
      </section>

      {deals.length > 0 && (
        <section className="block">
          <h2 className="block-title">Deals of the day: 50% off and more</h2>
          <div className="pgrid">{deals.map((p) => <ProductCard key={p._id} p={p} />)}</div>
        </section>
      )}

      {featured.length > 0 && (
        <section className="block">
          <h2 className="block-title">Best of the season</h2>
          <div className="pgrid">{featured.map((p) => <ProductCard key={p._id} p={p} />)}</div>
          <p className="center"><Link to="/shop" className="btn ghost">View all products</Link></p>
        </section>
      )}
    </main>
  );
}
