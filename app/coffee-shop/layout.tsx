// app/coffee-shop/layout.tsx
import type { ReactNode } from "react";
import "../globals.css";
/* app/coffee-shop/layout.tsx */
export default function Layout({ children }: { children: React.ReactNode }) {
  return children; // no extra header/footer around this scene
}


