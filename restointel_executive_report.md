# RestoIntel // Executive Business Intelligence Report
**Restaurant Intelligence & Customer Analytics Platform (RestoIntel)**

---

## 📂 1. Executive Summary

**RestoIntel** is a high-performance, real-time Business Intelligence (BI) dashboard and executive reporting engine. Unlike standard corporate dark templates that feel cluttered or auto-generated, RestoIntel is designed with a premium, spacious, and minimalist **Light-Theme layout** (bright off-white backgrounds, elevated white card panels, desaturated pastel visualization grids, and clean 1-liner business captions).

The platform serves as an executive cockpit for managing and optimizing a multi-brand restaurant portfolio (Subway, Pizza Hut, Burger King, and KFC) across five key metropolitan nodes. By ingesting six dynamic transactional and logistical data tables in real-time, the dashboard enables senior leadership to immediately diagnose brand revenue drivers, payment channel efficiencies, fulfillment bottlenecks, courier SLA metrics, customer satisfaction (CSAT) trends, loyalty program ROI, and demographic churn profiles.

---

## 🛠️ 2. System Architecture & Data Flow

RestoIntel relies on a clean, zero-dependency, front-end pipeline. This ensures maximum speed, local security compliance, and effortless deployment without heavy server-side frameworks.

```mermaid
graph TD
    CSV_REV[Revenue Data CSV] -->|PapaParse AJAX Fetch| JS[index.js Orchestrator]
    CSV_OPS[Operations Data CSV] -->|PapaParse AJAX Fetch| JS
    CSV_PAY[Payments Data CSV] -->|PapaParse AJAX Fetch| JS
    CSV_SAT[Satisfaction CSAT CSV] -->|PapaParse AJAX Fetch| JS
    CSV_LOY[Loyalty Tiers CSV] -->|PapaParse AJAX Fetch| JS
    CSV_CHU[Attrition Churn CSV] -->|PapaParse AJAX Fetch| JS
    
    FILTERS[Brand & City Dropdowns] -->|Dynamic Filtering Trigger| JS
    
    JS -->|Aggregates & Transforms| DATA[Clean Global State Arrays]
    
    DATA -->|DOM Injections| SC[Responsive KPI Scorecards]
    DATA -->|Canvas Render| CJ[12+ Dynamic Chart.js Instances]
```

### Key Technical Pillars:
1. **Dynamic ETL Engine**: Uses **PapaParse** to read raw, local CSV data files asynchronously. 
2. **Cross-Filtering State Machine**: A central JavaScript state manager captures filter selections from the Brand and City dropdowns. When a dropdown changes, the state triggers an immediate recalculation of all KPIs and chart datasets.
3. **Data Security**: Operating completely client-side, the system ensures sensitive transactional tables never leave the local environment or private hosting container.

---

## 📊 3. Core Business Performance & Findings

An analysis of the global dataset (August 2025) reveals several high-value business insights across the five key operational sheets:

### A. Brand Sales & Financial Drivers
Our brand portfolio operates in two distinct tiers:
* **Market Leaders**: **Subway** leads the portfolio with **$680K** in gross sales, followed closely by **Pizza Hut**. Together, these two brands represent over **43% of total revenue**.
* **Mid-Tier Competitors**: **KFC** and **Burger King** maintain stable, moderate sales but represent growth opportunities.
* **Volume vs. Value**: While Subway drives the highest overall sales volume, it exhibits a critical **52% customer churn rate**. Pizza Hut represents our brand standard, displaying high sales margins combined with a healthy, low churn rate of **38%**.

### B. Regional Payment & Channel Preferences
Understanding regional transaction preferences helps optimize local billing operations and courier cash-handling protocols:
* **Cash Dominance**: Cash remains the heavily dominant payment method in **Multan (58%)** and **Peshawar (48%)**. High cash ratios increase dispatch risks, collection lags, and terminal insurance overhead.
* **Card & Wallet Maturity**: **Lahore** and **Islamabad** display highly mature card and digital wallet behaviors (with wallets representing **29% of transactions** globally). 
* **Actionable Insight**: We must deploy digital billing incentives in cash-heavy cities to reduce courier cash-handling risks.

| City | Cash Share | Card Share | Wallet Share | Primary Risk Profile |
| :--- | :---: | :---: | :---: | :--- |
| **Multan** | **58%** | 22% | 20% | High Cash Handling Overhead / Dispatch Risks |
| **Peshawar** | **48%** | 28% | 24% | Moderate Cash Collection Lag |
| **Lahore** | 24% | **42%** | 34% | Low Cash Risk / Digital Maturity |
| **Islamabad** | 20% | **45%** | 35% | Ultra-low Cash Risk / Digital Maturity |

### C. Fulfillment & Courier SLA Diagnostics
Logistics is currently our largest operational bottleneck:
* **Logistical SLA Deficit**: The portfolio-wide **On-Time Performance Index stands at a critical 34%**, drastically below our corporate benchmark of 80%. 
* **Cancellation Friction**: **Subway** and **Burger King** experience cancellations exceeding **34%** of overall orders. Isolating the regional slices indicates this friction is concentrated in **Karachi** and **Peshawar**.
* **Root Cause**: Kitchen prep times at Subway locations and courier dispatch lag in Peshawar are creating severe bottlenecks.

### D. Quality Audits & CSAT Deviations
* **Global Benchmark**: Customer Satisfaction (CSAT) stands at a moderate **3.5 out of 5.0 stars** portfolio-wide.
* **Severe Quality Deviations**: Pizza Hut maintains a flawless **5.0 CSAT star rating**. However, Subway and Burger King drop to an alarming **1.0 CSAT average in Islamabad**. This indicates severe, localized service failures, kitchen supply issues, or hygiene problems at Islamabad franchise locations.

### E. Loyalty Program ROI & Churn Dynamics
* **The Silver Bulk**: **Silver members** make up the largest portion of our active customer database (**45%**).
* **The Gold Standard**: **Gold members** represent our highest-value cohort, carrying a massive **401 average point accumulation** (8x higher than Bronze).
* **Senior Churn Emergency**: The **Demographic Churn Heatmap** highlights a critical vulnerability—**Seniors across all five cities exhibit churn rates exceeding 51%** (dark red cells). 
* **Product Friction**: While Adults represent our largest absolute volume of active customers, the severe churn rate among Seniors suggests our digital mobile application or web portal has severe accessibility friction.

---

## 📈 4. Strategic Business Roadmap

To capitalize on the insights provided by the RestoIntel dashboard, we recommend implementing the following targeted strategies:

```mermaid
gantt
    title RestoIntel Strategic Action Roadmap (Q3-Q4)
    dateFormat  YYYY-MM-DD
    section Operations
    Logistics & Fleet Audit      :active,    des1, 2026-06-01, 30d
    Islamabad Kitchen Reforms    :           des2, 2026-06-15, 45d
    section Marketing
    Silver-to-Gold Campaign      :           des3, 2026-07-01, 30d
    Cashless Promo (Multan)      :           des4, 2026-07-15, 30d
    section Technology
    Senior App Accessibility v2  :           des5, 2026-08-01, 45d
```

### 1. Operations: Logistics & Quality Restructuring
* **Action**: Launch an immediate audit of the courier dispatch networks in **Peshawar** and **Karachi** to resolve the 34% on-time performance deficit.
* **Action**: Send corporate regional quality control managers to inspect **Subway** and **Burger King** locations in **Islamabad** to identify and resolve the service bottlenecks causing the 1.0-star rating.

### 2. Marketing: High-Value Retention & Cashless Incentives
* **Action**: Create automated trigger campaigns (e.g., menu perks, bonus points) that transition **Silver tier** members into **Gold status** to capitalize on their high-value spend behavior.
* **Action**: Run targeted cashless marketing promotions (e.g., 10% discount on digital wallet transactions) in **Multan** and **Peshawar** to reduce cash-collection risks.

### 3. Technology: Platform Accessibility Redesign
* **Action**: Initiate a UX/UI audit of our mobile ordering applications focusing on senior accessibility standards (larger text nodes, simplified checkout flows, clear payment options) to directly address the 51%+ Senior churn rate.

---

*Report prepared by Antigravity AI Business Intelligence System on behalf of the RestoIntel Analytics Team.*
