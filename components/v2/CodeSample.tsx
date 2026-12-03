import type { ReactNode } from 'react';
import { highlight } from 'fumadocs-core/highlight';
import { CodeBlock, Pre } from 'fumadocs-ui/components/codeblock';
import { cn } from '@/lib/cn';

/**
 * A highlighted code block rendered on the server with the same Shiki themes
 * and fumadocs CodeBlock (copy button included) that the docs pages use, so
 * no highlighter ships to the browser.
 */
export async function CodeSample({
  code,
  lang = 'ts',
  title,
  icon,
  className,
}: {
  code: string;
  lang?: 'ts' | 'tsx' | 'bash';
  title?: string;
  icon?: ReactNode;
  className?: string;
}) {
  return highlight(code, {
    lang,
    components: {
      pre: (props) => (
        <CodeBlock {...props} title={title} icon={icon} className={cn('my-0', props.className, className)}>
          <Pre>{props.children}</Pre>
        </CodeBlock>
      ),
    },
  });
}
