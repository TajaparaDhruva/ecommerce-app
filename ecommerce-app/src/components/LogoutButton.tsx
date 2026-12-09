"use client";

import { signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useCartStore } from "@/store/cartStore";

export default function LogoutButton() {
  const router = useRouter();
  const resetLocalCart = useCartStore((state) => state.resetLocalCart);

  const handleLogout = async () => {
    resetLocalCart();
    await signOut({ redirect: false });
    router.push("/");
    router.refresh();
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
