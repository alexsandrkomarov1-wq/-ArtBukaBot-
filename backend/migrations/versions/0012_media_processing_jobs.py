"""Add durable private media processing queue.
Revision ID: 0012_media_processing_jobs
Revises: 0011_google_drive_oauth
"""
from alembic import op
import sqlalchemy as sa
revision = "0012_media_processing_jobs"
down_revision = "0011_google_drive_oauth"
branch_labels = None
depends_on = None
def upgrade() -> None:
    op.create_table(
        "media_processing_jobs",
        sa.Column("job_id", sa.String(35), primary_key=True),
        sa.Column("archive_item_id", sa.String(35), sa.ForeignKey("archive_items.archive_item_id"), nullable=False, unique=True),
        sa.Column("source_blob_id", sa.String(35), sa.ForeignKey("stored_blobs.blob_id"), nullable=False),
        sa.Column("state", sa.String(24), nullable=False, server_default="queued"),
        sa.Column("attempt_count", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("next_attempt_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("lease_until", sa.DateTime(timezone=True), nullable=True),
        sa.Column("last_error_code", sa.String(100), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_media_processing_jobs_state", "media_processing_jobs", ["state"])
    op.create_index("ix_media_processing_jobs_next_attempt_at", "media_processing_jobs", ["next_attempt_at"])
    op.create_index("ix_media_processing_jobs_source_blob_id", "media_processing_jobs", ["source_blob_id"])
def downgrade() -> None:
    raise RuntimeError("Media processing history is retained; use a reviewed recovery migration.")
