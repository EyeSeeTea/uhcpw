export type GeneralContent = {
    footer: FooterContent;
    aboutUs: AboutUsContent;
    cookies: CookiesDisclaimerContent;
    abbreviations?: FileUrl;
    glossary?: FileUrl;
    regionalPageMobilePopUp: RegionalPageMobilePopUpContent;
};

type FileUrl = { url: string | undefined };

export type RegionalPageMobilePopUpContent = {
    disclaimer: string;
    buttonText: string;
    url: string;
};

export type FooterContent = {
    disclaimer: string;
};

export type AboutUsContent = {
    title: string;
    subtitle: string;
};

export type CookiesDisclaimerContent = {
    policyUrl: string;
};
