from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, KeepTogether
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib import colors
from reportlab.lib.units import inch
import io
from typing import Dict, Any, List

def generate_pdf_report(data: Dict[str, Any]) -> io.BytesIO:
    """
    Generates a professional PDF report containing the executive summary,
    waste statistics, and detailed resource recommendations.
    """
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=letter,
        rightMargin=54,
        leftMargin=54,
        topMargin=54,
        bottomMargin=54
    )
    
    styles = getSampleStyleSheet()
    
    # Custom Styles for dark slate / blue premium look
    primary_color = colors.HexColor("#0f172a") # Slate 900
    secondary_color = colors.HexColor("#2563eb") # Blue 600
    accent_color = colors.HexColor("#06b6d4") # Cyan 500
    bg_light = colors.HexColor("#f8fafc") # Slate 50
    text_color = colors.HexColor("#334155") # Slate 700
    
    title_style = ParagraphStyle(
        'DocTitle',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=24,
        leading=28,
        textColor=primary_color,
        spaceAfter=15
    )
    
    subtitle_style = ParagraphStyle(
        'DocSubtitle',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=12,
        leading=16,
        textColor=colors.HexColor("#64748b"),
        spaceAfter=25
    )
    
    h1_style = ParagraphStyle(
        'SectionHeader',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=14,
        leading=18,
        textColor=secondary_color,
        spaceBefore=12,
        spaceAfter=8,
        keepWithNext=True
    )
    
    body_style = ParagraphStyle(
        'BodyTextCustom',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=9.5,
        leading=13.5,
        textColor=text_color,
        spaceAfter=8
    )

    bold_body_style = ParagraphStyle(
        'BoldBodyTextCustom',
        parent=body_style,
        fontName='Helvetica-Bold'
    )
    
    table_cell_style = ParagraphStyle(
        'TableCell',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=8.5,
        leading=11,
        textColor=text_color
    )
    
    table_header_style = ParagraphStyle(
        'TableHeader',
        parent=table_cell_style,
        fontName='Helvetica-Bold',
        textColor=colors.white
    )

    story = []
    
    # 1. Header Section
    story.append(Paragraph("WasteLens AI", title_style))
    story.append(Paragraph("Digital Infrastructure Waste & Savings Analysis Report", subtitle_style))
    story.append(Spacer(1, 10))
    
    # 2. Executive Summary Block
    story.append(Paragraph("Executive Summary", h1_style))
    summary = data.get("summary", {})
    
    exec_text = summary.get("short_summary") or (
        f"WasteLens AI analyzed a total of <b>{summary.get('total_resources', 0)}</b> infrastructure resources "
        f"across your multi-cloud environment. The analysis identified <b>{summary.get('waste_candidates', 0)}</b> "
        f"clear waste candidates. Committing to the recommended actions would result in a potential monthly cost reduction of "
        f"<b>${summary.get('potential_monthly_savings', 0.0):,.2f}</b>, bringing the average waste score of your overall digital infrastructure down to acceptable thresholds."
    )
    story.append(Paragraph(exec_text, body_style))
    story.append(Spacer(1, 8))
    
    # 3. KPI Grid Table (6 columns including Average Confidence and Annual Savings)
    kpi_data = [
        [
            Paragraph("<b>Total Resources</b>", body_style),
            Paragraph("<b>Waste Candidates</b>", body_style),
            Paragraph("<b>Est. Monthly Savings</b>", body_style),
            Paragraph("<b>Est. Annual Savings</b>", body_style),
            Paragraph("<b>Avg Waste Score</b>", body_style),
            Paragraph("<b>Avg Confidence</b>", body_style)
        ],
        [
            Paragraph(str(summary.get("total_resources", 0)), bold_body_style),
            Paragraph(str(summary.get("waste_candidates", 0)), bold_body_style),
            Paragraph(f"${summary.get('potential_monthly_savings', 0.0):,.2f}", bold_body_style),
            Paragraph(f"${summary.get('potential_annual_savings', 0.0):,.2f}", bold_body_style),
            Paragraph(f"{summary.get('average_waste_score', 0.0)}%", bold_body_style),
            Paragraph(f"{summary.get('average_confidence', 0.0)}%", bold_body_style)
        ]
    ]
    
    kpi_table = Table(kpi_data, colWidths=[1.16*inch, 1.16*inch, 1.16*inch, 1.16*inch, 1.16*inch, 1.16*inch])
    kpi_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), bg_light),
        ('ALIGN', (0,0), (-1,-1), 'CENTER'),
        ('BOTTOMPADDING', (0,0), (-1,-1), 8),
        ('TOPPADDING', (0,0), (-1,-1), 8),
        ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor("#e2e8f0")),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
    ]))
    story.append(kpi_table)
    story.append(Spacer(1, 12))
    
    # 4. Key Findings
    story.append(Paragraph("Key Findings", h1_style))
    for finding in summary.get("key_findings", []):
        story.append(Paragraph(f"• {finding}", body_style))
        
    # Append Highest priority and risk details
    if summary.get("highest_priority_resource"):
        story.append(Paragraph(f"• <b>Highest Priority Target</b>: {summary.get('highest_priority_resource')} (Cost: ${summary.get('highest_priority_cost', 0.0):,.2f}/mo)", body_style))
    if summary.get("highest_cost_resource"):
        story.append(Paragraph(f"• <b>Highest Cost Candidate</b>: {summary.get('highest_cost_resource')}", body_style))
    if summary.get("highest_waste_category"):
        story.append(Paragraph(f"• <b>Highest Waste Category</b>: {summary.get('highest_waste_category')}", body_style))
    if summary.get("highest_risk_resource"):
        story.append(Paragraph(f"• <b>Highest Risk Candidate</b>: {summary.get('highest_risk_resource')}", body_style))
        
    story.append(Spacer(1, 12))

    # 5. Top 5 Waste Candidates
    story.append(Paragraph("Top 5 Highest Priority Waste Candidates", h1_style))
    resources = data.get("resources", [])
    
    # Sort candidates
    sorted_candidates = sorted(
        [r for r in resources if r.get("waste_score", 0) >= 25.0],
        key=lambda x: x.get("waste_score", 0) * (x.get("confidence", 0.0)/100.0) * x.get("monthly_cost", 0.0),
        reverse=True
    )[:5]
    
    if sorted_candidates:
        table_data = [
            [
                Paragraph("Resource ID", table_header_style),
                Paragraph("Type", table_header_style),
                Paragraph("Cost/mo", table_header_style),
                Paragraph("Est. Savings/mo", table_header_style),
                Paragraph("Score", table_header_style),
                Paragraph("Priority", table_header_style)
            ]
        ]
        
        for r in sorted_candidates:
            table_data.append([
                Paragraph(r.get("resource_id", ""), table_cell_style),
                Paragraph(r.get("resource_type", ""), table_cell_style),
                Paragraph(f"${r.get('monthly_cost', 0.0):,.2f}", table_cell_style),
                Paragraph(f"${r.get('estimated_savings', 0.0):,.2f}", table_cell_style),
                Paragraph(f"{r.get('waste_score', 0.0)}%", table_cell_style),
                Paragraph(r.get("priority", "Medium"), table_cell_style),
            ])
            
        cand_table = Table(table_data, colWidths=[2.0*inch, 1.0*inch, 1.0*inch, 1.0*inch, 1.0*inch, 1.0*inch])
        cand_table.setStyle(TableStyle([
            ('BACKGROUND', (0,0), (-1,0), primary_color),
            ('ALIGN', (0,0), (-1,-1), 'LEFT'),
            ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
            ('BOTTOMPADDING', (0,0), (-1,-1), 6),
            ('TOPPADDING', (0,0), (-1,-1), 6),
            ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.white, bg_light]),
            ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor("#cbd5e1")),
        ]))
        story.append(cand_table)
    else:
        story.append(Paragraph("No critical waste candidates detected in this dataset.", body_style))
        
    story.append(Spacer(1, 15))
    
    # 6. Detailed Recommendations Section
    story.append(Paragraph("Detailed Optimization Recommendations", h1_style))
    
    # Top 8 resources sorted by score
    detailed_candidates = sorted(
        [r for r in resources if r.get("waste_score", 0) >= 25.0],
        key=lambda x: x.get("waste_score", 0),
        reverse=True
    )[:8]
    
    for r in detailed_candidates:
        rec_block = []
        rec_block.append(Paragraph(f"<b>Resource: {r.get('resource_id')}</b> ({r.get('resource_name')})", bold_body_style))
        details_txt = (
            f"Type: {r.get('resource_type')} | Cost: ${r.get('monthly_cost', 0.0):,.2f}/mo | "
            f"Est. Monthly Savings: <b>${r.get('estimated_savings', 0.0):,.2f}</b> | "
            f"Est. Annual Savings: <b>${r.get('estimated_annual_savings', 0.0):,.2f}</b><br/>"
            f"Score: {r.get('waste_score', 0.0)}% | Confidence: {r.get('confidence', 0.0)}% ({r.get('priority', 'Medium')} Priority)"
        )
        rec_block.append(Paragraph(details_txt, table_cell_style))
        rec_block.append(Paragraph(f"<b>AI Assessment & Action:</b> {r.get('recommendation')}", body_style))
        
        # Reasons List
        why = r.get("why_flagged", [])
        if why:
            reasons_txt = "<b>Why Flagged:</b><br/>" + "<br/>".join([f"  • {reason}" for reason in why])
            rec_block.append(Paragraph(reasons_txt, table_cell_style))
            
        rec_block.append(Spacer(1, 10))
        story.append(KeepTogether(rec_block))
        
    # Footer disclaimer
    story.append(Spacer(1, 15))
    story.append(Paragraph("<i>Disclaimer: WasteLens AI recommendations are generated based on multi-factor heuristic utilization analysis and are intended for advisory purposes. Verify with project owners before performing resource termination.</i>", table_cell_style))
    
    # Build Document
    doc.build(story)
    buffer.seek(0)
    return buffer
