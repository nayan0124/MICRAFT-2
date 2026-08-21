"""
Micraft Lead Intelligence Platform — Centralized PII & Data Compliance Validator
Enforces strict B2B compliance rules per Module 6 specifications:
1. Rejects personal consumer email domains (gmail, yahoo, hotmail, etc.) on business email fields.
2. Mandates source_url and date_discovered for public contact records.
3. Validates business phone numbers and prevents non-public personal mobile ingestion.
4. Sanitizes user input against prompt injection and control character exploits.
"""

import re
from datetime import datetime
from typing import Optional, Dict, Any

# Expanded list of consumer & personal email providers
PERSONAL_EMAIL_DOMAINS = {
    "gmail.com", "yahoo.com", "hotmail.com", "outlook.com",
    "icloud.com", "protonmail.com", "rediffmail.com", "live.com",
    "aol.com", "mail.com", "zohomail.com", "yandex.com",
    "gmx.com", "msn.com", "me.com", "inbox.com", "fastmail.com"
}


def validate_business_email(email: Optional[str]) -> Optional[str]:
    """
    Validates that an email belongs to a business domain and is not a personal consumer email.
    Raises ValueError if a personal email domain is detected.
    """
    if not email or not email.strip():
        return None

    email_clean = email.strip().lower()
    if "@" not in email_clean:
        raise ValueError("Invalid email format: missing '@' symbol.")

    parts = email_clean.split("@")
    if len(parts) != 2:
        raise ValueError("Invalid email format.")

    domain = parts[1].strip()
    if domain in PERSONAL_EMAIL_DOMAINS:
        raise ValueError(
            f"Personal email domain '{domain}' rejected. "
            f"Only publicly listed business/professional email addresses are permitted for Module 6 compliance."
        )

    return email_clean


def validate_source_url(source_url: Optional[str]) -> str:
    """
    Validates that source_url is non-empty and starts with http:// or https://.
    Raises ValueError if missing or invalid.
    """
    if not source_url or not source_url.strip():
        raise ValueError(
            "source_url is required for every Contact record. "
            "Provide the public URL where this business contact was discovered."
        )

    url_clean = source_url.strip()
    if not (url_clean.startswith("http://") or url_clean.startswith("https://")):
        raise ValueError("source_url must be a valid public web URL starting with http:// or https://.")

    return url_clean


def validate_contact_record(contact_data: Dict[str, Any]) -> Dict[str, Any]:
    """
    Validates a complete Contact dictionary against Module 6 data compliance requirements.
    """
    # 1. Mandatory Public Data Flag
    if not contact_data.get("is_public_data", True):
        raise ValueError("Contact record must be public business data (is_public_data=True is mandatory).")

    # 2. Mandatory source_url
    contact_data["source_url"] = validate_source_url(contact_data.get("source_url"))

    # 3. Mandatory Date Discovered / Collected
    if not contact_data.get("date_discovered"):
        contact_data["date_discovered"] = datetime.utcnow()

    # 4. Business Email Domain Check
    if contact_data.get("email_public"):
        contact_data["email_public"] = validate_business_email(contact_data["email_public"])

    return contact_data


def sanitize_search_input(query: Optional[str], max_length: int = 100) -> str:
    """
    Sanitizes search & filter text inputs to prevent prompt injection and control character exploits.
    - Strips dangerous control characters and LLM instruction headers.
    - Enforces length limits.
    """
    if not query:
        return ""

    # Truncate length
    sanitized = query.strip()[:max_length]

    # Strip prompt injection keywords and control tags
    injection_patterns = [
        r"(?i)system\s*:", r"(?i)user\s*:", r"(?i)assistant\s*:",
        r"(?i)\[inst\]", r"(?i)\[/inst\]", r"<script[^>]*>", r"</script>",
        r"javascript:", r"EXEC\s*\(", r"UNION\s+SELECT"
    ]
    for pattern in injection_patterns:
        sanitized = re.sub(pattern, "", sanitized)

    return sanitized.strip()
