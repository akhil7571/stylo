# Stylo: Myntra-style Fashion Store

Teen parts:

| Folder    | Kya hai                              | Port |
|-----------|--------------------------------------|------|
| `backend` | Node.js + Express + MongoDB REST API | 5000 |
| `admin`   | Admin Panel (React + Vite)           | 5173 |
| `website` | Customer Website (React + Vite)      | 5174 |

## Run karne ke steps

Requirements: Node.js 18+ aur MongoDB (local ya Atlas).

### 1. Backend
```bash
cd backend
npm install
# .env file mein MONGO_URI aur JWT_SECRET check karo
npm run seed      # optional: demo data + admin (admin@shop.com / admin123)
npm run dev
```

### 2. Admin Panel
```bash
cd admin
npm install
npm run dev       # http://localhost:5173
```

### 3. Website
```bash
cd website
npm install
npm run dev       # http://localhost:5174
```

Agar backend ka URL alag hai to `admin` aur `website` mein `.env` banao:
`VITE_API_URL=https://your-api.com/api`

## Website features (Myntra jaisa)
- Header: logo, MEN / WOMEN / KIDS / SALE, search bar, Login, Wishlist, Bag (counts ke saath)
- Home: hero banner, offers slider, shop by category, "Deals of the day" (50%+ off), "Best of the season"
- Shop page: filters (gender, category, brand, price, discount), sort (discount, price, rating, new)
- Product card: brand, name, price, MRP cut, "(40% OFF)", rating badge, wishlist heart
- Product page: size selector, Add to bag, Wishlist, low stock message
- Wishlist, Bag (qty change, remove, price details), address aur Place order (cash on delivery)
- Admin: products mein brand, MRP, sizes, gender, rating; Orders page (status change); dashboard mein orders aur revenue

## API endpoints

| Feature   | Endpoints |
|-----------|-----------|
| Signup / Login | `POST /api/auth/signup`, `POST /api/auth/login`, `GET /api/auth/me` (pehla user admin banta hai) |
| Dashboard | `GET /api/dashboard` (admin) |
| Hero      | `GET /api/hero`, `PUT /api/hero` (admin) |
| Slider    | `GET/POST /api/sliders`, `GET/PUT/DELETE /api/sliders/:id` |
| Category  | `GET/POST /api/categories`, `GET/PUT/DELETE /api/categories/:id` |
| Product   | `GET/POST /api/products`, `GET/PUT/DELETE /api/products/:id`, `GET /api/products/brands` |
| Product filters | `?gender= &category= &brand=A,B &minPrice= &maxPrice= &minDiscount= &search= &featured=1 &sort=new/price_asc/price_desc/discount/rating` |
| Wishlist  | `GET /api/wishlist`, `POST /api/wishlist/:productId` (toggle) - login chahiye |
| Bag       | `GET/POST /api/bag`, `PUT/DELETE /api/bag/:itemId` - login chahiye |
| Orders    | `POST /api/orders` (bag se order), `GET /api/orders/mine`, `GET /api/orders` (admin), `PUT /api/orders/:id/status` (admin) |

Products, categories, sliders aur hero ke GET public hain. Baaki write routes ke liye admin token chahiye (`Authorization: Bearer <token>`).

## Aage kya add kar sakte ho
Online payment (Razorpay), image upload (abhi image URL se kaam hota hai), user ka My Orders page, coupons, reviews.
