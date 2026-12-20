import { Link } from "react-router-dom";

export function EmptyState() {
  return (
    <div className="rounded-xl bg-slate-100 p-6 text-center dark:bg-slate-800">
      <h2 className="text-lg font-semibold text-slate-900 dark:text-white">No recipes found</h2>
      <p className="mt-2 text-slate-600 dark:text-slate-300">
        Try another search, meal type, or tag.
      </p>
      <Link
        to="/"
        className="mt-4 inline-flex rounded-lg bg-emerald-700 px-4 py-2 font-semibold text-white hover:bg-emerald-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
      >
        Clear search
      </Link>
    </div>
  );
}
