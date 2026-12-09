"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { getProductImage } from "@/lib/data/products";
import { ProductFormValues, productSchema } from "@/lib/validations";
import { PackageIcon } from "@/components/Icons";

interface Product {
  _id: string;
  id: number;
  name: string;
  category: string;
  price: number;
  oldPrice: number;
  rating: number;
  stock?: number;
  image?: string;
  color: string;
  description: string;
  isActive?: boolean;
}

const emptyForm: ProductFormValues = {
  id: 1,
  name: "",
  category: "",
  price: 0,
  oldPrice: 0,
  rating: 4.5,
  stock: 10,
  image: "/images/products/headphones.jpg",
  color: "bg-orange-50",
  description: "",
};

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: emptyForm,
  });

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/admin/products");
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to load products");
      }

      setProducts(result.products || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  function resetForm() {
    reset(emptyForm);
    setEditingId(null);
  }

  function handleEdit(product: Product) {
    setEditingId(product.id);

    reset({
      id: product.id,
      name: product.name,
      category: product.category,
      price: product.price,
      oldPrice: product.oldPrice,
      rating: product.rating,
      stock: product.stock ?? 0,
      image: getProductImage(product),
      color: product.color,
      description: product.description,
    });

    setMessage("");
    setError("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  async function onSubmit(values: ProductFormValues) {
    setMessage("");
    setError("");

    try {
      const response = await fetch(
        editingId !== null
          ? `/api/admin/products/${editingId}`
          : "/api/admin/products",
        {
          method: editingId !== null ? "PATCH" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(values),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to save product");
      }

      setMessage(result.message);
      resetForm();
      await fetchProducts();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    }
  }

  async function handleDelete(product: Product) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${product.name}"?`
    );

    if (!confirmed) return;

    setMessage("");
    setError("");

    try {
      const response = await fetch(
        `/api/admin/products/${product.id}`,
        {
          method: "DELETE",
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to delete product");
      }

      if (editingId === product.id) {
        resetForm();
      }

      setMessage(result.message);
      await fetchProducts();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    }
  }

  async function handleToggleActive(product: Product) {
    const currentlyActive = product.isActive !== false;

    setMessage("");
    setError("");

    try {
      const response = await fetch(`/api/admin/products/${product.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ isActive: !currentlyActive }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to update product status");
      }

      setMessage(result.message);
      await fetchProducts();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    }
  }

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

  const inputClass =
    "mt-2 w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-orange-500 focus:bg-white";

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="font-semibold uppercase tracking-wider text-orange-500">
              ShopEase Administration
            </p>
            <h1 className="mt-2 text-3xl font-extrabold text-gray-900">
              Product Management
            </h1>
            <p className="mt-2 text-gray-500">
              Add, edit, view, and delete store products.
            </p>
          </div>

          <Link
            href="/admin"
            className="w-fit rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-700 transition hover:border-orange-500 hover:text-orange-500"
          >
            ← Dashboard
          </Link>
        </div>

        {message && (
          <div className="mb-6 rounded-xl border border-green-200 bg-green-50 px-5 py-4 text-sm font-medium text-green-700">
            {message}
          </div>
        )}

        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-medium text-red-700">
            {error}
          </div>
        )}

        <section className="mb-10 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-gray-900">
              {editingId !== null ? "Edit Product" : "Add New Product"}
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Enter the product information below.
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <label className="text-sm font-semibold text-gray-700">
                  Product ID
                </label>
                <input
                  type="number"
                  min="1"
                  disabled={editingId !== null}
                  {...register("id", { valueAsNumber: true })}
                  className={`${inputClass} disabled:cursor-not-allowed disabled:bg-gray-100`}
                  placeholder="Enter product ID"
                />
                {errors.id && (
                  <p className="mt-1 text-xs font-medium text-red-600">
                    {errors.id.message}
                  </p>
                )}
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-700">
                  Product Name
                </label>
                <input
                  {...register("name")}
                  className={inputClass}
                  placeholder="Enter product name"
                />
                {errors.name && (
                  <p className="mt-1 text-xs font-medium text-red-600">
                    {errors.name.message}
                  </p>
                )}
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-700">
                  Category
                </label>
                <input
                  {...register("category")}
                  className={inputClass}
                  placeholder="Electronics, Fashion..."
                />
                {errors.category && (
                  <p className="mt-1 text-xs font-medium text-red-600">
                    {errors.category.message}
                  </p>
                )}
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-700">
                  Selling Price (₹)
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  {...register("price", { valueAsNumber: true })}
                  className={inputClass}
                  placeholder="1999"
                />
                {errors.price && (
                  <p className="mt-1 text-xs font-medium text-red-600">
                    {errors.price.message}
                  </p>
                )}
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-700">
                  Old Price (₹)
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  {...register("oldPrice", { valueAsNumber: true })}
                  className={inputClass}
                  placeholder="2999"
                />
                {errors.oldPrice && (
                  <p className="mt-1 text-xs font-medium text-red-600">
                    {errors.oldPrice.message}
                  </p>
                )}
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-700">
                  Rating (0–5)
                </label>
                <input
                  type="number"
                  min="0"
                  max="5"
                  step="0.1"
                  {...register("rating", { valueAsNumber: true })}
                  className={inputClass}
                />
                {errors.rating && (
                  <p className="mt-1 text-xs font-medium text-red-600">
                    {errors.rating.message}
                  </p>
                )}
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-700">
                  Stock Quantity
                </label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  {...register("stock", { valueAsNumber: true })}
                  className={inputClass}
                  placeholder="Enter available quantity"
                />
                {errors.stock && (
                  <p className="mt-1 text-xs font-medium text-red-600">
                    {errors.stock.message}
                  </p>
                )}
                <p className="mt-1 text-xs text-gray-400">
                  Enter 0 if the product is unavailable.
                </p>
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-700">
                  Product Image Path / URL
                </label>
                <input
                  {...register("image")}
                  className={inputClass}
                  placeholder="/images/products/headphones.jpg"
                />
                {errors.image && (
                  <p className="mt-1 text-xs font-medium text-red-600">
                    {errors.image.message}
                  </p>
                )}
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-700">
                  Background Color Class
                </label>
                <input
                  {...register("color")}
                  className={inputClass}
                  placeholder="bg-blue-50"
                />
                {errors.color && (
                  <p className="mt-1 text-xs font-medium text-red-600">
                    {errors.color.message}
                  </p>
                )}
              </div>

              <div className="sm:col-span-2 lg:col-span-1">
                <label className="text-sm font-semibold text-gray-700">
                  Description
                </label>
                <input
                  {...register("description")}
                  className={inputClass}
                  placeholder="Product description"
                />
                {errors.description && (
                  <p className="mt-1 text-xs font-medium text-red-600">
                    {errors.description.message}
                  </p>
                )}
              </div>
            </div>

            <div className="mt-7 flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={isSubmitting}
                className="rounded-xl bg-orange-500 px-7 py-3 font-semibold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting
                  ? "Saving..."
                  : editingId !== null
                    ? "Update Product"
                    : "Add Product"}
              </button>

              {editingId !== null && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-xl border border-gray-200 px-7 py-3 font-semibold text-gray-700 transition hover:bg-gray-100"
                >
                  Cancel Edit
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-3 border-b border-gray-100 p-6 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                All Products
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                {products.length} products available
              </p>
            </div>

            <button
              onClick={fetchProducts}
              className="w-fit rounded-lg border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
            >
              ↻ Refresh
            </button>
          </div>

          {loading ? (
            <div className="p-12 text-center text-gray-500">
              Loading products...
            </div>
          ) : products.length === 0 ? (
            <div className="p-12 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-orange-50 text-orange-500">
                <PackageIcon className="h-7 w-7" />
              </div>
              <h3 className="mt-4 font-bold text-gray-800">
                No products found
              </h3>
              <p className="mt-2 text-sm text-gray-500">
                Add your first product using the form above.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1000px] text-left">
                <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500">
                  <tr>
                    <th className="px-6 py-4">Product</th>
                    <th className="px-6 py-4">Category</th>
                    <th className="px-6 py-4">Price</th>
                    <th className="px-6 py-4">Rating</th>
                    <th className="px-6 py-4">Stock</th>
                    <th className="px-6 py-4">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {products.map((product) => {
                    const stock = product.stock ?? 0;
                    const stockStatus = getStockStatus(stock);

                    return (
                      <tr key={product._id} className="hover:bg-gray-50">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div
                              className={`h-12 w-12 overflow-hidden rounded-xl ${product.color}`}
                            >
                              <img
                                src={getProductImage(product)}
                                alt={product.name}
                                className="h-full w-full object-cover"
                              />
                            </div>

                            <div>
                              <p className="font-semibold text-gray-900">
                                {product.name}
                              </p>
                              <div className="mt-1 flex items-center gap-2">
                                <p className="text-xs text-gray-400">
                                  ID: {product.id}
                                </p>
                                <span
                                  className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                                    product.isActive !== false
                                      ? "bg-green-50 text-green-700"
                                      : "bg-gray-100 text-gray-600"
                                  }`}
                                >
                                  {product.isActive !== false
                                    ? "Active"
                                    : "Inactive"}
                                </span>
                              </div>
                            </div>
                          </div>
                        </td>

                        <td className="px-6 py-4 text-sm text-gray-600">
                          {product.category}
                        </td>

                        <td className="px-6 py-4">
                          <p className="font-bold text-gray-900">
                            ₹{product.price.toLocaleString("en-IN")}
                          </p>
                          <p className="text-xs text-gray-400 line-through">
                            ₹{product.oldPrice.toLocaleString("en-IN")}
                          </p>
                        </td>

                        <td className="px-6 py-4 text-sm text-yellow-600">
                          ★ {product.rating}
                        </td>

                        <td className="px-6 py-4">
                          <p className="font-semibold text-gray-900">
                            {stock} units
                          </p>
                          <span
                            className={`mt-1 inline-block rounded-full px-2.5 py-1 text-xs font-semibold ${stockStatus.className}`}
                          >
                            {stockStatus.label}
                          </span>
                        </td>

                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleEdit(product)}
                              className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-600 hover:bg-blue-100"
                            >
                              Edit
                            </button>

                            <button
                              onClick={() => handleToggleActive(product)}
                              className="rounded-lg bg-yellow-50 px-3 py-2 text-xs font-semibold text-yellow-700 hover:bg-yellow-100"
                            >
                              {product.isActive !== false
                                ? "Deactivate"
                                : "Activate"}
                            </button>

                            <button
                              onClick={() => handleDelete(product)}
                              className="rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-100"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
