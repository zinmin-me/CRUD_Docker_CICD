#!/usr/bin/env node

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

// Get migration name from command line arguments
const migrationName = process.argv[2];

if (!migrationName) {
  console.error('❌ Error: Migration name is required');
  console.log('Usage: npm run migration:generate MigrationName');
  console.log('Example: npm run migration:generate AddAddressToForms');
  process.exit(1);
}

// Generate current date-time string: YYYY_MM_DD_HH_MM_SS
const now = new Date();
const year = now.getFullYear();
const month = String(now.getMonth() + 1).padStart(2, '0');
const day = String(now.getDate()).padStart(2, '0');
const hours = String(now.getHours()).padStart(2, '0');
const minutes = String(now.getMinutes()).padStart(2, '0');
const seconds = String(now.getSeconds()).padStart(2, '0');

const dateTimeString = `${year}_${month}_${day}_${hours}_${minutes}_${seconds}`;
const newMigrationName = `${dateTimeString}-${migrationName}`;

console.log(`📝 Generating migration: ${newMigrationName}`);

try {
  // Step 1: Generate migration with TypeORM (will create with timestamp)
  console.log('Step 1: Generating migration with TypeORM...');
  execSync(
    `typeorm-ts-node-commonjs migration:generate -d src/data-source.ts src/migrations/Temp${migrationName}`,
    { stdio: 'inherit', cwd: process.cwd() }
  );

  // Step 2: Find the generated file (TypeORM adds timestamp prefix)
  const migrationsDir = path.join(process.cwd(), 'src', 'migrations');
  const files = fs.readdirSync(migrationsDir);
  
  // Find the file that contains our migration name
  const generatedFile = files.find(file => 
    file.includes(`Temp${migrationName}`) && file.endsWith('.ts')
  );

  if (!generatedFile) {
    console.error('❌ Error: Could not find generated migration file');
    process.exit(1);
  }

  const oldFilePath = path.join(migrationsDir, generatedFile);
  const newFilePath = path.join(migrationsDir, `${newMigrationName}.ts`);

  // Step 3: Read the generated file
  let fileContent = fs.readFileSync(oldFilePath, 'utf8');

  // Step 4: Update the class name inside the file
  // Extract the timestamp from the old filename
  const oldTimestamp = generatedFile.match(/^(\d+)-/)?.[1];
  if (oldTimestamp) {
    // Find the old class name (format: TempMigrationName + timestamp)
    const oldClassNameMatch = fileContent.match(/export class (\w+)/);
    if (oldClassNameMatch) {
      const oldClassName = oldClassNameMatch[1];
      // Create new class name: MigrationName + dateTimeString (without underscores)
      const classNameSuffix = dateTimeString.replace(/_/g, '');
      const newClassName = `${migrationName}${classNameSuffix}`;
      
      // Replace class name in the file (handle both export class and class declarations)
      fileContent = fileContent.replace(
        new RegExp(`export class ${oldClassName}`, 'g'),
        `export class ${newClassName}`
      );
      fileContent = fileContent.replace(
        new RegExp(`class ${oldClassName}`, 'g'),
        `class ${newClassName}`
      );
      
      // Replace the name property if it exists
      fileContent = fileContent.replace(
        new RegExp(`name = '${oldClassName}'`, 'g'),
        `name = '${newClassName}'`
      );
    }
  }

  // Step 5: Write to new file with correct name
  fs.writeFileSync(newFilePath, fileContent);

  // Step 6: Delete the old file
  fs.unlinkSync(oldFilePath);

  console.log(`✅ Migration created successfully: ${newMigrationName}.ts`);
  console.log(`📁 Location: src/migrations/${newMigrationName}.ts`);

} catch (error) {
  console.error('❌ Error generating migration:', error.message);
  process.exit(1);
}
