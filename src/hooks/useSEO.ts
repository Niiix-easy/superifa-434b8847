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

export function useSEO({ title, description, canonical, image, jsonLD }: SEOProps) {
  useEffect(() => {
    const base = "SuperIfa";
    const fullTitle = title ? `${title} | ${base}` : `${base} — Rifas Online Seguras`;
    document.title = fullTitle;

    setMeta('meta[name="description"]', "content", description);
    setMeta('meta[property="og:title"]', "content", fullTitle);
    setMeta('meta[property="og:description"]', "content", description);
    setMeta('meta[property="og:image"]', "content", image);
    
    const url = new URL(window.location.href);
    const searchParams = new URLSearchParams(url.search);
    // Remove transient params like ?ref or ?session to keep canonical clean
    searchParams.delete('ref');
    searchParams.delete('code');
    searchParams.delete('session_id');
    
    const cleanSearch = searchParams.toString();
    const currentUrl = canonical || (url.origin + url.pathname + (cleanSearch ? '?' + cleanSearch : ''));
    
    setMeta('meta[property="og:url"]', "content", currentUrl);
    
    setMeta('meta[name="twitter:title"]', "content", fullTitle);
    setMeta('meta[name="twitter:description"]', "content", description);
    setMeta('meta[name="twitter:image"]', "content", image);

    let link = document.querySelector('link[rel="canonical"]');
    if (!link) {
      link = document.createElement("link");
      link.setAttribute("rel", "canonical");
      document.head.appendChild(link);
    }
    link.setAttribute("href", currentUrl);

    // JSON-LD handling
    const scriptId = "seo-json-ld";
    let script = document.getElementById(scriptId) as HTMLScriptElement;
    if (jsonLD) {
      if (!script) {
        script = document.createElement("script");
        script.id = scriptId;
        script.type = "application/ld+json";
        document.head.appendChild(script);
      }
      script.text = JSON.stringify(jsonLD);
    } else if (script) {
      script.remove();
    }
  }, [title, description, canonical, image, jsonLD]);
}
