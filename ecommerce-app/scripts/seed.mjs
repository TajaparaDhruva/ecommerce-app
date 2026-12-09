import fs from "node:fs";
import path from "node:path";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

function loadEnv() {
  const envPath = path.join(process.cwd(), ".env.local");

  if (!fs.existsSync(envPath)) {
    return;
  }

  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);

  for (const line of lines) {
    const trimmed = line.trim();

    if (!trimmed || trimmed.startsWith("#")) {
      continue;
    }

    const separatorIndex = trimmed.indexOf("=");

    if (separatorIndex === -1) {
      continue;
    }

    const key = trimmed.slice(0, separatorIndex).trim();
    let value = trimmed.slice(separatorIndex + 1).trim();

    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

loadEnv();

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error("Error: MONGODB_URI is missing in .env.local");
  process.exit(1);
}

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, required: true },
    role: { type: String, enum: ["customer", "admin"], default: "customer" },
  },
  { timestamps: true }
);

const productSchema = new mongoose.Schema(
  {
    id: { type: Number, required: true, unique: true },
    name: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    oldPrice: { type: Number, required: true, min: 0 },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    stock: { type: Number, required: true, default: 0, min: 0 },
    image: { type: String, default: "/images/products/headphones.jpg" },
    color: { type: String, default: "bg-gray-100" },
    description: { type: String, required: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const User = mongoose.models.User || mongoose.model("User", userSchema);
const Product =
  mongoose.models.Product || mongoose.model("Product", productSchema);

const sampleProducts = [
  {
    id: 1,
    name: "Wireless Headphones",
    category: "Electronics",
    price: 1999,
    oldPrice: 2999,
    rating: 4.8,
    stock: 15,
    image: "/images/products/headphones.jpg",
    color: "bg-blue-50",
    description: "Enjoy high-quality sound with comfortable wireless headphones.",
    isActive: true,
  },
  {
    id: 2,
    name: "Premium Sneakers",
    category: "Fashion",
    price: 2499,
    oldPrice: 3499,
    rating: 4.6,
    stock: 12,
    image: "/images/products/sneakers.jpg",
    color: "bg-orange-50",
    description: "Comfortable and stylish sneakers for everyday use.",
    isActive: true,
  },
  {
    id: 3,
    name: "Smart Watch",
    category: "Electronics",
    price: 1799,
    oldPrice: 2499,
    rating: 4.7,
    stock: 4,
    image: "/images/products/smartwatch.jpg",
    color: "bg-purple-50",
    description: "Track your daily activity with this stylish smart watch.",
    isActive: true,
  },
  {
    id: 4,
    name: "Travel Backpack",
    category: "Accessories",
    price: 1299,
    oldPrice: 1999,
    rating: 4.5,
    stock: 10,
    image: "/images/products/backpack.jpg",
    color: "bg-green-50",
    description: "A spacious backpack for travel, college, and daily use.",
    isActive: true,
  },
  {
    id: 5,
    name: "Classic T-Shirt",
    category: "Fashion",
    price: 599,
    oldPrice: 899,
    rating: 4.4,
    stock: 20,
    image: "/images/products/tshirt.jpg",
    color: "bg-pink-50",
    description: "A comfortable everyday T-shirt with a classic design.",
    isActive: true,
  },
  {
    id: 6,
    name: "Desk Lamp",
    category: "Home & Living",
    price: 899,
    oldPrice: 1299,
    rating: 4.5,
    stock: 5,
    image: "/images/products/desklamp.jpg",
    color: "bg-yellow-50",
    description: "A modern desk lamp for your workspace.",
    isActive: true,
  },
  {
    id: 7,
    name: "Sports Football",
    category: "Sports",
    price: 799,
    oldPrice: 1099,
    rating: 4.6,
    stock: 8,
    image: "/images/products/football.jpg",
    color: "bg-emerald-50",
    description: "A durable football for practice and recreational games.",
    isActive: true,
  },
  {
    id: 8,
    name: "Sunglasses",
    category: "Accessories",
    price: 999,
    oldPrice: 1499,
    rating: 4.3,
    stock: 3,
    image: "/images/products/sunglasses.jpg",
    color: "bg-gray-100",
    description: "Complete your look with these stylish sunglasses.",
    isActive: true,
  },
];

async function seed() {
  try {
    await mongoose.connect(MONGODB_URI);

    for (const item of sampleProducts) {
      const { image, ...rest } = item;
      await Product.updateOne(
        { id: item.id },
        { $setOnInsert: rest, $set: { image } },
        { upsert: true }
      );
    }

    const adminPassword = await bcrypt.hash("Admin@1234", 12);
    await User.updateOne(
      { email: "admin@shopease.com" },
      {
        $setOnInsert: {
          name: "ShopEase Admin",
          email: "admin@shopease.com",
          password: adminPassword,
          role: "admin",
        },
      },
      { upsert: true }
    );

    const customerPassword = await bcrypt.hash("Customer@1234", 12);
    await User.updateOne(
      { email: "customer@shopease.com" },
      {
        $setOnInsert: {
          name: "Test Customer",
          email: "customer@shopease.com",
          password: customerPassword,
          role: "customer",
        },
      },
      { upsert: true }
    );

    console.log("Seed completed successfully.");
    console.log("Admin account: admin@shopease.com / Admin@1234");
    console.log("Customer account: customer@shopease.com / Customer@1234");
  } catch (error) {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seed();
