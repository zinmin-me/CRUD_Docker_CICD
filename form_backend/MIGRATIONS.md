# Database Migrations Guide

This project uses TypeORM migrations to manage database schema changes in production.

## Migration Files

Migration files are located in `src/migrations/` directory. Each migration file follows the naming pattern:
```
<Timestamp>-<MigrationName>.ts
```

## Available Commands

### Generate a new migration (auto-detect changes)
```bash
npm run migration:generate src/migrations/MigrationName
```

### Create an empty migration file
```bash
npm run migration:create src/migrations/MigrationName
```

### Run pending migrations
```bash
npm run migration:run
```

### Revert the last migration
```bash
npm run migration:revert
```

### Show migration status
```bash
npm run migration:show
```

## Production Deployment

### Automatic Migration Execution

Migrations are automatically run when the application starts in production mode (when `NODE_ENV=production`). This is configured in `app.module.ts`:

```typescript
migrationsRun: configService.get('NODE_ENV') === 'production',
```

### Manual Migration Execution

If you need to run migrations manually on the server:

```bash
# SSH into your server
ssh user@your-server-ip

# Navigate to the backend container
docker exec -it backend sh

# Run migrations
npm run migration:run
```

Or from outside the container:

```bash
docker exec -it backend npm run migration:run
```

## Creating a New Migration

### Step 1: Make changes to your entity

Edit `src/form/form.entity.ts` or create a new entity.

### Step 2: Generate migration

```bash
npm run migration:generate src/migrations/AddNewColumn
```

This will automatically detect changes and generate the migration file.

### Step 3: Review the migration

Check the generated migration file in `src/migrations/` to ensure it's correct.

### Step 4: Test locally

```bash
# Run migrations locally
npm run migration:run

# Test your application
npm run start:dev
```

### Step 5: Commit and deploy

```bash
git add src/migrations/
git commit -m "Add migration for new feature"
git push origin main
```

The migration will automatically run when deployed to production.

## Migration Best Practices

1. **Always review generated migrations** - Auto-generated migrations may need adjustments
2. **Test migrations locally** - Run migrations on a copy of production data
3. **Backup before migration** - Always backup your database before running migrations in production
4. **One feature per migration** - Keep migrations focused on a single change
5. **Never edit existing migrations** - Create a new migration to fix issues
6. **Use transactions** - Migrations run in transactions by default

## Troubleshooting

### Migration fails in production

1. Check the error logs:
   ```bash
   docker logs backend
   ```

2. Verify database connection:
   ```bash
   docker exec -it postgres-db psql -U postgres -d CRUD-DB
   ```

3. Check migration status:
   ```bash
   docker exec -it backend npm run migration:show
   ```

### Rollback a migration

If a migration causes issues:

```bash
# Revert the last migration
docker exec -it backend npm run migration:revert
```

## Current Migrations

- `1734067200000-InitialCreate.ts` - Creates the initial `forms` table
