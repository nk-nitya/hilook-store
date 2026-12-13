import Link from "next/link";
import { displayName, getProfile, getUser, isAdmin } from "@/lib/auth";
import { getCategories, withCovers } from "@/lib/catalog";
import { buildCategoryTree } from "@/lib/category-tree";
import { AccountMenu } from "./header/account-menu";
import { CartIcon, WishlistIcon } from "./header/badges";
import { CategoriesMenu } from "./header/categories-menu";
import { HeaderShell } from "./header/header-shell";
import { HomeLink } from "./header/home-link";
import { MobileMenu } from "./header/mobile-menu";
import { SearchBox } from "./header/search-box";
import { LogoLockup } from "./logo";

export async function Header() {
  const [categories, user] = await Promise.all([getCategories(), getUser()]);
  const [admin, profile] = user ? await Promise.all([isAdmin(), getProfile()]) : [false, null];
  const tree = buildCategoryTree(await withCovers(categories));
  const account = user ? { name: displayName(user, profile), avatarUrl: profile?.avatar_url ?? null, admin } : null;

  return (
    <HeaderShell>
      {/* plain burgundy top line, kept as a thin accent */}
      <div aria-hidden className="h-2 bg-brand-800" />

      <div className="relative border-b border-sand">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-2.5 lg:gap-6">
          <MobileMenu tree={tree} account={account} />
          <HomeLink className="shrink-0" aria-label="Hi-Look home">
            <LogoLockup />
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
