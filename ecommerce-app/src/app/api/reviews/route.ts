import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import connectDB from "@/lib/db";
import Review from "@/models/Review";
import Product from "@/models/Product";
import Order from "@/models/Order";
import { reviewSchema } from "@/lib/validations";

async function recalculateProductRating(productId: number) {
  const stats = await Review.aggregate([
    { $match: { productId } },
    {
      $group: {
        _id: null,
        averageRating: { $avg: "$rating" },
        totalReviews: { $sum: 1 },
      },
    },
  ]);

  const averageRating =
    stats.length > 0 ? Number(stats[0].averageRating.toFixed(1)) : 0;

  await Product.updateOne(
    { id: productId },
    { $set: { rating: averageRating } }
  );

  return averageRating;
}

export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const productId = Number(
      request.nextUrl.searchParams.get("productId")
    );

    if (!Number.isInteger(productId) || productId <= 0) {
      return NextResponse.json(
        { message: "Valid product ID is required." },
        { status: 400 }
      );
    }

    const [reviews, product, session] = await Promise.all([
      Review.find({ productId }).sort({ createdAt: -1 }).lean(),
      Product.findOne({ id: productId }).select("_id").lean(),
      getServerSession(authOptions),
    ]);

    const totalReviews = reviews.length;

    const averageRating =
      totalReviews === 0
        ? 0
        : Number(
            (
              reviews.reduce((total, review) => total + review.rating, 0) /
              totalReviews
            ).toFixed(1)
          );

    let canReview = false;
    let eligibilityReason = "Please sign in to write a review.";

    if (session?.user?.id && product) {
      const existingReview = await Review.findOne({
        productId,
        user: session.user.id,
      }).lean();

      if (existingReview) {
        eligibilityReason = "You have already reviewed this product.";
      } else {
        const deliveredOrder = await Order.findOne({
          user: session.user.id,
          orderStatus: "Delivered",
          "items.product": product._id,
        }).lean();

        if (deliveredOrder) {
          canReview = true;
          eligibilityReason = "";
        } else {
          eligibilityReason =
            "Only customers who have purchased and received this product can write a review.";
        }
      }
    }

    return NextResponse.json(
      {
        reviews,
        totalReviews,
        averageRating,
        canReview,
        eligibilityReason,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Get reviews error:", error);

    return NextResponse.json(
      { message: "Unable to fetch reviews." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { message: "Please sign in to submit a review." },
        { status: 401 }
      );
    }

    await connectDB();

    const body = await request.json();

    const productId = Number(body.productId);
    const parsed = reviewSchema.safeParse({
      rating: Number(body.rating),
      comment: body.comment,
    });

    const customerName =
      session.user.name?.trim() ||
      (typeof body.customerName === "string"
        ? body.customerName.trim()
        : "Customer");

    if (
      !Number.isInteger(productId) ||
      productId <= 0 ||
      !parsed.success
    ) {
      return NextResponse.json(
        {
          message:
            parsed.error?.issues[0]?.message ||
            "Please provide a valid rating (1-5) and comment (3-1000 characters).",
        },
        { status: 400 }
      );
    }

    const { rating, comment } = parsed.data;

    const product = await Product.findOne({
      id: productId,
      isActive: { $ne: false },
    });

    if (!product) {
      return NextResponse.json(
        { message: "Product not found." },
        { status: 404 }
      );
    }

    const deliveredOrder = await Order.findOne({
      user: session.user.id,
      orderStatus: "Delivered",
      "items.product": product._id,
    }).lean();

    if (!deliveredOrder) {
      return NextResponse.json(
        {
          message:
            "Only verified purchasers with a delivered order can review this product.",
        },
        { status: 403 }
      );
    }

    const existingReview = await Review.findOne({
      productId,
      user: session.user.id,
    }).lean();

    if (existingReview) {
      return NextResponse.json(
        { message: "You have already submitted a review for this product." },
        { status: 409 }
      );
    }

    const review = await Review.create({
      productId,
      user: session.user.id,
      customerName,
      rating,
      comment,
    });

    const averageRating = await recalculateProductRating(productId);

    return NextResponse.json(
      {
        message: "Review submitted successfully.",
        review,
        averageRating,
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      return NextResponse.json(
        { message: "You have already submitted a review for this product." },
        { status: 409 }
      );
    }

    console.error("Create review error:", error);

    return NextResponse.json(
      { message: "Unable to submit review." },
      { status: 500 }
    );
  }
}
