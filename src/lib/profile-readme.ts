import 'server-only';

import { remark } from 'remark';
import html from 'remark-html';

const README_URL = 'https://raw.githubusercontent.com/navkul/navkul/main/README.md';
const PREVIOUS_HOBBIES_PARAGRAPHS = [
  '[@Catan](https://arnavkulkarni.com/catan) Considering going pro',
  "In my free time, I'm running/lifting or playing/watching soccer - Arsenal fan, unfortunately",
];
const HOBBIES =
  "In my free time, I'm either playing [Catan](/catan), running, lifting or playing/watching soccer - Arsenal fan, unfortunately.";
const FALLBACK_README = `[@Boston University](https://www.youtube.com/watch?v=dQw4w9WgXcQ) CS, Economics

[@CASP Systems Lab](https://sites.bu.edu/casp/) Scalable & efficient stream processing systems

[@Grepr](https://www.grepr.ai/) Real-time ML systems - Prev 2x. SWE intern`;

export async function getProfileReadmeHtml(): Promise<string> {
  let markdown = FALLBACK_README;

  try {
    const response = await fetch(README_URL, {
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) throw new Error(`GitHub README returned ${response.status}`);
    const readme = await response.text();
    if (!readme.trim()) throw new Error('GitHub README was empty');
    markdown = readme;
  } catch {
    console.warn('GitHub profile README unavailable; using the fallback intro.');
  }

  // Keep the GitHub intro synced while preserving the site's informal version.
  markdown = markdown.replace(
    '[@Boston University](https://www.bu.edu/)',
    '[@Boston University](https://www.youtube.com/watch?v=dQw4w9WgXcQ)',
  );
  const paragraphs = markdown.trimEnd().split(/\r?\n[ \t]*\r?\n/);
  markdown = [
    ...paragraphs.filter(
      (paragraph) =>
        !PREVIOUS_HOBBIES_PARAGRAPHS.includes(paragraph.trim()) && paragraph.trim() !== HOBBIES,
    ),
    HOBBIES,
  ].join('\n\n');

  // Sanitize the combined Markdown before inserting its rendered HTML into the page.
  return (await remark().use(html, { sanitize: true }).process(markdown)).toString();
}
