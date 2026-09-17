"""add_role_scoping_columns

Revision ID: a3e7b19812df
Revises: 8f29ef8802c4
Create Date: 2026-08-17 16:00:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'a3e7b19812df'
down_revision: Union[str, Sequence[str], None] = '8f29ef8802c4'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Add sales_owner_id to companies and assigned_to_user_id to follow_up_tasks."""
    bind = op.get_bind()
    inspector = sa.inspect(bind)

    if 'companies' in inspector.get_table_names():
        comp_cols = [c['name'] for c in inspector.get_columns('companies')]
        if 'sales_owner_id' not in comp_cols:
            with op.batch_alter_table('companies') as batch_op:
                batch_op.add_column(sa.Column('sales_owner_id', sa.Integer(), nullable=True))
                batch_op.create_foreign_key('fk_companies_sales_owner_id', 'users', ['sales_owner_id'], ['id'], ondelete='SET NULL')
                batch_op.create_index('ix_companies_sales_owner_id', ['sales_owner_id'], unique=False)

    if 'follow_up_tasks' in inspector.get_table_names():
        task_cols = [c['name'] for c in inspector.get_columns('follow_up_tasks')]
        if 'assigned_to_user_id' not in task_cols:
            with op.batch_alter_table('follow_up_tasks') as batch_op:
                batch_op.add_column(sa.Column('assigned_to_user_id', sa.Integer(), nullable=True))
                batch_op.create_foreign_key('fk_follow_up_tasks_assigned_to_user_id', 'users', ['assigned_to_user_id'], ['id'], ondelete='SET NULL')
                batch_op.create_index('ix_follow_up_tasks_assigned_to_user_id', ['assigned_to_user_id'], unique=False)


def downgrade() -> None:
    """Revert role scoping columns."""
    with op.batch_alter_table('follow_up_tasks') as batch_op:
        batch_op.drop_index('ix_follow_up_tasks_assigned_to_user_id')
        batch_op.drop_constraint('fk_follow_up_tasks_assigned_to_user_id', type_='foreignkey')
        batch_op.drop_column('assigned_to_user_id')

    with op.batch_alter_table('companies') as batch_op:
        batch_op.drop_index('ix_companies_sales_owner_id')
        batch_op.drop_constraint('fk_companies_sales_owner_id', type_='foreignkey')
        batch_op.drop_column('sales_owner_id')
