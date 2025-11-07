// --- VARIABEL GLOBAL ---
let barChartInstance;
let lineChartInstance;
let pieChartInstance;
let subCategoryChartInstance;
let originalData = [];

// Variabel data yang difilter (oleh 4 filter)
let filteredData = [];

// --- EVENT LISTENER UTAMA ---
document.addEventListener("DOMContentLoaded", () => {
    
    // ===========================================
    // === PENGATURAN WARNA DEFAULT CHART.JS BARU ===
    // Mengatur warna teks dan border default untuk semua chart
    Chart.defaults.color = '#f8f9fa'; // Teks utama chart (label, tooltip text)
    Chart.defaults.borderColor = 'rgba(248, 249, 250, 0.2)'; // Warna garis grid, border chart
    // ===========================================

    // Ambil elemen filter
    const regionFilter = document.getElementById('regionFilter');
    const segmentFilter = document.getElementById('segmentFilter');
    const yearFilter = document.getElementById('yearFilter');
    const categoryFilter = document.getElementById('categoryFilter');

    // Tambahkan event listener ke KEEMPAT filter
    regionFilter.addEventListener('change', filterDataAndRedraw);
    segmentFilter.addEventListener('change', filterDataAndRedraw);
    yearFilter.addEventListener('change', filterDataAndRedraw);
    categoryFilter.addEventListener('change', filterDataAndRedraw);

    loadAndParseData();
});

// --- FUNGSI-FUNGSI ---

/**
 * 1. Memuat dan mem-parsing data CSV
 */
function loadAndParseData() {
    const csvFilePath = 'dataset.csv';
    Papa.parse(csvFilePath, {
        download: true,
        header: true,
        dynamicTyping: true,
        skipEmptyLines: true,
        complete: (results) => {
            originalData = results.data;
            filteredData = originalData;
            
            // Isi pilihan untuk KEEMPAT filter
            populateRegionFilter(originalData);
            populateSegmentFilter(originalData);
            populateYearFilter(originalData);
            populateCategoryFilter(originalData);
            
            updateDashboard(filteredData);
        },
        error: (err) => { console.error("Error saat mem-parsing CSV:", err); }
    });
}

/**
 * 2. Mengisi dropdown filter #regionFilter
 */
function populateRegionFilter(data) {
    const filterElement = document.getElementById('regionFilter');
    const regions = [...new Set(data.map(row => row.Region))].sort();
    for (const region of regions) {
        if (region) {
            const option = document.createElement('option');
            option.value = region;
            option.textContent = region;
            filterElement.appendChild(option);
        }
    }
}

/**
 * 2B. Mengisi dropdown filter #segmentFilter
 */
function populateSegmentFilter(data) {
    const filterElement = document.getElementById('segmentFilter');
    const segments = [...new Set(data.map(row => row.Segment))].sort(); 
    for (const segment of segments) {
        if (segment) {
            const option = document.createElement('option');
            option.value = segment;
            option.textContent = segment;
            filterElement.appendChild(option);
        }
    }
}

/**
 * 2C. Mengisi dropdown filter #yearFilter
 */
function populateYearFilter(data) {
    const filterElement = document.getElementById('yearFilter');
    const years = [...new Set(data.map(row => {
        if (row["Order Date"]) {
            return row["Order Date"].split('/')[2];
        }
        return null;
    }))].sort(); 
    
    for (const year of years) {
        if (year) {
            const option = document.createElement('option');
            option.value = year;
            option.textContent = year;
            filterElement.appendChild(option);
        }
    }
}

/**
 * 2D. Mengisi dropdown filter #categoryFilter
 */
function populateCategoryFilter(data) {
    const filterElement = document.getElementById('categoryFilter');
    const categories = [...new Set(data.map(row => row.Category))].sort(); 
    for (const category of categories) {
        if (category) {
            const option = document.createElement('option');
            option.value = category;
            option.textContent = category;
            filterElement.appendChild(option);
        }
    }
}


/**
 * 3. Fungsi saat filter berubah (DIMODIFIKASI)
 */
function filterDataAndRedraw() {
    const selectedRegion = document.getElementById('regionFilter').value;
    const selectedSegment = document.getElementById('segmentFilter').value;
    const selectedYear = document.getElementById('yearFilter').value;
    const selectedCategory = document.getElementById('categoryFilter').value;

    let tempData = originalData;

    if (selectedRegion !== "All") {
        tempData = tempData.filter(row => row.Region === selectedRegion);
    }
    if (selectedSegment !== "All") {
        tempData = tempData.filter(row => row.Segment === selectedSegment);
    }
    if (selectedYear !== "All") {
        tempData = tempData.filter(row => {
            if (row["Order Date"]) {
                return row["Order Date"].split('/')[2] == selectedYear;
            }
            return false;
        });
    }
    if (selectedCategory !== "All") {
        tempData = tempData.filter(row => row.Category === selectedCategory);
    }
    
    filteredData = tempData;
    
    console.log(`Memfilter: R=${selectedRegion}, S=${selectedSegment}, Y=${selectedYear}, C=${selectedCategory}. Baris: ${filteredData.length}`);
    
    updateDashboard(filteredData);
}

/**
 * 4. Fungsi MASTER untuk menggambar ulang semua grafik
 */
function updateDashboard(data) {
    if (barChartInstance) barChartInstance.destroy();
    if (lineChartInstance) lineChartInstance.destroy();
    if (pieChartInstance) pieChartInstance.destroy();
    if (subCategoryChartInstance) subCategoryChartInstance.destroy();

    createBarChart(data);
    createLineChart(data);
    createPieChart(data);
    createSubCategoryChart(data);
}

// ==============================================================
// FUNGSI-FUNGSI GRAFIK DENGAN PALET WARNA BARU
// ==============================================================

/**
 * PALET WARNA KONSISTEN UNTUK GRAFIK
 * (Mencoba meniru warna di gambar contoh)
 */
const chartColorPalette = [
    'rgba(220, 53, 69, 0.7)',  // Merah (dc3545)
    'rgba(0, 123, 255, 0.7)',  // Biru (007bff)
    'rgba(255, 193, 7, 0.7)',   // Kuning/Oranye (ffc107)
    'rgba(40, 167, 69, 0.7)',  // Hijau (28a745)
    'rgba(111, 66, 193, 0.7)', // Ungu (6f42c1)
    'rgba(23, 162, 184, 0.7)', // Teal (17a2b8)
    'rgba(108, 117, 125, 0.7)' // Abu-abu (6c757d)
];

const chartBorderPalette = [
    'rgba(220, 53, 69, 1)',
    'rgba(0, 123, 255, 1)',
    'rgba(255, 193, 7, 1)',
    'rgba(40, 167, 69, 1)',
    'rgba(111, 66, 193, 1)',
    'rgba(23, 162, 184, 1)',
    'rgba(108, 117, 125, 1)'
];


/**
 * VISUALISASI 1: GRAFIK BATANG (Sales per Category)
 */
function createBarChart(data) {
    const salesByCategory = {}; 
    for (const row of data) {
        if (row.Category && row.Sales) {
            if (!salesByCategory[row.Category]) { salesByCategory[row.Category] = 0; }
            salesByCategory[row.Category] += row.Sales;
        }
    }
    const labels = Object.keys(salesByCategory);
    const chartData = Object.values(salesByCategory);
    const ctx = document.getElementById('barChart').getContext('2d');
    
    barChartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Total Penjualan',
                data: chartData,
                // MENGGUNAKAN PALET WARNA BARU UNTUK KATEGORI
                backgroundColor: labels.map((_, i) => chartColorPalette[i % chartColorPalette.length]),
                borderColor: labels.map((_, i) => chartBorderPalette[i % chartBorderPalette.length]),
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            scales: { y: { beginAtZero: true, ticks: { callback: value => '$' + value.toLocaleString() }}},
            plugins: {
                legend: { display: false },
                tooltip: { callbacks: { label: context => `${context.dataset.label || ''}: $${context.parsed.y.toLocaleString()}` }}
            }
        }
    });
}

/**
 * VISUALISASI 4: GRAFIK BATANG HORIZONTAL (Sales per Sub-Category)
 */
function createSubCategoryChart(data) {
    const salesBySubCategory = {};
    for (const row of data) {
        if (row["Sub-Category"] && row.Sales) {
            const subCat = row["Sub-Category"];
            if (!salesBySubCategory[subCat]) { salesBySubCategory[subCat] = 0; }
            salesBySubCategory[subCat] += row.Sales;
        }
    }
    const sortedData = Object.entries(salesBySubCategory).sort(([, a], [, b]) => b - a);
    const labels = sortedData.map(item => item[0]);
    const chartData = sortedData.map(item => item[1]);
    const ctx = document.getElementById('subCategoryChart').getContext('2d');
    
    subCategoryChartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Total Penjualan',
                data: chartData,
                // MENGGUNAKAN SATU WARNA KONSISTEN (misal biru)
                backgroundColor: 'rgba(0, 123, 255, 0.7)',
                borderColor: 'rgba(0, 123, 255, 1)',
                borderWidth: 1
            }]
        },
        options: {
            indexAxis: 'y',
            responsive: true,
            scales: {
                x: { beginAtZero: true, ticks: { callback: value => '$' + value.toLocaleString() }}
            },
            plugins: {
                legend: { display: false },
                tooltip: {
                    callbacks: {
                        label: context => `${context.dataset.label || ''}: $${context.parsed.x.toLocaleString()}`
                    }
                }
            }
        }
    });
}


/**
 * VISUALISASI 2: GRAFIK GARIS (Sales per Bulan)
 */
function createLineChart(data) {
    const salesByMonth = {};
    for (const row of data) {
        if (row["Order Date"] && row.Sales) {
            const parts = row["Order Date"].split('/');
            const month = parseInt(parts[1]);
            const year = parseInt(parts[2]);
            const yearMonth = `${year}-${month.toString().padStart(2, '0')}`;
            if (!salesByMonth[yearMonth]) { salesByMonth[yearMonth] = 0; }
            salesByMonth[yearMonth] += row.Sales;
        }
    }
    const sortedKeys = Object.keys(salesByMonth).sort();
    const labels = sortedKeys;
    const chartData = sortedKeys.map(key => salesByMonth[key]);
    const ctx = document.getElementById('lineChart').getContext('2d');
    lineChartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Total Penjualan',
                data: chartData,
                fill: false,
                // MENGGUNAKAN WARNA GARIS YANG KONSISTEN (misal teal)
                borderColor: 'rgba(23, 162, 184, 1)',
                tension: 0.3, // Sedikit lebih melengkung
                pointBackgroundColor: 'rgba(23, 162, 184, 1)',
                pointBorderColor: '#fff',
                pointHoverBackgroundColor: '#fff',
                pointHoverBorderColor: 'rgba(23, 162, 184, 1)'
            }]
        },
        options: {
            responsive: true,
            scales: { y: { beginAtZero: true, ticks: { callback: value => '$' + value.toLocaleString() }}},
            plugins: {
                tooltip: { callbacks: { label: context => `${context.dataset.label || ''}: $${context.parsed.y.toLocaleString()}` }}
            }
        }
    });
}

/**
 * VISUALISASI 3: GRAFIK PIE (Sales per Segment)
 */
function createPieChart(data) {
    const salesBySegment = {};
    for (const row of data) {
        if (row.Segment && row.Sales) {
            if (!salesBySegment[row.Segment]) { salesBySegment[row.Segment] = 0; }
            salesBySegment[row.Segment] += row.Sales;
        }
    }
    const labels = Object.keys(salesBySegment);
    const chartData = Object.values(salesBySegment);
    const ctx = document.getElementById('pieChart').getContext('2d');
    pieChartInstance = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: labels,
            datasets: [{
                label: 'Total Penjualan',
                data: chartData,
                // MENGGUNAKAN PALET WARNA BARU UNTUK SEGMEN
                backgroundColor: labels.map((_, i) => chartColorPalette[i % chartColorPalette.length]),
                borderColor: labels.map((_, i) => chartBorderPalette[i % chartBorderPalette.length]),
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { position: 'top' },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            let label = context.label || '';
                            if (label) { label += ': '; }
                            const rawValue = context.raw;
                            const total = context.chart.data.datasets[0].data.reduce((a, b) => a + b, 0);
                            const percentage = ((rawValue / total) * 100).toFixed(2);
                            return `${label} $${rawValue.toLocaleString()} (${percentage}%)`;
                        }
                    }
                }
            }
        }
    });
}