# Patient Monitoring Dashboard Design Guidelines

## Design Approach
**System**: Material Design + Healthcare Dashboard References (Epic, Philips IntelliVue)
**Rationale**: Medical dashboards demand data clarity, real-time updates, and cognitive load reduction. Material Design's elevation system and structured grids excel at organizing complex information hierarchies while maintaining scanability during critical moments.

## Typography
**Primary Font**: Inter (via Google Fonts CDN)
- Headings: 600 weight, sizes 24px (patient name), 18px (section headers), 14px (card titles)
- Body Text: 400 weight, 14px for data labels, 16px for readability-critical content
- Monospace Data: JetBrains Mono 500 weight for vital signs numbers (ensures digit alignment)
- Line Height: 1.5 for labels, 1.2 for large numerical displays

## Layout System
**Spacing Scale**: Tailwind units 2, 4, 6, 8, 12, 16
- Component padding: p-6 for cards, p-4 for nested elements
- Grid gaps: gap-4 for tight data groupings, gap-6 for section separation
- Responsive breakpoints: Mobile (base), Tablet (md: 768px), Desktop (lg: 1024px), Wide (xl: 1280px)

**Grid Architecture**:
- Desktop: 12-column grid with 4-column primary panel (vital signs), 8-column secondary (charts/history)
- Tablet: 2-column stack (vital signs above, charts below)
- Mobile: Single column, collapsible sections

## Component Library

### Navigation
**Top Bar**: Fixed header (h-16) with patient selector dropdown, alert bell icon, settings icon, user avatar
- Left: Hospital logo + Patient name/ID
- Right: Alert counter badge, timestamp, user menu

**Side Panel** (Desktop only): Collapsible w-64 navigation with patient list, filter controls, date range selector

### Primary Dashboard Cards

**Vital Signs Grid** (Hero Section):
4-column grid on desktop (2x2: Heart Rate, Blood Pressure, O2 Saturation, Temperature)
- Each card: Elevated surface (shadow-lg), rounded-lg corners
- Large numerical display (48px, monospace)
- Small trend indicator (↑ +2 bpm) with icon
- Micro sparkline chart (last 60 seconds)
- Status dot indicator (top-right corner)

**Real-Time ECG/Heart Rate Chart**:
Full-width card below vital signs
- Height: 320px on desktop, 240px mobile
- Live-updating line chart with gridlines
- Time axis (last 60 seconds)
- Y-axis with measurement units
- Playback controls (pause/resume)

**Patient Information Panel**:
Compact card with:
- Avatar placeholder (96px circular)
- Demographics (Age, Gender, Room #)
- Admission date, Attending physician
- Allergy badges (pill-shaped, critical info)

**Alert History Feed**:
Scrollable list (max-h-96, overflow-y-auto)
- Timestamp, alert type icon, message, severity indicator
- Recent alerts expanded, older collapsed
- "Mark as read" interaction states

**Medication Schedule**:
Timeline visualization showing:
- Current medications with dosage
- Next scheduled administration time
- Color-coded bars for different medication types

### Data Visualization Components
**Charts** (use Chart.js or similar library):
- Line charts: Smooth curves, subtle grid, axis labels
- Bar charts: Rounded caps for trend comparisons
- Gauge charts: Semi-circular for ranges (BP, O2)

### Interactive Elements
**Buttons**:
- Primary: Rounded-md, px-6 py-3, 500 weight text
- Secondary: Outlined variant, same sizing
- Icon buttons: Square (40px), centered icon (20px)

**Input Fields**:
- Height: h-12
- Rounded corners: rounded-md
- Border focus states with ring offset

**Dropdowns/Selects**:
- Consistent with input height
- Icon indicators for state

**Toggle Switches**: For settings, chart types, view modes (on/off states clearly indicated)

## Images

**No Hero Image**: Dashboards are functional interfaces - no decorative hero needed.

**Required Images**:
1. **Patient Avatar Placeholders**: 96px circular for patient card, 40px for list views - use healthcare-appropriate generic silhouettes
2. **Hospital/Clinic Logo**: SVG format, 120px width in header
3. **Empty State Illustrations**: When no alerts/data available, show friendly medical-themed illustrations (stethoscope, clipboard) with helpful messaging

**Icons**: Heroicons library via CDN
- Outline style for navigation, controls
- Solid style for status indicators, alerts
- Medical-specific: Heart icon (vital signs), Bell (alerts), Chart (analytics), User (patient)

## Responsive Behavior
**Desktop (1024px+)**: Full dashboard layout, side-by-side panels, all data visible simultaneously
**Tablet (768-1023px)**: Stacked vital signs (2x2 grid maintained), charts full-width below, collapsible sidebar
**Mobile (<768px)**: Single column, collapsible sections with accordions, vital signs in 1x4 vertical stack, sticky navigation bar, critical alerts always visible

**Critical Interaction**: "At-a-glance" mode - clicking vital sign card expands to full-screen detail view with historical trends