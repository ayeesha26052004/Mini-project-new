"""Initial schema

Revision ID: 20241106_150900
Revises: 
Create Date: 2025-11-06 15:09:00.000000
"""
from __future__ import annotations

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql


# revision identifiers, used by Alembic.
revision = "20241106_150900"
down_revision = None
branch_labels = None
depends_on = None


DATASET_STATUS = sa.Enum("pending", "ready", "failed", name="datasetstatus")


def upgrade() -> None:
    op.execute("DROP TYPE IF EXISTS datasetstatus CASCADE")

    op.create_table(
        "user",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True, nullable=False),
        sa.Column("email", sa.String(length=255), nullable=False),
        sa.Column("full_name", sa.String(length=255), nullable=True),
        sa.Column("hashed_password", sa.String(length=255), nullable=False),
        sa.Column("role", sa.String(length=50), nullable=False, server_default="user"),
        sa.Column("is_active", sa.Boolean(), nullable=False, server_default=sa.text("true")),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.text("NOW()")),
    )
    op.create_index(op.f("ix_user_email"), "user", ["email"], unique=True)

    op.create_table(
        "dataset",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True, nullable=False),
        sa.Column("name", sa.String(length=255), nullable=False),
        sa.Column("description", sa.String(length=1024), nullable=True),
        sa.Column("storage_path", sa.String(length=512), nullable=False),
        sa.Column("samples", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("status", DATASET_STATUS, nullable=False, server_default="pending"),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.text("NOW()")),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.text("NOW()")),
        sa.Column("metadata", sa.JSON(), nullable=False, server_default=sa.text("'{}'::json")),
    )
    op.create_index(op.f("ix_dataset_name"), "dataset", ["name"], unique=True)



def downgrade() -> None:
    op.drop_table("dataset")
    op.drop_index(op.f("ix_user_email"), table_name="user")
    op.drop_table("user")

    DATASET_STATUS.drop(op.get_bind(), checkfirst=True)
