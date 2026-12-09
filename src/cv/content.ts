import { certificationsContent } from "../i18n/sections/certifications";
import { communityConferenceContent } from "../i18n/sections/community-conference";
import { experienceContent } from "../i18n/sections/experience";
import { presentationsContent } from "../i18n/sections/presentations";
import { projectsContent } from "../i18n/sections/projects";

export type CvLink = {
  label: string;
  href: string;
  /** astro-icon name, e.g. "lucide:mail". */
  icon?: string;
};

export type CvTimelineItem = {
  period: string;
  title: string;
  detail?: string;
  bullets?: readonly string[];
};

export type CvProject = {
  /** Same slug as the site's project, so its images can be looked up. */
  slug: string;
  name: string;
  org?: string;
  role?: string;
  period?: string;
  description: string;
  contributions: readonly string[];
  stack: readonly string[];
  links: readonly CvLink[];
  imageAlt?: string;
};

export type CvSkill = {
  label: string;
  text: string;
};

export type CvContent = {
  name: string;
  nameAlt: string;
  headline: string;
  intro: string;
  contacts: readonly CvLink[];
  sectionLabels: {
    education: string;
    experience: string;
    projects: string;
    achievements: string;
    talks: string;
    community: string;
    skills: string;
    credentials: string;
  };
  education: readonly CvTimelineItem[];
  experience: readonly CvTimelineItem[];
  projects: readonly CvProject[];
  achievements: readonly CvTimelineItem[];
  talksIntro: string;
  talks: readonly CvTimelineItem[];
  teaching: string;
  community: readonly CvTimelineItem[];
  skills: readonly CvSkill[];
  credentials: readonly CvTimelineItem[];
};

/** "2025 - 至今" → "2025 至今", "2024 - 2026" → "2024–2026", "2026-03-28" → "2026.03" */
const formatPeriod = (raw: string) =>
  raw
    .replace(/^(\d{4})-(\d{2})-\d{2}.*$/, "$1.$2")
    .replace(/ [-–] 至今/, " 至今")
    .replace(/ [-–] /g, "–");

/** A project as the site describes it, so the resume and osga.dev/projects stay in step. */
const project = (slug: string): CvProject => {
  const item = projectsContent["zh-TW"].projectItems.find((p) => p.slug === slug);
  if (!item) throw new Error(`cv: unknown project slug "${slug}"`);
  return {
    slug,
    name: item.title,
    org: item.org,
    role: item.role,
    period: item.period && formatPeriod(item.period),
    description: item.description,
    contributions: item.contributions ?? [],
    stack: item.stack ?? [],
    imageAlt: item.imageAlt,
    links: [item.href, item.githubHref]
      .filter((href): href is string => Boolean(href))
      .map((href) => ({ href, label: href.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "") })),
  };
};

const presentationCategories = presentationsContent["zh-TW"].presentationCategories;

/** Conference talks, then the invited talks whose host contains one of these names. */
const invitedHosts = ["宜蘭大學", "帽子工廠", "資安防護實戰", "資安院", "嘉義高中 資訊研究社 117"];
const talks: readonly CvTimelineItem[] = [
  ...presentationCategories[0].items,
  ...presentationCategories
    .flatMap((c) => c.items)
    .filter((t) => invitedHosts.some((host) => t.content.includes(host))),
]
  .sort((a, b) => b.date.localeCompare(a.date))
  .map((t) => ({ period: formatPeriod(t.date), title: t.content, detail: t.topic }));

/** Newest first; within a year, roles still going come first. */
const startYear = (period: string) => Number(period.match(/\d{4}/)?.[0] ?? Infinity);
const byNewest = (a: CvTimelineItem, b: CvTimelineItem) =>
  startYear(b.period) - startYear(a.period) ||
  Number(b.period.includes("至今")) - Number(a.period.includes("至今"));

const community: readonly CvTimelineItem[] = [
  { period: "首屆", title: "雲科大資訊安全研究社 YunHack", detail: "創辦人、社長" },
  ...communityConferenceContent["zh-TW"].communityConferenceItems
    .filter((c) => !c.role.includes("學員"))
    .map((c) => ({ period: formatPeriod(c.year), title: c.content, detail: c.role })),
].sort(byNewest);

/** "April 13, 2024" → "2024.04" */
const monthOf = (date: string) => {
  const d = new Date(date);
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, "0")}`;
};

const credentials: readonly CvTimelineItem[] = [
  ...certificationsContent["zh-TW"].certificationItems.map((c) => ({
    period: monthOf(c.date),
    title: c.name,
  })),
  ...experienceContent["zh-TW"].experienceItems
    .filter((e) => e.role === "結業")
    .map((e) => ({ period: formatPeriod(e.period), title: e.org, detail: e.role })),
  ...communityConferenceContent["zh-TW"].communityConferenceItems
    .filter((c) => c.role.includes("學員"))
    .map((c) => ({ period: formatPeriod(c.year), title: c.content, detail: c.role })),
].sort(byNewest);

const achievements: readonly CvTimelineItem[] = [
  { period: "2026", title: "第 21 屆資安技能金盾獎", detail: "決賽入圍" },
  { period: "2026", title: "大專校院資訊應用服務創新競賽 資料隱私保護創新應用組", detail: "決賽入圍" },
  { period: "2026", title: "第 56 屆全國技能競賽 網路安全分區賽", detail: "中區佳作" },
  { period: "2026", title: "ITSA 生成式 AI 應用網頁設計競賽", detail: "第三名" },
  { period: "2025", title: "大專校院資訊應用服務創新競賽 台灣大 AI 紅隊 eKYC 滲透創新組", detail: "第一名" },
  { period: "2025", title: "HITCON CTF 精英交流賽", detail: "第 6 名" },
  { period: "2025", title: "CDX 資安攻防推廣交流賽", detail: "初賽第二名，決賽佳作" },
  { period: "2025", title: "AIS3 Hackathon", detail: "銅質獎" },
  { period: "2025", title: "AIS3 EOF 進階資安攻防演練", detail: "最佳藍色小精靈獎" },
  { period: "2025", title: "ITSA 生成式 AI 應用網頁設計競賽", detail: "佳作" },
  { period: "2024", title: "AIS3 MyFirstCTF", detail: "銀質獎" },
  { period: "2024", title: "picoCTF", detail: "281 / 6957 名" },
  { period: "2023", title: "第 53 屆全國技能競賽 網路安全分區賽", detail: "中區佳作" },
  { period: "2022", title: "第 52 屆全國技能競賽 資訊網路布建", detail: "南區金牌，全國第四名" },
];

const experience: readonly CvTimelineItem[] = [
  {
    period: "2025 至今",
    title: "國立雲林科技大學 網路管理小組",
    detail: "第 28 屆副組長，第 27 屆系統組組長",
    bullets: [
      "安排日常維運與工作分派，維護校園網路服務、Linux 伺服器與內部系統，並支援各單位的技術問題。",
    ],
  },
  {
    period: "2025 至今",
    title: "國立雲林科技大學 諮商中心、工業管理系、資訊管理系",
    detail: "網管開發工讀生",
    bullets: [
      "支援三個單位的網站開發與網路維運，協助師生排查連線問題、規劃網路設定。",
      "資管系網站憑證過期時，把 nginx 加手動 certbot 換成 Caddy 自動簽發與續期，當天恢復服務並寫成維運文件。",
    ],
  },
  {
    period: "2025 至今",
    title: "行政院網路攻防演練、教育體系資安攻防演練",
    detail: "行政院演練攻擊手（2025–2026），教育體系攻防檢測員（2026 至今）",
    bullets: [
      "在授權範圍內做弱點檢測、攻擊路徑分析與安全測試，彙整風險與改善建議，驗證受測單位的偵測與防護能力。",
    ],
  },
  {
    period: "2024 至今",
    title: "國立雲林科技大學 圖書資訊處",
    detail: "資安組工讀生",
    bullets: [
      "對校內服務做弱點掃描與 Web、系統設定檢測，整理風險與成因，協助單位修補弱點、調整設定。",
    ],
  },
];

export const cvContent: Record<"zh-TW", CvContent> = {
  "zh-TW": {
    name: "黃宥睿",
    nameAlt: "Yo-Rui Huang（OsGa）",
    headline: "資安攻防、全端開發與校園網路維運",
    intro:
      "雲科大資訊管理系人工智慧技優專班學生。在校擔任網管小組副組長，並在圖資處負責校內服務的弱點檢測；校外參與行政院與教育體系的攻防演練。長期投入 CTF 競賽，為校內單位開發網站與部署服務，也常於高中、大學資訊社與研討會分享資安。喜歡也擅長為團隊開發內部工具，並持續學習、改進做法來提高效率。",
    contacts: [
      { label: "work@osga.dev", href: "mailto:work@osga.dev", icon: "lucide:mail" },
      { label: "osga.dev", href: "https://osga.dev", icon: "lucide:globe" },
      { label: "github.com/osga24", href: "https://github.com/osga24", icon: "simple-icons:github" },
      { label: "linkedin.com/in/osga", href: "https://linkedin.com/in/osga", icon: "simple-icons:linkedin" },
    ],
    sectionLabels: {
      education: "學歷",
      experience: "經歷",
      projects: "代表專案",
      achievements: "競賽成績",
      talks: "演講與教學",
      community: "社群與研討會",
      skills: "技能",
      credentials: "證照與培訓",
    },
    education: [
      {
        period: "2024 至今",
        title: "國立雲林科技大學 資訊管理系",
        detail: "人工智慧技優專班",
      },
    ],
    experience,
    projects: [
      "yuntech-counseling",
      "aetherclub",
      "sitcon-2026",
      "yunnet-support-bot",
      "selftmp",
      "nyust-ics",
    ].map(project),
    achievements,
    talksIntro:
      "以下是研討會議程與部分受邀分享。其餘多為高中、大學資訊社的社課、學生社群的寒訓與營隊，以及教育部資安人才培育計畫的體驗營，主題涵蓋 CTF、Web 安全、Linux 與 Discord Bot 開發。",
    talks,
    teaching:
      "AIS3 2026 跨域資訊安全、AIS3 Junior（2024–2026）、雲科大 114 學年程式設計概念與方法",
    community,
    skills: [
      {
        label: "資安",
        text: "Web 安全、滲透測試、弱點掃描與漏洞分析，熟悉攻防演練的流程與報告撰寫；CTF 之外也出題、帶資安培訓。",
      },
      {
        label: "開發",
        text: "前端用 React、Next.js 與 Astro，後端寫 Go、TypeScript 與 Python（FastAPI、Express.js）。內容網站用 Payload CMS，資料庫用過 PostgreSQL、SQLite 與 MongoDB。",
      },
      {
        label: "基礎設施與網路",
        text: "管理 Linux 伺服器與 Docker 服務，處理監控、日誌調查與備份還原。網路熟悉 TCP/IP、DNS、DHCP、NAT、防火牆策略，以及路由器與交換器設定。",
      },
      {
        label: "部署與自動化",
        text: "用 GitHub Actions 或自架 runner 建置映像推到 GHCR，以 Docker Compose 與 Caddy 部署，也用過 Komodo 與 Coolify；做過資料遷移與備份流程設計。",
      },
    ],
    credentials,
  },
};
