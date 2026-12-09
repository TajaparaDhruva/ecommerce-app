import Link from "next/link";
import { BanknoteIcon, TruckIcon } from "@/components/Icons";

type OrderSuccessPageProps = {
  searchParams: Promise<{
    orderNumber?: string;
  }>;
};

export default async function OrderSuccessPage({
  searchParams,
}: OrderSuccessPageProps) {
  const { orderNumber } = await searchParams;

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f8f9fc] px-4 py-12">
      <div className="w-full max-w-xl rounded-3xl border border-gray-100 bg-white p-8 text-center shadow-lg sm:p-12">
        <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-green-100">
          <span className="text-5xl text-green-600">✓</span>
        </div>

        <h1 className="mt-7 text-3xl font-extrabold text-gray-900">
          Order Placed Successfully!
        </h1>

        <p className="mt-3 leading-7 text-gray-500">
          Thank you for shopping with us. Your order has been received and is
          being processed.
        </p>

        {orderNumber && (
          <div className="mt-8 rounded-2xl border border-dashed border-orange-300 bg-orange-50 p-5">
            <p className="text-sm font-medium text-gray-600">
              Your Order Number
            </p>

            <p className="mt-2 break-all text-xl font-extrabold text-orange-600">
              {orderNumber}
            </p>
          </div>
        )}

        <div className="mt-7 rounded-2xl bg-gray-50 p-5 text-left">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-100 text-green-700">
              <BanknoteIcon className="h-5 w-5" />
            </div>
            <div>
              <p className="font-bold text-gray-900">
                Cash on Delivery
              </p>
              <p className="mt-1 text-sm text-gray-500">
                Pay when your order arrives at your doorstep.
              </p>
            </div>
          </div>

          <div className="my-5 border-t border-gray-200" />

          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-100 text-orange-600">
              <TruckIcon className="h-5 w-5" />
            </div>
            <div>
              <p className="font-bold text-gray-900">
                Order Processing
              </p>
              <p className="mt-1 text-sm text-gray-500">
                We will prepare your order for delivery.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          <Link
            href="/orders"
            className="rounded-xl border border-orange-300 px-5 py-4 font-bold text-orange-600 transition hover:bg-orange-50"
          >
            View My Orders
          </Link>

          <Link
            href="/products"
            className="rounded-xl bg-orange-500 px-5 py-4 font-bold text-white transition hover:bg-orange-600"
          >
            Continue Shopping
          </Link>

          <Link
            href="/"
            className="rounded-xl border border-gray-300 px-5 py-4 font-bold text-gray-700 transition hover:bg-gray-50 sm:col-span-2"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </main>
  );
}
