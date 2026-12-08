"use client";

import { useEffect, useRef } from "react";
import { SessionProvider, useSession } from "next-auth/react";
import { useCartStore } from "@/store/cartStore";

function CartSyncHandler() {
  const { data: session, status } = useSession();
  const syncCart = useCartStore((state) => state.syncCart);
  const lastSyncedUserId = useRef<string | null>(null);

  useEffect(() => {
    if (status === "authenticated" && session?.user?.id) {
      if (lastSyncedUserId.current !== session.user.id) {
        lastSyncedUserId.current = session.user.id;
        syncCart().catch((error) => {
          console.error("Cart sync error:", error);
        });
      }
    } else if (status === "unauthenticated") {
      lastSyncedUserId.current = null;
    }
  }, [status, session?.user?.id, syncCart]);

  return null;
}

export default function Providers({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SessionProvider>
      <CartSyncHandler />
      {children}
    </SessionProvider>
  );
}
