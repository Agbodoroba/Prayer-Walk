import type { ReactNode } from "react";
import { BottomNav } from "@/components/bottom-nav";

export default function TabsLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <main className="flex flex-1 flex-col">{children}</main>
      <BottomNav />
    </>
  );
}
