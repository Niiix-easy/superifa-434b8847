import { useEffect } from "react";

interface SEOProps {
  title?: string;
  description?: string;
  canonical?: string;
}

export function useSEO({ title, description, canonical }: SEOProps) {
  useEffect(() => {
    const base = "SuperIfa";
    document.title = title ? `${title} | ${base}` : `${base} — Rifas Online Seguras`;

    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc && description) metaDesc.setAttribute("content", description);

    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute("content", title ? `${title} | ${base}` : base);

    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc && description) ogDesc.setAttribute("content", description);

    const link = document.querySelector('link[rel="canonical"]');
    if (link && canonical) link.setAttribute("href", canonical);
  }, [title, description, canonical]);
}
