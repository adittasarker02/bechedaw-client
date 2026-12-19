export const money = (n) => `৳${Number(n || 0).toLocaleString("en-BD")}`;
export const date = (d) =>
  d ? new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "-";
export const dateTime = (d) =>
  d ? new Date(d).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "-";
export const monthLabel = (ym) => {
  const [y, m] = ym.split("-");
  return new Date(y, m - 1).toLocaleString("en-GB", { month: "short" });
};

export const CONDITIONS = {
  new: "New",
  "like-new": "Like new",
  used: "Used",
  refurbished: "Refurbished",
};

export const STATUS_STYLE = {
  active: "badge-green", approved: "badge-green", paid: "badge-green", delivered: "badge-green", confirmed: "badge-blue",
  shipped: "badge-blue", pending: "badge-yellow", unpaid: "badge-yellow", requested: "badge-yellow",
  sold: "badge-gray", rejected: "badge-red", cancelled: "badge-red", failed: "badge-red", refunded: "badge-gray",
};
