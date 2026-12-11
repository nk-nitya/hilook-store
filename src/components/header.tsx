import Link from "next/link";
import { getUser, isAdmin } from "@/lib/auth";
import { getCategories, withCovers } from "@/lib/catalog";
import { buildCategoryTree } from "@/lib/category-tree";
import { env } from "@/lib/env";
import { formatINR } from "@/lib/format";
import { AccountMenu } from "./header/account-menu";
import { CartIcon, WishlistIcon } from "./header/badges";
import { CategoriesMenu } from "./header/categories-menu";
import { HomeLink } from "./header/home-link";
import { MobileMenu } from "./header/mobile-menu";
import { SearchBox } from "./header/search-box";
import { LogoInline } from "./logo";

export async function Header() {
  const [categories, user] = await Promise.all([getCategories(), getUser()]);
  const admin = user ? await isAdmin() : false;
  const tree = buildCategoryTree(await withCovers(categories));
  const account = user ? { email: user.email ?? "", admin } : null;
  const notes = [
    `Free shipping on orders above ${formatINR(env.freeShippingAbovePaise())}`,
    env.codEnabled() ? "Cash on delivery available" : "Secure UPI and card payments",
    "Handpicked from Indian artisans",
  ];

  return (
    <header className="sticky top-0 z-40 bg-cream/95 backdrop-blur supports-[backdrop-filter]:bg-cream/85">
      <div className="bg-brand-800 text-cream">
        <p className="no-scrollbar mx-auto flex max-w-7xl justify-center gap-6 overflow-x-auto px-4 py-1.5 text-[11px] font-medium tracking-wide whitespace-nowrap sm:text-xs">
          {notes.map((n, i) => (
            <span key={n} className={i > 0 ? "hidden md:inline" : ""}>{n}</span>
          ))}
        </p>
      </div>

      <div className="relative border-b border-stone-200">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-2.5 lg:gap-6">
          <MobileMenu tree={tree} account={account} />
          <HomeLink className="shrink-0 text-brand-600" aria-label="Hi-Look home">
            <LogoInline />
          </HomeLink>

          <nav aria-label="Main" className="hidden items-center gap-1 text-[15px] font-medium lg:flex">
            <HomeLink className="rounded-full px-3 py-2 hover:bg-sand hover:text-brand-700">Home</HomeLink>
            <CategoriesMenu tree={tree} />
            <Link href="/about" className="rounded-full px-3 py-2 hover:bg-sand hover:text-brand-700">About</Link>
          </nav>

          <div className="hidden flex-1 md:block">
            <SearchBox />
          </div>

          <div className="ml-auto flex items-center gap-0.5 md:ml-0 sm:gap-1">
            <WishlistIcon />
            <AccountMenu account={account} />
            <CartIcon />
          </div>
        </div>
        <div className="px-4 pb-2.5 md:hidden">
          <SearchBox />
        </div>
      </div>
    </header>
  );
}
