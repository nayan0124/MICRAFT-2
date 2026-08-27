"""
Server-side Static Chart Rendering Service — Matplotlib Backend
Generates print-quality PNG chart images for embedding in PDF reports.
"""
import io
import base64
from typing import List, Dict, Any, Optional

import matplotlib
matplotlib.use("Agg")  # Headless rendering mode
import matplotlib.pyplot as plt
import matplotlib.ticker as mticker
from matplotlib.patches import FancyBboxPatch

# Application's warm, premium color palette
COLORS = {
    "cyan": "#0891B2",
    "cyan_light": "#22D3EE",
    "rust": "#C17A6B",
    "dusty_rose": "#D99E9B",
    "sage": "#10B981",
    "emerald_dark": "#047857",
    "amber": "#F59E0B",
    "violet": "#8B5CF6",
    "muted": "#64748B",
    "text": "#0F172A",
    "text_muted": "#475569",
    "grid": "#E2E8F0",
    "bg_card": "#FFFFFF",
}


def _style_axes(ax, title: Optional[str] = None):
    """Applies modern minimalist styling to matplotlib axes."""
    ax.spines["top"].set_visible(False)
    ax.spines["right"].set_visible(False)
    ax.spines["left"].set_color(COLORS["grid"])
    ax.spines["bottom"].set_color(COLORS["grid"])
    ax.tick_params(colors=COLORS["text_muted"], labelsize=8.5, length=3)
    ax.grid(axis="y", color=COLORS["grid"], linestyle="--", linewidth=0.5, alpha=0.7)
    ax.set_axisbelow(True)
    if title:
        ax.set_title(
            title,
            fontsize=10.5,
            fontweight="bold",
            color=COLORS["text"],
            loc="left",
            pad=10,
        )


def _fig_to_png_bytes(fig) -> bytes:
    """Serializes a matplotlib figure to raw PNG bytes."""
    buf = io.BytesIO()
    fig.savefig(buf, format="png", bbox_inches="tight", dpi=160, facecolor="white")
    plt.close(fig)
    buf.seek(0)
    return buf.read()


def _fig_to_base64(fig) -> str:
    """Serializes a matplotlib figure to base64 string."""
    raw = _fig_to_png_bytes(fig)
    return base64.b64encode(raw).decode("utf-8")


def render_line_chart_png(
    months: List[str],
    discovered: List[int],
    qualified: List[int],
    as_base64: bool = False
):
    """Renders Lead Generation Velocity & AI Qualification line/area chart."""
    fig, ax = plt.subplots(figsize=(7.2, 3.2), dpi=160)
    
    # Discovered area & line
    ax.plot(
        months,
        discovered,
        color=COLORS["cyan"],
        linewidth=2.5,
        marker="o",
        markersize=5,
        label="Discovered Leads",
    )
    ax.fill_between(months, discovered, alpha=0.15, color=COLORS["cyan_light"])

    # Qualified area & line
    ax.plot(
        months,
        qualified,
        color=COLORS["sage"],
        linewidth=2.5,
        marker="s",
        markersize=4.5,
        label="AI Qualified",
    )
    ax.fill_between(months, qualified, alpha=0.15, color=COLORS["sage"])

    _style_axes(ax, "Lead Generation Velocity & AI Qualification")
    ax.legend(frameon=True, facecolor="#F8FAFC", edgecolor=COLORS["grid"], loc="upper left", fontsize=8)
    plt.tight_layout()

    return _fig_to_base64(fig) if as_base64 else _fig_to_png_bytes(fig)


def render_donut_chart_png(
    labels: List[str],
    values: List[float],
    as_base64: bool = False
):
    """Renders Product Fit Split donut chart."""
    fig, ax = plt.subplots(figsize=(4.5, 3.2), dpi=160)
    palette = [
        COLORS["violet"],
        COLORS["amber"],
        COLORS["sage"],
        COLORS["cyan_light"],
        COLORS["rust"],
    ]

    wedges, _ = ax.pie(
        values,
        colors=palette[: len(values)],
        startangle=90,
        wedgeprops=dict(width=0.38, edgecolor="white", linewidth=2),
    )

    legend_labels = [f"{l}: {v:.0f}%" for l, v in zip(labels, values)]
    ax.legend(
        wedges,
        legend_labels,
        loc="center left",
        bbox_to_anchor=(0.95, 0.5),
        frameon=False,
        fontsize=8.5,
    )
    ax.set_title("Product Fit Split", fontsize=10.5, fontweight="bold", color=COLORS["text"], loc="left", pad=10)
    plt.tight_layout()

    return _fig_to_base64(fig) if as_base64 else _fig_to_png_bytes(fig)


def render_bar_chart_png(
    categories: List[str],
    values: List[int],
    title: str = "Lead Volume by Industry Sector",
    as_base64: bool = False
):
    """Renders Industry breakdown vertical bar chart."""
    fig, ax = plt.subplots(figsize=(7.2, 3.2), dpi=160)
    bars = ax.bar(categories, values, color=COLORS["cyan"], width=0.55, edgecolor="none", alpha=0.9)

    for bar in bars:
        height = bar.get_height()
        ax.annotate(
            f"{int(height)}",
            xy=(bar.get_x() + bar.get_width() / 2, height),
            xytext=(0, 4),
            textcoords="offset points",
            ha="center",
            fontsize=8,
            fontweight="bold",
            color=COLORS["text"],
        )

    _style_axes(ax, title)
    plt.tight_layout()

    return _fig_to_base64(fig) if as_base64 else _fig_to_png_bytes(fig)


def render_funnel_chart_png(
    stages: List[str],
    counts: List[int],
    as_base64: bool = False
):
    """Renders Pipeline Conversion Funnel horizontal bar chart."""
    fig, ax = plt.subplots(figsize=(7.2, 3.2), dpi=160)
    y_pos = list(range(len(stages)))
    max_count = max(counts) if counts else 1

    colors_list = [
        COLORS["cyan"],
        COLORS["cyan_light"],
        COLORS["violet"],
        COLORS["amber"],
        COLORS["rust"],
        COLORS["sage"],
    ]

    for i, (stage, count) in enumerate(zip(stages, counts)):
        width_frac = count / max_count
        color = colors_list[i % len(colors_list)]
        ax.barh(i, width_frac, color=color, alpha=0.85, height=0.55, edgecolor="none")
        pct = (count / max_count * 100) if max_count > 0 else 0
        ax.text(
            width_frac + 0.02,
            i,
            f"{count} ({pct:.0f}%)",
            va="center",
            fontsize=8,
            fontweight="bold",
            color=COLORS["text"],
        )

    ax.set_yticks(y_pos)
    ax.set_yticklabels(stages, fontsize=8.5, color=COLORS["text_muted"])
    ax.invert_yaxis()
    ax.set_xlim(0, 1.25)
    ax.set_xticks([])
    for spine in ax.spines.values():
        spine.set_visible(False)

    ax.set_title("Pipeline Conversion Funnel", fontsize=10.5, fontweight="bold", color=COLORS["text"], loc="left", pad=10)
    plt.tight_layout()

    return _fig_to_base64(fig) if as_base64 else _fig_to_png_bytes(fig)


def render_score_dist_png(
    buckets: List[str],
    counts: List[int],
    as_base64: bool = False
):
    """Renders Lead Score Distribution histogram."""
    fig, ax = plt.subplots(figsize=(5.5, 2.8), dpi=160)
    colors = [COLORS["muted"], COLORS["amber"], COLORS["cyan"], COLORS["sage"]]
    bars = ax.bar(buckets, counts, color=colors[:len(buckets)], width=0.5, edgecolor="none", alpha=0.9)

    for bar in bars:
        h = bar.get_height()
        ax.annotate(
            f"{int(h)}",
            xy=(bar.get_x() + bar.get_width() / 2, h),
            xytext=(0, 3),
            textcoords="offset points",
            ha="center",
            fontsize=8,
            fontweight="bold",
            color=COLORS["text"],
        )

    _style_axes(ax, "Lead Fit Score Distribution")
    plt.tight_layout()

    return _fig_to_base64(fig) if as_base64 else _fig_to_png_bytes(fig)
