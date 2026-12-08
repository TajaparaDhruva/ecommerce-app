
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import connectDB from "@/lib/db";
import Product from "@/models/Product";

async function checkAdmin() {
  const session = await getServerSession(authOptions);
  return session?.user?.role === "admin";
}

export async function GET() {
  try {
    if (!(await checkAdmin())) {
      return NextResponse.json(
        { message: "Admin access required" },
        { status: 403 }
      );
    }

    await connectDB();

    const products = await Product.find()
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({ products });
  } catch (error) {
    console.error("Admin products GET error:", error);

    return NextResponse.json(
      { message: "Failed to fetch products" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    if (!(await checkAdmin())) {
      return NextResponse.json(
        { message: "Admin access required" },
        { status: 403 }
      );
    }

    const body = await request.json();

    const {
      id,
      name,
      category,
      price,
      oldPrice,
      rating,
      stock,
      emoji,
      color,
      description,
    } = body;

    if (
      !Number.isInteger(Number(id)) ||
      Number(id) <= 0 ||
      !name?.trim() ||
      !category?.trim() ||
      !Number.isFinite(Number(price)) ||
      Number(price) < 0 ||
      !Number.isFinite(Number(oldPrice)) ||
      Number(oldPrice) < 0 ||
      !Number.isFinite(Number(rating)) ||
      Number(rating) < 0 ||
      Number(rating) > 5 ||
      stock === undefined ||
      stock === null ||
      stock === "" ||
      !Number.isInteger(Number(stock)) ||
      Number(stock) < 0 ||
      !emoji?.trim() ||
      !color?.trim() ||
      !description?.trim()
    ) {
      return NextResponse.json(
        { message: "Please provide valid product details" },
        { status: 400 }
      );
    }

    await connectDB();

    const existingProduct = await Product.findOne({
      id: Number(id),
    });

    if (existingProduct) {
      return NextResponse.json(
        { message: "A product with this ID already exists" },
        { status: 409 }
      );
    }

    const product = await Product.create({
      id: Number(id),
      name: name.trim(),
      category: category.trim(),
      price: Number(price),
      oldPrice: Number(oldPrice),
      rating: Number(rating),
      stock: Number(stock),
      emoji: emoji.trim(),
      color: color.trim(),
      description: description.trim(),
      isActive: typeof body.isActive === "boolean" ? body.isActive : true,
    });

    return NextResponse.json(
      { message: "Product created successfully", product },
      { status: 201 }
    );
  } catch (error) {
    console.error("Admin products POST error:", error);

    return NextResponse.json(
      { message: "Failed to create product" },
      { status: 500 }
    );
  }
}
