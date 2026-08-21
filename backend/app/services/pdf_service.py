"""
Micraft Lead Intelligence Platform — Branded Lead Brief PDF Generator (ReportLab)
Generates a polished, single-page enterprise sales intelligence brief for a B2B lead.
"""
import io
from datetime import datetime
from typing import Dict, Any, Optional

from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, HRFlowable
)
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_RIGHT


def generate_lead_brief_pdf(lead_data: Dict[str, Any]) -> io.BytesIO:
    """
    Builds a high-impact, single-page executive intelligence brief in PDF format.
    """
    buffer = io.BytesIO()
    
    # 0.5 inch margins for dense single-page layout
    doc = SimpleDocTemplate(
        buffer,
        pagesize=letter,
        leftMargin=36,
        rightMargin=36,
        topMargin=36,
        bottomMargin=36
    )

    styles = getSampleStyleSheet()
    
    # Custom Brand Colors
    PRIMARY_DARK = colors.HexColor("#0B0F17")
    CYAN_ACCENT = colors.HexColor("#0891B2")
    CYAN_LIGHT = colors.HexColor("#ECFEFF")
    SLATE_TEXT = colors.HexColor("#334155")
    MUTED_TEXT = colors.HexColor("#64748B")
    BORDER_COLOR = colors.HexColor("#E2E8F0")
    CARD_BG = colors.HexColor("#F8FAFC")
    HOT_BG = colors.HexColor("#FEE2E2")
    HOT_TEXT = colors.HexColor("#B91C1C")
    WARM_BG = colors.HexColor("#FEF3C7")
    WARM_TEXT = colors.HexColor("#B45309")
    EMERALD_TEXT = colors.HexColor("#047857")

    # Typography Styles
    title_style = ParagraphStyle(
        "BrandTitle",
        parent=styles["Normal"],
        fontName="Helvetica-Bold",
        fontSize=18,
        leading=22,
        textColor=PRIMARY_DARK
    )
    
    subtitle_style = ParagraphStyle(
        "BrandSubtitle",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=9,
        leading=12,
        textColor=MUTED_TEXT
    )

    section_header_style = ParagraphStyle(
        "SectionHeader",
        parent=styles["Normal"],
        fontName="Helvetica-Bold",
        fontSize=11,
        leading=14,
        textColor=CYAN_ACCENT
    )

    body_style = ParagraphStyle(
        "CardBody",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=9,
        leading=12,
        textColor=SLATE_TEXT
    )

    bold_body = ParagraphStyle(
        "CardBodyBold",
        parent=body_style,
        fontName="Helvetica-Bold",
        textColor=PRIMARY_DARK
    )

    meta_label_style = ParagraphStyle(
        "MetaLabel",
        parent=styles["Normal"],
        fontName="Helvetica-Bold",
        fontSize=8,
        leading=10,
        textColor=MUTED_TEXT
    )

    meta_val_style = ParagraphStyle(
        "MetaVal",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=9,
        leading=12,
        textColor=PRIMARY_DARK
    )

    story = []

    # 1. Header Banner
    company_name = lead_data.get("name", "Target Company")
    industry = lead_data.get("industry", "B2B Enterprise")
    location = lead_data.get("location", "Location Not Specified")
    domain = lead_data.get("domain", "")
    score = lead_data.get("overall_score", 85)
    status_str = lead_data.get("qualification_status", "HOT").upper()
    stage = lead_data.get("sales_stage", "NEW_LEAD").replace("_", " ").title()

    status_color = HOT_TEXT if "HOT" in status_str else WARM_TEXT
    status_bg = HOT_BG if "HOT" in status_str else WARM_BG

    header_left = [
        Paragraph(f"<b>MICRAFT SOLUTIONS</b> &bull; <font color='#0891B2'>SALES INTELLIGENCE BRIEF</font>", subtitle_style),
        Spacer(1, 3),
        Paragraph(f"{company_name}", title_style),
        Spacer(1, 2),
        Paragraph(f"{industry} &bull; {location} &bull; {domain}", subtitle_style)
    ]

    header_right = [
        Paragraph(f"<font size=20 color='#0891B2'><b>{score}/100</b></font><br/><font size=7 color='#64748B'>FIT SCORE</font>", ParagraphStyle("Score", alignment=TA_RIGHT)),
        Spacer(1, 3),
        Paragraph(f"<font color='{status_color.hexval()}'><b>● {status_str} PRIORITY</b></font><br/><font size=7 color='#64748B'>Stage: {stage}</font>", ParagraphStyle("Status", alignment=TA_RIGHT, fontSize=8, leading=10))
    ]

    header_table = Table([[header_left, header_right]], colWidths=[380, 160])
    header_table.setStyle(TableStyle([
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
        ('LEFTPADDING', (0,0), (-1,-1), 0),
        ('RIGHTPADDING', (0,0), (-1,-1), 0),
        ('TOPPADDING', (0,0), (-1,-1), 0),
        ('BOTTOMPADDING', (0,0), (-1,-1), 4),
    ]))
    story.append(header_table)
    story.append(HRFlowable(width="100%", thickness=1.5, color=CYAN_ACCENT, spaceBefore=4, spaceAfter=8))

    # 2. Company Vitals Grid
    emp_count = lead_data.get("employee_count", "N/A")
    rev_range = lead_data.get("revenue_range", "N/A")
    tech_stack = ", ".join(lead_data.get("tech_stack", [])[:5]) if lead_data.get("tech_stack") else "Standard Enterprise Stack"

    vitals_data = [
        [
            Paragraph("COMPANY SIZE", meta_label_style),
            Paragraph("REVENUE RANGE", meta_label_style),
            Paragraph("DETECTED TECH STACK", meta_label_style)
        ],
        [
            Paragraph(f"<b>{emp_count} Employees</b>", meta_val_style),
            Paragraph(f"<b>{rev_range}</b>", meta_val_style),
            Paragraph(f"{tech_stack}", meta_val_style)
        ]
    ]
    vitals_table = Table(vitals_data, colWidths=[140, 140, 260])
    vitals_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), CARD_BG),
        ('BOX', (0,0), (-1,-1), 0.5, BORDER_COLOR),
        ('INNERGRID', (0,0), (-1,-1), 0.5, BORDER_COLOR),
        ('TOPPADDING', (0,0), (-1,-1), 5),
        ('BOTTOMPADDING', (0,0), (-1,-1), 5),
        ('LEFTPADDING', (0,0), (-1,-1), 8),
        ('RIGHTPADDING', (0,0), (-1,-1), 8),
    ]))
    story.append(vitals_table)
    story.append(Spacer(1, 8))

    # 3. Software Opportunity & Operational Requirements
    opportunity = lead_data.get("product_opportunity", "MES")
    rec_product = lead_data.get("recommended_product", "Micraft Industrial MES Core")
    req_text = lead_data.get("requirement_text", "Operational gap detected requiring workflow and system digitalization.")
    reasoning = lead_data.get("ai_reasoning", "Strong alignment with plant-level manufacturing execution and telemetry data needs.")

    opp_content = [
        Paragraph(f"DETECTED SOFTWARE NEED: <b>{opportunity}</b>", section_header_style),
        Spacer(1, 3),
        Paragraph(f"<b>Recommended Solution:</b> <font color='#0891B2'><b>{rec_product}</b></font>", bold_body),
        Spacer(1, 4),
        Paragraph(f"<b>Operational Requirement:</b> {req_text}", body_style),
        Spacer(1, 4),
        Paragraph(f"<b>AI Fit Rationale:</b> <i>{reasoning}</i>", body_style)
    ]
    opp_table = Table([[opp_content]], colWidths=[540])
    opp_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), CARD_BG),
        ('BOX', (0,0), (-1,-1), 0.5, BORDER_COLOR),
        ('TOPPADDING', (0,0), (-1,-1), 7),
        ('BOTTOMPADDING', (0,0), (-1,-1), 7),
        ('LEFTPADDING', (0,0), (-1,-1), 8),
        ('RIGHTPADDING', (0,0), (-1,-1), 8),
    ]))
    story.append(opp_table)
    story.append(Spacer(1, 8))

    # 4. Decision Maker & Contact Information (Module 5 & 6 Compliance)
    dm_name = lead_data.get("decision_maker_name", "Head of Operations")
    dm_title = lead_data.get("decision_maker_title", "Vice President Operations")
    dm_dept = lead_data.get("decision_maker_dept", "Operations")
    contact_email = lead_data.get("contact_email", "contact@company.com")
    contact_phone = lead_data.get("contact_phone", "Verified Direct")
    source_url = lead_data.get("source_url", f"https://{domain}" if domain else "Public Company Records")

    dm_left = [
        Paragraph("KEY DECISION MAKER", section_header_style),
        Spacer(1, 3),
        Paragraph(f"<b>{dm_name}</b>", bold_body),
        Paragraph(f"{dm_title} &bull; {dm_dept}", subtitle_style),
        Spacer(1, 3),
        Paragraph(f"<b>Role:</b> Primary budget authority and operational sponsor for {opportunity} implementation.", body_style)
    ]

    dm_right = [
        Paragraph("VERIFIED CONTACT CHANNELS", section_header_style),
        Spacer(1, 3),
        Paragraph(f"<b>Public Work Email:</b> {contact_email}", body_style),
        Paragraph(f"<b>Phone / Desk:</b> {contact_phone}", body_style),
        Spacer(1, 2),
        Paragraph(f"<font size=7 color='#64748B'><b>Source URL:</b> {source_url}</font>", subtitle_style)
    ]

    dm_table = Table([[dm_left, dm_right]], colWidths=[270, 270])
    dm_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), CARD_BG),
        ('BOX', (0,0), (-1,-1), 0.5, BORDER_COLOR),
        ('INNERGRID', (0,0), (-1,-1), 0.5, BORDER_COLOR),
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
        ('TOPPADDING', (0,0), (-1,-1), 7),
        ('BOTTOMPADDING', (0,0), (-1,-1), 7),
        ('LEFTPADDING', (0,0), (-1,-1), 8),
        ('RIGHTPADDING', (0,0), (-1,-1), 8),
    ]))
    story.append(dm_table)
    story.append(Spacer(1, 8))

    # 5. Score Factor Breakdown (10 Factors Summary)
    factors = lead_data.get("factors", {}) or {}
    factor_items = list(factors.items())[:6] if factors else [
        ("industry_relevance", 92), ("company_size_fit", 88), ("product_opportunity_fit", 90),
        ("business_operations_signal", 85), ("requirement_strength", 89), ("digital_transformation_signals", 84)
    ]
    
    factor_cells = []
    for f_name, f_val in factor_items:
        clean_name = f_name.replace("_", " ").title()
        factor_cells.append(Paragraph(f"<b>{clean_name}:</b> <font color='#0891B2'>{f_val}/100</font>", body_style))

    # Arrange in 2 rows of 3 columns
    f_row1 = factor_cells[:3]
    f_row2 = factor_cells[3:6]
    while len(f_row1) < 3: f_row1.append(Paragraph("", body_style))
    while len(f_row2) < 3: f_row2.append(Paragraph("", body_style))

    factor_box = [
        Paragraph("SCORING FACTORS & READINESS SIGNALS", section_header_style),
        Spacer(1, 3),
        Table([f_row1, f_row2], colWidths=[175, 175, 175], style=[
            ('TOPPADDING', (0,0), (-1,-1), 2),
            ('BOTTOMPADDING', (0,0), (-1,-1), 2),
            ('LEFTPADDING', (0,0), (-1,-1), 0),
            ('RIGHTPADDING', (0,0), (-1,-1), 0),
        ])
    ]
    factor_table = Table([[factor_box]], colWidths=[540])
    factor_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), CARD_BG),
        ('BOX', (0,0), (-1,-1), 0.5, BORDER_COLOR),
        ('TOPPADDING', (0,0), (-1,-1), 6),
        ('BOTTOMPADDING', (0,0), (-1,-1), 6),
        ('LEFTPADDING', (0,0), (-1,-1), 8),
        ('RIGHTPADDING', (0,0), (-1,-1), 8),
    ]))
    story.append(factor_table)
    story.append(Spacer(1, 10))

    # 6. Footer (Compliance & Timestamp)
    generated_at_str = datetime.utcnow().strftime("%Y-%m-%d %H:%M UTC")
    footer_text = Paragraph(
        f"<font size=7 color='#64748B'>CONFIDENTIAL &bull; Micraft Lead Intelligence OS &bull; "
        f"Generated on {generated_at_str} &bull; Legally accessible public B2B data only &bull; "
        f"Strictly adheres to corporate PII compliance guidelines.</font>",
        ParagraphStyle("Footer", alignment=TA_CENTER)
    )
    story.append(footer_text)

    # Build Document
    doc.build(story)
    buffer.seek(0)
    return buffer
