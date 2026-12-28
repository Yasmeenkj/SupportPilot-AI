
from sqlalchemy import text
from backend.database.connection import engine

with engine.begin() as connection:
    connection.execute(
        text("""
            ALTER TABLE tickets
            ADD COLUMN IF NOT EXISTS category VARCHAR(100)
            DEFAULT 'Unclassified'
        """)
    )

print("Database schema updated successfully!")
