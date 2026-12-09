export type Product = {
  _id?: string;
  id: number;
  name: string;
  category: string;
  price: number;
  oldPrice: number;
  rating: number;
  image?: string;
  color: string;
  description: string;
  stock?: number;
  isActive?: boolean;
};

const defaultProductImages: Record<number, string> = {
  1: "/images/products/headphones.jpg",
  2: "/images/products/sneakers.jpg",
  3: "/images/products/smartwatch.jpg",
  4: "/images/products/backpack.jpg",
  5: "/images/products/tshirt.jpg",
  6: "/images/products/desklamp.jpg",
  7: "/images/products/football.jpg",
  8: "/images/products/sunglasses.jpg",
};

export function getProductImage(product: { id?: number; image?: string }) {
  if (product.image && product.image.trim()) {
    return product.image.trim();
  }

  if (product.id && defaultProductImages[product.id]) {
    return defaultProductImages[product.id];
  }

  return "/images/products/headphones.jpg";
}

export const products: Product[] = [
  {
    id: 1,
    name: "Wireless Headphones",
    category: "Electronics",
    price: 1999,
    oldPrice: 2999,
    rating: 4.8,
    image: "/images/products/headphones.jpg",
    color: "bg-blue-50",
    description: "Enjoy high-quality sound with comfortable wireless headphones.",
  },
  {
    id: 2,
    name: "Premium Sneakers",
    category: "Fashion",
    price: 2499,
    oldPrice: 3499,
    rating: 4.6,
    image: "/images/products/sneakers.jpg",
    color: "bg-orange-50",
    description: "Comfortable and stylish sneakers for everyday use.",
  },
  {
    id: 3,
    name: "Smart Watch",
    category: "Electronics",
    price: 1799,
    oldPrice: 2499,
    rating: 4.7,
    image: "/images/products/smartwatch.jpg",
    color: "bg-purple-50",
    description: "Track your daily activity with this stylish smart watch.",
  },
  {
    id: 4,
    name: "Travel Backpack",
    category: "Accessories",
    price: 1299,
    oldPrice: 1999,
    rating: 4.5,
    image: "/images/products/backpack.jpg",
    color: "bg-green-50",
    description: "A spacious backpack for travel, college, and daily use.",
  },
  {
    id: 5,
    name: "Classic T-Shirt",
    category: "Fashion",
    price: 599,
    oldPrice: 899,
    rating: 4.4,
    image: "/images/products/tshirt.jpg",
    color: "bg-pink-50",
    description: "A comfortable everyday T-shirt with a classic design.",
  },
  {
    id: 6,
    name: "Desk Lamp",
    category: "Home & Living",
    price: 899,
    oldPrice: 1299,
    rating: 4.5,
    image: "/images/products/desklamp.jpg",
    color: "bg-yellow-50",
    description: "A modern desk lamp for your workspace.",
  },
  {
    id: 7,
    name: "Sports Football",
    category: "Sports",
    price: 799,
    oldPrice: 1099,
    rating: 4.6,
    image: "/images/products/football.jpg",
    color: "bg-emerald-50",
    description: "A durable football for practice and recreational games.",
  },
  {
    id: 8,
    name: "Sunglasses",
    category: "Accessories",
    price: 999,
    oldPrice: 1499,
    rating: 4.3,
    image: "/images/products/sunglasses.jpg",
    color: "bg-gray-100",
    description: "Complete your look with these stylish sunglasses.",
  },
];
