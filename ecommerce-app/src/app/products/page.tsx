
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { getProductImage, Product } from "@/lib/data/products";
import { PackageIcon, SearchIcon } from "@/components/Icons";

interface ProductWithStock extends Product {
  stock?: number;
}

const PRODUCTS_PER_PAGE = 8;

export default function ProductsPage() {
  const [products, setProducts] = useState<ProductWithStock[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortBy, setSortBy] = useState("default");
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch("/api/products");
        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Failed to load products");
        }

        setProducts(data.products);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Something went wrong"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const categories = useMemo(() => {
    return [
      "All",
      ...Array.from(
        new Set(products.map((product) => product.category))
      ).sort(),
    ];
  }, [products]);

  const filteredProducts = useMemo(() => {
    let result = [...products];

    if (search.trim()) {
      result = result.filter((product) =>
        product.name.toLowerCase().includes(search.trim().toLowerCase())
      );
    }

    if (selectedCategory !== "All") {
      result = result.filter(
        (product) => product.category === selectedCategory
      );
    }

    if (sortBy === "price-low") {
      result.sort((a, b) => a.price - b.price);
    } else if (sortBy === "price-high") {
      result.sort((a, b) => b.price - a.price);
    } else if (sortBy === "name") {
      result.sort((a, b) => a.name.localeCompare(b.name));
    }

    return result;
  }, [products, search, selectedCategory, sortBy]);

  const totalPages = Math.ceil(
    filteredProducts.length / PRODUCTS_PER_PAGE
  );

  const paginatedProducts = filteredProducts.slice(
    (currentPage - 1) * PRODUCTS_PER_PAGE,
    currentPage * PRODUCTS_PER_PAGE
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [search, selectedCategory, sortBy]);

  const clearFilters = () => {
    setSearch("");
    setSelectedCategory("All");
    setSortBy("default");
    setCurrentPage(1);
  };

  function getStockStatus(stock: number) {
    if (stock === 0) {
      return {
        label: "Out of Stock",
        className: "bg-red-50 text-red-600",
      };
    }

    if (stock <= 5) {
      return {
        label: "Low Stock",
        className: "bg-yellow-50 text-yellow-700",
      };
    }

    return {
      label: "In Stock",
      className: "bg-green-50 text-green-700",
    };
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <p className="text-lg font-semibold text-gray-600">
          Loading products...
        </p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4">
        <p className="text-lg font-semibold text-red-500">
          {error}
        </p>

        <button
          onClick={() => window.location.reload()}
          className="rounded-xl bg-orange-500 px-6 py-3 font-semibold text-white"
        >
          Try Again
        </button>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 px-6 py-12">
      <div className="mx-auto max-w-7xl">
        <div className="mb-10">
          <p className="font-semibold uppercase tracking-wider text-orange-500">
            Our Collection
          </p>

          <h1 className="mt-2 text-4xl font-extrabold text-gray-900">
            Explore Products
          </h1>

          <p className="mt-3 text-gray-500">
            Discover products selected just for you.
          </p>
        </div>

        {products.length === 0 ? (
          <div className="rounded-2xl bg-white p-12 text-center shadow-sm">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-orange-50 text-orange-500">
              <PackageIcon className="h-7 w-7" />
            </div>

            <h2 className="mt-4 text-xl font-bold text-gray-900">
              No Products Available
            </h2>

            <p className="mt-2 text-gray-500">
              Products will appear here once they are added.
            </p>
          </div>
        ) : (
          <>
            <section className="mb-8 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
              <div className="grid gap-5 md:grid-cols-3">
                <div>
                  <label
                    htmlFor="product-search"
                    className="mb-2 block text-sm font-semibold text-gray-700"
                  >
                    Search Products
                  </label>

                  <input
                    id="product-search"
                    type="text"
                    placeholder="Search by product name..."
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-gray-900 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                  />
                </div>

                <div>
                  <label
                    htmlFor="category-filter"
                    className="mb-2 block text-sm font-semibold text-gray-700"
                  >
                    Category
                  </label>

                  <select
                    id="category-filter"
                    value={selectedCategory}
                    onChange={(event) =>
                      setSelectedCategory(event.target.value)
                    }
                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-gray-900 outline-none transition focus:border-orange-500"
                  >
                    {categories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="price-sort"
                    className="mb-2 block text-sm font-semibold text-gray-700"
                  >
                    Sort Products
                  </label>

                  <select
                    id="price-sort"
                    value={sortBy}
                    onChange={(event) => setSortBy(event.target.value)}
                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-gray-900 outline-none transition focus:border-orange-500"
                  >
                    <option value="default">Default</option>
                    <option value="price-low">Price: Low to High</option>
                    <option value="price-high">Price: High to Low</option>
                    <option value="name">Name: A to Z</option>
                  </select>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-4">
                <p className="text-sm text-gray-500">
                  Showing{" "}
                  <span className="font-bold text-gray-900">
                    {filteredProducts.length}
                  </span>{" "}
                  of{" "}
                  <span className="font-bold text-gray-900">
                    {products.length}
                  </span>{" "}
                  products
                </p>

                <button
                  onClick={clearFilters}
                  className="rounded-lg px-4 py-2 text-sm font-bold text-orange-600 transition hover:bg-orange-50"
                >
                  Clear Filters
                </button>
              </div>
            </section>

            {filteredProducts.length === 0 ? (
              <div className="rounded-2xl bg-white p-12 text-center shadow-sm">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-orange-50 text-orange-500">
                  <SearchIcon className="h-7 w-7" />
                </div>

                <h2 className="mt-4 text-xl font-bold text-gray-900">
                  No Matching Products
                </h2>

                <p className="mt-2 text-gray-500">
                  Try another search or change your filters.
                </p>

                <button
                  onClick={clearFilters}
                  className="mt-6 rounded-xl bg-orange-500 px-6 py-3 font-semibold text-white transition hover:bg-orange-600"
                >
                  Clear Filters
                </button>
              </div>
            ) : (
              <>
                <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {paginatedProducts.map((product) => {
                    const stock = product.stock ?? 0;
                    const stockStatus = getStockStatus(stock);

                    return (
                      <div
                        key={product._id || product.id}
                        className="overflow-hidden rounded-2xl bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                      >
                        <div
                          className={`relative h-56 overflow-hidden ${product.color}`}
                        >
                          <img
                            src={getProductImage(product)}
                            alt={product.name}
                            className="h-full w-full object-cover"
                          />

                          <span
                            className={`absolute right-3 top-3 rounded-full px-3 py-1.5 text-xs font-bold ${stockStatus.className}`}
                          >
                            {stockStatus.label}
                          </span>
                        </div>

                        <div className="p-5">
                          <p className="text-sm font-semibold text-orange-500">
                            {product.category}
                          </p>

                          <h2 className="mt-2 text-xl font-bold text-gray-900">
                            {product.name}
                          </h2>

                          <p className="mt-2 text-yellow-500">
                            ★ {product.rating} / 5
                          </p>

                          <div className="mt-4 flex items-center gap-3">
                            <span className="text-xl font-bold text-gray-900">
                              ₹{product.price.toLocaleString("en-IN")}
                            </span>

                            <span className="text-sm text-gray-400 line-through">
                              ₹{product.oldPrice.toLocaleString("en-IN")}
                            </span>
                          </div>

                          <p
                            className={`mt-3 text-sm font-semibold ${
                              stock === 0
                                ? "text-red-600"
                                : stock <= 5
                                  ? "text-yellow-700"
                                  : "text-green-700"
                            }`}
                          >
                            {stock === 0
                              ? "Currently unavailable"
                              : stock <= 5
                                ? `Only ${stock} left in stock`
                                : `${stock} units available`}
                          </p>

                          <Link
                            href={`/products/${product.id}`}
                            className="mt-5 block rounded-xl bg-orange-500 px-4 py-3 text-center font-semibold text-white transition hover:bg-orange-600"
                          >
                            View Product
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {totalPages > 1 && (
                  <div className="mt-12 flex flex-wrap items-center justify-center gap-2">
                    <button
                      onClick={() =>
                        setCurrentPage((page) => Math.max(1, page - 1))
                      }
                      disabled={currentPage === 1}
                      className="rounded-lg border border-gray-200 bg-white px-4 py-2 font-semibold text-gray-700 transition hover:border-orange-500 hover:text-orange-500 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Previous
                    </button>

                    {Array.from(
                      { length: totalPages },
                      (_, index) => index + 1
                    ).map((page) => (
                      <button
                        key={page}
                        onClick={() => setCurrentPage(page)}
                        className={`h-10 w-10 rounded-lg font-bold transition ${
                          currentPage === page
                            ? "bg-orange-500 text-white"
                            : "border border-gray-200 bg-white text-gray-700 hover:border-orange-500 hover:text-orange-500"
                        }`}
                      >
                        {page}
                      </button>
                    ))}

                    <button
                      onClick={() =>
                        setCurrentPage((page) =>
                          Math.min(totalPages, page + 1)
                        )
                      }
                      disabled={currentPage === totalPages}
                      className="rounded-lg border border-gray-200 bg-white px-4 py-2 font-semibold text-gray-700 transition hover:border-orange-500 hover:text-orange-500 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Next
                    </button>
                  </div>
                )}
              </>
            )}
          </>
        )}
      </div>
    </main>
  );
}
