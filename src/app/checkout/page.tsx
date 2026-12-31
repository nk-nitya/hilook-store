import type { Metadata } from "next";
import { CheckoutForm } from "./checkout-form";
import { redirect } from "next/navigation";
import { OpeningSoon } from "./opening-soon";
import { adminStatus, requireUser } from "@/lib/auth";
import { env } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

export default async function CheckoutPage() {
  if (!env.shopOpen()) {
    // Only an admin can go on, to place test orders before opening day.
    const status = await adminStatus();
    if (status === "none") return <OpeningSoon />;
    if (status !== "ok") redirect("/admin-check");
  }
  const user = await requireUser("/checkout");
  const supabase = await createClient();
  const { data: profile } = await supabase.from("profiles").select("full_name, phone, email").eq("id", user.id).maybeSingle();
  // Prefill the address from the last order, if any.
  const { data: last } = await supabase
    .from("orders")
    .select("shipping_name, phone, address_line1, address_line2, city, state, pincode")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  return (
    <CheckoutForm
      email={user.email || ""}
      contactEmail={user.email ? "" : (profile?.email ?? "")}
      codEnabled={env.codEnabled()}
      codFeePaise={env.codFeePaise()}
      initial={{
        shippingName: last?.shipping_name ?? profile?.full_name ?? "",
        phone: last?.phone ?? profile?.phone ?? (user.phone ? user.phone.slice(-10) : ""),
        addressLine1: last?.address_line1 ?? "",
        addressLine2: last?.address_line2 ?? "",
        city: last?.city ?? "",
        state: last?.state ?? "",
        pincode: last?.pincode ?? "",
      }}
    />
  );
}
