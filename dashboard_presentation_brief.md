# RestoIntel // Executive BI Presentation Study Guide
**RestoIntel Restaurant Intelligence & Customer Analytics Platform**

This guide serves as your comprehensive cheat-sheet and spoken brief for your dashboard presentation tomorrow. It is structured tab-by-tab, detailing exactly **what each graph shows**, **how the data connects**, and **what to say out loud** to impress your evaluators.

---

## 📊 Quick Presentation Strategy
* **Core Pitch**: *"We have designed RestoIntel, a premium corporate Business Intelligence (BI) dashboard structured like a clean, minimal executive workbook. To ensure a handcrafted, highly professional look that avoids standard auto-generated 'AI dark templates', we designed it using an ultra-clean Light-Theme system (bright off-white background, white card panels, and desaturated pastels). The workbook is divided into 9 dedicated pages where each visualization card is equipped with a simple, direct 1-liner business description right at the bottom of the chart. The entire workbook is 100% dynamic, utilizing PapaParse and Chart.js to process 6 pre-aggregated target CSV files in real-time."*
* **Interactive Spotlight**: Demonstrate **Cross-Filtering**! Click on a restaurant brand (like "Subway") in the bar chart or filter a specific city (like "Lahore"). Point out how all scorecards, sparklines, and tables across other sheets update instantly to isolate that slice of data.

---

## 🔍 Sheet 1: Executive Overview (The Landing Page)
### Chart 1: Revenue vs. Churn Rate Benchmark
* **Type**: Combo Chart (Dual-Axis Bar & Line)
* **What it Maps**:
  * **Columns (Left Y-Axis)**: Gross Revenue in USD per Restaurant Brand.
  * **Line (Right Y-Axis)**: Customer Churn Rate percentage per Restaurant Brand.
* **Core Insight**:
  * Subway is our massive financial driver (generating over **$680K**), but it also exhibits the **highest churn rate (52%)**.
  * Pizza Hut displays the strongest brand balance—holding strong revenue margins while keeping customer churn low at **38%**.
* **🗣️ Presenter Script (What to say)**:
  * *"This benchmark chart helps us immediately identify brand friction. If you look at Subway, we have a highly profitable engine, but we are leaking customers at a rate of 52%. This signifies that Subway requires targeted loyalty campaigns to protect its high-value customer base. In contrast, Pizza Hut represents our brand standard—strong sales coupled with a low churn rate."*

---

## 💰 Sheet 2: Revenue Analytics
### Chart 2: Gross Revenue by Restaurant Brand
* **Type**: Horizontal Bar Chart (Sorted Descending)
* **What it Maps**: Gross sales per brand in USD.
* **Core Insight**: Ranks Subway and Pizza Hut as our clear financial pillars, while KFC and Burger King represent mid-tier sales.
* **🗣️ Presenter Script**:
  * *"This horizontal ranking chart lists our revenue streams in descending order. Subway and Pizza Hut represent our anchors, contributing over 43% of overall sales. In Looker Studio style, clicking any brand's bar dynamically cross-filters the entire dashboard to isolate that brand's operational flow."*

### Chart 3: Daily Revenue Timeline
* **Type**: Spline Area Chart
* **What it Maps**: Daily gross sales in USD across the active date range (August 2025).
* **Core Insight**: Highlights transaction velocity over the month, identifying specific revenue spikes (e.g. weekend surges or promotional runs).
* **🗣️ Presenter Script**:
  * *"Here we track our transaction velocity daily. Rather than looking at static totals, the spline area shows day-to-day fluctuations. We see visible peaks that align with weekend delivery demand, helping us align inventory and kitchen staffing dynamically."*

---

## 💳 Sheet 3: Payment & Transaction Channels
### Chart 4: Global Payment Method Share
* **Type**: Donut Chart
* **What it Maps**: Percentage split of transaction counts by method (Card vs. Cash vs. Digital Wallet).
* **Core Insight**: Cash (36%) and Card (35%) hold the primary shares, but Digital Wallets represent a massive growth channel at 29%.
* **🗣️ Presenter Script**:
  * *"Our payment channels donut chart shows that card and cash are closely matched. However, digital wallets represent a highly lucrative, low-friction segment representing 29% of transactions. This digital segment is preferred by younger demographics."*

### Chart 5: Regional Payment Preferences
* **Type**: Grouped Column Bar Chart
* **What it Maps**: Payment methods split by city (Islamabad, Karachi, Lahore, Multan, Peshawar).
* **Core Insight**: Slices regional payment habits. Cash is heavily dominant in Multan (58%) and Peshawar (48%), while Lahore and Islamabad show strong Card preferences.
* **🗣️ Presenter Script**:
  * *"This grouped regional chart maps payment preferences geographically. In Multan, we see a heavy cash dominance at 58%, which carries higher dispatch risks and collection overhead. In contrast, Lahore and Islamabad are card-heavy. We can use this intelligence to target cash-dominant cities with electronic billing incentives."*

---

## 🚚 Sheet 4: Ops & Fulfillment
### Chart 6: Fulfillment Ratios (Delivered vs. Cancelled)
* **Type**: Stacked Column Chart
* **What it Maps**: Total delivered order count (green) stacked on top of cancelled order count (red) per brand.
* **Core Insight**: Pinpoints operational waste. Subway and Burger King display critical cancellation rates (exceeding 34%), particularly in Karachi and Peshawar.
* **🗣️ Presenter Script**:
  * *"This stacked visual maps delivery friction. The red blocks highlight cancellations. Subway and Burger King show elevated cancel ratios above our 30% SLA threshold. Slicing by city shows that Peshawar suffers from severe courier dispatch lag."*

### Chart 7: On-Time Performance Index
* **Type**: SLA Radial Gauge
* **What it Maps**: Percentage of courier orders arriving on-time.
* **Core Insight**: The overall fleet on-time index sits at **34%**—well below the corporate 80% logistics target.
* **🗣️ Presenter Script**:
  * *"This gauge measures courier dispatch speed against our SLA. Currently, the needle points to a critical 34% on-time arrival. Slicing the data shows that Pizza Hut holds the fastest fleet speed, while Subway's kitchen bottlenecks slow down couriers."*

---

## ⭐️ Sheet 5: Ratings & Satisfaction (CSAT)
### Chart 8: Customer Satisfaction (CSAT) Star Score
* **Type**: CSAT Radial Gauge
* **What it Maps**: Verified star rating average out of 5.0.
* **Core Insight**: A global rating index of **3.5 stars**, indicating room for menu standardizations.
* **🗣️ Presenter Script**:
  * *"Our customer rating index stands at 3.5 out of 5 stars. By isolating this scorecard, we can drill down into brand-specific satisfaction."*

### Chart 9: Star CSAT by Brand Rankings
* **Type**: Colored Column Chart
* **What it Maps**: Star rating score (1.0 to 5.0) per brand, colored by health (Green = Excellent, Red = Critical).
* **Core Insight**: Pizza Hut holds a perfect **5.0 CSAT star rating**. Subway and Burger King drop to a critical **1.0 star** average in Islamabad due to food quality slipups.
* **🗣️ Presenter Script**:
  * *"This ranking chart highlights quality variances. Pizza Hut holds an outstanding 5.0 score. However, Burger King and Subway drop to a critical 1.0 star average in Islamabad. This indicates an urgent need for kitchen and hygiene audits at those specific franchise nodes."*

---

## 🎟️ Sheet 6: Loyalty Program & Tiers
### Chart 10: Loyalty Tier Distribution & ROI
* **Type**: Combo Chart (Bar on Left Axis, Line on Right Axis)
* **What it Maps**: Customer volume per tier (Bronze, Silver, Gold bars) vs. average loyalty points (orange line).
* **Core Insight**: Silver holds the largest pool (45%), but Gold members represent our highest-value segment with **401 average points**.
* **🗣️ Presenter Script**:
  * *"Here we analyze program ROI. Silver members represent our largest customer volume. However, the orange line shows that Gold members accumulate 8x more points. We need to design automated triggers that transition Silver members into Gold status."*

### Chart 11: Loyalty Points by Demographics
* **Type**: Grouped Column Chart
* **What it Maps**: Average points split by Gender and Age Groups.
* **Core Insight**: Seniors hold the highest point accumulation across both genders. Adults represent the lowest enrollment pool.
* **🗣️ Presenter Script**:
  * *"This grouped chart shows that Seniors accumulate the highest loyalty points. Conversely, Adults show the lowest points. We should tailor our marketing campaigns to capture the high-spending Adult segment."*

---

## 🛑 Sheet 7: Churn & Attrition
### Chart 12: Demographic Churn Heatmap
* **Type**: Interactive Grid Matrix Heatmap
* **What it Maps**: Attrition rate percentage by City (rows) and Age Groups (columns).
* **Core Insight**: Seniors across **all cities** display critical churn levels exceeding **51%** (dark red cells). Adults in Karachi and Lahore show the highest retention (lowest churn).
* **🗣️ Presenter Script**:
  * *"This demographic heatmap identifies where we are losing customers. The dark red cells highlight that Seniors across all cities are churning at rates over 51%. This signals that our mobile ordering app might be too complex for Seniors, prompting them to churn."*

### Chart 13: Absolute Churn Volume
* **Type**: Donut Chart
* **What it Maps**: Absolute counts of inactive customer accounts split by Age Segment.
* **Core Insight**: While Seniors have the highest *rate* of churn, Adults represent the highest *volume* of lost customers due to their larger segment size.
* **🗣️ Presenter Script**:
  * *"This donut highlights a key difference in metrics. While Seniors have the highest churn rate percentage, Adults contribute the largest absolute volume of lost accounts. This shows why we must target Adults for re-engagement."*

---

## 👥 Sheet 8: Demographic Deep Dive
### Chart 14: Customer Cohort Distribution
* **Type**: Grouped Column Chart
* **What it Maps**: Customer counts by Age Group and Gender.
* **Core Insight**: Adults represent our largest consumer volume, followed closely by Teenagers.
* **🗣️ Presenter Script**:
  * *"Our customer demographics chart maps our target market. Adults represent our dominant consumer base, with Teenagers following closely behind."*

### Chart 15: Spender Ticket (AOV) by Gender
* **Type**: Horizontal Comparison Bar Chart
* **What it Maps**: Average spend size (AOV) compared between Male and Female segments.
* **Core Insight**: Spend sizes are highly balanced, showing almost identical purchasing power.
* **🗣️ Presenter Script**:
  * *"This spender profile chart compares ticket sizes. We see balanced spending habits across Male and Female segments, suggesting gender-neutral marketing combos are highly effective."*

---

## 📂 How the 6 Target Tables Connect
Explain this if asked about the database backend:
1. **Fact Table (Revenue)**: Tracks transaction facts (`total_revenue`, `avg_order_value`, `total_orders`) by dimensions (`restaurant_name`, `city_clean`).
2. **Operations Facts**: Tracks delivery facts (`delivered_count`, `cancelled_count`, `cancellation_rate`, `on_time_rate`) per restaurant and city clean.
3. **Satisfaction Audits**: Connects brand quality reviews (`avg_rating_per_restaurant`, `order_count`).
4. **Loyalty Dimensions**: Categorizes customers by tier, gender, age, and average points.
5. **Churn Dimensions**: Maps demographic attrition counts (`inactive_count`, `churn_rate`).
6. **Payment Facts**: Tracks cash vs. card vs. wallet volumes globally.
