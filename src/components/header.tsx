import Link from "next/link";
import { getShopCategories, getSoonCategories, withCovers } from "@/lib/catalog";
import { buildCategoryTree } from "@/lib/category-tree";
import { AccountMenu } from "./header/account-menu";
import { CartIcon, WishlistIcon } from "./header/badges";
import { CategoriesMenu } from "./header/categories-menu";
import { HeaderShell } from "./header/header-shell";
import { HomeLink } from "./header/home-link";
import { MobileMenu } from "./header/mobile-menu";
import { SearchBox } from "./header/search-box";
import { LogoLockup } from "./logo";
import { env } from "@/lib/env";

export async function Header() {
  // Only public, cached data here, so shop pages can be served as static pages.
  // The account icon reads the login in the browser (see header/use-account.ts).
  const tree = buildCategoryTree(await withCovers(await getShopCategories()));

  const soon = buildCategoryTree(await withCovers(await getSoonCategories()));

  return (
    <HeaderShell>
      {env.shopOpen() ? (
        // plain burgundy top line, kept as a thin accent
        <div aria-hidden className="h-2 bg-brand-800" />
      ) : (
        <p className="bg-brand-800 px-4 py-2 text-center text-sm text-cream">
          <b className="font-semibold text-gold-light">Opening soon.</b> Look around and save your favourites<span className="hidden sm:inline">. Orders aren&apos;t open yet</span>.
        </p>
      )}

      <div className="relative border-b border-sand">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-2.5 lg:gap-6">
          <MobileMenu tree={tree} soon={soon} />
          <HomeLink className="shrink-0" aria-label="Hi-Look home">
            <LogoLockup />
          </HomeLink>

          <nav aria-label="Main" className="hidden items-center gap-1 text-[15px] font-medium lg:flex">
            <HomeLink className="px-3 py-2"><span className="link-draw pb-0.5 hover:text-brand-700">Home</span></HomeLink>
            <CategoriesMenu tree={tree} soon={soon} />
            <Link href="/about" className="px-3 py-2"><span className="link-draw pb-0.5 hover:text-brand-700">About</span></Link>
          </nav>

          <div className="hidden flex-1 md:block">
            <SearchBox />
          </div>

          <div className="ml-auto flex items-center gap-0.5 md:ml-0 sm:gap-1">
            <WishlistIcon />
            <AccountMenu />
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
