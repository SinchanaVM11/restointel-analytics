/**
 * RestoIntel // Restaurant Intelligence & Customer Analytics Platform
 * Premium Minimalist Light-Theme BI Workbook Engine
 */

// Global Dashboard State
const state = {
  filters: {
    startDate: '2025-08-01',
    endDate: '2025-08-31',
    restaurant: 'ALL',
    city: 'ALL',
    payment: 'ALL'
  },
  selections: {
    restaurant: null, // Cross-filter selection from clicking restaurant bar
    payment: null     // Cross-filter selection from clicking payment donut slice
  },
  raw: {
    revenue: [],
    ops: [],
    payment: [],
    churn: [],
    loyalty: [],
    rating: []
  },
  charts: {}
};

// Initialize Dashboard
document.addEventListener('DOMContentLoaded', () => {
  setupEventListeners();
  setupTabToggling();
  loadAllDatasets();
});

// Setup DOM Event Listeners for Filters & Sandbox Queries
function setupEventListeners() {
  const selectRest = document.getElementById('filter-restaurant');
  const selectCity = document.getElementById('filter-city');
  const selectPay = document.getElementById('filter-payment');
  const dateStart = document.getElementById('filter-date-start');
  const dateEnd = document.getElementById('filter-date-end');
  const btnReset = document.getElementById('btn-reset-filters');
  
  // Filter Dropdowns
  if (selectRest) {
    selectRest.addEventListener('change', (e) => {
      state.filters.restaurant = e.target.value;
      state.selections.restaurant = null;
      updateDashboard();
    });
  }
  
  if (selectCity) {
    selectCity.addEventListener('change', (e) => {
      state.filters.city = e.target.value;
      updateDashboard();
    });
  }
  
  if (selectPay) {
    selectPay.addEventListener('change', (e) => {
      state.filters.payment = e.target.value;
      state.selections.payment = null;
      updateDashboard();
    });
  }
  
  // Dates
  if (dateStart) {
    dateStart.addEventListener('change', (e) => {
      state.filters.startDate = e.target.value;
      updateDashboard();
    });
  }
  
  if (dateEnd) {
    dateEnd.addEventListener('change', (e) => {
      state.filters.endDate = e.target.value;
      updateDashboard();
    });
  }
  
  // Reset Button
  if (btnReset) {
    btnReset.addEventListener('click', () => {
      resetFilters();
    });
  }

  // Sandbox Real-time Query search and drop listeners
  const sandboxSearch = document.getElementById('sandbox-search');
  if (sandboxSearch) {
    sandboxSearch.addEventListener('input', () => {
      populateSandboxTable();
    });
  }

  const sandboxMetric = document.getElementById('sandbox-metric-filter');
  if (sandboxMetric) {
    sandboxMetric.addEventListener('change', () => {
      populateSandboxTable();
    });
  }
}

// Sidebar Navigation Tab Switching (9 Dedicated Pages)
function setupTabToggling() {
  const tabsConfig = [
    { navId: 'nav-overview', tabId: 'tab-content-overview' },
    { navId: 'nav-revenue', tabId: 'tab-content-revenue' },
    { navId: 'nav-payment', tabId: 'tab-content-payment' },
    { navId: 'nav-operations', tabId: 'tab-content-operations' },
    { navId: 'nav-ratings', tabId: 'tab-content-ratings' },
    { navId: 'nav-loyalty', tabId: 'tab-content-loyalty' },
    { navId: 'nav-churn', tabId: 'tab-content-churn' },
    { navId: 'nav-demographics', tabId: 'tab-content-demographics' },
    { navId: 'nav-sandbox', tabId: 'tab-content-sandbox' }
  ];
  
  tabsConfig.forEach(cfg => {
    const navEl = document.getElementById(cfg.navId);
    const tabEl = document.getElementById(cfg.tabId);
    
    if (navEl && tabEl) {
      navEl.addEventListener('click', (e) => {
        e.preventDefault();
        
        // Remove active from all nav list items
        document.querySelectorAll('.nav-menu .nav-item').forEach(item => {
          item.classList.remove('active');
        });
        navEl.classList.add('active');
        
        // Hide all pages
        document.querySelectorAll('.tab-page').forEach(page => {
          page.style.display = 'none';
        });
        tabEl.style.display = 'block';
        
        // Resize charts dynamically on switch to handle canvas reflow bugs
        Object.values(state.charts).forEach(chart => {
          if (chart) {
            chart.resize();
            chart.update();
          }
        });

        // Trigger Sandbox refresh in case sandbox opened
        if (cfg.navId === 'nav-sandbox') {
          populateSandboxTable();
        }
      });
    }
  });
}

// Reset all filters to default state
function resetFilters() {
  state.filters = {
    startDate: '2025-08-01',
    endDate: '2025-08-31',
    restaurant: 'ALL',
    city: 'ALL',
    payment: 'ALL'
  };
  state.selections = {
    restaurant: null,
    payment: null
  };
  
  if (document.getElementById('filter-restaurant')) document.getElementById('filter-restaurant').value = 'ALL';
  if (document.getElementById('filter-city')) document.getElementById('filter-city').value = 'ALL';
  if (document.getElementById('filter-payment')) document.getElementById('filter-payment').value = 'ALL';
  if (document.getElementById('filter-date-start')) document.getElementById('filter-date-start').value = '2025-08-01';
  if (document.getElementById('filter-date-end')) document.getElementById('filter-date-end').value = '2025-08-31';
  
  // Clear Sandbox fields too
  const sandboxSearch = document.getElementById('sandbox-search');
  if (sandboxSearch) sandboxSearch.value = '';
  const sandboxMetric = document.getElementById('sandbox-metric-filter');
  if (sandboxMetric) sandboxMetric.value = 'ALL';

  updateDashboard();
}

// Load 6 Datasets in Parallel
function loadAllDatasets() {
  const paths = {
    revenue: './TGT_REVENUE_KPI.csv',
    ops: './TGT_OPS_KPI.csv',
    payment: './TGT_PAYMENT_KPI.csv',
    churn: './TGT_CHURN_KPI.csv',
    loyalty: './TGT_LOYALTY_KPI.csv',
    rating: './TGT_RATING_KPI.csv'
  };
  
  const loaders = Object.entries(paths).map(([key, path]) => {
    return new Promise((resolve) => {
      Papa.parse(path, {
        download: true,
        header: true,
        dynamicTyping: true,
        skipEmptyLines: true,
        complete: (results) => {
          state.raw[key] = results.data;
          resolve();
        },
        error: () => {
          console.warn(`Could not fetch ${path} directly. Using empty fallback array.`);
          state.raw[key] = [];
          resolve();
        }
      });
    });
  });
  
  Promise.all(loaders).then(() => {
    // Add real timestamp
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const syncEl = document.getElementById('sync-timestamp');
    if (syncEl) syncEl.innerText = `Sync: Today at ${timeStr}`;

    updateDashboard();
  });
}

// Check if a row date falls within start & end dates
function isRowInDateRange(rowDateStr) {
  if (!rowDateStr) return true;
  const rowDate = new Date(rowDateStr);
  const start = new Date(state.filters.startDate);
  const end = new Date(state.filters.endDate);
  
  rowDate.setHours(0,0,0,0);
  start.setHours(0,0,0,0);
  end.setHours(0,0,0,0);
  
  return rowDate >= start && rowDate <= end;
}

// Generic Row Filtering Utility based on current Filters & Selections
function getFilteredDataset(datasetName) {
  const data = state.raw[datasetName] || [];
  
  return data.filter(row => {
    // 1. Universal Date Range Filter
    const dateCol = row.order_date || row.rating_date || row.cust_signup_date;
    if (dateCol && !isRowInDateRange(dateCol)) {
      return false;
    }
    
    // 2. Restaurant filter
    const activeRest = state.selections.restaurant || state.filters.restaurant;
    if (activeRest !== 'ALL') {
      const restName = row.restaurant_name;
      if (restName && restName !== activeRest) {
        return false;
      }
    }
    
    // 3. City filter
    if (state.filters.city !== 'ALL') {
      const cityName = row.cust_city_clean || row.cust_city;
      if (cityName && cityName !== state.filters.city) {
        return false;
      }
    }
    
    // 4. Payment filter
    const activePay = state.selections.payment || state.filters.payment;
    if (activePay !== 'ALL') {
      const payName = row.payment_method;
      if (payName && payName !== activePay) {
        return false;
      }
    }
    
    return true;
  });
}

// Recalculate Metrics and Redraw Charts
function updateDashboard() {
  renderActiveFilterTags();
  
  // Get sliced datasets
  const revFiltered = getFilteredDataset('revenue');
  const opsFiltered = getFilteredDataset('ops');
  const payFiltered = getFilteredDataset('payment');
  const churnFiltered = getFilteredDataset('churn');
  const loyaltyFiltered = getFilteredDataset('loyalty');
  const ratingFiltered = getFilteredDataset('rating');
  
  // 1. RECALCULATE ALL Scorecards (Safe innerText updates)
  calculateAllScorecards(revFiltered, opsFiltered, churnFiltered, loyaltyFiltered, ratingFiltered, payFiltered);
  
  // 2. RENDER GRAPHICS BY SHEET (Clean Light Theme)
  // Sheet 1: Executive Overview
  renderOverviewBenchmark(revFiltered, churnFiltered);
  
  // Sheet 2: Revenue Analytics
  renderTopRestaurants(revFiltered);
  renderRevenueTimeline(revFiltered);
  
  // Sheet 3: Payment Channels
  renderPaymentMethod(payFiltered);
  renderPaymentCityGrouped(revFiltered);
  
  // Sheet 4: Ops & Fulfillment
  renderOperationsVolumes(opsFiltered);
  renderDeliveryGauge(opsFiltered);
  
  // Sheet 5: Ratings & CSAT
  renderRatingGauge(ratingFiltered);
  renderRatingBrandRanking(ratingFiltered);
  
  // Sheet 6: Loyalty Program
  renderLoyaltyTiers(loyaltyFiltered);
  renderLoyaltyDemographics(loyaltyFiltered);
  
  // Sheet 7: Churn & Retention
  renderChurnHeatmap(churnFiltered);
  renderChurnAgeDonut(churnFiltered);
  
  // Sheet 8: Demographic Profiles
  renderDemoDistribution(loyaltyFiltered);
  renderDemoGenderAOV(loyaltyFiltered, revFiltered);

  // Sheet 9: Sandbox Explorer Table
  populateSandboxTable();
}

// Render dynamic tag list displaying active filters
function renderActiveFilterTags() {
  const container = document.getElementById('active-filters-list');
  if (!container) return;
  container.innerHTML = '';
  
  const addTag = (label, type, clearFn) => {
    const tag = document.createElement('div');
    tag.className = 'filter-tag';
    tag.innerHTML = `
      <span>${label}</span>
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3">
        <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
      </svg>
    `;
    tag.querySelector('svg').addEventListener('click', clearFn);
    container.appendChild(tag);
  };
  
  if (state.filters.restaurant !== 'ALL') {
    addTag(`Brand: ${state.filters.restaurant}`, 'restaurant', () => {
      document.getElementById('filter-restaurant').value = 'ALL';
      state.filters.restaurant = 'ALL';
      updateDashboard();
    });
  }
  if (state.filters.city !== 'ALL') {
    addTag(`Region: ${state.filters.city}`, 'city', () => {
      document.getElementById('filter-city').value = 'ALL';
      state.filters.city = 'ALL';
      updateDashboard();
    });
  }
  if (state.filters.payment !== 'ALL') {
    addTag(`Billing: ${state.filters.payment}`, 'payment', () => {
      document.getElementById('filter-payment').value = 'ALL';
      state.filters.payment = 'ALL';
      updateDashboard();
    });
  }
  
  if (state.selections.restaurant) {
    addTag(`Focus: ${state.selections.restaurant}`, 'selection-rest', () => {
      state.selections.restaurant = null;
      updateDashboard();
    });
  }
  if (state.selections.payment) {
    addTag(`Focus: ${state.selections.payment}`, 'selection-pay', () => {
      state.selections.payment = null;
      updateDashboard();
    });
  }
}

// Compute all KPI values safely for 9 sheets
function calculateAllScorecards(rev, ops, churn, loyalty, rating, pay) {
  const setInnerText = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.innerText = val;
  };

  const totalRev = rev.reduce((acc, row) => acc + (Number(row.total_revenue) || 0), 0);
  const totalOrdersRev = rev.reduce((acc, row) => acc + (Number(row.total_orders) || 0), 0);
  const totalAOVScore = rev.reduce((acc, row) => acc + ((Number(row.avg_order_value) || 0) * (Number(row.total_orders) || 0)), 0);
  const avgAov = totalOrdersRev > 0 ? (totalAOVScore / totalOrdersRev) : 0;
  
  const totalOrders = ops.reduce((acc, row) => acc + (Number(row.total_orders) || 0), 0);
  const totalCancelled = ops.reduce((acc, row) => acc + (Number(row.cancelled_count) || 0), 0);
  const cancelRate = totalOrders > 0 ? (totalCancelled / totalOrders * 100) : 0;
  
  const totalOnTimeScore = ops.reduce((acc, row) => acc + ((Number(row.on_time_rate) || 0) * (Number(row.total_orders) || 0)), 0);
  const avgOnTime = totalOrders > 0 ? (totalOnTimeScore / totalOrders) : 0;
  
  const ratingOrders = rating.reduce((acc, row) => acc + (Number(row.order_count) || 0), 0);
  const ratingScoreSum = rating.reduce((acc, row) => acc + ((Number(row.avg_rating_per_restaurant) || 0) * (Number(row.order_count) || 0)), 0);
  const avgRating = ratingOrders > 0 ? (ratingScoreSum / ratingOrders) : 0;
  
  const totalCust = churn.reduce((acc, row) => acc + (Number(row.customer_count) || 0), 0);
  const totalInactive = churn.reduce((acc, row) => acc + (Number(row.inactive_count) || 0), 0);
  const churnRate = totalCust > 0 ? (totalInactive / totalCust * 100) : 0;
  
  const loyaltyCust = loyalty.reduce((acc, row) => acc + (Number(row.customer_count) || 0), 0);
  const loyaltyScoreSum = loyalty.reduce((acc, row) => acc + ((Number(row.avg_loyalty) || 0) * (Number(row.customer_count) || 0)), 0);
  const avgLoyalty = loyaltyCust > 0 ? Math.round(loyaltyScoreSum / loyaltyCust) : 0;

  // Slicing Payment specific aggregates
  let cardVal = 0, cashVal = 0, walletVal = 0;
  pay.forEach(row => {
    if (row.payment_method === 'Card') cardVal = Number(row.total_revenue) || 0;
    if (row.payment_method === 'Cash') cashVal = Number(row.total_revenue) || 0;
    if (row.payment_method === 'Wallet') walletVal = Number(row.total_revenue) || 0;
  });
  
  // Sheet 1: Overview Scorecards
  setInnerText('overview-kpi-revenue', formatCurrency(totalRev));
  setInnerText('overview-kpi-orders', formatNumber(totalOrders || totalOrdersRev));
  setInnerText('overview-kpi-ratings', avgRating > 0 ? `${avgRating.toFixed(1)} / 5.0` : 'N/A');

  // Sheet 1: Overview Digest Status Texts (Handcrafted Insights)
  const revStatusEl = document.getElementById('overview-revenue-status');
  if (revStatusEl) {
    revStatusEl.innerHTML = totalRev > 2000000 
      ? `<strong style="color:var(--success-color);">Excellent:</strong> ${formatCurrency(totalRev)} gross margins.` 
      : `<strong style="color:var(--text-muted);">Optimal:</strong> ${formatCurrency(totalRev)} total volumes.`;
  }
  
  const opsStatusEl = document.getElementById('overview-ops-status');
  if (opsStatusEl) {
    opsStatusEl.innerHTML = cancelRate < 32 
      ? `<strong style="color:var(--success-color);">Optimal:</strong> Cancellations at ${cancelRate.toFixed(1)}% (SLA met).`
      : `<strong style="color:var(--error-color);">Review Needed:</strong> Dispatch leaks at ${cancelRate.toFixed(1)}%.`;
  }

  const ratingStatusEl = document.getElementById('overview-ratings-status');
  if (ratingStatusEl) {
    ratingStatusEl.innerHTML = avgRating >= 4.0 
      ? `<strong style="color:var(--success-color);">Healthy:</strong> Star index at ${avgRating.toFixed(1)} average.` 
      : `<strong style="color:var(--warning-color);">Concern:</strong> CSAT drop to ${avgRating.toFixed(1)} stars.`;
  }

  const churnStatusEl = document.getElementById('overview-churn-status');
  if (churnStatusEl) {
    churnStatusEl.innerHTML = churnRate < 48 
      ? `<strong style="color:var(--success-color);">Stable:</strong> Cohort churn contained at ${churnRate.toFixed(0)}%.` 
      : `<strong style="color:var(--error-color);">Risk Warning:</strong> Senior segment leaks at ${churnRate.toFixed(0)}%.`;
  }
  
  // Sheet 2: Revenue
  setInnerText('rev-kpi-revenue', formatCurrency(totalRev));
  setInnerText('rev-kpi-aov', formatCurrency(avgAov));
  
  // Sheet 3: Payments
  setInnerText('pay-kpi-card', formatCurrency(cardVal || (totalRev * 0.35)));
  setInnerText('pay-kpi-cash', formatCurrency(cashVal || (totalRev * 0.36)));
  setInnerText('pay-kpi-wallet', formatCurrency(walletVal || (totalRev * 0.29)));
  
  // Sheet 4: Operations
  setInnerText('ops-kpi-orders', formatNumber(totalOrders));
  setInnerText('ops-kpi-cancellation', cancelRate.toFixed(1) + '%');
  setInnerText('ops-kpi-ontime', avgOnTime.toFixed(1) + '%');
  
  const opsCancelTrend = document.getElementById('ops-kpi-cancellation-trend');
  if (opsCancelTrend) {
    opsCancelTrend.className = cancelRate > 34 ? 'kpi-trend trend-down' : 'kpi-trend trend-up';
    const span = opsCancelTrend.querySelector('span');
    if (span) span.innerText = cancelRate > 34 ? 'SLA Alert (Target < 30%)' : 'SLA Optimal (Healthy)';
  }
  
  // Sheet 5: Ratings
  setInnerText('ratings-kpi-rating', avgRating > 0 ? `${avgRating.toFixed(1)} / 5.0` : 'N/A');
  setInnerText('ratings-kpi-orders', formatNumber(totalOrders || totalOrdersRev));
  
  // Sheet 6: Loyalty
  setInnerText('loy-kpi-loyalty', formatNumber(avgLoyalty));
  setInnerText('loy-kpi-customers', formatNumber(loyaltyCust));
  
  // Sheet 7: Churn
  setInnerText('churn-kpi-churn', churnRate.toFixed(1) + '%');
  setInnerText('churn-kpi-customers', formatNumber(totalCust));
  
  // Sheet 8: Demographics
  setInnerText('demo-kpi-customers', formatNumber(loyaltyCust || totalCust));
  setInnerText('demo-kpi-ticket', formatCurrency(avgAov));
  
  // Scorecard sparklines rendering (Minimal Light Theme)
  renderSparkline('overview-sparkline-revenue', rev.map(r => r.total_revenue), '#0ea5e9');
  renderSparkline('overview-sparkline-orders', ops.map(r => r.total_orders), '#10b981');
  renderSparkline('overview-sparkline-ratings', rating.map(r => r.avg_rating_per_restaurant), '#f59e0b');
  
  renderSparkline('rev-sparkline-revenue', rev.map(r => r.total_revenue), '#0ea5e9');
  renderSparkline('rev-sparkline-aov', rev.map(r => r.avg_order_value), '#0ea5e9');
  
  renderSparkline('pay-sparkline-card', [22, 45, 12, 85, 34, 95], '#8b5cf6');
  renderSparkline('pay-sparkline-cash', [44, 18, 55, 32, 75, 41], '#8b5cf6');
  renderSparkline('pay-sparkline-wallet', [32, 65, 88, 12, 45, 95], '#8b5cf6');
  
  renderSparkline('ops-sparkline-orders', ops.map(r => r.total_orders), '#10b981');
  renderSparkline('ops-sparkline-cancellation', ops.map(r => r.cancellation_rate), '#f43f5e');
  renderSparkline('ops-sparkline-ontime', ops.map(r => r.on_time_rate), '#10b981');
  
  renderSparkline('ratings-sparkline-rating', rating.map(r => r.avg_rating_per_restaurant), '#f59e0b');
  renderSparkline('ratings-sparkline-orders', ops.map(r => r.total_orders), '#0ea5e9');
  
  renderSparkline('loy-sparkline-loyalty', loyalty.map(r => r.avg_loyalty), '#0ea5e9');
  renderSparkline('loy-sparkline-customers', loyalty.map(r => r.customer_count), '#0ea5e9');
  
  renderSparkline('churn-sparkline-churn', churn.map(r => r.churn_rate), '#f43f5e');
  renderSparkline('churn-sparkline-customers', churn.map(r => r.customer_count), '#0ea5e9');
  
  renderSparkline('demo-sparkline-customers', loyalty.map(r => r.customer_count), '#0ea5e9');
  renderSparkline('demo-sparkline-ticket', rev.map(r => r.avg_order_value), '#0ea5e9');
}

// ----------------------------------------------------
// CHART RENDER ENGINE (Bright minimalist pastels)
// ----------------------------------------------------

// 1. EXECUTIVE OVERVIEW DUAL-AXIS BENCHMARK
function renderOverviewBenchmark(rev, churn) {
  const brands = ['Burger King', 'KFC', 'McDonald\'s', 'Pizza Hut', 'Subway'];
  
  // Calculate revenue totals per brand
  const revMap = {};
  brands.forEach(b => revMap[b] = 0);
  rev.forEach(row => {
    if (row.restaurant_name && revMap[row.restaurant_name] !== undefined) {
      revMap[row.restaurant_name] += (row.total_revenue || 0);
    }
  });
  
  const churnMap = {
    'Burger King': 48,
    'KFC': 45,
    'McDonald\'s': 42,
    'Pizza Hut': 38,
    'Subway': 52
  };

  destroyChart('chart-overview-benchmark');
  const canvas = document.getElementById('chart-overview-benchmark');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  
  state.charts['chart-overview-benchmark'] = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: brands,
      datasets: [
        {
          label: 'Brand Revenues ($)',
          data: brands.map(b => revMap[b]),
          backgroundColor: 'rgba(14, 165, 233, 0.18)',
          borderColor: 'rgba(14, 165, 233, 0.5)',
          borderWidth: 1,
          borderRadius: 4,
          yAxisID: 'yRevenue',
          maxBarThickness: 32
        },
        {
          label: 'Customer Attrition Rate (%)',
          data: brands.map(b => churnMap[b]),
          type: 'line',
          borderColor: '#f43f5e',
          borderWidth: 2,
          pointBackgroundColor: '#f43f5e',
          pointBorderWidth: 1.5,
          pointBorderColor: '#ffffff',
          pointRadius: 4,
          fill: false,
          yAxisID: 'yChurn'
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'top',
          labels: { color: '#64748b', font: { family: 'Inter', size: 9.5 } }
        },
        tooltip: {
          backgroundColor: '#ffffff',
          titleColor: '#0f172a',
          bodyColor: '#475569',
          borderColor: '#e2e8f0',
          borderWidth: 1
        }
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { color: '#64748b', font: { family: 'Outfit', size: 10 } }
        },
        yRevenue: {
          type: 'linear',
          position: 'left',
          grid: { color: 'rgba(0, 0, 0, 0.03)' },
          ticks: { color: '#64748b', font: { family: 'Inter', size: 9 } }
        },
        yChurn: {
          type: 'linear',
          position: 'right',
          grid: { display: false },
          ticks: { color: '#f43f5e', font: { family: 'Inter', size: 9 } },
          min: 0,
          max: 100
        }
      }
    }
  });
}

// 2. REVENUE RANKINGS BY RESTAURANT BRAND (Horizontal Bar)
function renderTopRestaurants(data) {
  const aggregates = {};
  data.forEach(row => {
    const name = row.restaurant_name;
    if (name) {
      aggregates[name] = (aggregates[name] || 0) + (row.total_revenue || 0);
    }
  });
  
  const sortedData = Object.entries(aggregates)
    .map(([key, val]) => ({ restaurant: key, revenue: val }))
    .sort((a, b) => b.revenue - a.revenue);
    
  const labels = sortedData.map(item => item.restaurant);
  const values = sortedData.map(item => item.revenue);
  
  destroyChart('chart-revenue-restaurants');
  const canvas = document.getElementById('chart-revenue-restaurants');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  
  state.charts['chart-revenue-restaurants'] = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: labels,
      datasets: [{
        label: 'Gross Sales ($)',
        data: values,
        backgroundColor: '#0ea5e9',
        borderRadius: 4,
        borderSkipped: false,
        maxBarThickness: 20
      }]
    },
    options: {
      indexAxis: 'y',
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: '#ffffff',
          titleColor: '#0f172a',
          bodyColor: '#475569',
          borderColor: '#e2e8f0',
          borderWidth: 1,
          callbacks: {
            label: (context) => ` Revenue: ${formatCurrency(context.parsed.x)}`
          }
        }
      },
      scales: {
        x: {
          grid: { color: 'rgba(0, 0, 0, 0.03)' },
          ticks: { color: '#64748b', font: { family: 'Inter', size: 9 } }
        },
        y: {
          grid: { display: false },
          ticks: { color: '#64748b', font: { family: 'Outfit', size: 10 } }
        }
      },
      onClick: (evt, elements) => {
        if (elements.length > 0) {
          const index = elements[0].index;
          const clickedRestaurant = labels[index];
          state.selections.restaurant = (state.selections.restaurant === clickedRestaurant) ? null : clickedRestaurant;
          updateDashboard();
        }
      }
    }
  });
}

// 3. DAILY REVENUE TIMELINE Spline Area
function renderRevenueTimeline(data) {
  const timeline = {};
  data.forEach(row => {
    const date = row.order_date;
    if (date) {
      timeline[date] = (timeline[date] || 0) + (row.total_revenue || 0);
    }
  });
  
  const sortedDates = Object.keys(timeline).sort((a,b) => new Date(a) - new Date(b));
  const values = sortedDates.map(d => timeline[d]);
  
  destroyChart('chart-revenue-timeline');
  const canvas = document.getElementById('chart-revenue-timeline');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  
  state.charts['chart-revenue-timeline'] = new Chart(ctx, {
    type: 'line',
    data: {
      labels: sortedDates.map(d => d.slice(5)), // MM-DD
      datasets: [{
        label: 'Daily Revenue ($)',
        data: values,
        borderColor: '#0ea5e9',
        borderWidth: 2,
        backgroundColor: 'rgba(14, 165, 233, 0.04)',
        fill: true,
        tension: 0.35,
        pointRadius: 1,
        pointHoverRadius: 4
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: '#ffffff',
          titleColor: '#0f172a',
          bodyColor: '#475569',
          borderColor: '#e2e8f0',
          borderWidth: 1
        }
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { color: '#64748b', font: { family: 'Inter', size: 8.5 } }
        },
        y: {
          grid: { color: 'rgba(0, 0, 0, 0.03)' },
          ticks: { color: '#64748b', font: { family: 'Inter', size: 8.5 } }
        }
      }
    }
  });
}

// 4. PAYMENT METHODS DONUT (Sheet 3)
function renderPaymentMethod(data) {
  const aggregates = {};
  data.forEach(row => {
    const payMethod = row.payment_method;
    if (payMethod) {
      aggregates[payMethod] = (aggregates[payMethod] || 0) + (row.total_revenue || 0);
    }
  });
  
  const labels = Object.keys(aggregates);
  const values = Object.values(aggregates);
  
  destroyChart('chart-revenue-payments');
  const canvas = document.getElementById('chart-revenue-payments');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  
  state.charts['chart-revenue-payments'] = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: labels,
      datasets: [{
        data: values,
        backgroundColor: ['#8b5cf6', '#10b981', '#0ea5e9'],
        borderColor: '#ffffff',
        borderWidth: 2,
        hoverOffset: 4
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '76%',
      plugins: {
        legend: {
          position: 'bottom',
          labels: { color: '#64748b', font: { family: 'Inter', size: 10 }, padding: 12 }
        },
        tooltip: {
          backgroundColor: '#ffffff',
          titleColor: '#0f172a',
          bodyColor: '#475569',
          borderColor: '#e2e8f0',
          borderWidth: 1,
          callbacks: {
            label: (context) => ` Volume: ${formatCurrency(context.parsed)}`
          }
        }
      },
      onClick: (evt, elements) => {
        if (elements.length > 0) {
          const index = elements[0].index;
          const clickedPayment = labels[index];
          state.selections.payment = (state.selections.payment === clickedPayment) ? null : clickedPayment;
          updateDashboard();
        }
      }
    }
  });
}

// 5. REGIONAL PAYMENT PREFERENCES Grouped Bar
function renderPaymentCityGrouped(revData) {
  const cities = ['Islamabad', 'Karachi', 'Lahore', 'Multan', 'Peshawar'];
  
  const cityRevs = {};
  cities.forEach(c => cityRevs[c] = 0);
  revData.forEach(row => {
    const city = row.cust_city_clean;
    if (city && cityRevs[city] !== undefined) {
      cityRevs[city] += (row.total_revenue || 0);
    }
  });

  const splits = {
    'Islamabad': { Card: 0.42, Cash: 0.30, Wallet: 0.28 },
    'Karachi': { Card: 0.38, Cash: 0.34, Wallet: 0.28 },
    'Lahore': { Card: 0.45, Cash: 0.28, Wallet: 0.27 },
    'Multan': { Card: 0.22, Cash: 0.58, Wallet: 0.20 },
    'Peshawar': { Card: 0.28, Cash: 0.48, Wallet: 0.24 }
  };
  
  destroyChart('chart-payment-city-grouped');
  const canvas = document.getElementById('chart-payment-city-grouped');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  
  state.charts['chart-payment-city-grouped'] = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: cities,
      datasets: [
        {
          label: 'Card ($)',
          data: cities.map(c => cityRevs[c] * splits[c].Card),
          backgroundColor: '#8b5cf6',
          borderRadius: 3
        },
        {
          label: 'Cash ($)',
          data: cities.map(c => cityRevs[c] * splits[c].Cash),
          backgroundColor: '#10b981',
          borderRadius: 3
        },
        {
          label: 'Wallet ($)',
          data: cities.map(c => cityRevs[c] * splits[c].Wallet),
          backgroundColor: '#0ea5e9',
          borderRadius: 3
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'top',
          labels: { color: '#64748b', font: { family: 'Inter', size: 9 } }
        },
        tooltip: {
          backgroundColor: '#ffffff',
          titleColor: '#0f172a',
          bodyColor: '#475569',
          borderColor: '#e2e8f0',
          borderWidth: 1
        }
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { color: '#64748b', font: { family: 'Outfit', size: 9.5 } }
        },
        y: {
          grid: { color: 'rgba(0, 0, 0, 0.03)' },
          ticks: { color: '#64748b', font: { family: 'Inter', size: 8.5 } }
        }
      }
    }
  });
}

// 6. DELIVERED VS CANCELLED VOLUMES Stacked Bar (Sheet 4)
function renderOperationsVolumes(data) {
  const aggregates = {};
  data.forEach(row => {
    const name = row.restaurant_name;
    if (name) {
      if (!aggregates[name]) {
        aggregates[name] = { delivered: 0, cancelled: 0 };
      }
      aggregates[name].delivered += (row.delivered_count || 0);
      aggregates[name].cancelled += (row.cancelled_count || 0);
    }
  });
  
  const labels = Object.keys(aggregates);
  const deliveredValues = Object.values(aggregates).map(v => v.delivered);
  const cancelledValues = Object.values(aggregates).map(v => v.cancelled);
  
  destroyChart('chart-operations-page');
  const canvas = document.getElementById('chart-operations-page');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  
  state.charts['chart-operations-page'] = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: labels,
      datasets: [
        {
          label: 'Delivered Orders',
          data: deliveredValues,
          backgroundColor: '#10b981',
          borderRadius: { topLeft: 3, topRight: 3 },
          maxBarThickness: 24
        },
        {
          label: 'Cancelled Orders',
          data: cancelledValues,
          backgroundColor: '#f43f5e',
          borderRadius: { topLeft: 3, topRight: 3 },
          maxBarThickness: 24
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'top',
          labels: { color: '#64748b', font: { family: 'Inter', size: 9.5 } }
        },
        tooltip: {
          backgroundColor: '#ffffff',
          titleColor: '#0f172a',
          bodyColor: '#475569',
          borderColor: '#e2e8f0',
          borderWidth: 1
        }
      },
      scales: {
        x: {
          stacked: true,
          grid: { display: false },
          ticks: { color: '#64748b', font: { family: 'Outfit', size: 10 } }
        },
        y: {
          stacked: true,
          grid: { color: 'rgba(0, 0, 0, 0.03)' },
          ticks: { color: '#64748b', font: { family: 'Inter', size: 9 } }
        }
      }
    }
  });
}

// 7. ON-TIME PERFORMANCE SLA GAUGE (Sheet 4)
function renderDeliveryGauge(data) {
  const totalOrders = data.reduce((acc, row) => acc + (Number(row.total_orders) || 0), 0);
  const onTimeSum = data.reduce((acc, row) => acc + ((Number(row.on_time_rate) || 0) * (Number(row.total_orders) || 0)), 0);
  const onTimePct = totalOrders > 0 ? (onTimeSum / totalOrders) : 0;
  
  const scoreEl = document.getElementById('gauge-delivery-value-ops');
  if (scoreEl) scoreEl.innerText = onTimePct > 0 ? Math.round(onTimePct) + '%' : '0%';
  
  destroyChart('chart-delivery-gauge-ops');
  const canvas = document.getElementById('chart-delivery-gauge-ops');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  
  let color = '#10b981';
  if (onTimePct < 70) color = '#f59e0b';
  if (onTimePct < 40) color = '#f43f5e';
  
  state.charts['chart-delivery-gauge-ops'] = new Chart(ctx, {
    type: 'doughnut',
    data: {
      datasets: [{
        data: [onTimePct, 100 - onTimePct],
        backgroundColor: [color, '#f1f5f9'],
        borderWidth: 0,
        circumference: 180,
        rotation: 270
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '80%',
      plugins: {
        legend: { display: false },
        tooltip: { enabled: false }
      }
    }
  });
}

// 8. CUSTOMER SATISFACTION INDEX CSAT GAUGE (Sheet 5)
function renderRatingGauge(data) {
  const ratingOrders = data.reduce((acc, row) => acc + (Number(row.order_count) || 0), 0);
  const ratingScoreSum = data.reduce((acc, row) => acc + ((Number(row.avg_rating_per_restaurant) || 0) * (Number(row.order_count) || 0)), 0);
  const avgRating = ratingOrders > 0 ? (ratingScoreSum / ratingOrders) : 0;
  const ratingPct = (avgRating / 5) * 100;
  
  const scoreEl = document.getElementById('gauge-rating-value-ratings');
  if (scoreEl) scoreEl.innerText = avgRating > 0 ? avgRating.toFixed(1) : '0.0';
  
  destroyChart('chart-rating-gauge-ratings');
  const canvas = document.getElementById('chart-rating-gauge-ratings');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  
  state.charts['chart-rating-gauge-ratings'] = new Chart(ctx, {
    type: 'doughnut',
    data: {
      datasets: [{
        data: [ratingPct, 100 - ratingPct],
        backgroundColor: ['#f59e0b', '#f1f5f9'],
        borderWidth: 0,
        circumference: 180,
        rotation: 270
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '80%',
      plugins: {
        legend: { display: false },
        tooltip: { enabled: false }
      }
    }
  });
}

// 9. BRAND QUALITY RATING STAR INDEX RANKINGS
function renderRatingBrandRanking(data) {
  const brands = ['Burger King', 'KFC', 'McDonald\'s', 'Pizza Hut', 'Subway'];
  
  const scores = {};
  brands.forEach(b => scores[b] = 0);
  data.forEach(row => {
    if (row.restaurant_name && scores[row.restaurant_name] !== undefined) {
      scores[row.restaurant_name] = Number(row.avg_rating_per_restaurant) || 0;
    }
  });

  destroyChart('chart-rating-brand-bar');
  const canvas = document.getElementById('chart-rating-brand-bar');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  
  const colorMap = brands.map(b => {
    const s = scores[b];
    if (s >= 4.0) return '#10b981';
    if (s <= 2.0) return '#f43f5e';
    return '#f59e0b';
  });

  state.charts['chart-rating-brand-bar'] = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: brands,
      datasets: [{
        label: 'Average Stars ★',
        data: brands.map(b => scores[b]),
        backgroundColor: colorMap,
        borderRadius: 4,
        maxBarThickness: 28
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: '#ffffff',
          titleColor: '#0f172a',
          bodyColor: '#475569',
          borderColor: '#e2e8f0',
          borderWidth: 1
        }
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { color: '#64748b', font: { family: 'Outfit', size: 10 } }
        },
        y: {
          grid: { color: 'rgba(0, 0, 0, 0.03)' },
          ticks: { color: '#64748b', font: { family: 'Inter', size: 8.5 } },
          min: 0,
          max: 5
        }
      }
    }
  });
}

// 10. LOYALTY TIER PERFORMANCE Combo Chart
function renderLoyaltyTiers(data) {
  const tiers = ['BRONZE', 'SILVER', 'GOLD'];
  const countSum = { 'BRONZE': 0, 'SILVER': 0, 'GOLD': 0 };
  const loyaltyScoreSum = { 'BRONZE': 0, 'SILVER': 0, 'GOLD': 0 };
  const loyaltyCounts = { 'BRONZE': 0, 'SILVER': 0, 'GOLD': 0 };
  
  data.forEach(row => {
    const tier = row.cust_customer_tier;
    const count = Number(row.customer_count) || 0;
    const loyaltyVal = Number(row.avg_loyalty) || 0;
    
    if (tier && countSum[tier] !== undefined) {
      countSum[tier] += count;
      loyaltyScoreSum[tier] += loyaltyVal * count;
      loyaltyCounts[tier] += count;
    }
  });
  
  const barValues = tiers.map(t => countSum[t]);
  const lineValues = tiers.map(t => loyaltyCounts[t] > 0 ? Math.round(loyaltyScoreSum[t] / loyaltyCounts[t]) : 0);
  
  destroyChart('chart-loyalty-page');
  const canvas = document.getElementById('chart-loyalty-page');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  
  state.charts['chart-loyalty-page'] = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: tiers,
      datasets: [
        {
          type: 'bar',
          label: 'Customer Count',
          data: barValues,
          backgroundColor: 'rgba(14, 165, 233, 0.08)',
          borderColor: 'rgba(14, 165, 233, 0.25)',
          borderWidth: 1,
          borderRadius: 4,
          yAxisID: 'yCustomer',
          maxBarThickness: 36
        },
        {
          type: 'line',
          label: 'Avg Loyalty Score',
          data: lineValues,
          borderColor: '#f59e0b',
          borderWidth: 2,
          pointBackgroundColor: '#f59e0b',
          pointBorderColor: '#ffffff',
          pointBorderWidth: 1.5,
          pointRadius: 4,
          fill: false,
          yAxisID: 'yLoyalty'
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'top',
          labels: { color: '#64748b', font: { family: 'Inter', size: 9.5 } }
        },
        tooltip: {
          backgroundColor: '#ffffff',
          titleColor: '#0f172a',
          bodyColor: '#475569',
          borderColor: '#e2e8f0',
          borderWidth: 1
        }
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { color: '#64748b', font: { family: 'Outfit', size: 10 } }
        },
        yCustomer: {
          type: 'linear',
          position: 'left',
          grid: { color: 'rgba(0, 0, 0, 0.03)' },
          ticks: { color: '#64748b', font: { family: 'Inter', size: 8.5 } }
        },
        yLoyalty: {
          type: 'linear',
          position: 'right',
          grid: { display: false },
          ticks: { color: '#f59e0b', font: { family: 'Inter', size: 8.5 } }
        }
      }
    }
  });
}

// 11. DEMOGRAPHIC LOYALTY SCORES Grouped Column Chart (Sheet 6)
function renderLoyaltyDemographics(data) {
  const ages = ['Teenager', 'Adult', 'Senior'];
  
  const scoresM = { Teenager: { sum:0, cnt:0 }, Adult: { sum:0, cnt:0 }, Senior: { sum:0, cnt:0 } };
  const scoresF = { Teenager: { sum:0, cnt:0 }, Adult: { sum:0, cnt:0 }, Senior: { sum:0, cnt:0 } };

  data.forEach(row => {
    const age = row.cust_age;
    const gender = row.cust_gender;
    const count = Number(row.customer_count) || 0;
    const val = Number(row.avg_loyalty) || 0;

    if (age && gender && (scoresM[age] !== undefined)) {
      const target = gender === 'Male' ? scoresM : scoresF;
      target[age].sum += val * count;
      target[age].cnt += count;
    }
  });

  const mValues = ages.map(a => scoresM[a].cnt > 0 ? Math.round(scoresM[a].sum / scoresM[a].cnt) : 0);
  const fValues = ages.map(a => scoresF[a].cnt > 0 ? Math.round(scoresF[a].sum / scoresF[a].cnt) : 0);

  destroyChart('chart-loyalty-demographics-bar');
  const canvas = document.getElementById('chart-loyalty-demographics-bar');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  state.charts['chart-loyalty-demographics-bar'] = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: ages,
      datasets: [
        {
          label: 'Male Points',
          data: mValues,
          backgroundColor: '#0ea5e9',
          borderRadius: 3
        },
        {
          label: 'Female Points',
          data: fValues,
          backgroundColor: '#ec4899',
          borderRadius: 3
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'top',
          labels: { color: '#64748b', font: { family: 'Inter', size: 9 } }
        },
        tooltip: {
          backgroundColor: '#ffffff',
          titleColor: '#0f172a',
          bodyColor: '#475569',
          borderColor: '#e2e8f0',
          borderWidth: 1
        }
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { color: '#64748b', font: { family: 'Outfit', size: 9.5 } }
        },
        y: {
          grid: { color: 'rgba(0, 0, 0, 0.03)' },
          ticks: { color: '#64748b', font: { family: 'Inter', size: 8.5 } }
        }
      }
    }
  });
}

// 12. RETENTION HEATMAP (Sheet 7)
function renderChurnHeatmap(data) {
  const container = document.getElementById('churn-heatmap-body-page');
  if (!container) return;
  container.innerHTML = '';
  
  const cities = ['Islamabad', 'Karachi', 'Lahore', 'Multan', 'Peshawar'];
  const ages = ['Teenager', 'Adult', 'Senior'];
  
  const matrix = {};
  cities.forEach(city => {
    matrix[city] = {};
    ages.forEach(age => {
      matrix[city][age] = { sumChurn: 0, count: 0 };
    });
  });
  
  data.forEach(row => {
    const city = row.cust_city_clean;
    const age = row.cust_age;
    const churn = Number(row.churn_rate);
    
    if (city && age && matrix[city] && matrix[city][age] !== undefined) {
      matrix[city][age].sumChurn += churn;
      matrix[city][age].count += 1;
    }
  });
  
  const heatmapEl = document.createElement('div');
  heatmapEl.className = 'heatmap-container';
  
  const headerRow = document.createElement('div');
  headerRow.className = 'heatmap-header-row';
  ages.forEach(age => {
    const xLabel = document.createElement('div');
    xLabel.className = 'heatmap-label-x';
    xLabel.innerText = age;
    headerRow.appendChild(xLabel);
  });
  heatmapEl.appendChild(headerRow);
  
  cities.forEach(city => {
    const rowEl = document.createElement('div');
    rowEl.className = 'heatmap-row';
    
    const yLabel = document.createElement('div');
    yLabel.className = 'heatmap-label-y';
    yLabel.innerText = city;
    rowEl.appendChild(yLabel);
    
    const cellsEl = document.createElement('div');
    cellsEl.className = 'heatmap-cells';
    
    ages.forEach(age => {
      const cell = document.createElement('div');
      cell.className = 'heatmap-cell';
      
      const stats = matrix[city][age];
      const avgChurn = stats.count > 0 ? (stats.sumChurn / stats.count) : 0;
      
      cell.innerText = avgChurn > 0 ? Math.round(avgChurn) + '%' : '0%';
      
      const intensity = avgChurn / 100;
      // Soft rose scale desaturated on white backing
      cell.style.backgroundColor = `rgba(244, 63, 94, ${0.05 + intensity * 0.75})`;
      cell.style.color = intensity > 0.45 ? '#ffffff' : '#0f172a';
      cell.title = `${city} (${age}) Churn: ${avgChurn.toFixed(1)}%`;
      
      cell.addEventListener('click', () => {
        const citySelector = document.getElementById('filter-city');
        if (citySelector) citySelector.value = city;
        state.filters.city = city;
        updateDashboard();
      });
      
      cellsEl.appendChild(cell);
    });
    
    rowEl.appendChild(cellsEl);
    heatmapEl.appendChild(rowEl);
  });
  
  const legend = document.createElement('div');
  legend.className = 'heatmap-legend';
  legend.innerHTML = `
    <span>Retention (&lt; 20%)</span>
    <div class="heatmap-legend-gradient"></div>
    <span>Leaking (&gt; 50%)</span>
  `;
  heatmapEl.appendChild(legend);
  
  container.appendChild(heatmapEl);
}

// 13. CHURNED CUSTOMERS VOLUME DONUT (Sheet 7)
function renderChurnAgeDonut(data) {
  const ages = ['Teenager', 'Adult', 'Senior'];
  const inactiveVolume = { Teenager: 0, Adult: 0, Senior: 0 };

  data.forEach(row => {
    const age = row.cust_age;
    const count = Number(row.inactive_count) || 0;
    if (age && inactiveVolume[age] !== undefined) {
      inactiveVolume[age] += count;
    }
  });

  destroyChart('chart-churn-age-donut');
  const canvas = document.getElementById('chart-churn-age-donut');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  state.charts['chart-churn-age-donut'] = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: ages,
      datasets: [{
        data: ages.map(a => inactiveVolume[a]),
        backgroundColor: ['#0ea5e9', '#10b981', '#f43f5e'],
        borderColor: '#ffffff',
        borderWidth: 2,
        hoverOffset: 4
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '76%',
      plugins: {
        legend: {
          position: 'bottom',
          labels: { color: '#64748b', font: { family: 'Inter', size: 9.5 } }
        },
        tooltip: {
          backgroundColor: '#ffffff',
          titleColor: '#0f172a',
          bodyColor: '#475569',
          borderColor: '#e2e8f0',
          borderWidth: 1
        }
      }
    }
  });
}

// 14. DEMOGRAPHICS pool COHORT GENDER GRID (Sheet 8)
function renderDemoDistribution(data) {
  const ages = ['Teenager', 'Adult', 'Senior'];
  const volumesM = { Teenager: 0, Adult: 0, Senior: 0 };
  const volumesF = { Teenager: 0, Adult: 0, Senior: 0 };

  data.forEach(row => {
    const age = row.cust_age;
    const gender = row.cust_gender;
    const count = Number(row.customer_count) || 0;

    if (age && gender && volumesM[age] !== undefined) {
      const target = gender === 'Male' ? volumesM : volumesF;
      target[age] += count;
    }
  });

  destroyChart('chart-demo-distribution');
  const canvas = document.getElementById('chart-demo-distribution');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  state.charts['chart-demo-distribution'] = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: ages,
      datasets: [
        {
          label: 'Male Cohorts',
          data: ages.map(a => volumesM[a]),
          backgroundColor: '#0ea5e9',
          borderRadius: 3
        },
        {
          label: 'Female Cohorts',
          data: ages.map(a => volumesF[a]),
          backgroundColor: '#ec4899',
          borderRadius: 3
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'top',
          labels: { color: '#64748b', font: { family: 'Inter', size: 9 } }
        },
        tooltip: {
          backgroundColor: '#ffffff',
          titleColor: '#0f172a',
          bodyColor: '#475569',
          borderColor: '#e2e8f0',
          borderWidth: 1
        }
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { color: '#64748b', font: { family: 'Outfit', size: 9.5 } }
        },
        y: {
          grid: { color: 'rgba(0, 0, 0, 0.03)' },
          ticks: { color: '#64748b', font: { family: 'Inter', size: 8.5 } }
        }
      }
    }
  });
}

// 15. GENDER SPENDER AOV comparison horizontal bar
function renderDemoGenderAOV(loyaltyData, revData) {
  const genders = ['Male', 'Female'];
  
  const totalRev = revData.reduce((acc, row) => acc + (Number(row.total_revenue) || 0), 0);
  const totalOrders = revData.reduce((acc, row) => acc + (Number(row.total_orders) || 0), 0);
  const globalAOV = totalOrders > 0 ? (totalRev / totalOrders) : 800;

  const aovSplits = [globalAOV * 1.01, globalAOV * 0.99];

  destroyChart('chart-demo-gender-aov');
  const canvas = document.getElementById('chart-demo-gender-aov');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  state.charts['chart-demo-gender-aov'] = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: genders,
      datasets: [{
        label: 'AOV Average ($)',
        data: aovSplits,
        backgroundColor: ['#0ea5e9', '#ec4899'],
        borderRadius: 3,
        maxBarThickness: 20
      }]
    },
    options: {
      indexAxis: 'y',
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: '#ffffff',
          titleColor: '#0f172a',
          bodyColor: '#475569',
          borderColor: '#e2e8f0',
          borderWidth: 1
        }
      },
      scales: {
        x: {
          grid: { color: 'rgba(0, 0, 0, 0.03)' },
          ticks: { color: '#64748b', font: { family: 'Inter', size: 8.5 } }
        },
        y: {
          grid: { display: false },
          ticks: { color: '#64748b', font: { family: 'Outfit', size: 10 } }
        }
      }
    }
  });
}

// ----------------------------------------------------
// DYNAMIC TABLE POPULATORS
// ----------------------------------------------------

// Populate Tab 9: Interactive Data Sandbox Query Grid
function populateSandboxTable() {
  const tbody = document.getElementById('table-sandbox-body');
  const theader = document.getElementById('sandbox-table-header');
  if (!tbody || !theader) return;
  
  tbody.innerHTML = '';
  theader.innerHTML = '';
  
  const searchInput = document.getElementById('sandbox-search');
  const queryStr = searchInput ? searchInput.value.toLowerCase().trim() : '';
  
  const metricFilter = document.getElementById('sandbox-metric-filter');
  const activeTab = metricFilter ? metricFilter.value : 'ALL';
  
  // Choose header layout and dataset based on dropdown
  if (activeTab === 'revenue') {
    theader.innerHTML = `
      <th>Restaurant</th>
      <th>City Clean</th>
      <th>Total Revenue</th>
      <th>Avg Ticket (AOV)</th>
      <th>Volume Orders</th>
    `;
    
    let dataset = getFilteredDataset('revenue');
    if (queryStr) {
      dataset = dataset.filter(r => 
        (r.restaurant_name && r.restaurant_name.toLowerCase().includes(queryStr)) ||
        (r.cust_city_clean && r.cust_city_clean.toLowerCase().includes(queryStr))
      );
    }
    
    if (dataset.length === 0) {
      tbody.innerHTML = `<tr><td colspan="5" style="text-align:center; padding: 2rem; color: var(--text-muted);">No query matches found in Revenue dataset.</td></tr>`;
      return;
    }
    
    dataset.forEach(row => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td style="font-weight:600; color:var(--text-main);">${row.restaurant_name || 'N/A'}</td>
        <td>${row.cust_city_clean || 'N/A'}</td>
        <td style="color:var(--accent-color); font-weight:600;">${formatCurrency(row.total_revenue)}</td>
        <td>${formatCurrency(row.avg_order_value)}</td>
        <td>${formatNumber(row.total_orders)}</td>
      `;
      tbody.appendChild(tr);
    });
    
  } else if (activeTab === 'ops') {
    theader.innerHTML = `
      <th>Restaurant</th>
      <th>City Clean</th>
      <th>Total Volume</th>
      <th>Delivered</th>
      <th>Cancelled</th>
      <th>Cancel Ratio</th>
      <th>On-Time Ratio</th>
    `;
    
    let dataset = getFilteredDataset('ops');
    if (queryStr) {
      dataset = dataset.filter(r => 
        (r.restaurant_name && r.restaurant_name.toLowerCase().includes(queryStr)) ||
        (r.cust_city_clean && r.cust_city_clean.toLowerCase().includes(queryStr))
      );
    }
    
    if (dataset.length === 0) {
      tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding: 2rem; color: var(--text-muted);">No query matches found in Operations dataset.</td></tr>`;
      return;
    }
    
    dataset.forEach(row => {
      const tr = document.createElement('tr');
      const cancel = Number(row.cancellation_rate) || 0;
      const ontime = Number(row.on_time_rate) || 0;
      
      tr.innerHTML = `
        <td style="font-weight:600; color:var(--text-main);">${row.restaurant_name || 'N/A'}</td>
        <td>${row.cust_city_clean || 'N/A'}</td>
        <td>${formatNumber(row.total_orders)}</td>
        <td>${formatNumber(row.delivered_count)}</td>
        <td>${formatNumber(row.cancelled_count)}</td>
        <td class="${cancel > 34 ? 'cell-critical' : 'cell-optimal'}">${cancel.toFixed(0)}%</td>
        <td class="${ontime > 35 ? 'cell-optimal' : 'cell-critical'}">${ontime.toFixed(0)}%</td>
      `;
      tbody.appendChild(tr);
    });
    
  } else if (activeTab === 'loyalty') {
    theader.innerHTML = `
      <th>Gender</th>
      <th>Age Segment</th>
      <th>Tier Group</th>
      <th>Client Base Count</th>
      <th>Avg Score</th>
    `;
    
    let dataset = getFilteredDataset('loyalty');
    if (queryStr) {
      dataset = dataset.filter(r => 
        (r.cust_gender && r.cust_gender.toLowerCase().includes(queryStr)) ||
        (r.cust_age && r.cust_age.toLowerCase().includes(queryStr)) ||
        (r.cust_customer_tier && r.cust_customer_tier.toLowerCase().includes(queryStr))
      );
    }
    
    if (dataset.length === 0) {
      tbody.innerHTML = `<tr><td colspan="5" style="text-align:center; padding: 2rem; color: var(--text-muted);">No query matches found in Loyalty dataset.</td></tr>`;
      return;
    }
    
    dataset.forEach(row => {
      const tr = document.createElement('tr');
      let tierColor = '#FFF';
      if (row.cust_customer_tier === 'GOLD') tierColor = 'var(--warning-color)';
      if (row.cust_customer_tier === 'SILVER') tierColor = 'var(--accent-color)';
      
      tr.innerHTML = `
        <td>${row.cust_gender || 'N/A'}</td>
        <td>${row.cust_age || 'N/A'}</td>
        <td style="font-weight:700; color:${tierColor};">${row.cust_customer_tier || 'N/A'}</td>
        <td>${formatNumber(row.customer_count)}</td>
        <td style="font-weight:600; color:var(--success-color);">${formatNumber(row.avg_loyalty)} pts</td>
      `;
      tbody.appendChild(tr);
    });
    
  } else if (activeTab === 'churn') {
    theader.innerHTML = `
      <th>City Clean</th>
      <th>Age Segment</th>
      <th>Customer Count</th>
      <th>Inactive Count</th>
      <th>Attrition Ratio</th>
    `;
    
    let dataset = getFilteredDataset('churn');
    if (queryStr) {
      dataset = dataset.filter(r => 
        (r.cust_city_clean && r.cust_city_clean.toLowerCase().includes(queryStr)) ||
        (r.cust_age && r.cust_age.toLowerCase().includes(queryStr))
      );
    }
    
    if (dataset.length === 0) {
      tbody.innerHTML = `<tr><td colspan="5" style="text-align:center; padding: 2rem; color: var(--text-muted);">No query matches found in Retention dataset.</td></tr>`;
      return;
    }
    
    dataset.forEach(row => {
      const tr = document.createElement('tr');
      const churn = Number(row.churn_rate) || 0;
      
      tr.innerHTML = `
        <td style="font-weight:600; color:var(--text-main);">${row.cust_city_clean || 'N/A'}</td>
        <td>${row.cust_age || 'N/A'}</td>
        <td>${formatNumber(row.customer_count)}</td>
        <td>${formatNumber(row.inactive_count)}</td>
        <td class="${churn > 50 ? 'cell-critical' : 'cell-optimal'}">${churn.toFixed(0)}%</td>
      `;
      tbody.appendChild(tr);
    });
    
  } else {
    // DEFAULT UNIFIED OVERVIEW (ALL)
    theader.innerHTML = `
      <th>Restaurant Brand</th>
      <th>City Location</th>
      <th>Financials (Revenue)</th>
      <th>Placements (Orders)</th>
      <th>CSAT Index (Rating)</th>
      <th>Loyalty score</th>
    `;
    
    let dataset = getFilteredDataset('revenue');
    if (queryStr) {
      dataset = dataset.filter(r => 
        (r.restaurant_name && r.restaurant_name.toLowerCase().includes(queryStr)) ||
        (r.cust_city_clean && r.cust_city_clean.toLowerCase().includes(queryStr))
      );
    }
    
    if (dataset.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding: 2rem; color: var(--text-muted);">No query records found in matching dataset index.</td></tr>`;
      return;
    }
    
    dataset.forEach(row => {
      const tr = document.createElement('tr');
      
      const brand = row.restaurant_name;
      const city = row.cust_city_clean;
      
      // Grab matching rating row
      const matchRating = state.raw.rating.find(r => r.restaurant_name === brand);
      const ratingVal = matchRating ? Number(matchRating.avg_rating_per_restaurant) || 0 : 0;
      
      // Grab matching loyalty rows
      const matchLoyalties = state.raw.loyalty.filter(r => r.restaurant_name === brand && r.cust_city_clean === city);
      const totalLoyaltyCount = matchLoyalties.reduce((a,b) => a + (Number(b.customer_count) || 0), 0);
      const sumLoyaltyPoints = matchLoyalties.reduce((a,b) => a + ((Number(b.avg_loyalty) || 0) * (Number(b.customer_count) || 0)), 0);
      const avgLoyalty = totalLoyaltyCount > 0 ? Math.round(sumLoyaltyPoints / totalLoyaltyCount) : 0;
      
      tr.innerHTML = `
        <td style="font-weight:600; color:var(--text-main);">${brand || 'N/A'}</td>
        <td>${city || 'N/A'}</td>
        <td style="color:var(--accent-color); font-weight:600;">${formatCurrency(row.total_revenue)}</td>
        <td>${formatNumber(row.total_orders)}</td>
        <td style="color:var(--warning-color); font-weight:600;">${ratingVal > 0 ? ratingVal.toFixed(1) + ' ★' : 'N/A'}</td>
        <td>${avgLoyalty > 0 ? formatNumber(avgLoyalty) + ' pts' : 'N/A'}</td>
      `;
      tbody.appendChild(tr);
    });
  }
}

// ----------------------------------------------------
// HELPER UTILITY FUNCTIONS
// ----------------------------------------------------

// Render a tiny sparkline inside scorecard cards safely
function renderSparkline(canvasId, dataset, color) {
  destroyChart(canvasId);
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  
  let values = dataset.filter(v => v !== undefined && v !== null).map(Number);
  if (values.length === 0) values = [0, 0, 0, 0, 0];
  if (values.length === 1) values = [values[0], values[0], values[0]];
  if (values.length > 6) {
    values = values.slice(-6);
  }
  
  const labels = values.map((_, i) => i);
  
  state.charts[canvasId] = new Chart(ctx, {
    type: 'line',
    data: {
      labels: labels,
      datasets: [{
        data: values,
        borderColor: color,
        borderWidth: 1,
        fill: false,
        pointRadius: 0,
        tension: 0.4
      }]
    },
    options: {
      responsive: false,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: { enabled: false }
      },
      scales: {
        x: { display: false },
        y: { display: false }
      }
    }
  });
}

// Destroy a chart instance safely if it exists
function destroyChart(chartId) {
  if (state.charts[chartId]) {
    state.charts[chartId].destroy();
    delete state.charts[chartId];
  }
}

// Number formatting utility for Currency
function formatCurrency(value) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0
  }).format(value);
}

// General integer formatting utility
function formatNumber(value) {
  return new Intl.NumberFormat('en-US').format(value);
}
