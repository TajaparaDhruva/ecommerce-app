"use client";

import { signOut } from "next-auth/react";
import { useCartStore } from "@/store/cartStore";

export default function LogoutButton() {
  const resetLocalCart = useCartStore((state) => state.resetLocalCart);

  const handleLogout = () => {
    resetLocalCart();
    signOut({ callbackUrl: "/" });
  };

  return (
    <button
      onClick={handleLogout}
      className="rounded-lg bg-red-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-600"
    >
      Logout
    </button>
  );
}
