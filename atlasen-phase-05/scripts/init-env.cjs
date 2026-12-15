#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const directory = path.join(root, 'SETUP-KIT', 'private-config');
const example = path.join(directory, '.env.example');
const target = path.join(directory, '.env');

if (!fs.existsSync(example)) {
  console.error('ATLASEN .env.example template was not found.');
  process.exit(2);
}

fs.mkdirSync(directory, { recursive: true });

if (fs.existsSync(target)) {
  console.log('ATLASEN private config already exists. It was left unchanged.');
  console.log('Run pnpm env:check to validate it without printing secret values.');
  process.exit(0);
}

try {
  fs.copyFileSync(example, target, fs.constants.COPYFILE_EXCL);
  if (process.platform !== 'win32') {
    fs.chmodSync(target, 0o600);
  }
  console.log('Created SETUP-KIT/private-config/.env from the template.');
  console.log('Open the file locally, add only the provider credentials you need, then run pnpm env:check.');
  console.log('The file is Git-ignored and will not be uploaded automatically to Vercel.');
} catch (error) {
  if (error && typeof error === 'object' && 'code' in error && error.code === 'EEXIST') {
    console.log('ATLASEN private config already exists. It was left unchanged.');
    process.exit(0);
  }
  console.error('Could not create the ATLASEN private config file.');
  process.exit(1);
}
