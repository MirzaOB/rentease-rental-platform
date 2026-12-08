import { useState } from 'react';
import { BedDouble, Sofa, Laptop, DoorClosed, Refrigerator, WashingMachine, Tv, Microwave, Package } from 'lucide-react';

const ICON_RULES = [
  ['bed', BedDouble],
  ['sofa', Sofa],
  ['desk', Laptop],
  ['table', Laptop],
  ['wardrobe', DoorClosed],
  ['fridge', Refrigerator],
  ['washer', WashingMachine],
  ['washing', WashingMachine],
  ['tv', Tv],
  ['microwave', Microwave],
];

function CategoryIcon({ slug = '', categoryType = '' }) {
  const match = ICON_RULES.find(([key]) => slug.includes(key));
  const Icon = match ? match[1] : categoryType === 'APPLIANCE' ? Refrigerator : Package;
  return <Icon className="w-8 h-8 text-brand-cocoa" strokeWidth={1.75} />;
}

function ProductThumbnail({ product, className = '' }) {
  const [failedUrl, setFailedUrl] = useState(null);
  const rawUrl = product?.images?.[0];
  const imageUrl = rawUrl && rawUrl !== failedUrl ? rawUrl : null;

  const backendBase = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1').replace(/\/api\/v1\/?$/, '');
  const resolvedUrl = imageUrl && (imageUrl.startsWith('http') ? imageUrl : `${backendBase}${imageUrl}`);

  if (resolvedUrl) {
    return (
      <div className={`aspect-[4/3] w-full overflow-hidden bg-brand-cream/50 ${className}`}>
        <img
          src={resolvedUrl}
          alt={product.title}
          onError={() => setFailedUrl(imageUrl)}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          loading="lazy"
        />
      </div>
    );
  }

  return (
    <div
      className={`aspect-[4/3] w-full bg-brand-cream/60 flex flex-col items-center justify-center gap-2 border-b border-brand-border/70 ${className}`}
    >
      <div className="w-16 h-16 rounded-2xl bg-white border border-brand-border flex items-center justify-center shadow-sm">
        <CategoryIcon slug={product?.slug} categoryType={product?.category?.type} />
      </div>
      <span className="text-[11px] font-medium uppercase tracking-wider text-brand-muted">
        {product?.category?.name || 'Rental Item'}
      </span>
    </div>
  );
}

export default ProductThumbnail;
