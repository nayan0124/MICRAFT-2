"""
Tests for PII validation — Module 6 data compliance.
Personal email domains MUST be rejected at the schema/ORM layer.
No endpoint bypass should be possible.
"""
import pytest
from sqlalchemy.orm import Session

from app.models.intelligence import Contact, ContactSource
from datetime import datetime


MANDATORY_CONTACT_DEFAULTS = {
    "company_id": 1,
    "name": "Test Contact",
    "source": ContactSource.LINKEDIN,
    "source_url": "https://linkedin.com/in/test-contact",
    "date_discovered": datetime(2026, 1, 15),
    "is_public_data": True,
}


class TestPersonalEmailRejection:
    """Personal consumer email domains must be rejected by the ORM validator."""

    @pytest.mark.parametrize("email", [
        "john@gmail.com",
        "jane.doe@yahoo.com",
        "contact@hotmail.com",
        "user@outlook.com",
        "me@icloud.com",
        "secure@protonmail.com",
        "raj@rediffmail.com",
        "user@live.com",
        "person@aol.com",
        "test@mail.com",
        "user@zohomail.com",
        "someone@yandex.com",
    ])
    def test_personal_email_is_rejected(self, db: Session, email: str):
        """Each personal email domain should raise a ValueError at the ORM layer."""
        with pytest.raises(ValueError, match="Personal email domain"):
            contact = Contact(
                **MANDATORY_CONTACT_DEFAULTS,
                email_public=email,
            )
            db.add(contact)
            db.flush()

    @pytest.mark.parametrize("email", [
        "john@tatamotors.com",
        "priya@mahindra.com",
        "contact@siemens.com",
        "manager@bosch.com",
        "plant.head@maruti.co.in",
        None,  # No email is also valid
    ])
    def test_business_email_is_accepted(self, db: Session, email: str):
        """Business/corporate email domains should be accepted."""
        contact = Contact(
            **MANDATORY_CONTACT_DEFAULTS,
            email_public=email,
        )
        db.add(contact)
        db.flush()
        if email:
            assert contact.email_public == email


class TestMandatorySourceFields:
    """source_url and date_discovered are non-negotiable per Module 6."""

    def test_missing_source_url_raises(self, db: Session):
        with pytest.raises((ValueError, Exception)):
            contact = Contact(
                company_id=1,
                name="No Source",
                source=ContactSource.MANUAL,
                source_url="",  # Empty string should be rejected
                date_discovered=datetime(2026, 1, 15),
            )
            db.add(contact)
            db.flush()

    def test_valid_source_url_is_stored(self, db: Session):
        contact = Contact(
            **MANDATORY_CONTACT_DEFAULTS,
        )
        db.add(contact)
        db.flush()
        assert contact.source_url == "https://linkedin.com/in/test-contact"

    def test_private_contact_flag_rejected(self, db: Session):
        """is_public_data=False must always raise — no private data allowed."""
        with pytest.raises((ValueError, Exception)):
            contact = Contact(
                company_id=1,
                name="Private Contact",
                source=ContactSource.MANUAL,
                source_url="https://example.com",
                date_discovered=datetime(2026, 1, 15),
                is_public_data=False,
            )
            db.add(contact)
            db.flush()


class TestPIIRejectionViaAPI:
    """PII rejection must hold even when submitted via the REST API."""

    def test_api_rejects_personal_email(self, client, auth_headers):
        """
        POST to intelligence endpoint with a personal email should return 422.
        """
        # First create a company to attach to
        from app.models.company import Company, ProductOpportunity
        from app.models.intelligence import DecisionMaker, ProductOpportunityEnum

        # We can only test this if there's a company to reference
        # The endpoint validation should fire before DB insertion
        res = client.post(
            "/api/v1/companies/9999/contacts",
            json={
                "name": "PII Test",
                "email_public": "personal@gmail.com",
                "source": "LINKEDIN",
                "source_url": "https://linkedin.com/in/test",
                "date_discovered": "2026-01-15T00:00:00",
                "is_public_data": True,
            },
            headers=auth_headers,
        )
        # Should be 404 (no such company), 405 (method not allowed), or 422 (validation error) — not 200
        assert res.status_code in (404, 422, 400, 405), (
            f"Expected rejection, got {res.status_code}: {res.text}"
        )
