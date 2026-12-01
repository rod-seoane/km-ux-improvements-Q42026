import { copyFile, writeFile } from 'node:fs/promises';
// Both hosts can serve the site root; hash routing handles Pages deep links.
await copyFile('dist-km-prototype/km-prototype.html', 'dist-km-prototype/index.html');
await writeFile('dist-km-prototype/.nojekyll', '');
