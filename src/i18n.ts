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
