import { certificationsContent } from "./sections/certifications";
import { communityConferenceContent } from "./sections/community-conference";
import { competitionsContent } from "./sections/competitions";
import { experienceContent } from "./sections/experience";
import { heroContent } from "./sections/hero";
import { presentationsContent } from "./sections/presentations";
import { projectsContent } from "./sections/projects";
import { seoContent } from "./sections/seo";
import { uiContent } from "./sections/ui";
import type { Locale, ProjectItem, QuickLink, SiteContent } from "./types";
import { siteIdentityContent } from "./shared/site-identity";

export type {
	CertificationItem,
	CertificationsContent,
	CommunityConferenceContent,
	CommunityConferenceItem,
	CompetitionCategory,
	CompetitionItem,
	CompetitionsContent,
	ExperienceContent,
	ExperienceItem,
	HeroContent,
	InfoSection,
	Locale,
	PresentationCategory,
	PresentationItem,
	PresentationsContent,
	ProjectItem,
	ProjectsContent,
	QuickLink,
	SeoContent,
	SiteContent,
	SocialLink,
	UiContent,
} from "./types";

// The projects page lives at a different path per locale, so its quick link is added here.
const quickLinksFor = (locale: Locale): readonly QuickLink[] => [
	...siteIdentityContent.quickLinks,
	{ label: "Projects", href: projectsContent[locale].projectsPageHref },
];

// Newest first by the start of each project's period ("2025.03 – 2026.09").
const newestFirst = (items: readonly ProjectItem[]): readonly ProjectItem[] =>
	[...items].sort((a, b) => (b.period ?? "").localeCompare(a.period ?? ""));

export const contentByLocale: Record<Locale, SiteContent> = {
	"zh-TW": {
		...siteIdentityContent,
		...certificationsContent["zh-TW"],
		...communityConferenceContent["zh-TW"],
		...competitionsContent["zh-TW"],
		...experienceContent["zh-TW"],
		...seoContent["zh-TW"],
		...heroContent["zh-TW"],
		...presentationsContent["zh-TW"],
		...projectsContent["zh-TW"],
		...uiContent["zh-TW"],
		quickLinks: quickLinksFor("zh-TW"),
		projectItems: newestFirst(projectsContent["zh-TW"].projectItems),
	},
	en: {
		...siteIdentityContent,
		...certificationsContent.en,
		...communityConferenceContent.en,
		...competitionsContent.en,
		...experienceContent.en,
		...seoContent.en,
		...heroContent.en,
		...presentationsContent.en,
		...projectsContent.en,
		...uiContent.en,
		quickLinks: quickLinksFor("en"),
		projectItems: newestFirst(projectsContent.en.projectItems),
	},
};

export const getSiteContent = (locale: Locale) => contentByLocale[locale];
