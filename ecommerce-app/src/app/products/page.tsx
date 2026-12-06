
import { products } from "@/lib/data/products";

export default function ProductsPage() {
  return (
    <main className="min-h-screen bg-gray-50">

      {/* Header */}
      <section className="bg-white px-6 py-12">
        <div className="mx-auto max-w-7xl">
          <p className="font-semibold text-orange-500">
            OUR COLLECTION
          </p>

          <h1 className="mt-3 text-4xl font-extrabold">
            All Products
          </h1>

          <p className="mt-3 text-gray-500">
            Explore our collection and find something you love.
          </p>

          <p className="mt-5 text-sm text-gray-500">
            Home / Products
          </p>
        </div>
      </section>

      {/* Products */}
      <section className="mx-auto max-w-7xl px-6 py-12">

        <div className="mb-8 flex items-center justify-between">
          <h2 className="text-xl font-bold">
            Showing {products.length} Products
          </h2>

          <span className="rounded-lg border bg-white px-4 py-2 text-sm text-gray-600">
            Featured Products
          </span>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">

          {products.map((product) => (
            <div
              key={product.id}
              className="group overflow-hidden rounded-2xl border border-gray-100 bg-white transition hover:-translate-y-1 hover:shadow-xl"
            >

              {/* Product Image Placeholder */}
              <div
                className={`relative flex h-56 items-center justify-center ${product.color}`}
              >
                <span className="text-8xl transition group-hover:scale-110">
                  {product.emoji}
                </span>

                <span className="absolute left-4 top-4 rounded-full bg-white px-3 py-1 text-xs font-bold text-green-600">
                  SALE
                </span>
              </div>

              {/* Product Details */}
              <div className="p-5">

                <p className="text-xs font-medium text-gray-400">
                  {product.category}
                </p>

                <h3 className="mt-2 text-lg font-bold">
                  {product.name}
                </h3>

                <p className="mt-2 text-sm text-gray-500">
                  {product.description}
                </p>

                <p className="mt-3 text-sm text-yellow-500">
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
                  View Product
                </button>

              </div>
            </div>
          ))}

        </div>
      </section>

    </main>
  );
}
