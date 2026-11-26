"use client";

import { Eye } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { DEMO_EMAIL } from "@/lib/demo";

export function DemoBanner() {
  const { data } = authClient.useSession();
  if (data?.user.email !== DEMO_EMAIL) return null;

  return (
    <div className="flex items-center justify-center gap-2 border-b border-amber-200 bg-amber-50 px-4 py-2 text-xs text-amber-900">
      <Eye className="h-3.5 w-3.5" />
      حالت نمایشی: همه بخش‌ها قابل مشاهده است، اما ایجاد، ویرایش و حذف غیرفعال است.
    </div>
  );
}