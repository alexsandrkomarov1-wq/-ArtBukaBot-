"""Persist read-only EXIF evidence for uploaded original photos.

Revision ID: 0013_photo_metadata
Revises: 0012_media_processing_jobs
"""
from alembic import op
import sqlalchemy as sa

revision = "0013_photo_metadata"
down_revision = "0012_media_processing_jobs"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "photo_metadata",
        sa.Column("archive_item_id", sa.String(35), sa.ForeignKey("archive_items.archive_item_id"), primary_key=True),
        sa.Column("metadata_json", sa.Text(), nullable=False),
        sa.Column("extracted_at", sa.DateTime(timezone=True), nullable=False),
    )


def downgrade() -> None:
    raise RuntimeError("Photo provenance is retained; use a reviewed recovery migration.")
