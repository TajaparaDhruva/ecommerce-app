import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import connectDB from "@/lib/db";
import Product from "@/models/Product";
import { productSchema } from "@/lib/validations";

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

    const parsed = productSchema.safeParse({
      id: Number(body.id),
      name: body.name,
      category: body.category,
      price: Number(body.price),
      oldPrice: Number(body.oldPrice),
      rating: Number(body.rating),
      stock: Number(body.stock),
      image: body.image,
      color: body.color,
      description: body.description,
    });

    if (!parsed.success) {
      return NextResponse.json(
        {
          message:
            parsed.error.issues[0]?.message ||
            "Please provide valid product details",
        },
        { status: 400 }
      );
    }

    await connectDB();

    const existingProduct = await Product.findOne({
      id: parsed.data.id,
    });

    if (existingProduct) {
      return NextResponse.json(
        { message: "A product with this ID already exists" },
        { status: 409 }
      );
    }

    const product = await Product.create({
      ...parsed.data,
      image: parsed.data.image || "",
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
