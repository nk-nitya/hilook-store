import Link from "next/link";
import { getUser, isAdmin } from "@/lib/auth";
import { getCategories, withCovers } from "@/lib/catalog";
import { buildCategoryTree } from "@/lib/category-tree";
import { env } from "@/lib/env";
import { formatINR } from "@/lib/format";
import { AccountMenu } from "./header/account-menu";
import { CartIcon, WishlistIcon } from "./header/badges";
import { CategoriesMenu } from "./header/categories-menu";
import { HeaderShell } from "./header/header-shell";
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
    <HeaderShell>
      <div className="overflow-hidden bg-brand-800 text-cream">
        {/* the notes glide by slowly; with reduced motion they simply sit still */}
        <div className="flex w-max animate-marquee py-1.5 text-[11px] font-medium tracking-[0.14em] whitespace-nowrap uppercase hover:[animation-play-state:paused] sm:text-xs">
          {[0, 1].map((copy) => (
            <p key={copy} aria-hidden={copy === 1} className="flex shrink-0">
              {[...notes, ...notes].map((n, i) => (
                <span key={i} className="flex items-center gap-6 px-6">
                  <span className="text-gold" aria-hidden>✦</span>
                  {n}
                </span>
              ))}
            </p>
          ))}
        </div>
      </div>

      <div className="relative border-b border-sand">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-2.5 lg:gap-6">
          <MobileMenu tree={tree} account={account} />
          <HomeLink className="shrink-0 text-brand-600" aria-label="Hi-Look home">
            <LogoInline />
          </HomeLink>

          <nav aria-label="Main" className="hidden items-center gap-1 text-[15px] font-medium lg:flex">
            <HomeLink className="px-3 py-2"><span className="link-draw pb-0.5 hover:text-brand-700">Home</span></HomeLink>
            <CategoriesMenu tree={tree} />
            <Link href="/about" className="px-3 py-2"><span className="link-draw pb-0.5 hover:text-brand-700">About</span></Link>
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
    </HeaderShell>
  );
}
