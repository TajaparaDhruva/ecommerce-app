import Link from "next/link";
import Navbar from "@/components/Navbar";
import { HeartIcon } from "@/components/Icons";

const categories = [
  {
    name: "Electronics",
    image: "/images/products/headphones.jpg",
    color: "bg-blue-100",
  },
  {
    name: "Fashion",
    image: "/images/products/tshirt.jpg",
    color: "bg-pink-100",
  },
  {
    name: "Home & Living",
    image: "/images/products/desklamp.jpg",
    color: "bg-orange-100",
  },
  {
    name: "Beauty",
    image: "/images/categories/beauty.jpg",
    color: "bg-purple-100",
  },
  {
    name: "Sports",
    image: "/images/products/football.jpg",
    color: "bg-green-100",
  },
  {
    name: "Accessories",
    image: "/images/products/smartwatch.jpg",
    color: "bg-yellow-100",
  },
];

const products = [
  {
    id: 1,
    name: "Wireless Headphones",
    category: "Electronics",
    price: 1999,
    oldPrice: 2999,
    rating: "4.8",
    image: "/images/products/headphones.jpg",
    color: "bg-blue-50",
  },
  {
    id: 2,
    name: "Premium Sneakers",
    category: "Fashion",
    price: 2499,
    oldPrice: 3499,
    rating: "4.6",
    image: "/images/products/sneakers.jpg",
    color: "bg-orange-50",
  },
  {
    id: 3,
    name: "Smart Watch",
    category: "Electronics",
    price: 1799,
    oldPrice: 2499,
    rating: "4.7",
    image: "/images/products/smartwatch.jpg",
    color: "bg-purple-50",
  },
  {
    id: 4,
    name: "Travel Backpack",
    category: "Accessories",
    price: 1299,
    oldPrice: 1999,
    rating: "4.5",
    image: "/images/products/backpack.jpg",
    color: "bg-green-50",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-white text-gray-900">
      <Navbar />

      <section className="mx-auto max-w-7xl px-6 py-10">
        <div className="grid items-center gap-8 overflow-hidden rounded-3xl bg-orange-50 px-8 py-12 md:grid-cols-2 md:px-16 md:py-20">
          <div>
            <span className="rounded-full bg-orange-100 px-4 py-2 text-sm font-semibold text-orange-600">
              Your Shopping Destination
            </span>

            <h2 className="mt-7 text-4xl font-extrabold leading-tight md:text-6xl">
              Discover Your
              <span className="block text-orange-500">
                Favourite Style.
              </span>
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
            <div className="h-64 w-64 overflow-hidden rounded-3xl bg-orange-100 shadow-inner md:h-80 md:w-96">
              <img
                src="/images/hero-shopping.jpg"
                alt="ShopEase lifestyle shopping collection"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <section id="categories" className="mx-auto max-w-7xl px-6 py-12">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <p className="font-semibold text-orange-500">EXPLORE</p>
            <h2 className="mt-2 text-3xl font-bold">
              Shop by Category
            </h2>
          </div>

          <a
            href="#products"
            className="text-sm font-semibold text-orange-500"
          >
            View Products →
          </a>
        </div>

        <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-6">
          {categories.map((category) => (
            <Link
              key={category.name}
              href="/products"
              className="cursor-pointer rounded-2xl border border-gray-100 p-5 text-center transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div
                className={`mx-auto h-20 w-20 overflow-hidden rounded-full ${category.color}`}
              >
                <img
                  src={category.image}
                  alt={category.name}
                  className="h-full w-full object-cover"
                />
              </div>

              <h3 className="mt-4 text-sm font-semibold">
                {category.name}
              </h3>
            </Link>
          ))}
        </div>
      </section>

      <section id="products" className="mx-auto max-w-7xl px-6 py-14">
        <div className="mb-8">
          <p className="font-semibold text-orange-500">
            OUR COLLECTION
          </p>

          <h2 className="mt-2 text-3xl font-bold">
            Featured Products
          </h2>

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
                className={`relative h-56 overflow-hidden ${product.color}`}
              >
                <img
                  src={product.image}
                  alt={product.name}
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                />

                <span className="absolute left-4 top-4 rounded-full bg-white px-3 py-1 text-xs font-bold text-green-600">
                  SALE
                </span>

                <Link
                  href={`/products/${product.id}`}
                  aria-label={`View ${product.name}`}
                  className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-white text-gray-700 hover:text-red-500"
                >
                  <HeartIcon className="h-4 w-4" />
                </Link>
              </div>

              <div className="p-5">
                <p className="text-xs font-medium text-gray-400">
                  {product.category}
                </p>

                <h3 className="mt-2 font-bold">
                  {product.name}
                </h3>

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

                <Link
                  href={`/products/${product.id}`}
                  className="mt-5 block w-full rounded-xl bg-gray-900 py-3 text-center text-sm font-semibold text-white transition hover:bg-orange-500"
                >
                  View Product
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-12">
        <div className="flex flex-col items-center justify-between gap-6 rounded-3xl bg-gray-900 px-8 py-12 text-center text-white md:flex-row md:px-16 md:text-left">
          <div>
            <p className="font-semibold text-orange-400">
              SPECIAL OFFER
            </p>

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

      <footer
        id="footer"
        className="mt-10 bg-gray-950 px-6 py-12 text-white"
      >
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
              <Link href="/" className="hover:text-orange-500">
                Home
              </Link>

              <Link href="/#categories" className="hover:text-orange-500">
                Categories
              </Link>

              <Link href="/products" className="hover:text-orange-500">
                Products
              </Link>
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
