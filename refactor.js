const fs = require('fs');
const path = require('path');

const filesToRefactor = [
  'web/src/app/(dashboard)/inbox/page.tsx',
  'web/src/components/inbox/QuestionCard.tsx',
  'web/src/components/inbox/ShareModal.tsx'
];

const replacements = [
  { regex: /bg-white/g, replacement: 'bg-surface' },
  { regex: /bg-zinc-900/g, replacement: 'bg-surface' },
  { regex: /border-slate-100/g, replacement: 'border-border' },
  { regex: /border-slate-200/g, replacement: 'border-border' },
  { regex: /border-gray-100/g, replacement: 'border-border' },
  { regex: /border-gray-200/g, replacement: 'border-border' },
  { regex: /text-\[#111827\]/g, replacement: 'text-textPrimary' },
  { regex: /text-\[#6B7280\]/g, replacement: 'text-textSecondary' },
  { regex: /text-slate-500/g, replacement: 'text-textSecondary' },
  { regex: /text-slate-600/g, replacement: 'text-textSecondary' },
  { regex: /text-gray-500/g, replacement: 'text-textSecondary' },
  { regex: /text-gray-600/g, replacement: 'text-textSecondary' },
  { regex: /text-slate-900/g, replacement: 'text-textPrimary' },
  { regex: /text-gray-900/g, replacement: 'text-textPrimary' },
  { regex: /bg-slate-50/g, replacement: 'bg-surface-secondary' },
  { regex: /bg-gray-50/g, replacement: 'bg-surface-secondary' },
  { regex: /hover:bg-slate-50/g, replacement: 'hover:bg-surface-secondary' },
  { regex: /hover:bg-gray-50/g, replacement: 'hover:bg-surface-secondary' },
  { regex: /bg-surface\/0/g, replacement: 'bg-transparent' },
];

for (const relPath of filesToRefactor) {
  const absolutePath = path.join('/Users/vlad/Documents/AQAW', relPath);
  if (fs.existsSync(absolutePath)) {
    let content = fs.readFileSync(absolutePath, 'utf8');
    
    // Perform replacements
    for (const { regex, replacement } of replacements) {
      content = content.replace(regex, replacement);
    }
    
    // Fix any bg-surface/XX where bg-white/XX was used (since it might break opacity)
    // Actually tailwind supports bg-surface/XX if surface is defined as RGB variables.
    // Let's just leave it as bg-surface/XX because we use CSS variables in globals.css. Wait, we use hex in globals.css for colors?
    // Let's check if opacity modifiers work with hex in Tailwind. Yes, Tailwind v3 supports opacity with hex colors!
    
    fs.writeFileSync(absolutePath, content, 'utf8');
    console.log(`Refactored ${relPath}`);
  } else {
    console.log(`Skipped ${relPath} (not found)`);
  }
}
