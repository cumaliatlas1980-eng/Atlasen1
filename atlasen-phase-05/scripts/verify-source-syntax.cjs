const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');

const root = path.resolve(__dirname, '..');
const sourceRoots = ['apps', 'packages'];
const ignored = new Set(['node_modules', '.next', 'dist', '.test-dist', 'generated', 'coverage']);
const files = [];
function visit(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (entry.isDirectory() && ignored.has(entry.name)) continue;
    const full = path.join(directory, entry.name);
    if (entry.isDirectory()) visit(full);
    else if (/\.(ts|tsx|mts|cts)$/.test(entry.name) && !entry.name.endsWith('.d.ts') && !entry.name.endsWith('.d.cts') && !entry.name.endsWith('.d.mts')) files.push(full);
  }
}
for (const directory of sourceRoots) visit(path.join(root, directory));
let failures = 0;
for (const file of files) {
  const source = fs.readFileSync(file, 'utf8');
  let result;
  try {
    result = ts.transpileModule(source, {
      fileName: file,
      reportDiagnostics: true,
      compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, jsx: ts.JsxEmit.ReactJSX, experimentalDecorators: true },
    });
  } catch (error) {
    failures += 1;
    process.stderr.write(`${path.relative(root, file)}: transpile failure: ${error instanceof Error ? error.message : String(error)}\n`);
    continue;
  }
  const errors = (result.diagnostics ?? []).filter((item) => item.category === ts.DiagnosticCategory.Error);
  if (errors.length) {
    failures += errors.length;
    for (const item of errors) {
      const message = ts.flattenDiagnosticMessageText(item.messageText, '\n');
      process.stderr.write(`${path.relative(root, file)}: ${message}\n`);
    }
  }
}
if (failures) {
  process.stderr.write(`Syntax check failed: ${failures} error(s) across ${files.length} file(s).\n`);
  process.exitCode = 1;
} else {
  process.stdout.write(`Syntax check passed: ${files.length} TypeScript source file(s). This is not a semantic typecheck or framework build.\n`);
}
