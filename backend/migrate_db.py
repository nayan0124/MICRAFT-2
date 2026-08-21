"""
DEPRECATED: Manual migration script.
Schema migrations are now officially managed by Alembic.
Run `alembic upgrade head` from the `backend/` directory or let `app/main.py`
auto-migrate the database on startup.

This script remains only as a legacy fallback reference.
"""
from app.core.database import engine
from sqlalchemy import text, inspect

inspector = inspect(engine)
existing_cols = {col['name'] for col in inspector.get_columns('companies')}
print('Existing company columns:', sorted(existing_cols))

new_cols = [
    ('lead_id', 'VARCHAR'),
    ('date_collected', 'DATETIME'),
    ('lead_score_cached', 'INTEGER DEFAULT 0'),
    ('lead_priority', 'VARCHAR DEFAULT COLD'),
]

with engine.connect() as conn:
    for col_name, col_type in new_cols:
        if col_name not in existing_cols:
            print(f'  + Adding column: {col_name} {col_type}')
            conn.execute(text(f'ALTER TABLE companies ADD COLUMN {col_name} {col_type}'))
        else:
            print(f'  . Column already exists: {col_name}')
    conn.commit()

# Also check decision_makers table for index (SQLite doesn't need explicit index migration)
dm_cols = {col['name'] for col in inspector.get_columns('decision_makers')}
print('Decision maker columns:', sorted(dm_cols))

# Check contacts table
contacts_cols = {col['name'] for col in inspector.get_columns('contacts')}
print('Contact columns:', sorted(contacts_cols))

user_cols = {col['name'] for col in inspector.get_columns('users')} if inspector.has_table('users') else set()
user_new_cols = [
    ('refresh_token_hash', 'VARCHAR'),
    ('failed_login_attempts', 'INTEGER DEFAULT 0'),
    ('locked_until', 'DATETIME'),
]

with engine.connect() as conn:
    for col_name, col_type in user_new_cols:
        if col_name not in user_cols:
            print(f'  + Adding user column: {col_name} {col_type}')
            conn.execute(text(f'ALTER TABLE users ADD COLUMN {col_name} {col_type}'))
        else:
            print(f'  . User column already exists: {col_name}')
    conn.commit()

print('Migration complete.')
