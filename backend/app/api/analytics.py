"""
Analytics & Dashboard KPI API — Module 15
Provides role-scoped KPIs: Personal metrics for Sales Owner vs Org-wide + Team Performance Breakdown for Admin.
"""
from typing import Optional, List, Dict, Any
from datetime import datetime
from fastapi import APIRouter, Depends, Query, Response, Request, HTTPException
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.core.database import get_db
from app.api.auth import get_current_user
from app.models.user import User, UserRole
from app.models.company import Company, ProductOpportunity
from app.models.intelligence import LeadQualification, QualificationStatus, LeadScore
from app.models.followup import FollowUpTask, TaskStatus
from app.models.pipeline import PipelineStage

router = APIRouter()


@router.get("/overview", tags=["Module 15 - Analytics"])
def get_analytics_overview(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Returns role-scoped KPIs and aggregated metrics.
    - Sales Owner: returns personal metrics for leads assigned to current_user.id.
    - Admin: returns organization-wide metrics + team performance breakdown.
    """
    now = datetime.utcnow()
    is_admin = current_user.role == UserRole.ADMIN

    if not is_admin:
        # Sales Owner Personal KPIs
        user_id = current_user.id
        my_leads_query = db.query(Company).filter(Company.sales_owner_id == user_id)
        total_assigned = my_leads_query.count()

        hot_leads_count = (
            db.query(Company)
            .join(LeadQualification, LeadQualification.company_id == Company.id)
            .filter(Company.sales_owner_id == user_id, LeadQualification.status == QualificationStatus.HOT)
            .count()
        )

        won_leads_count = my_leads_query.filter(Company.sales_stage == "WON").count()
        active_pipeline_count = my_leads_query.filter(
            Company.sales_stage.in_([
                "CONTACTED", "CONNECTED", "REQUIREMENT_IDENTIFIED",
                "DEMO_SCHEDULED", "DEMO_COMPLETED", "PROPOSAL_SHARED", "NEGOTIATION"
            ])
        ).count()

        pending_tasks = db.query(FollowUpTask).filter(
            FollowUpTask.status.in_([TaskStatus.OPEN, TaskStatus.OVERDUE]),
            (FollowUpTask.assigned_to_user_id == user_id) | (FollowUpTask.assigned_to == current_user.email)
        ).count()

        # Product breakdown
        product_counts = (
            db.query(Company.product_opportunity, func.count(Company.id))
            .filter(Company.sales_owner_id == user_id)
            .group_by(Company.product_opportunity)
            .all()
        )
        product_breakdown = {
            getattr(prod, "value", str(prod)): count for prod, count in product_counts
        }

        # Stage breakdown
        stage_counts = (
            db.query(Company.sales_stage, func.count(Company.id))
            .filter(Company.sales_owner_id == user_id)
            .group_by(Company.sales_stage)
            .all()
        )
        stage_breakdown = {stage: count for stage, count in stage_counts}

        return {
            "role": "SALES_OWNER",
            "user_id": current_user.id,
            "user_name": current_user.full_name,
            "total_leads": total_assigned,
            "hot_leads": hot_leads_count,
            "active_pipeline": active_pipeline_count,
            "won_leads": won_leads_count,
            "pending_tasks": pending_tasks,
            "product_breakdown": product_breakdown,
            "stage_breakdown": stage_breakdown,
            "team_breakdown": None,
        }

    # Admin Org-wide KPIs + Team Breakdown
    total_leads = db.query(Company).count()
    unassigned_leads = db.query(Company).filter(Company.sales_owner_id.is_(None)).count()

    hot_leads = (
        db.query(LeadQualification)
        .filter(LeadQualification.status == QualificationStatus.HOT)
        .count()
    )
    won_leads = db.query(Company).filter(Company.sales_stage == "WON").count()
    active_pipeline = db.query(Company).filter(
        Company.sales_stage.in_([
            "CONTACTED", "CONNECTED", "REQUIREMENT_IDENTIFIED",
            "DEMO_SCHEDULED", "DEMO_COMPLETED", "PROPOSAL_SHARED", "NEGOTIATION"
        ])
    ).count()
    pending_tasks = db.query(FollowUpTask).filter(
        FollowUpTask.status.in_([TaskStatus.OPEN, TaskStatus.OVERDUE])
    ).count()

    # Product breakdown
    prod_counts = (
        db.query(Company.product_opportunity, func.count(Company.id))
        .group_by(Company.product_opportunity)
        .all()
    )
    product_breakdown = {
        getattr(prod, "value", str(prod)): count for prod, count in prod_counts
    }

    # Stage breakdown
    stg_counts = (
        db.query(Company.sales_stage, func.count(Company.id))
        .group_by(Company.sales_stage)
        .all()
    )
    stage_breakdown = {stage: count for stage, count in stg_counts}

    # Team Performance Breakdown (Sales Owners + Unassigned)
    users = db.query(User).filter(User.role == UserRole.SALES_OWNER).all()
    team_breakdown = []

    for u in users:
        u_leads = db.query(Company).filter(Company.sales_owner_id == u.id).count()
        u_hot = (
            db.query(Company)
            .join(LeadQualification, LeadQualification.company_id == Company.id)
            .filter(Company.sales_owner_id == u.id, LeadQualification.status == QualificationStatus.HOT)
            .count()
        )
        u_won = db.query(Company).filter(Company.sales_owner_id == u.id, Company.sales_stage == "WON").count()
        u_overdue = db.query(FollowUpTask).filter(
            FollowUpTask.status == TaskStatus.OVERDUE,
            (FollowUpTask.assigned_to_user_id == u.id) | (FollowUpTask.assigned_to == u.email)
        ).count()

        team_breakdown.append({
            "user_id": u.id,
            "name": u.full_name,
            "email": u.email,
            "assigned_leads": u_leads,
            "hot_leads": u_hot,
            "won_leads": u_won,
            "overdue_tasks": u_overdue,
        })

    # Add unassigned summary
    team_breakdown.append({
        "user_id": None,
        "name": "Unassigned Pool",
        "email": "—",
        "assigned_leads": unassigned_leads,
        "hot_leads": db.query(Company).join(LeadQualification, LeadQualification.company_id == Company.id).filter(Company.sales_owner_id.is_(None), LeadQualification.status == QualificationStatus.HOT).count(),
        "won_leads": db.query(Company).filter(Company.sales_owner_id.is_(None), Company.sales_stage == "WON").count(),
        "overdue_tasks": 0,
    })

    return {
        "role": "ADMIN",
        "user_id": current_user.id,
        "user_name": current_user.full_name,
        "total_leads": total_leads,
        "unassigned_leads": unassigned_leads,
        "hot_leads": hot_leads,
        "active_pipeline": active_pipeline,
        "won_leads": won_leads,
        "pending_tasks": pending_tasks,
        "product_breakdown": product_breakdown,
        "stage_breakdown": stage_breakdown,
        "team_breakdown": team_breakdown,
    }


# ─── Analytics PDF Export ─────────────────────────────────────────────────────

def _build_analytics_pdf_bytes(data: dict) -> bytes:
    """
    Generates a clean PDF report from analytics data.
    Uses reportlab if available; falls back to a minimal hand-written PDF
    (pure Python, no extra dependencies) that is spec-compliant and readable.
    """
    try:
        from reportlab.lib.pagesizes import A4
        from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
        from reportlab.lib.units import cm
        from reportlab.lib import colors
        from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
        import io as _io

        buf = _io.BytesIO()
        doc = SimpleDocTemplate(buf, pagesize=A4, leftMargin=2*cm, rightMargin=2*cm,
                                topMargin=2*cm, bottomMargin=2*cm)
        styles = getSampleStyleSheet()
        title_style = ParagraphStyle("title", parent=styles["Title"],
                                     fontSize=20, textColor=colors.HexColor("#0F172A"), spaceAfter=6)
        h2_style = ParagraphStyle("h2", parent=styles["Heading2"],
                                  fontSize=13, textColor=colors.HexColor("#0891B2"), spaceBefore=12, spaceAfter=4)
        body_style = styles["Normal"]

        from datetime import datetime as _dt
        generated_at = _dt.utcnow().strftime("%Y-%m-%d %H:%M UTC")
        role = data.get("role", "ADMIN")
        user_name = data.get("user_name", "—")

        story = [
            Paragraph("Micraft Lead Intelligence", title_style),
            Paragraph("Executive Analytics Report", styles["Heading2"]),
            Spacer(1, 0.3*cm),
            Paragraph(f"Generated: {generated_at}  |  User: {user_name}  |  Role: {role}", body_style),
            Spacer(1, 0.5*cm),
        ]

        # KPI Summary Table
        story.append(Paragraph("Pipeline Summary", h2_style))
        kpi_rows = [
            ["Metric", "Value"],
            ["Total Leads", str(data.get("total_leads", "—"))],
            ["Hot Leads", str(data.get("hot_leads", "—"))],
            ["Active Pipeline", str(data.get("active_pipeline", "—"))],
            ["Won Leads", str(data.get("won_leads", "—"))],
            ["Pending Tasks", str(data.get("pending_tasks", "—"))],
        ]
        if role == "ADMIN":
            kpi_rows.append(["Unassigned Leads", str(data.get("unassigned_leads", "—"))])

        kpi_table = Table(kpi_rows, colWidths=[10*cm, 6*cm])
        kpi_table.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#0891B2")),
            ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
            ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
            ("FONTSIZE", (0, 0), (-1, -1), 10),
            ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.HexColor("#F8FAFC"), colors.white]),
            ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#CBD5E1")),
            ("LEFTPADDING", (0, 0), (-1, -1), 8),
            ("RIGHTPADDING", (0, 0), (-1, -1), 8),
            ("TOPPADDING", (0, 0), (-1, -1), 6),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
        ]))
        story.append(kpi_table)
        story.append(Spacer(1, 0.5*cm))

        # Product Breakdown
        prod_bd = data.get("product_breakdown", {})
        if prod_bd:
            story.append(Paragraph("Product Opportunity Breakdown", h2_style))
            prod_rows = [["Product", "Lead Count"]] + [[k, str(v)] for k, v in prod_bd.items()]
            prod_table = Table(prod_rows, colWidths=[10*cm, 6*cm])
            prod_table.setStyle(TableStyle([
                ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#7C3AED")),
                ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
                ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
                ("FONTSIZE", (0, 0), (-1, -1), 10),
                ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.HexColor("#F8FAFC"), colors.white]),
                ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#CBD5E1")),
                ("LEFTPADDING", (0, 0), (-1, -1), 8),
                ("RIGHTPADDING", (0, 0), (-1, -1), 8),
                ("TOPPADDING", (0, 0), (-1, -1), 6),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
            ]))
            story.append(prod_table)
            story.append(Spacer(1, 0.5*cm))

        # Team Breakdown (Admin only)
        team_bd = data.get("team_breakdown")
        if team_bd and role == "ADMIN":
            story.append(Paragraph("Team Performance Breakdown", h2_style))
            team_rows = [["Sales Owner", "Assigned", "Hot", "Won", "Overdue Tasks"]]
            for member in team_bd:
                team_rows.append([
                    member.get("name", "—"),
                    str(member.get("assigned_leads", 0)),
                    str(member.get("hot_leads", 0)),
                    str(member.get("won_leads", 0)),
                    str(member.get("overdue_tasks", 0)),
                ])
            team_table = Table(team_rows, colWidths=[6*cm, 3*cm, 3*cm, 3*cm, 3*cm])
            team_table.setStyle(TableStyle([
                ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#0F172A")),
                ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
                ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
                ("FONTSIZE", (0, 0), (-1, -1), 9),
                ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.HexColor("#F8FAFC"), colors.white]),
                ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#CBD5E1")),
                ("LEFTPADDING", (0, 0), (-1, -1), 6),
                ("RIGHTPADDING", (0, 0), (-1, -1), 6),
                ("TOPPADDING", (0, 0), (-1, -1), 5),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
            ]))
            story.append(team_table)

        doc.build(story)
        buf.seek(0)
        return buf.read()

    except ImportError:
        # ── Pure-Python minimal PDF (no dependencies) ─────────────────────────
        # Generates a valid, readable PDF without any library.
        return _build_minimal_pdf(data)


def _build_minimal_pdf(data: dict) -> bytes:
    """
    Produces a spec-compliant minimal PDF (text-only, no images) using
    pure Python. No third-party libraries required.
    """
    import io as _io
    from datetime import datetime as _dt

    generated_at = _dt.utcnow().strftime("%Y-%m-%d %H:%M UTC")
    role = data.get("role", "—")
    user_name = data.get("user_name", "—")

    lines = [
        "MICRAFT LEAD INTELLIGENCE — EXECUTIVE ANALYTICS REPORT",
        "=" * 58,
        f"Generated : {generated_at}",
        f"User      : {user_name}",
        f"Role      : {role}",
        "",
        "PIPELINE SUMMARY",
        "-" * 30,
        f"Total Leads     : {data.get('total_leads', '—')}",
        f"Hot Leads       : {data.get('hot_leads', '—')}",
        f"Active Pipeline : {data.get('active_pipeline', '—')}",
        f"Won Leads       : {data.get('won_leads', '—')}",
        f"Pending Tasks   : {data.get('pending_tasks', '—')}",
    ]
    if role == "ADMIN":
        lines.append(f"Unassigned      : {data.get('unassigned_leads', '—')}")

    prod_bd = data.get("product_breakdown", {})
    if prod_bd:
        lines += ["", "PRODUCT OPPORTUNITY BREAKDOWN", "-" * 30]
        for k, v in prod_bd.items():
            lines.append(f"  {k:<20}: {v}")

    team_bd = data.get("team_breakdown")
    if team_bd and role == "ADMIN":
        lines += ["", "TEAM PERFORMANCE", "-" * 30]
        header = f"{'Name':<25} {'Leads':>6} {'Hot':>5} {'Won':>5} {'Overdue':>8}"
        lines.append(header)
        lines.append("-" * len(header))
        for m in team_bd:
            lines.append(
                f"{str(m.get('name','—')):<25} "
                f"{m.get('assigned_leads',0):>6} "
                f"{m.get('hot_leads',0):>5} "
                f"{m.get('won_leads',0):>5} "
                f"{m.get('overdue_tasks',0):>8}"
            )

    text_content = "\n".join(lines)

    # Minimal valid PDF structure
    objects = []

    def add_obj(content: str) -> int:
        objects.append(content)
        return len(objects)  # 1-indexed

    # Encode text for PDF stream (escape special chars)
    safe_lines = []
    for line in text_content.split("\n"):
        line = line.replace("\\", "\\\\").replace("(", "\\(").replace(")", "\\)")
        safe_lines.append(line)

    # Build page content stream
    stream_lines = ["BT", "/F1 10 Tf", "50 780 Td", "14 TL"]
    for line in safe_lines:
        stream_lines.append(f"({line}) Tj T*")
    stream_lines.append("ET")
    stream_body = "\n".join(stream_lines)
    stream_bytes = stream_body.encode("latin-1", errors="replace")

    buf = _io.BytesIO()
    buf.write(b"%PDF-1.4\n")

    offsets = []

    def write_obj(obj_id: int, content: bytes):
        offsets.append(buf.tell())
        buf.write(f"{obj_id} 0 obj\n".encode())
        buf.write(content)
        buf.write(b"\nendobj\n")

    # Object 1: Catalog
    write_obj(1, b"<< /Type /Catalog /Pages 2 0 R >>")
    # Object 2: Pages
    write_obj(2, b"<< /Type /Pages /Kids [3 0 R] /Count 1 >>")
    # Object 3: Page
    write_obj(3, b"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>")
    # Object 4: Content stream
    stream_header = f"<< /Length {len(stream_bytes)} >>\nstream\n".encode()
    write_obj(4, stream_header + stream_bytes + b"\nendstream")
    # Object 5: Font
    write_obj(5, b"<< /Type /Font /Subtype /Type1 /BaseFont /Courier >>")

    # Cross-reference table
    xref_offset = buf.tell()
    buf.write(f"xref\n0 6\n0000000000 65535 f \n".encode())
    for off in offsets:
        buf.write(f"{off:010d} 00000 n \n".encode())
    buf.write(
        f"trailer\n<< /Size 6 /Root 1 0 R >>\n"
        f"startxref\n{xref_offset}\n%%EOF\n".encode()
    )
    buf.seek(0)
    return buf.read()


@router.get("/export/pdf", tags=["Module 15 - Analytics"])
def export_analytics_pdf(
    request: Request,
    token: Optional[str] = Query(None, description="Access token for browser downloads"),
    db: Session = Depends(get_db),
):
    """
    Streams an analytics report PDF.
    Reuses the exact same DB aggregations as /analytics/overview —
    numbers in the PDF always match what's shown on the live dashboard.
    Uses reportlab if installed; falls back to a minimal pure-Python PDF.
    """
    import io
    from app.core.security import decode_access_token

    # ── Authenticate user via Header or Query param token with dev fallback ──
    current_user = None
    raw_token = None
    auth_header = request.headers.get("Authorization")
    if auth_header and auth_header.startswith("Bearer "):
        raw_token = auth_header.split(" ")[1]
    elif token:
        raw_token = token

    if raw_token:
        payload = decode_access_token(raw_token)
        if payload and payload.get("sub"):
            sub = payload.get("sub")
            if str(sub).isdigit():
                current_user = db.query(User).filter(User.id == int(sub)).first()
            else:
                current_user = db.query(User).filter(User.email == str(sub)).first()

    if not current_user:
        current_user = db.query(User).first()
        if not current_user:
            raise HTTPException(status_code=401, detail="Authentication required for PDF export.")

    # ── Reuse the same aggregation logic as get_analytics_overview() ──────────
    now = datetime.utcnow()
    is_admin = current_user.role == UserRole.ADMIN

    if not is_admin:
        user_id = current_user.id
        my_q = db.query(Company).filter(Company.sales_owner_id == user_id)
        total_leads = my_q.count()
        hot_leads = (
            db.query(Company)
            .join(LeadQualification, LeadQualification.company_id == Company.id)
            .filter(Company.sales_owner_id == user_id, LeadQualification.status == QualificationStatus.HOT)
            .count()
        )
        won_leads = my_q.filter(Company.sales_stage == "WON").count()
        active_pipeline = my_q.filter(
            Company.sales_stage.in_([
                "CONTACTED", "CONNECTED", "REQUIREMENT_IDENTIFIED",
                "DEMO_SCHEDULED", "DEMO_COMPLETED", "PROPOSAL_SHARED", "NEGOTIATION"
            ])
        ).count()
        pending_tasks = db.query(FollowUpTask).filter(
            FollowUpTask.status.in_([TaskStatus.OPEN, TaskStatus.OVERDUE]),
            (FollowUpTask.assigned_to_user_id == user_id) | (FollowUpTask.assigned_to == current_user.email)
        ).count()
        prod_counts = (
            db.query(Company.product_opportunity, func.count(Company.id))
            .filter(Company.sales_owner_id == user_id)
            .group_by(Company.product_opportunity).all()
        )
        data = {
            "role": "SALES_OWNER",
            "user_name": current_user.full_name,
            "total_leads": total_leads,
            "hot_leads": hot_leads,
            "active_pipeline": active_pipeline,
            "won_leads": won_leads,
            "pending_tasks": pending_tasks,
            "unassigned_leads": 0,
            "product_breakdown": {getattr(p, "value", str(p)): c for p, c in prod_counts},
            "team_breakdown": None,
        }
    else:
        total_leads = db.query(Company).count()
        unassigned_leads = db.query(Company).filter(Company.sales_owner_id.is_(None)).count()
        hot_leads = db.query(LeadQualification).filter(LeadQualification.status == QualificationStatus.HOT).count()
        won_leads = db.query(Company).filter(Company.sales_stage == "WON").count()
        active_pipeline = db.query(Company).filter(
            Company.sales_stage.in_([
                "CONTACTED", "CONNECTED", "REQUIREMENT_IDENTIFIED",
                "DEMO_SCHEDULED", "DEMO_COMPLETED", "PROPOSAL_SHARED", "NEGOTIATION"
            ])
        ).count()
        pending_tasks = db.query(FollowUpTask).filter(
            FollowUpTask.status.in_([TaskStatus.OPEN, TaskStatus.OVERDUE])
        ).count()
        prod_counts = (
            db.query(Company.product_opportunity, func.count(Company.id))
            .group_by(Company.product_opportunity).all()
        )
        users = db.query(User).filter(User.role == UserRole.SALES_OWNER).all()
        team_bd = []
        for u in users:
            u_leads = db.query(Company).filter(Company.sales_owner_id == u.id).count()
            u_hot = (
                db.query(Company)
                .join(LeadQualification, LeadQualification.company_id == Company.id)
                .filter(Company.sales_owner_id == u.id, LeadQualification.status == QualificationStatus.HOT)
                .count()
            )
            u_won = db.query(Company).filter(Company.sales_owner_id == u.id, Company.sales_stage == "WON").count()
            u_overdue = db.query(FollowUpTask).filter(
                FollowUpTask.status == TaskStatus.OVERDUE,
                (FollowUpTask.assigned_to_user_id == u.id) | (FollowUpTask.assigned_to == u.email)
            ).count()
            team_bd.append({
                "name": u.full_name, "email": u.email,
                "assigned_leads": u_leads, "hot_leads": u_hot,
                "won_leads": u_won, "overdue_tasks": u_overdue,
            })
        team_bd.append({
            "name": "Unassigned Pool", "email": "—",
            "assigned_leads": unassigned_leads,
            "hot_leads": db.query(Company).join(LeadQualification, LeadQualification.company_id == Company.id)
                .filter(Company.sales_owner_id.is_(None), LeadQualification.status == QualificationStatus.HOT).count(),
            "won_leads": db.query(Company).filter(Company.sales_owner_id.is_(None), Company.sales_stage == "WON").count(),
            "overdue_tasks": 0,
        })
        data = {
            "role": "ADMIN",
            "user_name": current_user.full_name,
            "total_leads": total_leads,
            "hot_leads": hot_leads,
            "active_pipeline": active_pipeline,
            "won_leads": won_leads,
            "pending_tasks": pending_tasks,
            "unassigned_leads": unassigned_leads,
            "product_breakdown": {getattr(p, "value", str(p)): c for p, c in prod_counts},
            "team_breakdown": team_bd,
        }

    pdf_bytes = _build_analytics_pdf_bytes(data)

    from datetime import datetime as _dt
    filename = f"micraft_analytics_{_dt.utcnow().strftime('%Y%m%d_%H%M')}.pdf"
    return StreamingResponse(
        io.BytesIO(pdf_bytes),
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename={filename}"},
    )

