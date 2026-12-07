const categories = [
  { name: "Electronics", emoji: "🎧", color: "bg-blue-100" },
  { name: "Fashion", emoji: "👕", color: "bg-pink-100" },
  { name: "Home & Living", emoji: "🛋️", color: "bg-orange-100" },
  { name: "Beauty", emoji: "✨", color: "bg-purple-100" },
  { name: "Sports", emoji: "⚽", color: "bg-green-100" },
  { name: "Accessories", emoji: "⌚", color: "bg-yellow-100" },
];

const products = [
  {
    id: 1,
    name: "Wireless Headphones",
    category: "Electronics",
    price: 1999,
    oldPrice: 2999,
    rating: "4.8",
    emoji: "🎧",
    color: "bg-blue-50",
  },
  {
    id: 2,
    name: "Premium Sneakers",
    category: "Fashion",
    price: 2499,
    oldPrice: 3499,
    rating: "4.6",
    emoji: "👟",
    color: "bg-orange-50",
  },
  {
    id: 3,
    name: "Smart Watch",
    category: "Electronics",
    price: 1799,
    oldPrice: 2499,
    rating: "4.7",
    emoji: "⌚",
    color: "bg-purple-50",
  },
  {
    id: 4,
    name: "Travel Backpack",
    category: "Accessories",
    price: 1299,
    oldPrice: 1999,
    rating: "4.5",
    emoji: "🎒",
    color: "bg-green-50",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-white text-gray-900">
      {/* Navbar */}
      <nav className="border-b border-gray-100">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <h1 className="text-2xl font-extrabold tracking-tight">
            Shop<span className="text-orange-500">Ease.</span>
          </h1>

          <div className="hidden items-center gap-8 text-sm font-medium md:flex">
            <a href="#" className="text-orange-500">
              Home
            </a>
            <a href="#categories" className="hover:text-orange-500">
              Categories
            </a>
            <a href="#products" className="hover:text-orange-500">
              Products
            </a>
            <a href="#footer" className="hover:text-orange-500">
              Contact
            </a>
          </div>

          <div className="flex items-center gap-3">
            <button className="rounded-full border px-4 py-2 text-sm hover:bg-gray-50">
              ♡ Wishlist
            </button>
            <a
              href="/cart"
              className="rounded-full bg-orange-500 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-600"
            >
              🛒 Cart
            </a>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="mx-auto max-w-7xl px-6 py-10">
        <div className="grid items-center gap-8 overflow-hidden rounded-3xl bg-orange-50 px-8 py-12 md:grid-cols-2 md:px-16 md:py-20">
          <div>
            <span className="rounded-full bg-orange-100 px-4 py-2 text-sm font-semibold text-orange-600">
              ✨ Your Shopping Destination
            </span>

            <h2 className="mt-7 text-4xl font-extrabold leading-tight md:text-6xl">
              Discover Your
              <span className="block text-orange-500">Favourite Style.</span>
            </h2>

            <p className="mt-5 max-w-md leading-7 text-gray-600">
              Explore amazing products, discover new trends, and enjoy shopping
              with great deals and exciting offers.
            </p>

            <a
              href="#products"
              className="mt-8 inline-block rounded-full bg-orange-500 px-8 py-4 font-semibold text-white transition hover:bg-orange-600"
            >
              Shop Now →
            </a>
          </div>

          <div className="flex items-center justify-center">
            <div className="flex h-64 w-64 items-center justify-center rounded-full bg-orange-100 text-9xl shadow-inner md:h-80 md:w-80 md:text-[150px]">
              🛍️
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section id="categories" className="mx-auto max-w-7xl px-6 py-12">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <p className="font-semibold text-orange-500">EXPLORE</p>
            <h2 className="mt-2 text-3xl font-bold">Shop by Category</h2>
          </div>
          <a href="#products" className="text-sm font-semibold text-orange-500">
            View Products →
          </a>
        </div>

        <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-6">
          {categories.map((category) => (
            <div
              key={category.name}
              className="cursor-pointer rounded-2xl border border-gray-100 p-5 text-center transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div
                className={`mx-auto flex h-20 w-20 items-center justify-center rounded-full text-4xl ${category.color}`}
              >
                {category.emoji}
              </div>
              <h3 className="mt-4 text-sm font-semibold">{category.name}</h3>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section id="products" className="mx-auto max-w-7xl px-6 py-14">
        <div className="mb-8">
          <p className="font-semibold text-orange-500">OUR COLLECTION</p>
          <h2 className="mt-2 text-3xl font-bold">Featured Products</h2>
          <p className="mt-2 text-gray-500">
            Discover our handpicked products just for you.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => (
            <div
              key={product.id}
              className="group overflow-hidden rounded-2xl border border-gray-100 transition hover:-translate-y-1 hover:shadow-xl"
            >
              <div
                className={`relative flex h-56 items-center justify-center ${product.color}`}
              >
                <span className="text-8xl transition group-hover:scale-110">
                  {product.emoji}
                </span>

                <span className="absolute left-4 top-4 rounded-full bg-white px-3 py-1 text-xs font-bold text-green-600">
                  SALE
                </span>

                <button
                  aria-label={`Add ${product.name} to wishlist`}
                  className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-white text-xl hover:text-red-500"
                >
                  ♡
                </button>
              </div>

              <div className="p-5">
                <p className="text-xs font-medium text-gray-400">
                  {product.category}
                </p>

                <h3 className="mt-2 font-bold">{product.name}</h3>

                <p className="mt-2 text-sm text-yellow-500">
                  ★ {product.rating} / 5
                </p>

                <div className="mt-4 flex items-center gap-3">
                  <span className="text-lg font-bold">
                    ₹{product.price.toLocaleString("en-IN")}
                  </span>
                  <span className="text-sm text-gray-400 line-through">
                    ₹{product.oldPrice.toLocaleString("en-IN")}
                  </span>
                </div>

                <button className="mt-5 w-full rounded-xl bg-gray-900 py-3 text-sm font-semibold text-white transition hover:bg-orange-500">
                  Add to Cart
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Promotional Banner */}
      <section className="mx-auto max-w-7xl px-6 py-12">
        <div className="flex flex-col items-center justify-between gap-6 rounded-3xl bg-gray-900 px-8 py-12 text-center text-white md:flex-row md:px-16 md:text-left">
          <div>
            <p className="font-semibold text-orange-400">SPECIAL OFFER</p>
            <h2 className="mt-3 text-3xl font-bold md:text-4xl">
              Get 30% Off Your First Order
            </h2>
            <p className="mt-3 text-gray-300">
              Start shopping today and enjoy exclusive deals.
            </p>
          </div>

          <a
            href="#products"
            className="whitespace-nowrap rounded-full bg-orange-500 px-8 py-4 font-semibold transition hover:bg-orange-600"
          >
            Explore Deals →
          </a>
        </div>
      </section>

      {/* Footer */}
      <footer id="footer" className="mt-10 bg-gray-950 px-6 py-12 text-white">
        <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-3">
          <div>
            <h2 className="text-2xl font-extrabold">
              Shop<span className="text-orange-500">Ease.</span>
            </h2>
            <p className="mt-4 max-w-sm text-sm leading-7 text-gray-400">
              Your one-stop destination for quality products, great prices, and
              a better shopping experience.
            </p>
          </div>

          <div>
            <h3 className="font-bold">Quick Links</h3>
            <div className="mt-4 flex flex-col gap-3 text-sm text-gray-400">
              <a href="#" className="hover:text-orange-500">
                Home
              </a>
              <a href="/categories" className="hover:text-orange-500">
                Categories
              </a>
              <a href="/products" className="hover:text-orange-500">
                Products
              </a>
            </div>
          </div>

          <div>
            <h3 className="font-bold">Contact</h3>
            <p className="mt-4 text-sm text-gray-400">
              Email: support@shopease.com
            </p>
            <p className="mt-3 text-sm text-gray-400">
              Customer Support: Available 24/7
            </p>
          </div>
        </div>

        <div className="mx-auto mt-10 max-w-7xl border-t border-gray-800 pt-6 text-center text-sm text-gray-500">
          © 2026 ShopEase. All rights reserved.
        </div>
      </footer>
    </main>
  );
}
