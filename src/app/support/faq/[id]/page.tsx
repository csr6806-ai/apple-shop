import type { Metadata } from "next";
import { BRAND } from "@/data/brand";
import { getSeedFaqs } from "@/lib/faqs";
import FaqDetail from "@/components/support/FaqDetail";

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateStaticParams() {
  return getSeedFaqs(true).map((f) => ({ id: f.id }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { id } = await params;
  const faq = getSeedFaqs(true).find((f) => f.id === id);
  if (!faq) return { title: "FAQ" };
  return {
    title: faq.question,
    description: faq.answer.slice(0, 120),
    openGraph: {
      title: `${faq.question} | ${BRAND.name}`,
      description: faq.answer.slice(0, 120),
    },
  };
}

export default async function FaqDetailPage({ params }: PageProps) {
  const { id } = await params;
  return (
    <div className="bg-cream">
      <FaqDetail faqId={id} />
    </div>
  );
}
