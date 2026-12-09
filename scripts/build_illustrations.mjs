// Đóng gói SVG (assets/illustrations/undraw) thành chuỗi để react-native-svg đọc được.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const dir = new URL('../assets/illustrations/undraw/', import.meta.url);
const out = new URL('../src/assets/illustrations.ts', import.meta.url);

const entries = readdirSync(dir)
  .filter((name) => name.endsWith('.svg'))
  .sort()
  .map((name) => `  ${name.replace('.svg', '')}: ${JSON.stringify(readFileSync(new URL(name, dir), 'utf8').trim())},`);

writeFileSync(
  out,
  `// Sinh tự động bằng scripts/build_illustrations.mjs, đừng sửa tay.\nexport const illustrations = {\n${entries.join('\n')}\n} as const;\n\nexport type IllustrationName = keyof typeof illustrations;\n`,
);
console.log(`ok ${entries.length} illustrations`);
