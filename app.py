import streamlit as st
import json
import os
import random
import pandas as pd

# -------------------------------
# FARMKIN BRAND PALETTE
# -------------------------------
BRAND_COLORS = {
    "deep_brown": "#683415",
    "gold": "#FEC957",
    "warm_beige": "#FFEBC7",
    "pastel_gold": "#FFE58B",
    "cream": "#FFF9E4",
}

# Map names to dataset slugs
DATASET_MAP = {
    "Christmas": "christmas",
    "Eid": "eid",
    "New Year": "newyear",
    "Ramadan": "ramadan",
    "Diwali": "diwali",
    "Onam": "onam",
    "Easter": "easter",
    "Women’s Day": "womensday",
    "Mother’s Day": "mothersday",
    "Children’s Day": "childrensday",
    "Father’s Day": "fathersday",
    "Valentine's Day": "valentines",
    "Teacher’s Day": "teachersday",
    "Friendship Day": "friendshipday",
    "World Health Day": "worldhealthday",
    "Fitness Day": "fitnessday",
    "Daily Posts": "dailyposts",
}

REQUIRED_KEYS = [
    "titles",
    "hooks",
    "short_captions",
    "long_captions",
    "visuals",
    "ctas",
    "moodboards",
    "recipes",
]

# -------------------------------
# HELPERS
# -------------------------------
def load_dataset(slug: str):
    """Load JSON dataset for a given slug from datasets/<slug>.json."""
    path = os.path.join("datasets", f"{slug}.json")
    if not os.path.exists(path):
        return None, f"Dataset file not found: {path}"

    try:
        with open(path, "r", encoding="utf-8") as f:
            data = json.load(f)
    except json.JSONDecodeError as e:
        return None, f"Error decoding JSON in {path}:\n{e}"

    missing = [k for k in REQUIRED_KEYS if k not in data]
    if missing:
        return None, f"Dataset {path} is missing keys: {', '.join(missing)}"

    return data, None


def choose_unique(existing_set, options):
    """Choose a value from options that is not in existing_set, if possible."""
    if not options:
        return ""
    remaining = [o for o in options if o not in existing_set]
    pick = random.choice(remaining if remaining else options)
    existing_set.add(pick)
    return pick


def generate_idea(data, used_titles, used_hooks, include_recipe: bool):
    """Generate one idea from a dataset dict."""
    title = choose_unique(used_titles, data["titles"])
    hook = choose_unique(used_hooks, data["hooks"])

    short_caption = random.choice(data["short_captions"]) if data["short_captions"] else ""
    long_caption = random.choice(data["long_captions"]) if data["long_captions"] else ""
    visual = random.choice(data["visuals"]) if data["visuals"] else ""
    cta = random.choice(data["ctas"]) if data["ctas"] else ""
    mood = random.choice(data["moodboards"]) if data["moodboards"] else ""

    palette_sets = [
        [BRAND_COLORS["cream"], BRAND_COLORS["warm_beige"], BRAND_COLORS["deep_brown"]],
        [BRAND_COLORS["cream"], BRAND_COLORS["gold"], BRAND_COLORS["deep_brown"]],
        [BRAND_COLORS["warm_beige"], BRAND_COLORS["pastel_gold"], BRAND_COLORS["deep_brown"]],
        [BRAND_COLORS["cream"], BRAND_COLORS["warm_beige"], BRAND_COLORS["pastel_gold"]],
    ]
    palette = random.choice(palette_sets)

    recipe = ""
    if include_recipe and data["recipes"]:
        recipe = random.choice(data["recipes"])

    return {
        "title": title,
        "hook": hook,
        "short_caption": short_caption,
        "long_caption": long_caption,
        "visual": visual,
        "cta": cta,
        "mood": mood,
        "palette": palette,
        "recipe": recipe,
    }


def generate_calendar(data, num_posts: int, month: str, occasion: str, theme: str, include_recipe: bool):
    """
    Build a 30-day content calendar:
    - Spread num_posts across days 1–30
    - Each row = one post with all fields
    """
    days = list(range(1, 31))
    num_posts = max(1, min(num_posts, 30))

    step = len(days) / num_posts
    chosen_days = []
    for i in range(num_posts):
        idx = int(i * step + step / 2)
        idx = min(idx, len(days) - 1)
        day = days[idx]
        if day not in chosen_days:
            chosen_days.append(day)
        else:
            for d in days:
                if d not in chosen_days:
                    chosen_days.append(d)
                    break
    chosen_days = sorted(chosen_days)

    post_types = ["Static Post", "Reel", "Story Set", "Carousel", "Quote-style Post"]

    used_titles = set()
    used_hooks = set()

    rows = []
    for i, day in enumerate(chosen_days):
        idea = generate_idea(data, used_titles, used_hooks, include_recipe)

        rows.append(
            {
                "Day": day,
                "Date Label": f"{month} {day}",
                "Occasion / Category": occasion,
                "Post Type": post_types[i % len(post_types)],
                "Theme / Angle": theme if theme.strip() else "General Farmkin tone",
                "Idea Title": idea["title"],
                "Hook": idea["hook"],
                "Short Caption": idea["short_caption"],
                "Visual Direction": idea["visual"],
                "CTA": idea["cta"],
                "Moodboard Keywords": idea["mood"],
                "Palette": ", ".join(idea["palette"]),
                "Recipe Idea": idea["recipe"],
            }
        )

    df = pd.DataFrame(rows).sort_values("Day").reset_index(drop=True)
    return df


# -------------------------------
# STREAMLIT UI CONFIG
# -------------------------------
st.set_page_config(
    page_title="Farmkin Content Engine",
    layout="wide",
    page_icon="✨",
)

# -------------------------------
# CUSTOM CSS (UPDATED DROPDOWN FIX)
# -------------------------------
st.markdown(
    f"""
    <style>

    html, body, [data-testid="stAppViewContainer"] {{
        background-color: {BRAND_COLORS['cream']} !important;
    }}

    [data-testid="stSidebar"] {{
        background-color: {BRAND_COLORS['warm_beige']} !important;
        border-right: 1px solid rgba(0,0,0,0.05);
    }}

    .block-container {{
        max-width: 1100px;
        padding-top: 2rem;
        padding-bottom: 3rem;
        margin: 0 auto;
        background-color: {BRAND_COLORS['cream']} !important;
        border-radius: 24px;
        box-shadow: 0 8px 30px rgba(0,0,0,0.04);
        border: 1px solid rgba(0,0,0,0.03);
    }}

    h1,h2,h3,h4,h5,h6,p,label,div,span {{
        color: {BRAND_COLORS['deep_brown']} !important;
        font-family: "Segoe UI", system-ui, sans-serif !important;
    }}

    /* Single select inputs */
    [data-baseweb="select"] > div {{
        background-color: #FFFFFF !important;
        color: {BRAND_COLORS['deep_brown']} !important;
        border-radius: 10px !important;
        border: 1px solid {BRAND_COLORS['pastel_gold']} !important;
    }}

    .stSlider > div {{
        background-color: {BRAND_COLORS['pastel_gold']}33 !important;
    }}

    /* Buttons */
    .stButton>button {{
        background-color: {BRAND_COLORS['gold']} !important;
        color: {BRAND_COLORS['deep_brown']} !important;
        border-radius: 999px !important;
        border: none !important;
        padding: 0.45rem 1.4rem !important;
        font-weight: 700 !important;
        font-size: 0.9rem !important;
    }}
    .stButton>button:hover {{
        background-color: {BRAND_COLORS['pastel_gold']} !important;
    }}

    /* Cards */
    .farmkin-card {{
        background-color: #FFFFFF !important;
        border-radius: 18px;
        padding: 18px;
        margin-bottom: 16px;
        box-shadow: 0 6px 18px rgba(0,0,0,0.04) !important;
        border: 1px solid rgba(0,0,0,0.03) !important;
    }}

    /* Code blocks (captions) */
    .stCode, .stCode pre, .stCode code {{
        background-color: {BRAND_COLORS['warm_beige']} !important;
        color: {BRAND_COLORS['deep_brown']} !important;
        border-radius: 14px !important;
        border: 1px solid {BRAND_COLORS['pastel_gold']} !important;
        font-size: 0.9rem !important;
    }}

    /* Sidebar palette cards */
    .palette-card {{
        background-color: {BRAND_COLORS['cream']} !important;
        border-radius: 12px;
        padding: 6px 10px;
        margin-bottom: 6px;
        display: flex;
        align-items: center;
        border: 1px solid rgba(0,0,0,0.05);
    }}

    .palette-card span {{
        color: {BRAND_COLORS['deep_brown']} !important;
    }}

    /* DROPDOWN OVERRIDES */
    [data-baseweb="popover"],
    [data-baseweb="menu"] {{
        background-color: #FFF9E4 !important;
        color: #683415 !important;
        border: 1px solid #FEC957 !important;
    }}

    [data-baseweb="menu"] div,
    div[role="option"] {{
        background-color: #FFF9E4 !important;
        color: #683415 !important;
    }}

    [data-baseweb="menu"] div:hover,
    div[role="option"]:hover {{
        background-color: #FFEBC7 !important;
        color: #683415 !important;
    }}

    /* Critical: force the listbox wrapper to Farmkin colors */
    div[role="listbox"],
    div[role="listbox"] * {{
        background-color: #FFF9E4 !important;
        color: #683415 !important;
    }}

    /* Extra safety: the dark wrapper classes seen in your inspector */
    .st-ay, .st-ay *, .st-bw, .st-bw * {{
        background-color: #FFF9E4 !important;
        color: #683415 !important;
    }}

    </style>
    """,
    unsafe_allow_html=True,
)

# -------------------------------
# HEADER
# -------------------------------
st.markdown(
    "<h1 style='font-weight:800;margin-bottom:0.2rem;'>✨ Farmkin Content Engine</h1>",
    unsafe_allow_html=True,
)
st.markdown(
    "<p style='opacity:0.8;margin-top:0;'>On-brand Instagram ideas and calendars for Farmkin — soft, warm and consistent.</p>",
    unsafe_allow_html=True,
)

# -------------------------------
# SIDEBAR PALETTE
# -------------------------------
with st.sidebar:
    st.markdown("### 🎨 Brand palette")
    for name, hex_code in BRAND_COLORS.items():
        st.markdown(
            f"""
            <div class='palette-card'>
                <div style='width:18px;height:18px;border-radius:6px;background:{hex_code};
                            margin-right:8px;border:1px solid rgba(0,0,0,0.08);'></div>
                <span style='font-size:0.8rem;'>{name}: {hex_code}</span>
            </div>
            """,
            unsafe_allow_html=True,
        )
    st.markdown("---")
    st.caption("This tool mixes pre-written hooks, captions and visuals into ideas and calendars — offline, on-brand.")

# -------------------------------
# TABS
# -------------------------------
tab1, tab2 = st.tabs(["✨ Idea Generator", "📅 Content Calendar"])

# -------------------------------
# TAB 1: IDEA GENERATOR
# -------------------------------
with tab1:
    col1, col2 = st.columns(2)

    with col1:
        content_type = st.selectbox(
            "Content type",
            ["Festival", "Special Day", "Daily Posts"],
        )

    with col2:
        post_format = st.selectbox(
            "Post format (for this idea batch)",
            ["Static Post", "Reel", "Story Set", "Carousel", "Quote-style Post"],
        )

    # Occasion selection
    if content_type == "Festival":
        occasion = st.selectbox(
            "Festival",
            ["Christmas", "Eid", "New Year", "Ramadan", "Diwali", "Onam", "Easter"],
        )
    elif content_type == "Special Day":
        occasion = st.selectbox(
            "Special day",
            [
                "Women’s Day",
                "Mother’s Day",
                "Children’s Day",
                "Father’s Day",
                "Valentine's Day",
                "Teacher’s Day",
                "Friendship Day",
                "World Health Day",
                "Fitness Day",
            ],
        )
    else:
        occasion = "Daily Posts"

    include_recipe = st.checkbox("Include recipe suggestions when available?")
    num_ideas = st.slider("How many ideas to generate?", min_value=1, max_value=5, value=3)

    if st.button("Generate ideas"):
        slug = DATASET_MAP.get(occasion)
        if not slug:
            st.error("No dataset mapping found for this occasion yet.")
        else:
            data, error = load_dataset(slug)
            if error:
                st.error(error)
            else:
                used_titles = set()
                used_hooks = set()

                st.write("")
                for i in range(num_ideas):
                    idea = generate_idea(data, used_titles, used_hooks, include_recipe)

                    st.markdown("<div class='farmkin-card'>", unsafe_allow_html=True)
                    st.markdown(
                        f"<div style='font-weight:700;font-size:1.05rem;'>✨ Idea {i+1}: {idea['title']}</div>",
                        unsafe_allow_html=True,
                    )
                    st.markdown(f"**Format:** {post_format}")
                    st.markdown(f"**Hook:** {idea['hook']}")
                    st.markdown(f"**Visual direction:** {idea['visual']}")

                    st.markdown("**Caption (short):**")
                    st.code(idea["short_caption"], language="markdown")

                    st.markdown("**Caption (long):**")
                    st.code(idea["long_caption"], language="markdown")

                    st.markdown(f"**CTA:** {idea['cta']}")
                    st.markdown(f"**Moodboard keywords:** {idea['mood']}")
                    st.markdown("**Suggested palette:** " + ", ".join(idea["palette"]))

                    if include_recipe and idea["recipe"]:
                        st.markdown(f"**Recipe idea:** {idea['recipe']}")

                    st.markdown("</div>", unsafe_allow_html=True)

# -------------------------------
# TAB 2: CONTENT CALENDAR
# -------------------------------
with tab2:
    st.subheader("📅 30-Day Content Calendar")

    col_a, col_b = st.columns(2)

    with col_a:
        month = st.selectbox(
            "Month (for labelling only)",
            [
                "January",
                "February",
                "March",
                "April",
                "May",
                "June",
                "July",
                "August",
                "September",
                "October",
                "November",
                "December",
            ],
            index=0,
        )

        occasion_for_calendar = st.selectbox(
            "Occasion / Category",
            list(DATASET_MAP.keys()),
            index=list(DATASET_MAP.keys()).index("Daily Posts"),
        )

    with col_b:
        posts_per_week = st.slider(
            "How many posts per week?",
            min_value=1,
            max_value=7,
            value=3,
        )
        theme = st.text_input(
            "Theme / angle for this month (optional)",
            placeholder="e.g. Soft winter rituals, calm wellness, daily gentle sweetness…",
        )

    include_recipe_cal = st.checkbox("Include recipe suggestions in the calendar?", value=True)
    st.caption("The calendar uses 30 days and spreads your posts across the month based on posts/week.")

    if st.button("Generate 30-day calendar"):
        slug = DATASET_MAP.get(occasion_for_calendar)
        if not slug:
            st.error("No dataset mapping found for this category yet.")
        else:
            data, error = load_dataset(slug)
            if error:
                st.error(error)
            else:
                total_posts = posts_per_week * 4
                total_posts = max(1, min(total_posts, 30))

                df_calendar = generate_calendar(
                    data=data,
                    num_posts=total_posts,
                    month=month,
                    occasion=occasion_for_calendar,
                    theme=theme,
                    include_recipe=include_recipe_cal,
                )

                st.success(f"Planned {len(df_calendar)} posts across 30 days for {month} ({occasion_for_calendar}).")

                st.markdown("#### Table view")
                st.dataframe(df_calendar, use_container_width=True)

                # Export options
                csv_data = df_calendar.to_csv(index=False).encode("utf-8")
                json_data = df_calendar.to_json(orient="records", force_ascii=False).encode("utf-8")

                dl_col1, dl_col2 = st.columns(2)
                with dl_col1:
                    st.download_button(
                        "⬇️ Download calendar as CSV",
                        data=csv_data,
                        file_name=f"farmkin_calendar_{month}_{occasion_for_calendar}.csv",
                        mime="text/csv",
                    )
                with dl_col2:
                    st.download_button(
                        "⬇️ Download calendar as JSON",
                        data=json_data,
                        file_name=f"farmkin_calendar_{month}_{occasion_for_calendar}.json",
                        mime="application/json",
                    )

                st.markdown("#### Post-by-post view")
                for _, row in df_calendar.iterrows():
                    st.markdown("<div class='farmkin-card'>", unsafe_allow_html=True)
                    st.markdown(
                        f"<div style='font-weight:700;font-size:1.05rem;'>📅 Day {int(row['Day'])} — {row['Date Label']} · {row['Post Type']}</div>",
                        unsafe_allow_html=True,
                    )
                    st.markdown(f"**Occasion / Category:** {row['Occasion / Category']}")
                    st.markdown(f"**Theme / Angle:** {row['Theme / Angle']}")
                    if row["Idea Title"]:
                        st.markdown(f"**Idea title:** {row['Idea Title']}")
                    if row["Hook"]:
                        st.markdown(f"**Hook:** {row['Hook']}")
                    if row["Short Caption"]:
                        st.markdown("**Short caption:**")
                        st.code(row["Short Caption"], language="markdown")
                    if row["Visual Direction"]:
                        st.markdown(f"**Visual direction:** {row['Visual Direction']}")
                    if row["CTA"]:
                        st.markdown(f"**CTA:** {row['CTA']}")
                    if row["Moodboard Keywords"]:
                        st.markdown(f"**Moodboard keywords:** {row['Moodboard Keywords']}")
                    if row["Palette"]:
                        st.markdown(f"**Suggested palette:** {row['Palette']}")
                    if include_recipe_cal and row["Recipe Idea"]:
                        st.markdown(f"**Recipe idea:** {row['Recipe Idea']}")
                    st.markdown("</div>", unsafe_allow_html=True)
