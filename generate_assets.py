import os
os.environ['MPLCONFIGDIR'] = os.path.abspath('presentation_assets')

import matplotlib.pyplot as plt
import matplotlib.patches as patches
from matplotlib.patches import FancyBboxPatch, ArrowStyle
import numpy as np

os.makedirs('presentation_assets', exist_ok=True)

# -------------------------------------------------------------------------
# 1. Slide 1 Graphic: Career & AI Tech Graphic
# -------------------------------------------------------------------------
def create_slide1_graphic():
    fig, ax = plt.subplots(figsize=(6, 5), dpi=300)
    ax.set_facecolor('white')
    fig.patch.set_facecolor('white')
    
    # Central AI Hub Node
    hub = FancyBboxPatch((0.35, 0.42), 0.3, 0.16, boxstyle="round,pad=0.03", 
                         facecolor='#1E293B', edgecolor='#0F172A', linewidth=2)
    ax.add_patch(hub)
    ax.text(0.5, 0.5, "AI Recommendation\nEngine", ha='center', va='center', 
            color='white', fontsize=11, fontweight='bold')
    
    # Career Nodes around the hub
    nodes = [
        ("Software Engineering", 0.18, 0.82, '#0284C7'),
        ("Data Science & AI", 0.82, 0.82, '#0D9488'),
        ("Cloud & DevOps", 0.15, 0.18, '#6366F1'),
        ("Cybersecurity", 0.82, 0.18, '#D97706'),
        ("Academic Profile\n& Student Skills", 0.5, 0.12, '#334155'),
        ("Interactive\nAI Chatbot", 0.5, 0.88, '#475569')
    ]
    
    for title, x, y, color in nodes:
        w, h = 0.26, 0.11
        box = FancyBboxPatch((x - w/2, y - h/2), w, h, boxstyle="round,pad=0.02",
                             facecolor='#F8FAFC', edgecolor=color, linewidth=2)
        ax.add_patch(box)
        ax.text(x, y, title, ha='center', va='center', color='#0F172A', 
                fontsize=9, fontweight='bold')
        
        # Connect to hub
        ax.annotate("", xy=(x, y), xytext=(0.5, 0.5),
                    arrowprops=dict(arrowstyle="->", color=color, lw=1.6, ls="--"))
        
    ax.set_xlim(0, 1)
    ax.set_ylim(0, 1)
    ax.axis('off')
    plt.tight_layout()
    plt.savefig('presentation_assets/slide1_illustration.png', dpi=300, bbox_inches='tight')
    plt.close()
    print("Slide 1 graphic created.")

# -------------------------------------------------------------------------
# 2. Slide 8: Block Diagram
# -------------------------------------------------------------------------
def create_slide8_block_diagram():
    fig, ax = plt.subplots(figsize=(11, 4.5), dpi=300)
    ax.set_facecolor('white')
    fig.patch.set_facecolor('white')
    
    # 2 rows of 4 blocks
    # Row 1: Student -> Web Interface -> Student Info Collection -> Data Preprocessing
    # Row 2 (right to left or clean loop): AI Recommendation Engine -> Career Matching & Scoring -> Recommendations -> Dashboard & Chatbot
    
    blocks_row1 = [
        ("1. Student User", "Engineering Student\nproviding input parameters", 0.12, 0.72),
        ("2. Web Interface", "HTML5 / CSS3 / JS\nInteractive Portal", 0.37, 0.72),
        ("3. Info Collection", "Form handling &\ninput data validation", 0.62, 0.72),
        ("4. Data Preprocessing", "Feature normalization\n& profile encoding", 0.87, 0.72)
    ]
    
    blocks_row2 = [
        ("8. Dashboard & Chatbot", "Career cards, match %,\nNLP guidance chatbot", 0.12, 0.22),
        ("7. Recommendations", "Top-3 ranked career\npathways & skills gap", 0.37, 0.22),
        ("6. Matching & Scoring", "Weighted rule scoring\n& career profile fit", 0.62, 0.22),
        ("5. Recommendation Engine", "Python / Flask inference\nmulti-criteria evaluation", 0.87, 0.22)
    ]
    
    w, h = 0.21, 0.28
    
    for title, desc, cx, cy in blocks_row1:
        box = FancyBboxPatch((cx - w/2, cy - h/2), w, h, boxstyle="round,pad=0.02",
                             facecolor='#F1F5F9', edgecolor='#1E293B', linewidth=1.8)
        ax.add_patch(box)
        # title bar
        t_bar = FancyBboxPatch((cx - w/2, cy + h/2 - 0.08), w, 0.08, boxstyle="round,pad=0.01",
                               facecolor='#1E293B', edgecolor='#1E293B', linewidth=1)
        ax.add_patch(t_bar)
        ax.text(cx, cy + h/2 - 0.04, title, ha='center', va='center', color='white',
                fontsize=9.5, fontweight='bold')
        ax.text(cx, cy - 0.04, desc, ha='center', va='center', color='#334155',
                fontsize=8.5)
        
    for title, desc, cx, cy in blocks_row2:
        box = FancyBboxPatch((cx - w/2, cy - h/2), w, h, boxstyle="round,pad=0.02",
                             facecolor='#F8FAFC', edgecolor='#0284C7', linewidth=1.8)
        ax.add_patch(box)
        # title bar
        t_bar = FancyBboxPatch((cx - w/2, cy + h/2 - 0.08), w, 0.08, boxstyle="round,pad=0.01",
                               facecolor='#0284C7', edgecolor='#0284C7', linewidth=1)
        ax.add_patch(t_bar)
        ax.text(cx, cy + h/2 - 0.04, title, ha='center', va='center', color='white',
                fontsize=9.5, fontweight='bold')
        ax.text(cx, cy - 0.04, desc, ha='center', va='center', color='#334155',
                fontsize=8.5)
        
    # Arrows for row 1 (left to right)
    for i in range(3):
        x_start = blocks_row1[i][2] + w/2
        x_end = blocks_row1[i+1][2] - w/2
        y = blocks_row1[i][3]
        ax.annotate("", xy=(x_end, y), xytext=(x_start, y),
                    arrowprops=dict(arrowstyle="-|>", color='#1E293B', lw=2, mutation_scale=15))
        
    # Down arrow from block 4 to block 5
    ax.annotate("", xy=(0.87, 0.22 + h/2), xytext=(0.87, 0.72 - h/2),
                arrowprops=dict(arrowstyle="-|>", color='#1E293B', lw=2, mutation_scale=15))
    
    # Arrows for row 2 (right to left)
    for i in range(3, 0, -1):
        x_start = blocks_row2[i][2] - w/2
        x_end = blocks_row2[i-1][2] + w/2
        y = blocks_row2[i][3]
        ax.annotate("", xy=(x_end, y), xytext=(x_start, y),
                    arrowprops=dict(arrowstyle="-|>", color='#0284C7', lw=2, mutation_scale=15))
        
    ax.set_xlim(0, 1)
    ax.set_ylim(0, 1)
    ax.axis('off')
    plt.tight_layout()
    plt.savefig('presentation_assets/slide8_block_diagram.png', dpi=300, bbox_inches='tight')
    plt.close()
    print("Slide 8 block diagram created.")

# -------------------------------------------------------------------------
# 3. Slide 9: Workflow Diagram
# -------------------------------------------------------------------------
def create_slide9_workflow():
    fig, ax = plt.subplots(figsize=(10.5, 4.2), dpi=300)
    ax.set_facecolor('white')
    fig.patch.set_facecolor('white')
    
    steps = [
        ("Step 1", "Portal Visit", "Student opens web application\nand accesses profile form", '#0F172A'),
        ("Step 2", "Data Entry", "Input marks, skills, core\ninterests & career choices", '#1E3A8A'),
        ("Step 3", "Validation", "Client-side checking &\nbackend JSON sanitization", '#065F46'),
        ("Step 4", "Profile Scoring", "Engine calculates match scores\nagainst career taxonomy", '#92400E'),
        ("Step 5", "Results View", "Dashboard presents top 3\ncareers with fit percentage", '#1E293B'),
        ("Step 6", "Chatbot Query", "Interactive AI bot answers\nqueries on skills & roadmap", '#4C1D95')
    ]
    
    n = len(steps)
    xs = np.linspace(0.08, 0.92, n)
    w, h = 0.135, 0.65
    
    for i, (tag, title, desc, color) in enumerate(steps):
        cx = xs[i]
        cy = 0.5
        box = FancyBboxPatch((cx - w/2, cy - h/2), w, h, boxstyle="round,pad=0.02",
                             facecolor='#F8FAFC', edgecolor=color, linewidth=2)
        ax.add_patch(box)
        
        # Tag pill
        tag_box = FancyBboxPatch((cx - 0.05, cy + h/2 - 0.12), 0.1, 0.07, boxstyle="round,pad=0.01",
                                facecolor=color, edgecolor=color)
        ax.add_patch(tag_box)
        ax.text(cx, cy + h/2 - 0.085, tag, ha='center', va='center', color='white',
                fontsize=8, fontweight='bold')
        
        ax.text(cx, cy + 0.12, title, ha='center', va='center', color='#0F172A',
                fontsize=9, fontweight='bold')
        
        ax.text(cx, cy - 0.12, desc, ha='center', va='center', color='#334155',
                fontsize=7.5, multialignment='center')
        
        if i < n - 1:
            ax.annotate("", xy=(xs[i+1] - w/2, cy), xytext=(cx + w/2, cy),
                        arrowprops=dict(arrowstyle="-|>", color='#64748B', lw=1.8, mutation_scale=12))
            
    ax.set_xlim(0, 1)
    ax.set_ylim(0, 1)
    ax.axis('off')
    plt.tight_layout()
    plt.savefig('presentation_assets/slide9_workflow.png', dpi=300, bbox_inches='tight')
    plt.close()
    print("Slide 9 workflow created.")

# -------------------------------------------------------------------------
# 4. Slide 11: Chatbot UI Mockup
# -------------------------------------------------------------------------
def create_slide11_chatbot():
    fig, ax = plt.subplots(figsize=(6, 5), dpi=300)
    ax.set_facecolor('white')
    fig.patch.set_facecolor('white')
    
    # Outer container (Phone / window style)
    window = FancyBboxPatch((0.02, 0.02), 0.96, 0.96, boxstyle="round,pad=0.03",
                            facecolor='#FFFFFF', edgecolor='#CBD5E1', linewidth=2)
    ax.add_patch(window)
    
    # Window Header
    hdr = FancyBboxPatch((0.02, 0.85), 0.96, 0.13, boxstyle="round,pad=0.01",
                         facecolor='#0F172A', edgecolor='#0F172A')
    ax.add_patch(hdr)
    ax.text(0.08, 0.915, "AI Career Guidance Assistant", ha='left', va='center', 
            color='white', fontsize=10.5, fontweight='bold')
    ax.text(0.08, 0.875, "● Online  |  Ask about recommended careers & skills", ha='left', va='center', 
            color='#34D399', fontsize=7.5)
    
    # Chat message 1 (Bot welcome)
    b1 = FancyBboxPatch((0.06, 0.71), 0.72, 0.11, boxstyle="round,pad=0.02",
                        facecolor='#F1F5F9', edgecolor='#E2E8F0', linewidth=1)
    ax.add_patch(b1)
    ax.text(0.08, 0.765, "CareerBot: Hello! Based on your profile, your top\nmatch is Data Science (89%). How can I help you?",
            ha='left', va='center', color='#1E293B', fontsize=7.5)
    
    # Chat message 2 (User)
    u1 = FancyBboxPatch((0.24, 0.56), 0.70, 0.11, boxstyle="round,pad=0.02",
                        facecolor='#0284C7', edgecolor='#0284C7', linewidth=1)
    ax.add_patch(u1)
    ax.text(0.26, 0.615, "Student: What core skills should I prioritize in my\n3rd year to build a career in Data Science?",
            ha='left', va='center', color='white', fontsize=7.5)
    
    # Chat message 3 (Bot)
    b2 = FancyBboxPatch((0.06, 0.36), 0.76, 0.16, boxstyle="round,pad=0.02",
                        facecolor='#F1F5F9', edgecolor='#E2E8F0', linewidth=1)
    ax.add_patch(b2)
    ax.text(0.08, 0.44, "CareerBot: In 3rd year, prioritize:\n1. Python (Pandas, NumPy, Scikit-learn)\n2. SQL & Relational Database queries\n3. Mathematics: Statistics & Linear Algebra\n4. Build 2 portfolio projects on GitHub!",
            ha='left', va='center', color='#1E293B', fontsize=7.5)
    
    # Chat message 4 (User)
    u2 = FancyBboxPatch((0.28, 0.23), 0.66, 0.09, boxstyle="round,pad=0.02",
                        facecolor='#0284C7', edgecolor='#0284C7', linewidth=1)
    ax.add_patch(u2)
    ax.text(0.30, 0.275, "Student: Can you recommend beginner project topics?",
            ha='left', va='center', color='white', fontsize=7.5)
    
    # Bottom input bar
    inp = FancyBboxPatch((0.06, 0.06), 0.70, 0.08, boxstyle="round,pad=0.01",
                         facecolor='#F8FAFC', edgecolor='#94A3B8', linewidth=1)
    ax.add_patch(inp)
    ax.text(0.09, 0.10, "Ask a career question here...", ha='left', va='center', 
            color='#94A3B8', fontsize=7.5, style='italic')
    
    btn = FancyBboxPatch((0.80, 0.06), 0.14, 0.08, boxstyle="round,pad=0.01",
                         facecolor='#0F172A', edgecolor='#0F172A')
    ax.add_patch(btn)
    ax.text(0.87, 0.10, "Send ➤", ha='center', va='center', color='white', fontsize=8, fontweight='bold')
    
    ax.set_xlim(0, 1)
    ax.set_ylim(0, 1)
    ax.axis('off')
    plt.tight_layout()
    plt.savefig('presentation_assets/slide11_chatbot_mockup.png', dpi=300, bbox_inches='tight')
    plt.close()
    print("Slide 11 chatbot mockup created.")

# -------------------------------------------------------------------------
# 5. Slide 13: Results Visuals (Bar Graph & Pie Chart)
# -------------------------------------------------------------------------
def create_slide13_results_charts():
    # 5a. Bar Chart of Recommended Career Distribution
    fig, ax = plt.subplots(figsize=(5.2, 3.8), dpi=300)
    ax.set_facecolor('white')
    fig.patch.set_facecolor('white')
    
    categories = ['Software\nDev', 'Data Science\n& AI', 'Cloud &\nDevOps', 'Cyber\nSecurity', 'Web/Mobile\nDev']
    percentages = [32, 28, 18, 12, 10]
    colors = ['#1E293B', '#0284C7', '#0D9488', '#F59E0B', '#64748B']
    
    bars = ax.bar(categories, percentages, color=colors, width=0.55, edgecolor='#0F172A', linewidth=1)
    ax.set_title("Distribution of Recommended Career Domains\n(Sample Test Cohort of 100 Profiles)", 
                 fontsize=9.5, fontweight='bold', pad=12, color='#0F172A')
    ax.set_ylabel("Recommendation Frequency (%)", fontsize=8.5, fontweight='bold', color='#1E293B')
    ax.set_ylim(0, 40)
    ax.spines['top'].set_visible(False)
    ax.spines['right'].set_visible(False)
    ax.spines['left'].set_color('#94A3B8')
    ax.spines['bottom'].set_color('#94A3B8')
    ax.tick_params(axis='both', labelsize=8, colors='#1E293B')
    ax.grid(axis='y', linestyle='--', alpha=0.5)
    
    for bar in bars:
        h = bar.get_height()
        ax.text(bar.get_x() + bar.get_width()/2., h + 1, f"{int(h)}%",
                ha='center', va='bottom', fontsize=8.5, fontweight='bold', color='#0F172A')
        
    plt.tight_layout()
    plt.savefig('presentation_assets/slide13_bar_chart.png', dpi=300, bbox_inches='tight')
    plt.close()
    
    # 5b. Pie Chart of Student Interest Categories
    fig, ax = plt.subplots(figsize=(5.2, 3.8), dpi=300)
    ax.set_facecolor('white')
    fig.patch.set_facecolor('white')
    
    interest_labels = ['Programming & Logic', 'Data & Analytics', 'Cloud & Systems', 'Information Security', 'UI/UX & Web']
    shares = [35, 25, 15, 15, 10]
    colors_pie = ['#1E3A8A', '#0284C7', '#0D9488', '#D97706', '#64748B']
    
    wedges, texts, autotexts = ax.pie(shares, labels=interest_labels, autopct='%1.0f%%', 
                                      startangle=140, colors=colors_pie,
                                      wedgeprops=dict(width=0.55, edgecolor='white', linewidth=2),
                                      textprops=dict(fontsize=7.5, color='#0F172A'))
    for autotext in autotexts:
        autotext.set_color('white')
        autotext.set_fontsize(8)
        autotext.set_fontweight('bold')
        
    ax.set_title("Student Primary Interest Breakdown\n(Sample Input Distribution)", 
                 fontsize=9.5, fontweight='bold', pad=12, color='#0F172A')
    plt.tight_layout()
    plt.savefig('presentation_assets/slide13_pie_chart.png', dpi=300, bbox_inches='tight')
    plt.close()
    print("Slide 13 charts created.")

if __name__ == '__main__':
    create_slide1_graphic()
    create_slide8_block_diagram()
    create_slide9_workflow()
    create_slide11_chatbot()
    create_slide13_results_charts()
    print("All visual assets created successfully!")
