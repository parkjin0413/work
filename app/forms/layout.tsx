import type { ReactNode } from "react";
import { PageShell } from "@/components/layout/PageShell";

export default function FormsLayout({ children }: { children: ReactNode }) {
  return <PageShell>{children}</PageShell>;
}
