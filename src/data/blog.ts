import { getCollection, type CollectionEntry } from 'astro:content';

export interface BlogPost {
  slug: string;
  date: string;
  en: CollectionEntry<'blog'>;
  zh: CollectionEntry<'blog'>;
}

export async function getBlogPosts(): Promise<BlogPost[]> {
  const entries = await getCollection('blog', ({ data }) => !data.draft);
  const grouped = new Map<string, Partial<Record<'en' | 'zh', CollectionEntry<'blog'>>>>();

  for (const entry of entries) {
    const [slug, lang] = entry.id.split('/');
    if (!slug || (lang !== 'en' && lang !== 'zh')) continue;
    const item = grouped.get(slug) ?? {};
    item[lang] = entry;
    grouped.set(slug, item);
  }

  const posts: BlogPost[] = [];
  for (const [slug, item] of grouped) {
    const en = item.en ?? item.zh;
    const zh = item.zh ?? item.en;
    if (!en || !zh) continue;
    posts.push({ slug, date: zh.data.date || en.data.date, en, zh });
  }

  return posts.sort((a, b) => b.date.localeCompare(a.date));
}
