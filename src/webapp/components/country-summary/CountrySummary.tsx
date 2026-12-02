import React from "react";
import { Button } from "@material-ui/core";
import ReactMarkdown, { Components } from "react-markdown";
import styled from "styled-components";

import { colors } from "../../pages/app/themes/dhis2.theme";
import { useAnalytics } from "../../common/hooks/analytics/useAnalytics";
import { countBlankLinesBefore, hasText, splitLines } from "./countBlankLinesBefore";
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
            {hasText(pageSummary) && <SummaryText text={pageSummary} />}
        </div>
    );
};

type SummaryTextProps = Readonly<{
    text: string;
}>;

const SummaryText: React.FC<SummaryTextProps> = ({ text }) => {
    const { markdown, textLineNumbers } = React.useMemo(() => keepUnindentedLinesOutOfLists(text), [text]);
    const components = useCountrySummaryComponents(text, textLineNumbers);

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
    textLineNumbers: SummaryMarkdown["textLineNumbers"]
): Readonly<Components> {
    return React.useMemo(() => {
        const lines = splitLines(text);
        const blankLinesBefore = (node: SourcePosition) => {
            const markdownLineNumber = node.position?.start.line ?? 1;
            return countBlankLinesBefore(lines, textLineNumbers[markdownLineNumber - 1] ?? markdownLineNumber);
        };

        return {
            a: ({ href, children }) => <ButtonItem href={href}>{children}</ButtonItem>,
            p: ({ node, children }) => <Paragraph $blankLinesBefore={blankLinesBefore(node)}>{children}</Paragraph>,
            ul: ({ node, children }) => <List $blankLinesBefore={blankLinesBefore(node)}>{children}</List>,
            li: ({ children }) => <ListItem>{children}</ListItem>,
            br: () => <LineGap />,
        };
    }, [text, textLineNumbers]);
}

type ButtonItemProps = Readonly<{
    href?: string;
    children: React.ReactNode;
}>;

const ButtonItem: React.FC<ButtonItemProps> = ({ href, children }) => {
    const { redirectWithExternalLink } = useAnalytics();

    return (
        <a href={href} target="_blank" rel="noreferrer" onClick={redirectWithExternalLink}>
            <StyledButton>{children}</StyledButton>
        </a>
    );
};

const LINE_HEIGHT = 1.5;
const BLOCK_GAP_PX = 4;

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
