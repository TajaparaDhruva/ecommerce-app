
"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { getProductImage, Product } from "@/lib/data/products";
import { ReviewFormValues, reviewSchema } from "@/lib/validations";
import AddToCartButton from "@/components/AddToCartButton";
import WishlistButton from "@/components/WishlistButton";
import { ChatIcon } from "@/components/Icons";

type ProductWithStock = Product & {
  stock?: number;
};

type Review = {
  _id: string;
  productId: number;
  customerName: string;
  rating: number;
  comment: string;
  createdAt: string;
};

function ProductDetailsContent() {
  const params = useParams<{ id: string }>();
  const productId = params.id;
  const { data: session } = useSession();

  const [product, setProduct] = useState<ProductWithStock | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [relatedProducts, setRelatedProducts] = useState<ProductWithStock[]>([]);
  const [relatedLoading, setRelatedLoading] = useState(true);

  const [reviews, setReviews] = useState<Review[]>([]);
  const [averageRating, setAverageRating] = useState(0);
  const [totalReviews, setTotalReviews] = useState(0);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [canReview, setCanReview] = useState(false);
  const [eligibilityReason, setEligibilityReason] = useState("");

  const [reviewMessage, setReviewMessage] = useState("");
  const [reviewError, setReviewError] = useState("");

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors: reviewFormErrors, isSubmitting },
  } = useForm<ReviewFormValues>({
    resolver: zodResolver(reviewSchema),
    defaultValues: {
      rating: 5,
      comment: "",
    },
  });

  const rating = watch("rating");
  const commentValue = watch("comment") || "";

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`/api/products/${productId}`);
        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Product not found");
        }

        setProduct(data.product);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Something went wrong"
        );
      } finally {
        setLoading(false);
      }
    };

    if (productId) {
      fetchProduct();
    }
  }, [productId]);

  useEffect(() => {
    if (!product) return;

    const fetchRelatedProducts = async () => {
      try {
        setRelatedLoading(true);

        const response = await fetch("/api/products");
        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Unable to load related products.");
        }

        const related = (data.products as ProductWithStock[])
          .filter(
            (item) =>
              item.category === product.category &&
              String(item.id) !== String(product.id)
          )
          .slice(0, 4);

        setRelatedProducts(related);
      } catch {
        setRelatedProducts([]);
      } finally {
        setRelatedLoading(false);
      }
    };

    fetchRelatedProducts();
  }, [product]);

  const fetchReviews = useCallback(async () => {
    try {
      setReviewsLoading(true);
      setReviewError("");

      const response = await fetch(
        `/api/reviews?productId=${encodeURIComponent(productId)}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to fetch reviews.");
      }

      setReviews(data.reviews || []);
      setAverageRating(data.averageRating || 0);
      setTotalReviews(data.totalReviews || 0);
      setCanReview(Boolean(data.canReview));
      setEligibilityReason(data.eligibilityReason || "");
    } catch (err) {
      setReviewError(
        err instanceof Error ? err.message : "Unable to load reviews."
      );
    } finally {
      setReviewsLoading(false);
    }
  }, [productId]);

  useEffect(() => {
    if (productId) {
      fetchReviews();
    }
  }, [productId, fetchReviews]);

  const handleSubmitReview = async (values: ReviewFormValues) => {
    if (!product) return;

    try {
      setReviewMessage("");
      setReviewError("");

      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          productId: product.id,
          rating: values.rating,
          comment: values.comment,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to submit review.");
      }

      setReviewMessage("Your review was submitted successfully!");
      reset({ rating: 5, comment: "" });
      setProduct((previous) =>
        previous && typeof data.averageRating === "number"
          ? { ...previous, rating: data.averageRating }
          : previous
      );

      await fetchReviews();
    } catch (err) {
      setReviewError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    }
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <p className="text-lg font-semibold text-gray-600">
          Loading product details...
        </p>
      </main>
    );
  }

  if (error || !product) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4">
        <h1 className="text-3xl font-bold text-gray-900">
          Product Not Found
        </h1>

        <p className="text-gray-500">
          {error || "This product does not exist."}
        </p>

        <Link
          href="/products"
          className="rounded-xl bg-orange-500 px-6 py-3 font-semibold text-white hover:bg-orange-600"
        >
          Back to Products
        </Link>
      </main>
    );
  }

  const stock = Number(product.stock ?? 0);
  const isOutOfStock = stock <= 0;
  const isLowStock = stock > 0 && stock <= 5;

  return (
    <main className="min-h-screen bg-gray-50 px-6 py-12">
      <div className="mx-auto max-w-6xl">
        <Link
          href="/products"
          className="font-medium text-orange-500 hover:underline"
        >
          ← Back to Products
        </Link>

        <div className="mt-8 grid gap-12 rounded-3xl bg-white p-8 shadow-sm md:grid-cols-2">
          <div
            className={`h-[400px] overflow-hidden rounded-2xl ${product.color}`}
          >
            <img
              src={getProductImage(product)}
              alt={product.name}
              className="h-full w-full object-cover"
            />
          </div>

          <div className="flex flex-col justify-center">
            <p className="font-semibold uppercase text-orange-500">
              {product.category}
            </p>

            <h1 className="mt-4 text-4xl font-extrabold text-gray-900">
              {product.name}
            </h1>

            <p className="mt-4 text-yellow-500">
              ★ {averageRating > 0 ? averageRating.toFixed(1) : product.rating} / 5
              <span className="ml-2 text-sm text-gray-500">
                ({totalReviews} reviews)
              </span>
            </p>

            <div className="mt-6 flex items-center gap-4">
              <span className="text-3xl font-bold text-gray-900">
                ₹{product.price.toLocaleString("en-IN")}
              </span>

              <span className="text-xl text-gray-400 line-through">
                ₹{product.oldPrice.toLocaleString("en-IN")}
              </span>
            </div>

            <p className="mt-6 leading-7 text-gray-600">
              {product.description}
            </p>

            <div className="mt-6">
              {isOutOfStock ? (
                <div className="inline-flex items-center rounded-full bg-red-100 px-4 py-2 text-sm font-bold text-red-700">
                  Out of Stock
                </div>
              ) : isLowStock ? (
                <div className="inline-flex items-center rounded-full bg-yellow-100 px-4 py-2 text-sm font-bold text-yellow-800">
                  Only {stock} left in stock
                </div>
              ) : (
                <div className="inline-flex items-center rounded-full bg-green-100 px-4 py-2 text-sm font-bold text-green-700">
                  In Stock ({stock} available)
                </div>
              )}
            </div>

            <div className="mt-8 flex flex-wrap gap-4">
              {isOutOfStock ? (
                <button
                  type="button"
                  disabled
                  className="cursor-not-allowed rounded-xl bg-gray-300 px-6 py-3 font-bold text-gray-600"
                >
                  Out of Stock
                </button>
              ) : (
                <AddToCartButton product={product} />
              )}

              <WishlistButton product={product} />
            </div>
          </div>
        </div>

        <section className="mt-12">
          <div className="mb-8">
            <h2 className="text-3xl font-extrabold text-gray-900">
              Customer Reviews
            </h2>

            <p className="mt-2 text-gray-500">
              See what customers think about this product.
            </p>
          </div>

          <div className="grid gap-8 lg:grid-cols-3">
            <div className="h-fit rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
              <h3 className="text-xl font-bold text-gray-900">
                Write a Review
              </h3>

              {!session?.user ? (
                <div className="mt-6 space-y-4">
                  <p className="text-sm text-gray-600">
                    Please sign in to write a review for this product.
                  </p>
                  <Link
                    href="/login"
                    className="inline-block rounded-xl bg-orange-500 px-5 py-3 text-sm font-bold text-white transition hover:bg-orange-600"
                  >
                    Sign In
                  </Link>
                </div>
              ) : !canReview ? (
                <div className="mt-6 space-y-3">
                  {reviewMessage && (
                    <p className="rounded-xl bg-green-50 p-3 text-sm text-green-700">
                      {reviewMessage}
                    </p>
                  )}
                  <p className="rounded-xl bg-gray-50 p-4 text-sm text-gray-600">
                    {eligibilityReason ||
                      "Only verified purchasers who have received this product can review it."}
                  </p>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit(handleSubmitReview)}
                  noValidate
                  className="mt-6 space-y-5"
                >
                  <div>
                    <p className="text-sm font-semibold text-gray-700">
                      Reviewing as{" "}
                      <span className="text-gray-900">
                        {session.user.name || "Verified Customer"}
                      </span>
                    </p>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Your Rating
                    </label>

                    <div className="flex gap-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() =>
                            setValue("rating", star, { shouldValidate: true })
                          }
                          aria-label={`Rate ${star} out of 5`}
                          className={`text-3xl transition hover:scale-110 ${
                            star <= rating ? "text-yellow-400" : "text-gray-300"
                          }`}
                        >
                          ★
                        </button>
                      ))}
                    </div>

                    <p className="mt-1 text-sm text-gray-500">
                      {rating} out of 5 stars
                    </p>
                    {reviewFormErrors.rating && (
                      <p className="mt-1 text-xs font-medium text-red-600">
                        {reviewFormErrors.rating.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Your Review
                    </label>

                    <textarea
                      {...register("comment")}
                      placeholder="Write your experience with this product..."
                      rows={5}
                      maxLength={1000}
                      className="w-full resize-none rounded-xl border border-gray-200 px-4 py-3 text-gray-900 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                    />

                    <div className="mt-1 flex items-center justify-between">
                      {reviewFormErrors.comment ? (
                        <p className="text-xs font-medium text-red-600">
                          {reviewFormErrors.comment.message}
                        </p>
                      ) : (
                        <span />
                      )}
                      <p className="text-xs text-gray-400">
                        {commentValue.length}/1000
                      </p>
                    </div>
                  </div>

                  {reviewMessage && (
                    <p className="rounded-xl bg-green-50 p-3 text-sm text-green-700">
                      {reviewMessage}
                    </p>
                  )}

                  {reviewError && (
                    <p className="rounded-xl bg-red-50 p-3 text-sm text-red-600">
                      {reviewError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full rounded-xl bg-orange-500 px-5 py-3 font-bold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {isSubmitting ? "Submitting..." : "Submit Review"}
                  </button>
                </form>
              )}
            </div>

            <div className="lg:col-span-2">
              <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">
                      Customer Feedback
                    </h3>

                    <p className="mt-1 text-sm text-gray-500">
                      {totalReviews} customer reviews
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-3xl font-extrabold text-gray-900">
                      {averageRating.toFixed(1)}
                      <span className="text-lg text-gray-400">/5</span>
                    </p>

                    <p className="text-yellow-400">
                      {"★".repeat(Math.round(averageRating))}
                      {"☆".repeat(5 - Math.round(averageRating))}
                    </p>
                  </div>
                </div>

                <div className="mt-6 border-t border-gray-100 pt-6">
                  {reviewsLoading ? (
                    <p className="py-8 text-center text-gray-500">
                      Loading reviews...
                    </p>
                  ) : reviews.length === 0 ? (
                    <div className="py-12 text-center">
                      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-orange-50 text-orange-500">
                        <ChatIcon className="h-7 w-7" />
                      </div>

                      <h4 className="mt-4 text-lg font-bold text-gray-900">
                        No Reviews Yet
                      </h4>

                      <p className="mt-2 text-sm text-gray-500">
                        Be the first customer to review this product.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-6">
                      {reviews.map((review) => (
                        <article
                          key={review._id}
                          className="border-b border-gray-100 pb-6 last:border-0 last:pb-0"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                              <h4 className="font-bold text-gray-900">
                                {review.customerName}
                              </h4>

                              <p className="mt-1 text-xs text-gray-400">
                                {new Date(review.createdAt).toLocaleDateString(
                                  "en-IN",
                                  {
                                    day: "numeric",
                                    month: "long",
                                    year: "numeric",
                                  }
                                )}
                              </p>
                            </div>

                            <span className="text-lg text-yellow-400">
                              {"★".repeat(review.rating)}
                              {"☆".repeat(5 - review.rating)}
                            </span>
                          </div>

                          <p className="mt-4 leading-7 text-gray-600">
                            {review.comment}
                          </p>
                        </article>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="mt-16">
          <div className="mb-8">
            <p className="font-semibold uppercase tracking-wider text-orange-500">
              Keep Exploring
            </p>

            <h2 className="mt-2 text-3xl font-extrabold text-gray-900">
              You May Also Like
            </h2>

            <p className="mt-2 text-gray-500">
              More products from the {product.category} category.
            </p>
          </div>

          {relatedLoading ? (
            <div className="rounded-2xl bg-white p-8 text-center shadow-sm">
              <p className="text-gray-500">
                Finding products you may like...
              </p>
            </div>
          ) : relatedProducts.length === 0 ? (
            <div className="rounded-2xl bg-white p-8 text-center shadow-sm">
              <p className="text-gray-500">
                No related products available in this category yet.
              </p>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {relatedProducts.map((relatedProduct) => (
                <div
                  key={relatedProduct._id || relatedProduct.id}
                  className="overflow-hidden rounded-2xl bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                >
                  <div
                    className={`h-48 overflow-hidden ${relatedProduct.color}`}
                  >
                    <img
                      src={getProductImage(relatedProduct)}
                      alt={relatedProduct.name}
                      className="h-full w-full object-cover"
                    />
                  </div>

                  <div className="p-5">
                    <p className="text-sm font-semibold text-orange-500">
                      {relatedProduct.category}
                    </p>

                    <h3 className="mt-2 text-lg font-bold text-gray-900">
                      {relatedProduct.name}
                    </h3>

                    <p className="mt-2 text-yellow-500">
                      ★ {relatedProduct.rating} / 5
                    </p>

                    <p className="mt-3 text-xl font-bold text-gray-900">
                      ₹{relatedProduct.price.toLocaleString("en-IN")}
                    </p>

                    {Number(relatedProduct.stock ?? 0) <= 0 ? (
                      <p className="mt-3 font-semibold text-red-600">
                        Out of Stock
                      </p>
                    ) : (
                      <p className="mt-3 text-sm font-semibold text-green-600">
                        {relatedProduct.stock} available
                      </p>
                    )}

                    <Link
                      href={`/products/${relatedProduct.id}`}
                      className="mt-4 block rounded-xl bg-orange-500 px-4 py-3 text-center font-semibold text-white transition hover:bg-orange-600"
                    >
                      View Product
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

export default function ProductDetails() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center">
          <p className="text-lg font-semibold text-gray-600">
            Loading product details...
          </p>
        </main>
      }
    >
      <ProductDetailsContent />
    </Suspense>
  );
}
