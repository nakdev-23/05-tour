import type { Metadata } from "next";
import { Voucher } from "@/components/voucher";

export const metadata: Metadata = {
  title: "วอเชอร์การเดินทาง — Nakdev Tour",
};

export default async function VoucherPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <Voucher id={id} />;
}
