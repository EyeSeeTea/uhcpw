import React from "react";
import { Button } from "@material-ui/core";
import ReactMarkdown, { Components } from "react-markdown";
import styled from "styled-components";

import { colors } from "../../pages/app/themes/dhis2.theme";
import { useAnalytics } from "../../common/hooks/analytics/useAnalytics";
import { countBlankLinesBefore, hasText, splitLines } from "./countBlankLinesBefore";
import { isBelowLinkButton } from "./isBelowLinkButton";
import { remarkLineBreaks } from "./remarkLineBreaks";
import { keepUnindentedLinesOutOfLists, SummaryMarkdown } from "./keepUnindentedLinesOutOfLists";

type CountrySummaryProps = Readonly<{
    generalSummary: string;
    pageSummary: string;
}>;

const remarkPlugins = [remarkLineBreaks];

/**
 * Shows the general summary and, below it, the summary written for the page.
 * Between them there is always one blank line, because DHIS2 removes blank lines at the start and end of a text.
 */
export const CountrySummary: React.FC<CountrySummaryProps> = ({ generalSummary, pageSummary }) => {
    return (
        <div>
            {hasText(generalSummary) && <SummaryText text={generalSummary} />}
            {hasText(pageSummary) && <SummaryText text={pageSummary} textAbove={generalSummary} />}
        </div>
    );
};

type SummaryTextProps = Readonly<{
    text: string;
    textAbove?: string;
}>;

const SummaryText: React.FC<SummaryTextProps> = ({ text, textAbove = "" }) => {
    const { markdown, textLineNumbers } = React.useMemo(() => keepUnindentedLinesOutOfLists(text), [text]);
    const components = useCountrySummaryComponents(text, textAbove, textLineNumbers);

    return (
        <TextSection>
            <ReactMarkdown remarkPlugins={remarkPlugins} components={components}>
                {markdown}
            </ReactMarkdown>
        </TextSection>
    );
};

type SourcePosition = Readonly<{ position?: Readonly<{ start: Readonly<{ line: number }> }> }>;

function useCountrySummaryComponents(
    text: string,
    textAbove: string,
    textLineNumbers: SummaryMarkdown["textLineNumbers"]
): Readonly<Components> {
    return React.useMemo(() => {
        const lines = splitLines(text);
        const linesAbove = splitLines(textAbove);
        const textLineNumber = (node: SourcePosition) => {
            const markdownLineNumber = node.position?.start.line ?? 1;
            return textLineNumbers[markdownLineNumber - 1] ?? markdownLineNumber;
        };
        const blankLinesBefore = (node: SourcePosition) => countBlankLinesBefore(lines, textLineNumber(node));
        const isBelowButton = (node: SourcePosition) =>
            isBelowLinkButton([...linesAbove, ...lines], linesAbove.length + textLineNumber(node));

        return {
            a: ({ node, href, children }) => (
                <ButtonItem href={href} isBelowButton={isBelowButton(node)}>
                    {children}
                </ButtonItem>
            ),
            p: ({ node, children }) => <Paragraph $blankLinesBefore={blankLinesBefore(node)}>{children}</Paragraph>,
            ul: ({ node, children }) => <List $blankLinesBefore={blankLinesBefore(node)}>{children}</List>,
            li: ({ children }) => <ListItem>{children}</ListItem>,
            br: () => <LineGap />,
        };
    }, [text, textAbove, textLineNumbers]);
}

type ButtonItemProps = Readonly<{
    href?: string;
    isBelowButton: boolean;
    children: React.ReactNode;
}>;

const ButtonItem: React.FC<ButtonItemProps> = ({ href, isBelowButton, children }) => {
    const { redirectWithExternalLink } = useAnalytics();

    return (
        <ButtonLink
            href={href}
            target="_blank"
            rel="noreferrer"
            onClick={redirectWithExternalLink}
            $isBelowButton={isBelowButton}
        >
            <StyledButton>{children}</StyledButton>
        </ButtonLink>
    );
};

const LINE_HEIGHT = 1.5;
const BLOCK_GAP_PX = 4;
/** Empty space that a line of text has below its letters. */
const SPACE_BELOW_LETTERS_PX = 6;

type BlockProps = Readonly<{ $blankLinesBefore: number }>;

/** Every line is separated by the block gap. Each blank line written in the text adds one empty line. */
function marginTopForBlankLines({ $blankLinesBefore }: BlockProps): string {
    return `calc(${BLOCK_GAP_PX}px + ${$blankLinesBefore * LINE_HEIGHT}em)`;
}

const TextSection = styled.div`
    > :first-child {
        margin-block-start: 0;
    }

    & + & {
        margin-block-start: ${marginTopForBlankLines({ $blankLinesBefore: 1 })};
    }
`;

const LineGap = styled.span`
    display: block;
    height: ${BLOCK_GAP_PX}px;
`;

const Paragraph = styled.p<BlockProps>`
    margin-block: 0;
    margin-block-start: ${marginTopForBlankLines};
    line-height: ${LINE_HEIGHT};

    > a {
        display: inline-block;
        vertical-align: top;
    }
`;

const List = styled.ul<BlockProps>`
    margin-block: 0;
    margin-block-start: ${marginTopForBlankLines};
`;

const ListItem = styled.li`
    line-height: ${LINE_HEIGHT};

    & + & {
        margin-block-start: ${BLOCK_GAP_PX}px;
    }
`;

/** A button has no empty space below it like text has, so without this two buttons look closer than text and a button. */
const ButtonLink = styled.a<{ $isBelowButton: boolean }>`
    margin-block-start: ${({ $isBelowButton }) => ($isBelowButton ? SPACE_BELOW_LETTERS_PX : 0)}px;
`;

const StyledButton = styled(Button)`
    background-color: white;
    opacity: 1;
    padding: 5px 30px;
    color: ${colors.accentPrimary};
    text-transform: initial;
    border-radius: 40px;
    &:hover {
        background-color: ${colors.greyLight};
    }
`;
