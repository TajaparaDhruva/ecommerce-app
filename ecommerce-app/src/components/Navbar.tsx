"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import LogoutButton from "@/components/LogoutButton";
import { CartIcon, HeartIcon } from "@/components/Icons";

export default function Navbar() {
  const { data: session, status } = useSession();

  return (
    <nav className="border-b border-gray-100 bg-white">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-5">
        <Link href="/" className="text-2xl font-extrabold tracking-tight">
          Shop<span className="text-orange-500">Ease.</span>
        </Link>

        <div className="hidden items-center gap-8 text-sm font-medium md:flex">
          <Link href="/" className="text-orange-500">
            Home
          </Link>
          <Link href="/#categories" className="hover:text-orange-500">
            Categories
          </Link>
          <Link href="/products" className="hover:text-orange-500">
            Products
          </Link>
          <Link href="/#footer" className="hover:text-orange-500">
            Contact
          </Link>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/wishlist"
            className="inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm hover:bg-gray-50"
          >
            <HeartIcon className="h-4 w-4 text-gray-700" />
            <span>Wishlist</span>
          </Link>

          <Link
            href="/cart"
            className="inline-flex items-center gap-2 rounded-full bg-orange-500 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-600"
          >
            <CartIcon className="h-4 w-4" />
            <span>Cart</span>
          </Link>

          {status === "loading" ? (
            <span className="px-3 py-2 text-sm text-gray-400">
              Loading...
            </span>
          ) : session?.user ? (
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-sm font-semibold text-gray-700">
                Hi, {session.user.name || "User"}
              </span>

              {session.user.role === "admin" && (
                <Link
                  href="/admin"
                  className="rounded-full border border-orange-500 px-4 py-2 text-sm font-semibold text-orange-500 hover:bg-orange-50"
                >
                  Admin
                </Link>
              )}

              <LogoutButton />
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className="rounded-full border px-4 py-2 text-sm font-semibold hover:bg-gray-50"
              >
                Login
              </Link>

              <Link
                href="/register"
                className="rounded-full bg-gray-900 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-500"
              >
                Register
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
