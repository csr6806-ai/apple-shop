import ProductCatalog from "@/components/products/ProductCatalog";

export default function ProductSection() {
  return (
    <div className="bg-warm-beige/40 py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <ProductCatalog />
      </div>
    </div>
  );
}
