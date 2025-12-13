# Migration Workflow - Step by Step

## Complete Process for Next Migration

### Step 1: Modify Your Entity

Edit `src/form/form.entity.ts` to add, change, or remove fields.

**Example: Adding a new field**
```typescript
@Entity('forms')
export class Form {
  // ... existing fields ...
  
  @Column({ nullable: true })  // ← Add new field
  address: string;
}
```

### Step 2: Generate Migration

**Option A: From Local Machine (Recommended)**
```bash
cd form_backend
DB_HOST=localhost DB_PORT=5434 DB_USERNAME=postgres DB_PASSWORD=godwithme DB_NAME=CRUD-DB npm run migration:generate AddAddressToForms
```

**Option B: Inside Docker Container**
```bash
# Make sure containers are running
docker-compose up -d

# Generate migration
docker-compose exec api npm run migration:generate AddAddressToForms
```

**Important:** 
- Just provide the migration name (e.g., `AddAddressToForms`) - the script will automatically add the date-time prefix
- Migration files will be named: `YYYY_MM_DD_HH_MM_SS-MigrationName.ts` (e.g., `2025_12_13_18_27_30-AddAddressToForms.ts`)
- Always use the correct database connection (port 5434 for Docker, or run inside container)

### Step 3: Review Generated Migration

Check the file in `src/migrations/`:
- Verify column types are correct
- Check nullable settings
- Ensure `down()` method correctly reverses the change

### Step 4: Test the Migration

**Option A: From Local Machine**
```bash
cd form_backend
DB_HOST=localhost DB_PORT=5434 DB_USERNAME=postgres DB_PASSWORD=godwithme DB_NAME=CRUD-DB npm run migration:run
```

**Option B: Inside Docker Container**
```bash
docker-compose exec api npm run migration:run
```

### Step 5: Verify the Migration

```bash
# Check migration status
DB_HOST=localhost DB_PORT=5434 DB_USERNAME=postgres DB_PASSWORD=godwithme DB_NAME=CRUD-DB npm run migration:show

# Check table structure
docker-compose exec postgres-db psql -U postgres -d CRUD-DB -c "\d forms"

# Check migrations table
docker-compose exec postgres-db psql -U postgres -d CRUD-DB -c "SELECT * FROM migrations ORDER BY id DESC;"
```

### Step 6: Commit and Deploy

```bash
# Add changed files
git add src/form/form.entity.ts
git add src/migrations/

# Commit
git commit -m "Add address field to forms table"

# Push to trigger deployment
git push origin main
```

**Note:** In production, migrations run automatically when `NODE_ENV=production` (configured in `app.module.ts`).

## Quick Reference Commands

### Generate Migration
```bash
# Local (with env vars)
DB_HOST=localhost DB_PORT=5434 DB_USERNAME=postgres DB_PASSWORD=godwithme DB_NAME=CRUD-DB npm run migration:generate MigrationName

# Docker container
docker-compose exec api npm run migration:generate MigrationName

# Example output: 2025_12_13_18_27_30-MigrationName.ts
```

### Run Migration
```bash
# Local (with env vars)
DB_HOST=localhost DB_PORT=5434 DB_USERNAME=postgres DB_PASSWORD=godwithme DB_NAME=CRUD-DB npm run migration:run

# Docker container
docker-compose exec api npm run migration:run
```

### Check Status
```bash
# Show pending migrations
DB_HOST=localhost DB_PORT=5434 DB_USERNAME=postgres DB_PASSWORD=godwithme DB_NAME=CRUD-DB npm run migration:show

# View table structure
docker-compose exec postgres-db psql -U postgres -d CRUD-DB -c "\d forms"
```

### Revert Last Migration
```bash
DB_HOST=localhost DB_PORT=5434 DB_USERNAME=postgres DB_PASSWORD=godwithme DB_NAME=CRUD-DB npm run migration:revert
```

## Common Migration Scenarios

### Add a Column
```typescript
// Entity
@Column({ nullable: true })
newField: string;
```
```bash
npm run migration:generate AddNewFieldToForms
# Creates: 2025_12_13_18_27_30-AddNewFieldToForms.ts
```

### Remove a Column
```typescript
// Remove the field from entity
```
```bash
npm run migration:generate RemoveOldFieldFromForms
# Creates: 2025_12_13_18_27_30-RemoveOldFieldFromForms.ts
```

### Change Column Type
```typescript
// Entity
@Column('varchar', { length: 255 })
email: string;
```
```bash
npm run migration:generate UpdateEmailColumnType
# Creates: 2025_12_13_18_27_30-UpdateEmailColumnType.ts
```

### Add Index
```typescript
// Entity
@Index()
@Column()
email: string;
```
```bash
npm run migration:generate AddEmailIndex
# Creates: 2025_12_13_18_27_30-AddEmailIndex.ts
```

## Troubleshooting

### Migration runs but column not visible
- **Problem:** Migration ran against wrong database
- **Solution:** Always specify correct DB connection:
  ```bash
  DB_HOST=localhost DB_PORT=5434 DB_NAME=CRUD-DB npm run migration:run
  ```

### "No changes detected"
- **Problem:** Entity file not saved or TypeORM can't detect changes
- **Solution:** 
  - Save the entity file
  - Check entity decorators are correct
  - Verify database connection

### Migration fails in production
- **Problem:** Database connection or permissions issue
- **Solution:**
  - Check production environment variables
  - Verify database is accessible
  - Check application logs: `docker logs backend`

## Best Practices

1. ✅ **Always test locally first** - Run migrations on local/Docker database before deploying
2. ✅ **Use descriptive names** - Migration names should clearly describe the change
3. ✅ **Review generated code** - Check the migration file before running
4. ✅ **One change per migration** - Keep migrations focused and atomic
5. ✅ **Never edit existing migrations** - Create a new migration to fix issues
6. ✅ **Backup before production** - Always backup database before production migrations
