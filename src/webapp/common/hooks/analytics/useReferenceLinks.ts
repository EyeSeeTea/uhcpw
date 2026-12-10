import { useAppContext } from "../../../contexts/app-context";
import { useAnalytics } from "./useAnalytics";

export function useReferenceLinks() {
    const { generalContent } = useAppContext();
    const { sendPageView } = useAnalytics();

    return {
        abbreviationsLink: {
            href: generalContent?.abbreviations?.url || "https://cmyn.short.gy/abbreviations",
            target: "_blank",
            rel: "noopener noreferrer",
            onClick: () => sendPageView({ title: "Abbreviations" }),
        },
        glossaryLink: {
            href: generalContent?.glossary?.url || "https://cmyn.short.gy/glossary",
            target: "_blank",
            rel: "noopener noreferrer",
            onClick: () => sendPageView({ title: "Glossary" }),
        },
    };
}
