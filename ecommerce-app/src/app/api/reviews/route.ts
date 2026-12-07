
import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Review from "@/models/Review";
import Product from "@/models/Product";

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

    const reviews = await Review.find({ productId })
      .sort({ createdAt: -1 })
      .lean();

    const totalReviews = reviews.length;

    const averageRating =
      totalReviews === 0
        ? 0
        : reviews.reduce((total, review) => total + review.rating, 0) /
          totalReviews;

    return NextResponse.json(
      {
        reviews,
        totalReviews,
        averageRating: Number(averageRating.toFixed(1)),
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
    await connectDB();

    const body = await request.json();

    const productId = Number(body.productId);
    const customerName =
      typeof body.customerName === "string"
        ? body.customerName.trim()
        : "";
    const comment =
      typeof body.comment === "string"
        ? body.comment.trim()
        : "";
    const rating = Number(body.rating);

    if (
      !Number.isInteger(productId) ||
      productId <= 0 ||
      !customerName ||
      customerName.length > 80 ||
      !Number.isInteger(rating) ||
      rating < 1 ||
      rating > 5 ||
      !comment ||
      comment.length > 1000
    ) {
      return NextResponse.json(
        { message: "Please provide valid review details." },
        { status: 400 }
      );
    }

    const product = await Product.findOne({ id: productId });

    if (!product) {
      return NextResponse.json(
        { message: "Product not found." },
        { status: 404 }
      );
    }

    const review = await Review.create({
      productId,
      customerName,
      rating,
      comment,
    });

    return NextResponse.json(
      {
        message: "Review submitted successfully.",
        review,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create review error:", error);

    return NextResponse.json(
      { message: "Unable to submit review." },
      { status: 500 }
    );
  }
}
