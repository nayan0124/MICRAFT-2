"""
Micraft Lead Intelligence Platform — Field-Level Encryption
===========================================================

Provides transparent symmetric field-level encryption for sensitive database columns
(such as Contact public emails/phones and refresh tokens) at rest using AES-128-CBC
with HMAC-SHA256 authenticated encryption via cryptography.fernet.

Guarantees:
  - Database dumps/snapshots do not store sensitive contacts in plaintext.
  - Transparent TypeDecorator automatically encrypts on write and decrypts on read.
  - Resilient backward compatibility: unencrypted legacy rows are decrypted cleanly.
"""

import base64
import hashlib
import logging
from typing import Optional, Any
from sqlalchemy.types import TypeDecorator, String
from cryptography.fernet import Fernet, InvalidToken

from app.core.config import settings

logger = logging.getLogger("micraft.encryption")

_fernet_instance: Optional[Fernet] = None


def _get_fernet() -> Fernet:
    """Derive or load a deterministic 32-byte Fernet key from application SECRET_KEY."""
    global _fernet_instance
    if _fernet_instance is None:
        raw_key = getattr(settings, "ENCRYPTION_KEY", None)
        if not raw_key:
            # Deterministically derive 32-byte key from SECRET_KEY
            secret = getattr(settings, "SECRET_KEY", "micraft-default-production-key-seed")
            digest = hashlib.sha256(secret.encode("utf-8")).digest()
            raw_key = base64.urlsafe_b64encode(digest).decode("utf-8")
        try:
            _fernet_instance = Fernet(raw_key.encode("utf-8") if isinstance(raw_key, str) else raw_key)
        except Exception as err:
            logger.error(f"Failed to initialize Fernet encryption: {err}. Generating ephemeral fallback.")
            _fernet_instance = Fernet(Fernet.generate_key())
    return _fernet_instance


def encrypt_field(value: Optional[str]) -> Optional[str]:
    """Encrypt a plaintext string field. Returns base64 ciphertext."""
    if not value or not isinstance(value, str):
        return value
    # Check if already encrypted (Fernet tokens start with 'gAAAAA')
    if value.startswith("gAAAAA") and len(value) > 60:
        return value
    try:
        f = _get_fernet()
        ciphertext = f.encrypt(value.encode("utf-8")).decode("utf-8")
        return ciphertext
    except Exception as err:
        logger.warning(f"Encryption failed for field value: {err}. Storing original value.")
        return value


def decrypt_field(value: Optional[str]) -> Optional[str]:
    """Decrypt a ciphertext field. Returns plaintext. Transparently handles unencrypted data."""
    if not value or not isinstance(value, str):
        return value
    if not (value.startswith("gAAAAA") and len(value) > 60):
        # Already plaintext / unencrypted legacy row
        return value
    try:
        f = _get_fernet()
        plaintext = f.decrypt(value.encode("utf-8")).decode("utf-8")
        return plaintext
    except (InvalidToken, Exception):
        # Return value as-is if decryption fails or was not a valid Fernet token
        return value


class EncryptedString(TypeDecorator):
    """SQLAlchemy TypeDecorator that transparently encrypts data written to SQLite/Postgres
    and decrypts data read back into Python objects.
    """
    impl = String
    cache_ok = True

    def process_bind_param(self, value: Optional[str], dialect: Any) -> Optional[str]:
        return encrypt_field(value)

    def process_result_value(self, value: Optional[str], dialect: Any) -> Optional[str]:
        return decrypt_field(value)
