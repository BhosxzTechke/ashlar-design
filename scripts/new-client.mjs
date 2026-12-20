// new-client.mjs - create the standard folders for a NEW website/client (run once per client).
// usage (from your project folder): node <skill>/scripts/new-client.mjs <slug> "<Client name>" <https://live-site.com/>
//   <skill> is where this skill lives, e.g. ~/.claude/skills/ashlar or .claude/skills/ashlar
// It never overwrites a file that already exists.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const [slug, name = slug, site = '(add live URL)'] = process.argv.slice(2);
if (!slug || !/^[a-z0-9-]+$/.test(slug)) { console.log('usage: node new-client.mjs <slug-like-this> "<Client name>" <live url>'); process.exit(1); }
const here = path.dirname(fileURLToPath(import.meta.url));
const dirs = [`preview/${slug}`, `copy/${slug}`, `_research/${slug}/live`, `_research/${slug}/refs`, `_shots/${slug}`, `elementor/${slug}/home/json`, `elementor/${slug}/header-footer/json`, `elementor/${slug}/style-code`, `elementor/${slug}/tools`, 'elementor/_shared'];
for (const d of dirs) fs.mkdirSync(d, { recursive: true });
const put = (f, s) => { if (!fs.existsSync(f)) { fs.writeFileSync(f, s); console.log('created', f); } };
put('elementor/_shared/lib.mjs', fs.readFileSync(path.join(here, 'lib', 'elementor-kit.mjs'), 'utf8'));
put(`_research/${slug}/notes.md`, `# ${name} research notes\n\nLive site: ${site}\n\n(numbers only: section sizes, padding, type, colours, hover and motion)\n`);
put(`_research/${slug}/patterns-used.md`, `# Patterns used: ${name}\nFill this in after the build (see references/quality-and-motion.md section 3). Read the last 2-3 clients' logs before planning a new one.\n\n| Lever | What this build used | Came from |\n|---|---|---|\n| Hero type | | |\n| Section skeleton | | |\n| Heading system | | |\n| Lists / cards | | |\n| Background rhythm | | |\n| Signature motion | | |\n| Palette and type | | |\n| Reference-derived devices | | |\n`);
put(`copy/${slug}/home.md`, `# ${name} home copy\nSTATUS: DRAFT\nLegend: [PLACEHOLDER] client-only fact · \`SAMPLE\` preview-only guess · [TO CONFIRM] drafted, client must confirm\n`);
put(`elementor/${slug}/README-START-HERE.txt`, `${name}: how to import (write it in the user's language)\n1) ...\n`);
put(`elementor/${slug}/tools/build.mjs`, `// elementor/${slug}/tools/build.mjs - generates the Elementor JSON for ${name}.\n// Shared helpers live in elementor/_shared/lib.mjs (do not copy them here).\nimport { createKit } from '../../_shared/lib.mjs';\nconst kit = createKit({ uploads: '${site.replace(/\/$/, '')}/wp-content/uploads/' });\nconsole.log('build.mjs for ${name}: add sections here (wrote 0 sections).');\n`);
console.log('done:', slug);
