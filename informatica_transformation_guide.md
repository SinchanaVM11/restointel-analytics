# RestoIntel // Informatica IDMC Transformation Guide

This guide details the complete Informatica Intelligent Data Management Cloud (IDMC) data integration transformation pipeline designed for the **RestoIntel** analytics platform.

Each step in this pipeline is built as an independent, modular mapping. The output CSV of each step serves as the source CSV for the subsequent step, enabling independent validation before chaining the transformations together.

---

## 🗺️ Pipeline Mapping Overview

```mermaid
graph TD
    src_cust[DIM_CUSTOMERS.csv] --> EXP_CUST[1. EXP_CUSTOMERS] --> OUT_CUST[OUT_EXP_CUSTOMERS.csv]
    src_ord[FACT_ORDERS.csv] --> EXP_ORD[2. EXP_ORDERS] --> OUT_ORD[OUT_EXP_ORDERS.csv]
    src_rest[DIM_RESTAURANTS.csv] --> AGG_REST[3. AGG_RESTAURANTS_PRE] --> OUT_REST[OUT_AGG_RESTAURANTS.csv]
    
    OUT_CUST --> JNR1[4. JNR_ORDERS_CUST]
    OUT_ORD --> JNR1
    JNR1 --> OUT_JNR1[OUT_JNR_ORDERS_CUST.csv]
    
    OUT_JNR1 --> JNR2[5. JNR_ALL]
    OUT_REST --> JNR2
    JNR2 --> OUT_JNR2[OUT_JNR_ALL.csv]
    
    OUT_JNR2 --> FIL[6. FIL_VALID] --> OUT_FIL[OUT_FIL_VALID.csv]
    
    OUT_FIL --> RTR[7. RTR_KPI Router]
    
    RTR -->|GROUP_NON_CANCELLED| AGG_REV[AGG_REVENUE] --> TGT_REV[TGT_REVENUE_KPI.csv]
    RTR -->|GROUP_NON_CANCELLED| AGG_PAY[AGG_PAYMENT] --> TGT_PAY[TGT_PAYMENT_KPI.csv]
    RTR -->|GROUP_ALL_ORDERS| AGG_OPS[AGG_OPS] --> TGT_OPS[TGT_OPS_KPI.csv]
    RTR -->|GROUP_ALL_ORDERS| AGG_CHU[AGG_CHURN] --> TGT_CHU[TGT_CHURN_KPI.csv]
    RTR -->|GROUP_ALL_ORDERS| AGG_LOY[AGG_LOYALTY] --> TGT_LOY[TGT_LOYALTY_KPI.csv]
    RTR -->|GROUP_ALL_ORDERS| AGG_RAT[AGG_RATING] --> TGT_RAT[TGT_RATING_KPI.csv]
```

### Quick Execution Reference
| Step | Target Output CSV | Row Expectation | Columns | Purpose |
| :--- | :--- | :---: | :---: | :--- |
| **1** | `OUT_EXP_CUSTOMERS.csv` | ~6,000 | 11 | Add customer tier and clean cities. |
| **2** | `OUT_EXP_ORDERS.csv` | ~6,000 | 12 | Add delivery flags (`is_cancelled`, etc.) & revenue. |
| **3** | `OUT_AGG_RESTAURANTS.csv` | **5** | 3 | Collapse 5,918 dish rows to 5 restaurant ratings. |
| **4** | `OUT_JNR_ORDERS_CUST.csv` | ~6,000 | 22 | Join orders with customer profiles on `customer_id`. |
| **5** | `OUT_JNR_ALL.csv` | ~6,000 | 24 | Join orders+customers with collapsed restaurants. |
| **6** | `OUT_FIL_VALID.csv` | ~5,950 | 24 | Filter out invalid/null primary fields. |
| **7** | **6 Target KPI CSVs** | Varies | Varies | Route and aggregate into final Power BI dashboard sheets. |

---

## 🛠️ Step-by-Step Transformation Specs

### **STEP 1 — Full setup: SOURCE → EXP_CUSTOMERS → TARGET**
* **Purpose**: Add `customer_tier` (Gold/Silver/Bronze) and `city_clean` (standardized city) for clean dashboard groupings.

#### 🟦 Box 1: Source Object (`src_customers`)
* **Connection**: `restaurant_source`
* **Source Type**: Single Object
* **Object**: `DIM_CUSTOMERS.csv`
* **Formatting**: Delimiter `Comma`, Text Qualifier `Double Quote`, First Row as Header ✅

#### 🟨 Box 2: Expression Transformation (`EXP_CUSTOMERS`)
* **Incoming Fields**: 9 incoming fields.
* **New Fields Created**:
  1. **`customer_tier`** (string, precision 10):
     ```sql
     IIF(loyalty_points > 300, 'Gold', IIF(loyalty_points >= 100, 'Silver', 'Bronze'))
     ```
  2. **`city_clean`** (string, precision 50):
     ```sql
     INITCAP(LTRIM(RTRIM(city)))
     ```
* **Total Outgoing Fields**: 11 fields.

#### 🟩 Box 3: Target Object (`tgt_customers_clean`)
* **Connection**: `restaurant_target`
* **Object**: `OUT_EXP_CUSTOMERS.csv` (Created at runtime)
* **Operation**: Insert (Automap exact field names ✅)

---

### **STEP 2 — Full setup: SOURCE → EXP_ORDERS → TARGET**
* **Purpose**: Add binary operational indicators (`is_cancelled`, `is_delivered`, `is_delayed`) and create standard `revenue` columns.

#### 🟦 Box 1: Source Object (`src_orders`)
* **Connection**: `restaurant_source`
* **Object**: `FACT_ORDERS.csv`
* **Formatting**: Delimiter `Comma`, Text Qualifier `Double Quote`, First Row as Header ✅

#### 🟨 Box 2: Expression Transformation (`EXP_ORDERS`)
* **Incoming Fields**: 8 incoming fields.
* **New Fields Created**:
  1. **`is_cancelled`** (integer, precision 1):
     ```sql
     IIF(delivery_status = 'Cancelled', 1, 0)
     ```
  2. **`is_delivered`** (integer, precision 1):
     ```sql
     IIF(delivery_status = 'Delivered', 1, 0)
     ```
  3. **`is_delayed`** (integer, precision 1):
     ```sql
     IIF(delivery_status = 'Delayed', 1, 0)
     ```
  4. **`revenue`** (decimal, precision 10, scale 2):
     ```sql
     price
     ```
* **Total Outgoing Fields**: 12 fields.

#### 🟩 Box 3: Target Object (`tgt_orders_enriched`)
* **Connection**: `restaurant_target`
* **Object**: `OUT_EXP_ORDERS.csv` (Created at runtime)
* **Operation**: Insert (Automap exact field names ✅)

---

### **STEP 3 — Full setup: SOURCE → AGG_RESTAURANTS_PRE → TARGET**
* **Purpose**: Collapse the 5,918 menu/dish rows into **5 unique restaurant rows** with aggregated rating averages. Without this, joining dimensions with orders would result in a Cartesian product (over 7 million records).

#### 🟦 Box 1: Source Object (`src_restaurants_dim`)
* **Connection**: `restaurant_source`
* **Object**: `DIM_RESTAURANTS.csv`
* **Formatting**: Delimiter `Comma`, First Row as Header ✅

#### 🟨 Box 2: Aggregator Transformation (`AGG_RESTAURANTS_PRE`)
* **Incoming Fields**: 6 incoming fields.
* **Group By**: `restaurant_name`
* **Aggregate Fields Created**:
  1. **`avg_rating`** (decimal, precision 5, scale 2):
     ```sql
     AVG(rating)
     ```
  2. **`dish_count`** (integer, precision 5):
     ```sql
     COUNT(dish_name)
     ```
* **Total Outgoing Fields**: 3 (Excluding redundant source fields `restaurant_id`, `dish_name`, etc. to keep only `restaurant_name`, `avg_rating`, `dish_count`).

#### 🟩 Box 3: Target Object (`tgt_restaurants_agg`)
* **Connection**: `restaurant_target`
* **Object**: `OUT_AGG_RESTAURANTS.csv` (Created at runtime)
* **Operation**: Insert (Automap ✅)

---

### **STEP 4 — Full setup: 2 SOURCES → JNR_ORDERS_CUST → TARGET**
* **Purpose**: Join enriched transaction order facts with cleaned customer attributes on `customer_id`.

#### 🟦 Box 1: Source Object #1 (`src_orders_stg`)
* **Connection**: `restaurant_target`
* **Object**: `OUT_EXP_ORDERS.csv` (12 fields)

#### 🟦 Box 2: Source Object #2 (`src_customers_stg`)
* **Connection**: `restaurant_target`
* **Object**: `OUT_EXP_CUSTOMERS.csv` (11 fields)

#### 🟨 Box 3: Joiner Transformation (`JNR_ORDERS_CUST`)
* **Master Side**: `src_customers_stg` (Smaller group: 6,000 unique customer dimensions)
* **Detail Side**: `src_orders_stg` (Larger group: 6,000 orders)
* **Join Type**: `Detail Outer Join`
* **Join Condition**: `Master.customer_id = Detail.customer_id`
* **Field Rules**: Exclude duplicate `customer_id` from the Master side to prevent conflicts.
* **Total Outgoing Fields**: 22 fields.

#### 🟩 Box 4: Target Object (`tgt_orders_cust`)
* **Connection**: `restaurant_target`
* **Object**: `OUT_JNR_ORDERS_CUST.csv` (Created at runtime)
* **Operation**: Insert (Automap ✅)

---

### **STEP 5 — Full setup: 2 SOURCES → JNR_ALL → TARGET**
* **Purpose**: Join consolidated customer orders with restaurant average ratings on `restaurant_name` to build the unified analytics dataset.

#### 🟦 Box 1: Source Object #1 (`src_orders_cust_stg`)
* **Connection**: `restaurant_target`
* **Object**: `OUT_JNR_ORDERS_CUST.csv` (22 fields)

#### 🟦 Box 2: Source Object #2 (`src_restaurants_stg`)
* **Connection**: `restaurant_target`
* **Object**: `OUT_AGG_RESTAURANTS.csv` (3 fields: `restaurant_name`, `avg_rating`, `dish_count`)

#### 🟨 Box 3: Joiner Transformation (`JNR_ALL`)
* **Master Side**: `src_restaurants_stg` (5 restaurant rows)
* **Detail Side**: `src_orders_cust_stg` (6,000 transaction rows)
* **Join Type**: `Detail Outer Join`
* **Join Condition**: `Master.restaurant_name = Detail.restaurant_name`
* **Field Rules**: Exclude duplicate `restaurant_name` from Master side.
* **Total Outgoing Fields**: 24 fields.

#### 🟩 Box 4: Target Object (`tgt_unified`)
* **Connection**: `restaurant_target`
* **Object**: `OUT_JNR_ALL.csv` (Created at runtime)
* **Operation**: Insert (Automap ✅)

---

### **STEP 6 — Full setup: SOURCE → FIL_VALID → TARGET**
* **Purpose**: Filter out any rows containing Nulls in core transactional or relational fields. This guarantees zero "Phantom Null" clusters downstream.

#### 🟦 Box 1: Source Object (`src_unified`)
* **Connection**: `restaurant_target`
* **Object**: `OUT_JNR_ALL.csv` (24 fields)

#### 🟨 Box 2: Filter Transformation (`FIL_VALID`)
* **Filter Condition**:
  ```sql
  NOT ISNULL(customer_id) AND NOT ISNULL(restaurant_name) AND NOT ISNULL(price)
  ```
* **Total Outgoing Fields**: 24 fields.

#### 🟩 Box 3: Target Object (`tgt_valid`)
* **Connection**: `restaurant_target`
* **Object**: `OUT_FIL_VALID.csv` (Created at runtime)
* **Operation**: Insert (Automap ✅)

---

### **STEP 7 — Full setup: SOURCE → RTR_KPI → 6 AGGREGATORS → 6 TARGETS**
* **Purpose**: Route valid datasets into segmented streams and compute aggregate KPIs directly targeting independent CSV output files.

```
                                  ┌──► [AGG_REVENUE] ──► [tgt_revenue_kpi]
                                  ├──► [AGG_PAYMENT] ──► [tgt_payment_kpi]
                                  │   (above 2 from GROUP_NON_CANCELLED)
[src_valid] ──► [RTR_KPI] ────────┤
                                  ├──► [AGG_OPS]     ──► [tgt_ops_kpi]
                                  ├──► [AGG_CHURN]   ──► [tgt_churn_kpi]
                                  ├──► [AGG_LOYALTY] ──► [tgt_loyalty_kpi]
                                  └──► [AGG_RATING]  ──► [tgt_rating_kpi]
                                      (above 4 from GROUP_ALL_ORDERS)
```

#### 🟦 Box 1: Source Object (`src_valid`)
* **Connection**: `restaurant_target`
* **Object**: `OUT_FIL_VALID.csv` (24 fields)

#### 🟨 Box 2: Router Transformation (`RTR_KPI`)
* **Output Groups Created**:
  1. **`GROUP_NON_CANCELLED`**:
     ```sql
     delivery_status != 'Cancelled'
     ```
  2. **`GROUP_ALL_ORDERS`**:
     ```sql
     1 = 1
     ```

---

### **AGGREGATOR 1: `AGG_REVENUE` (KPI 1)**
* **Read From**: `RTR_KPI.GROUP_NON_CANCELLED`
* **Group By**: `restaurant_name`, `city_clean`
* **Aggregate Fields**:
  1. **`total_revenue`** (decimal, precision 12, scale 2): `SUM(revenue)`
  2. **`avg_order_value`** (decimal, precision 10, scale 2): `AVG(revenue)`
  3. **`total_orders`** (integer, precision 8): `COUNT(order_id)`
* **Target File**: `TGT_REVENUE_KPI.csv`

---

### **AGGREGATOR 2: `AGG_OPS` (KPIs 2 & 3)**
* **Read From**: `RTR_KPI.GROUP_ALL_ORDERS`
* **Group By**: `restaurant_name`, `city_clean`
* **Aggregate Fields**:
  1. **`total_orders`**: `COUNT(order_id)`
  2. **`cancelled_count`**: `SUM(is_cancelled)`
  3. **`delivered_count`**: `SUM(is_delivered)`
  4. **`cancellation_rate`** (decimal, precision 5, scale 2): `(SUM(is_cancelled) * 100.0) / COUNT(order_id)`
  5. **`on_time_rate`** (decimal, precision 5, scale 2): `(SUM(is_delivered) * 100.0) / COUNT(order_id)`
* **Target File**: `TGT_OPS_KPI.csv`

---

### **AGGREGATOR 3: `AGG_CHURN` (KPI 4)**
* **Read From**: `RTR_KPI.GROUP_ALL_ORDERS`
* **Group By**: `city_clean`, `age`
* **Aggregate Fields**:
  1. **`customer_count`**: `COUNT(DISTINCT customer_id)`
  2. **`inactive_count`**: `COUNT(DISTINCT IIF(churned = 'Inactive', customer_id, NULL))`
  3. **`churn_rate`** (decimal, precision 5, scale 2): `(COUNT(DISTINCT IIF(churned='Inactive', customer_id, NULL)) * 100.0) / COUNT(DISTINCT customer_id)`
* **Target File**: `TGT_CHURN_KPI.csv`

---

### **AGGREGATOR 4: `AGG_LOYALTY` (KPI 5)**
* **Read From**: `RTR_KPI.GROUP_ALL_ORDERS`
* **Group By**: `gender`, `age`, `customer_tier`
* **Aggregate Fields**:
  1. **`customer_count`**: `COUNT(DISTINCT customer_id)`
  2. **`avg_loyalty`** (decimal, precision 8, scale 2): `AVG(loyalty_points)`
* **Target File**: `TGT_LOYALTY_KPI.csv`

---

### **AGGREGATOR 5: `AGG_RATING` (KPI 6)**
* **Read From**: `RTR_KPI.GROUP_ALL_ORDERS`
* **Group By**: `restaurant_name`
* **Aggregate Fields**:
  1. **`avg_rating_per_restaurant`** (decimal, precision 5, scale 2): `AVG(avg_rating)`
  2. **`order_count`**: `COUNT(order_id)`
* **Target File**: `TGT_RATING_KPI.csv`

---

### **AGGREGATOR 6: `AGG_PAYMENT` (KPI 7)**
* **Read From**: `RTR_KPI.GROUP_NON_CANCELLED`
* **Group By**: `payment_method`
* **Aggregate Fields**:
  1. **`total_revenue`** (decimal, precision 12, scale 2): `SUM(revenue)`
  2. **`order_count`**: `COUNT(order_id)`
* **Target File**: `TGT_PAYMENT_KPI.csv`

---

*End of Informatica IDMC Pipeline Specifications.*
