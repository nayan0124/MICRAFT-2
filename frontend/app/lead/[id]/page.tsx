"use client";

import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";

export default function LeadDetailPage() {
  const params = useParams();
  const router = useRouter();

  useEffect(() => {
    if (params?.id) {
      router.replace(`/company/${params.id}`);
    } else {
      router.replace("/database");
    }
  }, [params?.id, router]);

  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="w-8 h-8 rounded-full border-2 border-cyan-500 border-t-transparent animate-spin" />
    </div>
  );
}
