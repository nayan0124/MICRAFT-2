from sqlalchemy import text
from app.core.database import engine

tables = ['lead_qualifications', 'lead_scores', 'product_recommendations', 'business_requirements']
with engine.connect() as conn:
    for t in tables:
        try:
            conn.execute(text(f"ALTER TABLE {t} ADD COLUMN generation_method VARCHAR NOT NULL DEFAULT 'rule_based'"))
            print(f"Added generation_method to {t}")
        except Exception as e:
            print(f"{t}: {e}")
    conn.commit()
print("Migration patch complete.")
