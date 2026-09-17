"""Real data migration: extended_fit_tags + two-part AI reasoning fields

Revision ID: c7f8e9d2a1b3
Revises: a3e7b19812df
Create Date: 2026-09-04 12:00:00.000000

Changes:
- companies: add extended_fit_tags (JSON) for secondary Micraft product fit tags
- lead_qualifications: add ai_reasoning_why (TEXT), ai_reasoning_source_trail (TEXT)
- business_requirements: add ai_reasoning_why (TEXT), ai_reasoning_source_trail (TEXT)
"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.engine.reflection import Inspector

revision = "c7f8e9d2a1b3"
down_revision = "a3e7b19812df"
branch_labels = None
depends_on = None


def _column_exists(table_name: str, column_name: str) -> bool:
    """Safe check: returns True if column already exists (handles re-runs gracefully)."""
    bind = op.get_bind()
    inspector = Inspector.from_engine(bind)
    columns = [col["name"] for col in inspector.get_columns(table_name)]
    return column_name in columns


def upgrade() -> None:
    # ── companies: extended_fit_tags ──────────────────────────────────────────
    if not _column_exists("companies", "extended_fit_tags"):
        op.add_column(
            "companies",
            sa.Column("extended_fit_tags", sa.JSON(), nullable=True)
        )

    # ── lead_qualifications: two-part AI reasoning ────────────────────────────
    if not _column_exists("lead_qualifications", "ai_reasoning_why"):
        op.add_column(
            "lead_qualifications",
            sa.Column("ai_reasoning_why", sa.Text(), nullable=True)
        )
    if not _column_exists("lead_qualifications", "ai_reasoning_source_trail"):
        op.add_column(
            "lead_qualifications",
            sa.Column("ai_reasoning_source_trail", sa.Text(), nullable=True)
        )

    # ── business_requirements: two-part AI reasoning ──────────────────────────
    if not _column_exists("business_requirements", "ai_reasoning_why"):
        op.add_column(
            "business_requirements",
            sa.Column("ai_reasoning_why", sa.Text(), nullable=True)
        )
    if not _column_exists("business_requirements", "ai_reasoning_source_trail"):
        op.add_column(
            "business_requirements",
            sa.Column("ai_reasoning_source_trail", sa.Text(), nullable=True)
        )


def downgrade() -> None:
    # Remove in reverse order
    with op.batch_alter_table("business_requirements") as batch_op:
        batch_op.drop_column("ai_reasoning_source_trail")
        batch_op.drop_column("ai_reasoning_why")

    with op.batch_alter_table("lead_qualifications") as batch_op:
        batch_op.drop_column("ai_reasoning_source_trail")
        batch_op.drop_column("ai_reasoning_why")

    with op.batch_alter_table("companies") as batch_op:
        batch_op.drop_column("extended_fit_tags")
