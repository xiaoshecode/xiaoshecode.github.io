// 语言与固定 UI 文案。板块标题等"非数据"文字都集中在这里。
export type Lang = 'en' | 'zh';

export interface Bi {
  en: string;
  zh: string;
}

export const defaultLang: Lang = 'en';

export const ui = {
  about: { en: 'About', zh: '关于' },
  news: { en: 'News', zh: '动态' },
  publications: { en: 'Publications', zh: '论文' },
  research: { en: 'Research', zh: '研究' },
  labResearch: { en: 'Lab Research', zh: '实验室研究经历' },
  projects: { en: 'Projects', zh: '项目' },
  personalProjects: { en: 'Personal Projects', zh: '个人项目' },
  'hot-papers': { en: 'Hot Papers', zh: '热点快读' },
  hotPapersHeading: { en: 'Hot Papers Quick Read', zh: '最新最热文章快读' },
  blog: { en: 'Blog', zh: '随笔' },
  blogIntro: { en: 'Short notes and thoughts.', zh: '记录一些思考与短文。' },
  backHome: { en: '← Back to home', zh: '← 返回主页' },
  allPosts: { en: 'All notes →', zh: '查看全部 →' },
  contact: { en: 'Contact', zh: '联系' },
  builtWith: { en: 'Built with', zh: '由 Astro 构建' },
  lastUpdated: { en: 'Last updated', zh: '最近更新' },
} satisfies Record<string, Bi>;

export const projectGroups = {
  robotics: { en: 'Embodied AI & robotics', zh: '具身智能与机器人' },
  vision: { en: 'Vision & interaction', zh: '视觉与交互' },
  tools: { en: 'Systems & research tools', zh: '系统与科研工具' },
} satisfies Record<string, Bi>;

export const hotPapers = {
  intro: {
    en: 'Six papers per view, with Chinese takeaways and original abstracts.',
    zh: '每组 6 篇，先读中文看点，再按需展开原文摘要。',
  },
  library: { en: 'Explore paper4qi', zh: '浏览 paper4qi 文献库' },
  tabs: {
    featured: { en: 'Latest & Hot', zh: '最新最热' },
    top: { en: 'Top Cited', zh: '高引热点' },
    focus: { en: 'QEC & Arch', zh: '纠错与架构' },
  },
  descriptions: {
    featured: (years: string): Bi => ({
      en: `${years} highlights and all-time TQE citation leaders`,
      zh: `${years} 年近期精选与 TQE 历年高引论文`,
    }),
    top: { en: 'IEEE TQE · ranked by citations', zh: 'IEEE TQE · 按引用量排序' },
    focus: { en: 'From error correction to quantum infrastructure', zh: '从量子纠错到量子计算基础设施' },
  },
  takeaway: { en: 'Takeaway ·', zh: '看点 ·' },
  quickRead: { en: 'Quick read', zh: '展开摘要' },
  close: { en: 'Hide abstract', zh: '收起摘要' },
  inLibrary: { en: 'In paper4qi', zh: '在 paper4qi 中查看' },
  citation: { en: 'citation', zh: '次引用' },
  citations: { en: 'citations', zh: '次引用' },
  snapshot: { en: 'Library snapshot ·', zh: '文献快照 ·' },
};

export const hotPaperCategories: Record<string, Bi> = {
  QEC: { en: 'QEC', zh: '量子纠错' },
  ALG: { en: 'Algorithms', zh: '量子算法' },
  ARCH: { en: 'Architecture', zh: '系统架构' },
  COMM: { en: 'Networks', zh: '量子通信' },
  QML: { en: 'Quantum ML', zh: '量子机器学习' },
  SUP: { en: 'Superconducting', zh: '超导量子' },
  PLAT: { en: 'Platforms', zh: '量子平台' },
  PHOT: { en: 'Photonics', zh: '量子光子学' },
  SENS: { en: 'Sensing', zh: '量子传感' },
  CRYO: { en: 'Cryogenics', zh: '低温电子学' },
  MAT: { en: 'Materials', zh: '量子材料' },
  REV: { en: 'Review', zh: '综述' },
  OTHER: { en: 'Other', zh: '其他' },
};
