import Link from "next/link";
import { getCategories } from "@/lib/catalog";
import { env } from "@/lib/env";
import { getUser, isAdmin } from "@/lib/auth";
import { CartLink } from "./cart-link";

export async function Header() {
  const [categories, user] = await Promise.all([getCategories(), getUser()]);
  const admin = user ? await isAdmin() : false;
  return (
    <header className="sticky top-0 z-30 border-b border-stone-200 bg-cream/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
        <Link href="/" className="font-serif text-xl font-semibold tracking-wide text-brand-700 sm:text-2xl">
          {env.storeName()}
        </Link>
        <form action="/search" className="ml-auto hidden flex-1 sm:block sm:max-w-sm">
          <input name="q" type="search" placeholder="Search sarees, jewellery..." aria-label="Search products" className="input rounded-full" />
        </form>
        <nav className="ml-auto flex items-center gap-4 text-sm sm:ml-0">
          {admin && (
            <Link href="/admin" className="font-medium text-brand-700 hover:underline">
              Admin
            </Link>
          )}
          <Link href={user ? "/account" : "/login"} className="hover:text-brand-700">
            {user ? "My orders" : "Log in"}
          </Link>
          <CartLink />
        </nav>
      </div>
      <form action="/search" className="px-4 pb-2 sm:hidden">
        <input name="q" type="search" placeholder="Search products" aria-label="Search products" className="input rounded-full" />
      </form>
      <nav className="mx-auto flex max-w-6xl gap-5 overflow-x-auto px-4 pb-2 text-sm whitespace-nowrap text-muted">
        {categories.map((c) => (
          <Link key={c.id} href={`/category/${c.slug}`} className="hover:text-brand-700">
            {c.name}
          </Link>
        ))}
      </nav>
    </header>
  );
}
