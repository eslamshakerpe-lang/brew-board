# BrewBoard

BrewBoard is a full-stack real-time coffee shop ordering system built with Next.js, Tailwind CSS, and Firebase. It includes:

- An admin dashboard for product uploads, image hosting, price edits, and product deletion
- A customer-facing digital menu with cart and table number checkout
- A kitchen display screen with live incoming orders and completion tracking

## Tech Stack

- Next.js App Router
- React Hooks for local state and live subscriptions
- Tailwind CSS
- Firebase Firestore for realtime data
- Firebase Storage for product images

## Project Structure

```text
app/
  admin/page.tsx
  kitchen/page.tsx
  page.tsx
components/
  admin/
  kitchen/
  menu/
  shared/
hooks/
lib/
  firebase/
types/
```

## Getting Started

1. Install dependencies:

```bash
npm install
```

2. Copy the environment template and add your Firebase project values:

```powershell
Copy-Item .env.example .env.local
```

3. Create the Firestore collections:

- `products`
- `orders`

4. Start the development server:

```bash
npm run dev
```

5. Open:

- `http://localhost:3000` for the customer menu
- `http://localhost:3000/admin` for the admin dashboard
- `http://localhost:3000/kitchen` for the kitchen display

## Recommended Firestore Document Shape

### `products/{productId}`

```json
{
  "name": "Iced Caramel Latte",
  "price": 6.5,
  "imageUrl": "https://...",
  "storagePath": "products/1712345-iced-caramel-latte",
  "createdAt": "serverTimestamp()"
}
```

### `orders/{orderId}`

```json
{
  "tableNumber": "12",
  "items": [
    {
      "productId": "abc123",
      "name": "Iced Caramel Latte",
      "imageUrl": "https://...",
      "price": 6.5,
      "quantity": 2
    }
  ],
  "total": 13,
  "status": "active",
  "createdAt": "serverTimestamp()",
  "completedAt": "serverTimestamp()"
}
```

## Firebase Notes

- Firestore listeners are implemented with `onSnapshot()` for both products and active orders.
- Product image uploads are stored in Firebase Storage before the product document is written.
- Completing an order updates its status to `completed`, which removes it from the active kitchen board.

## Security Rules Starter

You should add Firebase Security Rules before production deployment. A basic direction:

- Allow public reads for `products`
- Allow public order creation if your use case is open dining-room ordering
- Restrict product management and order completion to authenticated admin users

For production, add Firebase Authentication and role-based rules.
