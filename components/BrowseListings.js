"use client";

import Backdrop from "./Backdrop";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { api } from "@/lib/api";
import { useDebounced, useFetch } from "@/lib/hooks";
import { CONDITIONS } from "@/lib/format";
import { ListingGrid } from "./ListingCard";
import { EmptyState, ErrorState, Pagination } from "./ui";

const SORTS = [
  ["newest", "Newest first"],
  ["price_asc", "Price: low to high"],
  ["price_desc", "Price: high to low"],
  ["popular", "Most viewed"],
];

// Filters live in the URL so a page can be shared and refreshed. All filtering happens in the API.
export default function BrowseListings({ fixedCategory, title, intro }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const get = (k, d = "") => params.get(k) ?? d;

  const [search, setSearch] = useState(get("search"));
  const [minPrice, setMin] = useState(get("minPrice"));
  const [maxPrice, setMax] = useState(get("maxPrice"));
  const [filtersOpen, setFiltersOpen] = useState(false);
  const debounced = useDebounced({ search, minPrice, maxPrice });

  const category = fixedCategory || get("category");
  const condition = get("condition");
  const location = get("location");
  const sort = get("sort", "newest");
  const page = Number(get("page", 1));

  const update = (changes) => {
    const next = new URLSearchParams(params.toString());
    Object.entries({ page: "", ...changes }).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    router.replace(`${pathname}?${next.toString()}`, { scroll: false });
  };

  useEffect(() => {
    const changes = {};
    if (debounced.search !== get("search")) changes.search = debounced.search;
    if (debounced.minPrice !== get("minPrice")) changes.minPrice = debounced.minPrice;
    if (debounced.maxPrice !== get("maxPrice")) changes.maxPrice = debounced.maxPrice;
    if (Object.keys(changes).length) update(changes);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced]);

  useEffect(() => { setSearch(get("search")); }, [params.get("search")]); // eslint-disable-line react-hooks/exhaustive-deps

  const categories = useFetch(() => api("/categories", { auth: false }), []);
  const locations = useFetch(() => api("/listings/locations", { auth: false }), []);
  const { data, meta, loading, error, reload } = useFetch(
    () => api("/listings", { auth: false, query: { search: get("search"), category, condition, location, minPrice: get("minPrice"), maxPrice: get("maxPrice"), sort, page, limit: 9 } }),
    [params.toString(), fixedCategory]
  );

  const selected = condition ? condition.split(",") : [];
  const toggleCondition = (c) => update({ condition: (selected.includes(c) ? selected.filter((x) => x !== c) : [...selected, c]).join(",") });
  const clear = () => { setSearch(""); setMin(""); setMax(""); router.replace(pathname, { scroll: false }); };
  const hasFilters = [get("search"), get("minPrice"), get("maxPrice"), condition, location, !fixedCategory && get("category")].some(Boolean);

  const filters = (
    <div className="space-y-6">
      {!fixedCategory && (
        <div>
          <label className="label" htmlFor="cat">Category</label>
          <select id="cat" className="input" value={get("category")} onChange={(e) => update({ category: e.target.value })}>
            <option value="">All categories</option>
            {categories.data?.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
          </select>
        </div>
      )}
      <div>
        <p className="label">Price (BDT)</p>
        <div className="flex items-center gap-2">
          <input className="input" type="number" min="0" placeholder="Min" value={minPrice} onChange={(e) => setMin(e.target.value)} aria-label="Minimum price" />
          <span>to</span>
          <input className="input" type="number" min="0" placeholder="Max" value={maxPrice} onChange={(e) => setMax(e.target.value)} aria-label="Maximum price" />
        </div>
      </div>
      <fieldset>
        <legend className="label">Condition</legend>
        <div className="space-y-2">
          {Object.entries(CONDITIONS).map(([value, label]) => (
            <label key={value} className="flex cursor-pointer items-center gap-2 text-sm">
              <input type="checkbox" className="size-4 accent-nil-900" checked={selected.includes(value)} onChange={() => toggleCondition(value)} /> {label}
            </label>
          ))}
        </div>
      </fieldset>
      <div>
        <label className="label" htmlFor="loc">Location</label>
        <select id="loc" className="input" value={location} onChange={(e) => update({ location: e.target.value })}>
          <option value="">Anywhere</option>
          {locations.data?.map((l) => <option key={l} value={l}>{l}</option>)}
        </select>
      </div>
      {hasFilters && <button className="btn btn-outline btn-sm w-full" onClick={clear}><X size={15} /> Clear all filters</button>}
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <Backdrop src="/bg/browse.webp" wash="rgba(244,246,249,0.35)" />
      <h1 className="text-4xl font-extrabold">{title || "Browse listings"}</h1>
      {intro && <p className="mt-2 max-w-2xl text-mute">{intro}</p>}

      <div className="mt-8 flex flex-wrap items-center gap-3">
        <div className="relative min-w-60 flex-1">
          <Search size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-mute" />
          <input className="input !pl-10" placeholder="Search by title or description" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search listings" />
        </div>
        <select className="input !w-auto" value={sort} onChange={(e) => update({ sort: e.target.value })} aria-label="Sort listings">
          {SORTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
        <button className="btn btn-outline lg:hidden" onClick={() => setFiltersOpen(!filtersOpen)}><SlidersHorizontal size={17} /> Filters</button>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[17rem_1fr]">
        <aside className={`${filtersOpen ? "block" : "hidden"} card h-fit p-5 lg:sticky lg:top-24 lg:block`}>{filters}</aside>
        <section aria-live="polite">
          {meta && !loading && <p className="mb-4 text-sm text-mute">{meta.total} {meta.total === 1 ? "listing" : "listings"} found</p>}
          {error ? <ErrorState message={error} onRetry={reload} /> : !loading && data.length === 0 ? (
            <EmptyState title="No listings match these filters" text="Try a wider price range or remove a filter." action={<button className="btn btn-primary btn-sm" onClick={clear}>Clear filters</button>} />
          ) : (
            <>
              <ListingGrid className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3" items={data || []} loading={loading} count={9} />
              <Pagination meta={meta} onPage={(p) => { update({ page: String(p) }); window.scrollTo({ top: 0, behavior: "smooth" }); }} />
            </>
          )}
        </section>
      </div>
    </div>
  );
}
