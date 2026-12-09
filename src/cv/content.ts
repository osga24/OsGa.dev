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

/**
 * Period, role, stack, links and images come from the site's project; the wording is the
 * resume's own, written for a reader who does not know the project.
 */
const project = (
  slug: string,
  text: { description: string; contributions: readonly string[] },
): CvProject => {
  const item = projectsContent["zh-TW"].projectItems.find((p) => p.slug === slug);
  if (!item) throw new Error(`cv: unknown project slug "${slug}"`);
  return {
    slug,
    name: item.title,
    org: item.org,
    role: item.role,
    period: item.period && formatPeriod(item.period),
    ...text,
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
      "統籌日常維運與工作分派，維護校園網路服務、Linux 伺服器與內部系統，並提供跨單位技術支援。",
    ],
  },
  {
    period: "2025 至今",
    title: "國立雲林科技大學 諮商中心、工業管理系、資訊管理系",
    detail: "網管開發工讀生",
    bullets: [
      "重新規劃並建置單位網站，提升網站功能性並強化資訊安全。",
      "依行政人員提出的需求，完成相關功能的開發與交付。",
      "負責單位網路維運，協助師生排除連線問題並規劃網路設定。",
    ],
  },
  {
    period: "2025 至今",
    title: "行政院網路攻防演練、教育體系資安攻防演練",
    detail: "行政院演練攻擊手（2025–2026），教育體系攻防檢測員（2026 至今）",
    bullets: [
      "於授權範圍內執行弱點檢測、攻擊路徑分析與安全測試，彙整風險與改善建議，驗證受測單位的偵測與防護能力。",
    ],
  },
  {
    period: "2024 至今",
    title: "國立雲林科技大學 圖書資訊處",
    detail: "資安組工讀生",
    bullets: [
      "執行校內服務的弱點掃描與 Web、系統設定檢測，分析風險成因並提出修補建議，協助各單位完成修補與設定調整。",
    ],
  },
];

export const cvContent: Record<"zh-TW", CvContent> = {
  "zh-TW": {
    name: "黃宥睿",
    nameAlt: "Yo-Rui Huang（OsGa）",
    headline: "資安攻防、全端開發與網路維運",
    intro:
      "國立雲林科技大學資訊管理系人工智慧技優專班學生。現任校內網路管理小組副組長，並於圖書資訊處執行校內服務的弱點檢測；校外參與行政院與教育體系的資安攻防演練。長期投入 CTF 競賽，為校內單位開發與部署網站服務，並於高中、大學資訊社與研討會分享資安實務。樂於且擅長為團隊開發內部工具，持續學習並改進流程以提升效率。",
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
      project("yuntech-counseling", {
        description:
          "國立雲林科技大學諮商輔導中心的新版官方網站與內容管理系統。以 Next.js 16 與 Payload CMS 3 將前台、管理後台與 API 整合為單一應用，並完成舊站內容遷移。",
        contributions: [
          "依中心網站地圖與品牌規範重新規劃資訊架構，設計導覽選單與人員介紹頁。",
          "設計帳號層級的編輯權限、新聞自動下架與年度設定，讓中心人員能自行維護內容。",
          "依中心多輪回饋調整內容與行動版版面。",
          "建立 CI/CD：main 分支自動部署至測試環境，版本 tag 經審核後發布至正式環境；並以 Astro Starlight 撰寫維運手冊。",
        ],
      }),
      project("aetherclub", {
        description:
          "Discord 社群服務平台的營運管理系統與 Discord Bot，用以取代舊系統。以 Discord OAuth2 驗證伺服器成員身分，依角色提供不同工作區，管理訂單、優惠券、餘額、收入與帳本。",
        contributions: [
          "以 Go 與 PostgreSQL 分層重構後端；金額採 decimal 運算，所有餘額異動皆經由單一錢包模組並寫入帳本，確保帳務一致。",
          "設計可插拔的活動引擎，支援兌換碼、消費門檻、儲值回饋與抽獎活動。",
          "完成 Supabase 至 PostgreSQL 的資料遷移，並提供月報表與資料匯出。",
          "以 GitHub Actions 建置映像，透過 Komodo 部署至 VPS（Docker Compose、Caddy、自動備份）。",
          "開發 Discord Bot 的歡迎訊息、自動語音房（重啟後可還原）與身分組通知功能。",
        ],
      }),
      project("sitcon-2026", {
        description:
          "學生計算機年會 SITCON 2026 的官方網站、大地遊戲、徵稿頁與贊助徵求書，各以獨立 repository 維護。",
        contributions: [
          "官方網站：講者、Demo 展、參與討論與 CoC 等區塊的響應式版面，以及票種與索票資訊、跑馬燈彈幕與贊助商彈出視窗。",
          "贊助徵求書：時間軸元件與多語系、FAQ 與文案更新、SDGs 圖示互動。",
          "徵稿頁：導覽列與行動版選單動畫、頁尾社群連結整理。",
          "大地遊戲前端：折價券 QR Code、工作人員掃描、登入、好友與打卡紀錄頁面，並撰寫會眾使用文件。",
        ],
      }),
      project("yunnet-support-bot", {
        description:
          "網路管理小組的宿網報修系統，以 Discord Ticket 形式運作。住宿生填寫學號、床位與問題後，系統自動建立私人報修頻道並指派網管成員；Ticket 關閉或刪除後仍會自動備份。",
        contributions: [
          "撰寫需求規格，定義開單流程、Ticket 管理與管理指令。",
          "開發對話紀錄匯出，完整保留訊息編輯與刪除歷程，支援 PDF、HTML 與 TXT。",
          "以 Docker Compose 與自架 runner 建立自動化部署流程。",
        ],
      }),
      project("selftmp", {
        description:
          "可自行部署的暫存分享服務，整合文字暫存、檔案暫存與短網址，作為個人或小型團隊的私有分享入口。",
        contributions: [
          "以 Go 實作單一執行檔，搭配純 Go 的 SQLite driver（無需 CGO），模板與靜態資源以 go:embed 內嵌。",
          "實作密碼保護（bcrypt 與 HMAC 簽章 cookie）、閱後即焚、到期自動清理與自訂短網址。",
          "以 admin token 保護上傳與管理後台，並支援反向代理的 X-Forwarded-* 標頭；提供 Docker Compose 部署設定。",
        ],
      }),
      project("nyust-ics", {
        description:
          "雲科大課表轉換工具，將 DOCX 課表解析為 ICS 行事曆檔案。所有處理皆在瀏覽器端完成，無須上傳檔案或註冊。",
        contributions: [
          "以 Next.js、Mammoth.js 與 SheetJS 實作課表解析與 ICS 輸出，並自動合併連續課程時段。",
          "重寫解析器以支援課程代碼格式，並透過教室對照表將完整地址寫入行事曆地點。",
          "撰寫學校假日擷取腳本，支援排除假日、自訂行程與匯出設定；每學期維護學期設定與使用指南。",
        ],
      }),
    ],
    achievements,
    talksIntro:
      "以下為研討會議程與部分受邀演講。另於高中、大學資訊社、學生社群寒訓與營隊，以及教育部資安人才培育計畫體驗營擔任講師，主題涵蓋 CTF、Web 安全、Linux 與 Discord Bot 開發。",
    talks,
    teaching:
      "AIS3 2026 跨域資訊安全、AIS3 Junior（2024–2026）、國立雲林科技大學 114 學年度程式設計概念與方法",
    community,
    skills: [
      {
        label: "資安",
        text: "Web 安全、滲透測試、弱點掃描與漏洞分析；熟悉攻防演練流程與檢測報告撰寫，並具 CTF 命題與資安培訓經驗。",
      },
      {
        label: "開發",
        text: "前端 React、Next.js、Astro；後端 Go、TypeScript、Python（FastAPI、Express.js）；內容管理 Payload CMS；資料庫 PostgreSQL、SQLite、MongoDB。",
      },
      {
        label: "基礎設施與網路",
        text: "Linux 伺服器與 Docker 服務管理、監控、日誌分析與備份還原；熟悉 TCP/IP、DNS、DHCP、NAT、防火牆策略，以及路由器與交換器設定。",
      },
      {
        label: "部署與自動化",
        text: "以 GitHub Actions 與自架 runner 建置容器映像並發布至 GHCR，使用 Docker Compose 與 Caddy 部署，並熟悉 Komodo 與 Coolify；具資料遷移與備份流程設計經驗。",
      },
    ],
    credentials,
  },
};
