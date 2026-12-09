import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import connectDB from "@/lib/db";
import Product from "@/models/Product";

export async function GET() {
  try {
    await connectDB();

    const products = await Product.find({
      isActive: { $ne: false },
    }).sort({
      createdAt: -1,
    });

    return NextResponse.json({
      success: true,
      count: products.length,
      products,
    });
  } catch (error) {
    console.error("Get products error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch products",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user || session.user.role !== "admin") {
      return NextResponse.json(
        {
          success: false,
          message: "Admin access required",
        },
        { status: 403 }
      );
    }

    await connectDB();

    const body = await request.json();

    const {
      id,
      name,
      category,
      price,
      oldPrice,
      rating,
      stock = 0,
      image = "/images/products/headphones.jpg",
      color,
      description,
    } = body;

    if (
      !Number.isInteger(id) ||
      !name ||
      !category ||
      price === undefined ||
      oldPrice === undefined ||
      !description
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Please provide all required product fields",
        },
        { status: 400 }
      );
    }

    const existingProduct = await Product.findOne({ id });

    if (existingProduct) {
      return NextResponse.json(
        {
          success: false,
          message: "Product ID already exists",
        },
        { status: 409 }
      );
    }

    const product = await Product.create({
      id,
      name,
      category,
      price,
      oldPrice,
      rating,
      stock,
      image,
      color,
      description,
      isActive: true,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Product created successfully",
        product,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create product error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to create product",
      },
      { status: 500 }
    );
  }
}
