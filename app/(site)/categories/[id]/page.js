"use client";

import { Suspense } from "react";
import { useParams } from "next/navigation";
import { api } from "@/lib/api";
import { useFetch } from "@/lib/hooks";
import BrowseListings from "@/components/BrowseListings";

export default function CategoryPage() {
  const { id } = useParams();
  const { data } = useFetch(() => api("/categories", { auth: false }), []);
  const category = data?.find((c) => c._id === id);
  return (
    <Suspense>
      <BrowseListings fixedCategory={id} title={category?.name || "Category"} intro={category?.description} />
    </Suspense>
  );
}
