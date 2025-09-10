<template>
  <q-page class="main-content">
    <div class="text-h5 text-weight-bold q-mb-md">Business Intelligence Reports</div>

    <!-- Report Filters -->
    <q-card class="q-mb-md">
      <q-card-section>
        <div class="text-h6 q-mb-md">Report Filters</div>
        <div class="row q-gutter-md">
          <q-input
            v-model="filters.dateFrom"
            label="From Date"
            type="date"
            outlined
            class="col-md-3 col-12"
          />
          
          <q-input
            v-model="filters.dateTo"
            label="To Date"
            type="date"
            outlined
            class="col-md-3 col-12"
          />
          
          <q-select
            v-model="filters.reportType"
            :options="reportTypeOptions"
            label="Report Type"
            outlined
            class="col-md-3 col-12"
          />
          
          <q-btn
            color="primary"
            icon="refresh"
            label="Generate Report"
            @click="generateReport"
            class="col-md-2 col-12"
          />
        </div>
      </q-card-section>
    </q-card>

    <!-- KPI Cards -->
    <div class="row q-gutter-lg q-mb-lg">
      <div class="col-12 col-md-3">
        <q-card class="bg-primary text-white">
          <q-card-section>
            <div class="text-h6">Total Revenue</div>
            <div class="text-h3">${{ kpis.totalRevenue.toLocaleString() }}</div>
            <div class="text-caption">
              <q-icon name="trending_up" /> +12% from last month
            </div>
          </q-card-section>
        </q-card>
      </div>
      
      <div class="col-12 col-md-3">
        <q-card class="bg-secondary text-white">
          <q-card-section>
            <div class="text-h6">Conversion Rate</div>
            <div class="text-h3">{{ kpis.conversionRate }}%</div>
            <div class="text-caption">
              <q-icon name="trending_up" /> +2.3% from last month
            </div>
          </q-card-section>
        </q-card>
      </div>
      
      <div class="col-12 col-md-3">
        <q-card class="bg-positive text-white">
          <q-card-section>
            <div class="text-h6">Active Prospects</div>
            <div class="text-h3">{{ kpis.activeProspects }}</div>
            <div class="text-caption">
              <q-icon name="trending_down" /> -5 from last week
            </div>
          </q-card-section>
        </q-card>
      </div>
      
      <div class="col-12 col-md-3">
        <q-card class="bg-info text-white">
          <q-card-section>
            <div class="text-h6">Avg. Deal Size</div>
            <div class="text-h3">${{ kpis.avgDealSize.toLocaleString() }}</div>
            <div class="text-caption">
              <q-icon name="trending_up" /> +8% from last month
            </div>
          </q-card-section>
        </q-card>
      </div>
    </div>

    <!-- Charts Row -->
    <div class="row q-gutter-lg q-mb-lg">
      <!-- Sales Chart -->
      <div class="col-12 col-md-6">
        <q-card>
          <q-card-section>
            <div class="text-h6 q-mb-md">Monthly Sales Trend</div>
            <div class="chart-placeholder">
              <q-icon name="bar_chart" size="4rem" color="grey-5" />
              <div class="text-grey-5 q-mt-sm">Chart would be rendered here</div>
              <div class="text-caption text-grey-6">
                Integrate with Chart.js, D3.js, or similar charting library
              </div>
            </div>
          </q-card-section>
        </q-card>
      </div>

      <!-- Pipeline Chart -->
      <div class="col-12 col-md-6">
        <q-card>
          <q-card-section>
            <div class="text-h6 q-mb-md">Sales Pipeline</div>
            <div class="chart-placeholder">
              <q-icon name="donut_small" size="4rem" color="grey-5" />
              <div class="text-grey-5 q-mt-sm">Pipeline chart would be rendered here</div>
              <div class="text-caption text-grey-6">
                Shows deals by stage: Lead → Proposal → Negotiation → Closed
              </div>
            </div>
          </q-card-section>
        </q-card>
      </div>
    </div>

    <!-- Report Tables -->
    <div class="row q-gutter-lg">
      <!-- Top Clients -->
      <div class="col-12 col-md-6">
        <q-card>
          <q-card-section>
            <div class="text-h6 q-mb-md">Top Clients by Revenue</div>
            <q-table
              :rows="topClients"
              :columns="clientColumns"
              row-key="id"
              flat
              :pagination="{ rowsPerPage: 5 }"
            >
              <template v-slot:body-cell-revenue="props">
                <q-td :props="props">
                  ${{ props.value.toLocaleString() }}
                </q-td>
              </template>
            </q-table>
          </q-card-section>
        </q-card>
      </div>

      <!-- Recent Activities -->
      <div class="col-12 col-md-6">
        <q-card>
          <q-card-section>
            <div class="text-h6 q-mb-md">Performance by Period</div>
            <q-table
              :rows="performanceData"
              :columns="performanceColumns"
              row-key="period"
              flat
              :pagination="{ rowsPerPage: 5 }"
            >
              <template v-slot:body-cell-revenue="props">
                <q-td :props="props">
                  ${{ props.value.toLocaleString() }}
                </q-td>
              </template>
              <template v-slot:body-cell-growth="props">
                <q-td :props="props">
                  <q-chip
                    :color="props.value >= 0 ? 'positive' : 'negative'"
                    text-color="white"
                    dense
                  >
                    {{ props.value >= 0 ? '+' : '' }}{{ props.value }}%
                  </q-chip>
                </q-td>
              </template>
            </q-table>
          </q-card-section>
        </q-card>
      </div>
    </div>

    <!-- Export Options -->
    <q-card class="q-mt-lg">
      <q-card-section>
        <div class="text-h6 q-mb-md">Export Report</div>
        <div class="row q-gutter-sm">
          <q-btn
            color="green"
            icon="description"
            label="Export to Excel"
            @click="exportToExcel"
          />
          <q-btn
            color="red"
            icon="picture_as_pdf"
            label="Export to PDF"
            @click="exportToPDF"
          />
          <q-btn
            color="blue"
            icon="email"
            label="Email Report"
            @click="emailReport"
          />
        </div>
      </q-card-section>
    </q-card>
  </q-page>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'

const loading = ref(false)

const filters = ref({
  dateFrom: '',
  dateTo: '',
  reportType: 'Monthly Summary'
})

const reportTypeOptions = [
  'Monthly Summary',
  'Quarterly Review',
  'Annual Report',
  'Client Analysis',
  'Product Performance',
  'Sales Pipeline'
]

const kpis = ref({
  totalRevenue: 125000,
  conversionRate: 23.5,
  activeProspects: 145,
  avgDealSize: 8500
})

const clientColumns = [
  {
    name: 'name',
    label: 'Client Name',
    align: 'left' as const,
    field: 'name'
  },
  {
    name: 'deals',
    label: 'Deals',
    align: 'center' as const,
    field: 'deals'
  },
  {
    name: 'revenue',
    label: 'Revenue',
    align: 'right' as const,
    field: 'revenue'
  }
]

const topClients = ref([
  { id: 1, name: 'ABC Corporation', deals: 5, revenue: 45000 },
  { id: 2, name: 'XYZ Industries', deals: 3, revenue: 32000 },
  { id: 3, name: 'Tech Solutions Ltd', deals: 4, revenue: 28000 },
  { id: 4, name: 'Global Enterprises', deals: 2, revenue: 20000 }
])

const performanceColumns = [
  {
    name: 'period',
    label: 'Period',
    align: 'left' as const,
    field: 'period'
  },
  {
    name: 'calls',
    label: 'Calls',
    align: 'center' as const,
    field: 'calls'
  },
  {
    name: 'quotes',
    label: 'Quotes',
    align: 'center' as const,
    field: 'quotes'
  },
  {
    name: 'revenue',
    label: 'Revenue',
    align: 'right' as const,
    field: 'revenue'
  },
  {
    name: 'growth',
    label: 'Growth',
    align: 'center' as const,
    field: 'growth'
  }
]

const performanceData = ref([
  { period: 'January 2024', calls: 45, quotes: 12, revenue: 35000, growth: 12 },
  { period: 'February 2024', calls: 52, quotes: 15, revenue: 42000, growth: 20 },
  { period: 'March 2024', calls: 38, quotes: 10, revenue: 28000, growth: -15 },
  { period: 'April 2024', calls: 61, quotes: 18, revenue: 55000, growth: 25 }
])

function generateReport() {
  loading.value = true
  // Simulate API call
  setTimeout(() => {
    // Update charts and data based on filters
    loading.value = false
  }, 1000)
}

function exportToExcel() {
  // Implement Excel export functionality
  console.log('Exporting to Excel...')
}

function exportToPDF() {
  // Implement PDF export functionality
  console.log('Exporting to PDF...')
}

function emailReport() {
  // Implement email functionality
  console.log('Emailing report...')
}

onMounted(() => {
  // Set default date range (last 30 days)
  const today = new Date()
  const thirtyDaysAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000)
  
  filters.value.dateTo = today.toISOString().split('T')[0]
  filters.value.dateFrom = thirtyDaysAgo.toISOString().split('T')[0]
  
  generateReport()
})
</script>

<style scoped>
.chart-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 200px;
  border: 2px dashed #e0e0e0;
  border-radius: 8px;
  background: #fafafa;
}
</style>