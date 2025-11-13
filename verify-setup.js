#!/usr/bin/env node

/**
 * Setup Verification Script
 * Checks if all required environment variables are configured
 */

const fs = require('fs');
const path = require('path');

console.log('🔍 Verifying Setup...\n');

// Colors for console output
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
};

function checkFile(filePath, requiredVars) {
  const fullPath = path.join(__dirname, filePath);
  const exists = fs.existsSync(fullPath);
  
  if (!exists) {
    console.log(`${colors.red}❌${colors.reset} ${filePath} - NOT FOUND`);
    console.log(`   Create this file using ${filePath.replace('.env', 'env.example')} as template\n`);
    return { exists: false, vars: {} };
  }

  const content = fs.readFileSync(fullPath, 'utf8');
  const vars = {};
  const lines = content.split('\n');

  lines.forEach(line => {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith('#')) {
      const [key, ...valueParts] = trimmed.split('=');
      if (key && valueParts.length > 0) {
        vars[key.trim()] = valueParts.join('=').trim();
      }
    }
  });

  console.log(`${colors.green}✅${colors.reset} ${filePath} - Found`);
  
  const missing = [];
  requiredVars.forEach(varName => {
    if (!vars[varName] || vars[varName] === `your-${varName.toLowerCase().replace(/_/g, '-')}-here` || vars[varName].includes('your-')) {
      missing.push(varName);
      console.log(`   ${colors.red}⚠️  ${varName}${colors.reset} - Not configured`);
    } else {
      console.log(`   ${colors.green}✓${colors.reset} ${varName} - Configured`);
    }
  });

  if (missing.length > 0) {
    console.log(`   ${colors.yellow}Missing: ${missing.join(', ')}${colors.reset}\n`);
  } else {
    console.log(`   ${colors.green}All required variables configured!${colors.reset}\n`);
  }

  return { exists: true, vars, missing };
}

// Check backend .env
console.log(`${colors.blue}Backend Configuration:${colors.reset}`);
const backendCheck = checkFile('backend/.env', [
  'PORT',
  'MONGODB_URI',
  'JWT_SECRET',
  'GOOGLE_CLIENT_ID',
  'GOOGLE_CLIENT_SECRET',
  'FRONTEND_URL',
  'ADMIN_EMAILS',
  'STUDENT_DOMAINS'
]);

// Check frontend .env
console.log(`${colors.blue}Frontend Configuration:${colors.reset}`);
const frontendCheck = checkFile('frontend/.env', [
  'VITE_API_URL',
  'VITE_GOOGLE_CLIENT_ID'
]);

// Verify Client IDs match
if (backendCheck.exists && frontendCheck.exists) {
  const backendClientId = backendCheck.vars.GOOGLE_CLIENT_ID;
  const frontendClientId = frontendCheck.vars.VITE_GOOGLE_CLIENT_ID;
  
  if (backendClientId && frontendClientId) {
    if (backendClientId === frontendClientId) {
      console.log(`${colors.green}✅${colors.reset} Google Client IDs match`);
    } else {
      console.log(`${colors.red}❌${colors.reset} Google Client IDs do NOT match!`);
      console.log(`   Backend: ${backendClientId}`);
      console.log(`   Frontend: ${frontendClientId}`);
    }
  }
}

// Summary
console.log(`\n${colors.blue}Summary:${colors.reset}`);
const allGood = backendCheck.exists && frontendCheck.exists && 
                backendCheck.missing.length === 0 && 
                frontendCheck.missing.length === 0;

if (allGood) {
  console.log(`${colors.green}✅ All configuration files are set up correctly!${colors.reset}`);
  console.log(`\nNext steps:`);
  console.log(`1. Set up Google OAuth in Google Cloud Console`);
  console.log(`2. Configure MongoDB (local or Atlas)`);
  console.log(`3. Start backend: cd backend && npm start`);
  console.log(`4. Start frontend: cd frontend && npm run dev`);
  console.log(`\nSee COLLEGE_WEBSITE_SETUP.md for complete setup guide`);
} else {
  console.log(`${colors.yellow}⚠️  Some configuration is missing.${colors.reset}`);
  console.log(`\nPlease:`);
  if (!backendCheck.exists) {
    console.log(`- Create backend/.env using backend/env.example as template`);
  }
  if (!frontendCheck.exists) {
    console.log(`- Create frontend/.env using frontend/env.example as template`);
  }
  if (backendCheck.missing.length > 0 || frontendCheck.missing.length > 0) {
    console.log(`- Configure all required environment variables`);
  }
  console.log(`\nSee ENV_SETUP_GUIDE.md for detailed instructions`);
}

process.exit(allGood ? 0 : 1);


