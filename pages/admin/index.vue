<script setup lang="ts">
definePageMeta({
  layout: 'admin',
  middleware: 'admin',
})

const { user } = useAuth()

const salesBars = [
  { month: 'Jan', value: 42 },
  { month: 'Feb', value: 92 },
  { month: 'Mar', value: 52 },
  { month: 'Apr', value: 72 },
  { month: 'May', value: 48 },
  { month: 'Jun', value: 50 },
  { month: 'Jul', value: 70 },
  { month: 'Aug', value: 32 },
  { month: 'Sep', value: 54 },
  { month: 'Oct', value: 94 },
  { month: 'Nov', value: 68 },
  { month: 'Dec', value: 30 },
]

const quickStats = [
  { label: 'Customers', value: '3,782', trend: '+11.01%', positive: true },
  { label: 'Orders', value: '5,359', trend: '-9.05%', positive: false },
]

const adminLinks = [
  { title: 'Orders', text: 'Review customer orders and update status', to: '/admin/orders' },
  { title: 'Products', text: 'Manage catalog products', to: '/admin/products' },
  { title: 'Categories', text: 'Manage product categories', to: '/admin/product-categories' },
  { title: 'Colours', text: 'Manage product colours', to: '/admin/product-colours' },
  { title: 'Sizes', text: 'Manage product sizes', to: '/admin/product-sizes' },
  { title: 'Shipping', text: 'Manage checkout shipping charges', to: '/admin/shipping-methods' },
  { title: 'Users', text: 'List customers and create accounts', to: '/admin/users' },
  { title: 'Roles', text: 'Create roles and assign permissions', to: '/admin/roles' },
  { title: 'Permissions', text: 'Create access permissions', to: '/admin/permissions' },
]
</script>

<template>
  <section class="admin-dashboard">
    <div class="admin-dashboard__heading">
      <div>
        <span>Dashboard</span>
        <h1>eCommerce</h1>
        <p>Welcome {{ user?.name || 'Admin' }}. Here is your cricket store overview.</p>
      </div>
      <NuxtLink to="/" class="btn btn-md btn-primary">View Store</NuxtLink>
    </div>

    <div class="admin-dashboard__grid">
      <div class="admin-dashboard__left">
        <div class="admin-dashboard__metrics">
          <article v-for="stat in quickStats" :key="stat.label" class="dashboard-card metric-card">
            <div class="metric-card__icon">{{ stat.label.charAt(0) }}</div>
            <span>{{ stat.label }}</span>
            <div>
              <strong>{{ stat.value }}</strong>
              <small :class="{ 'metric-card__trend--down': !stat.positive }">{{ stat.trend }}</small>
            </div>
          </article>
        </div>

        <article class="dashboard-card sales-card">
          <div class="dashboard-card__header">
            <div>
              <h2>Monthly Sales</h2>
              <p>Revenue from store orders</p>
            </div>
            <button type="button">More</button>
          </div>

          <div class="sales-chart">
            <div v-for="bar in salesBars" :key="bar.month" class="sales-chart__item">
              <span :style="{ height: `${bar.value}%` }" />
              <small>{{ bar.month }}</small>
            </div>
          </div>
        </article>
      </div>

      <article class="dashboard-card target-card">
        <div class="dashboard-card__header">
          <div>
            <h2>Monthly Target</h2>
            <p>Target you set for each month</p>
          </div>
          <button type="button">More</button>
        </div>

        <div class="target-card__gauge">
          <svg viewBox="0 0 220 130" role="img" aria-label="Monthly target 75.55 percent">
            <path d="M30 110 A80 80 0 0 1 190 110" />
            <path d="M30 110 A80 80 0 0 1 174 62" />
          </svg>
          <strong>75.55%</strong>
          <span>+10%</span>
        </div>

        <p>You earn $3287 today, it is higher than last month. Keep up your good work.</p>

        <div class="target-card__stats">
          <div>
            <span>Target</span>
            <strong>$20K</strong>
          </div>
          <div>
            <span>Revenue</span>
            <strong>$20K</strong>
          </div>
          <div>
            <span>Today</span>
            <strong>$20K</strong>
          </div>
        </div>
      </article>
    </div>

    <div class="admin-dashboard__bottom">
      <article class="dashboard-card statistics-card">
        <div class="dashboard-card__header">
          <div>
            <h2>Statistics</h2>
            <p>Sales activity for each month</p>
          </div>
          <div class="statistics-card__tabs">
            <button type="button">Overview</button>
            <button type="button">Sales</button>
            <button type="button">Revenue</button>
          </div>
        </div>

        <div class="line-chart">
          <svg viewBox="0 0 700 220" preserveAspectRatio="none" role="img" aria-label="Statistics line chart">
            <defs>
              <linearGradient id="statisticsFill" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stop-color="#465fff" stop-opacity="0.28" />
                <stop offset="100%" stop-color="#465fff" stop-opacity="0" />
              </linearGradient>
            </defs>
            <path d="M0 136 L70 126 L140 148 L210 156 L280 140 L350 152 L420 148 L490 106 L560 76 L630 96 L700 68 L700 220 L0 220 Z" fill="url(#statisticsFill)" />
            <polyline points="0,136 70,126 140,148 210,156 280,140 350,152 420,148 490,106 560,76 630,96 700,68" fill="none" stroke="#465fff" stroke-width="4" />
            <polyline points="0,196 70,188 140,202 210,194 280,188 350,178 420,172 490,166 560,158 630,116 700,130" fill="none" stroke="#9cb4ff" stroke-width="3" />
          </svg>
        </div>
      </article>

      <article class="dashboard-card management-card">
        <div class="dashboard-card__header">
          <div>
            <h2>Management</h2>
            <p>Quick access</p>
          </div>
        </div>

        <div class="management-card__list">
          <NuxtLink v-for="item in adminLinks" :key="item.to" :to="item.to">
            <span>{{ item.title.charAt(0) }}</span>
            <div>
              <strong>{{ item.title }}</strong>
              <small>{{ item.text }}</small>
            </div>
          </NuxtLink>
        </div>
      </article>
    </div>
  </section>
</template>
