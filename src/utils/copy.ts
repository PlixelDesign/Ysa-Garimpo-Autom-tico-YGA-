import { Product } from '../types/product';

const DAY_MS = 24 * 60 * 60 * 1000;

// Produto que o garimpo não encontra há 3 dias provavelmente saiu de oferta
export function isOfferFresh(product: Product): boolean {
  return Date.now() - new Date(product.lastSeenAt).getTime() < 3 * DAY_MS;
}

export function isNewProduct(product: Product): boolean {
  return Date.now() - new Date(product.createdAt).getTime() < DAY_MS;
}

export const formatBRL = (val: number) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);

// Identificação de afiliada da Ysa, igual em todos os links meli.la dela (o que muda por produto é só o "ref")
const ML_AFFILIATE_PARAMS: Record<string, string> = {
  matt_word: 'hema6753641',
  matt_tool: '35042251',
  forceInApp: 'true'
};

// Link colado manualmente pela Ysa (ex.: meli.la/...): tem prioridade sobre o automático
export function hasManualAffiliateLink(product: Product): boolean {
  return Boolean(product.affiliateLink) && product.affiliateLink !== product.originalLink;
}

export function getAffiliateLink(product: Product): string {
  if (hasManualAffiliateLink(product)) return product.affiliateLink;

  try {
    const url = new URL(product.originalLink);
    Object.entries(ML_AFFILIATE_PARAMS).forEach(([key, value]) => url.searchParams.set(key, value));
    return url.toString();
  } catch {
    return '';
  }
}

export function hasAffiliateLink(product: Product): boolean {
  return Boolean(getAffiliateLink(product));
}

// Copy gerada na hora com o preço atual do garimpo; a copy editada pela Ysa tem prioridade
export function getCopyText(product: Product): string {
  if (product.copyText.trim()) return product.copyText;

  return `🔥 ACHADO DO MERCADO LIVRE!
${product.title}

❌ De ${formatBRL(product.originalPrice)}
✅ Por ${formatBRL(product.discountPrice)} (-${product.discountPercentage}% OFF) 🚨

💸 Economia de ${formatBRL(product.originalPrice - product.discountPrice)}
⚠️ Preço sujeito a alteração — garanta o seu antes que acabe!`;
}

export function buildShareText(product: Product): string {
  return `${getCopyText(product)}\n\n🛒 Compre aqui: ${getAffiliateLink(product)}`;
}
