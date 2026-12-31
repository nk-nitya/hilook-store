import { env } from "@/lib/env";
import { CartView } from "./cart-view";

export default function CartPage() {
  return <CartView freeAbovePaise={env.freeShippingAbovePaise()} cod={env.codEnabled()} open={env.shopOpen()} />;
}
