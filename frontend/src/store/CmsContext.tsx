import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { faqs as staticFaqs, heroSlides as staticSlides, recipes as staticRecipes } from '../data';
import type { Faq, Recipe, Tone } from '../types';

export interface HeroSlide {
  kicker: string;
  title: string;
  body: string;
  cta: string;
  href: string;
  aside: string;
}

interface CmsValue {
  recipes: Recipe[];
  faqs: Faq[];
  faqCategories: string[];
  heroSlides: HeroSlide[];
  /** False until the CMS has answered (or failed), so pages do not flash "not found". */
  ready: boolean;
}

// Strapi base URL. When it is not set, or the CMS cannot be reached, the
// built-in content from data.ts is used and the site works exactly as before.
const CMS_URL = (import.meta.env.VITE_CMS_URL || '').replace(/\/$/, '');
const TONES: Tone[] = ['sage', 'butter', 'blush', 'sky', 'sand', 'lilac', 'peach', 'mint'];

type Row = Record<string, unknown>;

const text = (value: unknown) => (typeof value === 'string' ? value : '');
const lines = (value: unknown) => text(value).split('\n').map((line) => line.trim()).filter(Boolean);

function toRecipe(row: Row): Recipe | null {
  const slug = text(row.slug);
  const title = text(row.title);
  if (!slug || !title) return null;
  const tone = TONES.find((entry) => entry === row.tone) ?? 'sage';
  return {
    slug,
    title,
    subtitle: text(row.subtitle),
    time: text(row.time),
    serves: text(row.serves),
    icon: text(row.icon) || 'salad',
    tone,
    tags: text(row.tags).split(',').map((tag) => tag.trim()).filter(Boolean),
    ingredients: lines(row.ingredients),
    steps: lines(row.steps),
  };
}

function toFaq(row: Row): Faq | null {
  const question = text(row.question);
  const answer = text(row.answer);
  if (!question || !answer) return null;
  return { category: text(row.category) || 'General', question, answer };
}

function toSlide(row: Row): HeroSlide | null {
  const title = text(row.title);
  const href = text(row.href);
  // Only in-site links, so a CMS entry cannot send shoppers to another website.
  if (!title || !href.startsWith('/')) return null;
  return { kicker: text(row.kicker), title, body: text(row.body), cta: text(row.cta) || 'Shop now', href, aside: text(row.aside) };
}

async function load<T>(path: string, convert: (row: Row) => T | null, signal: AbortSignal): Promise<T[]> {
  const response = await fetch(`${CMS_URL}/api/${path}?sort=order:asc&pagination[pageSize]=100`, { signal });
  if (!response.ok) throw new Error(`CMS ${path} failed`);
  const body = (await response.json()) as { data?: Row[] };
  return (body.data ?? []).map(convert).filter((item): item is T => item !== null);
}

const CmsContext = createContext<CmsValue | null>(null);

export function CmsProvider({ children }: { children: ReactNode }) {
  const [recipes, setRecipes] = useState<Recipe[]>(staticRecipes);
  const [faqs, setFaqs] = useState<Faq[]>(staticFaqs);
  const [heroSlides, setHeroSlides] = useState<HeroSlide[]>(staticSlides);
  const [ready, setReady] = useState(!CMS_URL);

  useEffect(() => {
    if (!CMS_URL) return undefined;
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 6000);
    // Each list is independent: one that fails or is empty keeps its built-in content.
    Promise.allSettled([
      load('recipes', toRecipe, controller.signal),
      load('faqs', toFaq, controller.signal),
      load('hero-slides', toSlide, controller.signal),
    ]).then(([recipeResult, faqResult, slideResult]) => {
      if (recipeResult.status === 'fulfilled' && recipeResult.value.length) setRecipes(recipeResult.value);
      if (faqResult.status === 'fulfilled' && faqResult.value.length) setFaqs(faqResult.value);
      if (slideResult.status === 'fulfilled' && slideResult.value.length) setHeroSlides(slideResult.value);
      setReady(true);
    });
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, []);

  const value = useMemo<CmsValue>(
    () => ({ recipes, faqs, heroSlides, ready, faqCategories: [...new Set(faqs.map((faq) => faq.category))] }),
    [recipes, faqs, heroSlides, ready],
  );

  return <CmsContext.Provider value={value}>{children}</CmsContext.Provider>;
}

export function useCms() {
  const value = useContext(CmsContext);
  if (!value) throw new Error('useCms must be used inside CmsProvider');
  return value;
}
