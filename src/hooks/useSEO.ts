import { useEffect } from "react";

interface SEOProps {
  title?: string;
  description?: string;
  canonical?: string;
  image?: string;
  jsonLD?: object;
}

function setMeta(selector: string, attr: string, value: string | undefined) {
  if (!value) return;
  let el = document.querySelector(selector);
  if (!el) {
    el = document.createElement("meta");
    const [key, val] = selector.match(/\[(\w+)="([^"]+)"\]/)?.slice(1) || [];
    if (key && val) el.setAttribute(key, val);
    document.head.appendChild(el);
  }
  el.setAttribute(attr, value);
}

export function useSEO({ title, description, canonical, image }: SEOProps) {
  useEffect(() => {
    const base = "SuperIfa";
    const fullTitle = title ? `${title} | ${base}` : `${base} — Rifas Online Seguras`;
    document.title = fullTitle;

    setMeta('meta[name="description"]', "content", description);
    setMeta('meta[property="og:title"]', "content", fullTitle);
    setMeta('meta[property="og:description"]', "content", description);
    setMeta('meta[property="og:image"]', "content", image);
    setMeta('meta[property="og:url"]', "content", canonical);
    setMeta('meta[name="twitter:title"]', "content", fullTitle);
    setMeta('meta[name="twitter:description"]', "content", description);
    setMeta('meta[name="twitter:image"]', "content", image);

    const link = document.querySelector('link[rel="canonical"]');
    if (link && canonical) link.setAttribute("href", canonical);
  }, [title, description, canonical, image]);
}
