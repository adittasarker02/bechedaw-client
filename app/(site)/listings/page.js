import { Suspense } from "react";
import BrowseListings from "@/components/BrowseListings";

export const metadata = { title: "Browse Listings" };

export default function ListingsPage() {
  return (
    <Suspense>
      <BrowseListings />
    </Suspense>
  );
}
