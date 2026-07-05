// app.js
document.addEventListener('DOMContentLoaded', () => {
    // 1. App State & Instances
    const data = window.CustomerData; // From data.js (200 records)
    const kmeans = new window.KMeans();
    const dashboardCharts = new window.DashboardCharts();
    let currentClusteredData = [];

    // Colors matching CSS/Charts
    const clusterColors = ['#14b8a6', '#a855f7', '#f97316', '#f43f5e', '#eab308', '#3b82f6'];
    const clusterBgs = [
        'rgba(20, 184, 166, 0.1)',
        'rgba(168, 85, 247, 0.1)',
        'rgba(249, 115, 22, 0.1)',
        'rgba(244, 63, 94, 0.1)',
        'rgba(234, 179, 8, 0.1)',
        'rgba(59, 130, 246, 0.1)'
    ];

    // 2. DOM Elements
    const kSlider = document.getElementById('k-slider');
    const kValueDisplay = document.getElementById('k-value');
    const runBtn = document.getElementById('run-btn');
    
    // KPIs
    const kpiTotal = document.getElementById('kpi-total');
    const kpiSegments = document.getElementById('kpi-segments');
    const kpiSpend = document.getElementById('kpi-spend');
    const kpiTopSegment = document.getElementById('kpi-top-segment');
    
    // Details
    const segmentCardsContainer = document.getElementById('segment-cards-container');
    const segmentFilter = document.getElementById('segment-filter');
    const tableBody = document.getElementById('table-body');

    // 3. Setup Initial State
    kpiTotal.textContent = data.length;
    renderTable(data, false);

    // 4. Event Listeners
    kSlider.addEventListener('input', (e) => {
        kValueDisplay.textContent = e.target.value;
    });

    runBtn.addEventListener('click', runSegmentation);

    segmentFilter.addEventListener('change', (e) => {
        const filterVal = e.target.value;
        if (filterVal === 'all') {
            renderTable(currentClusteredData, true);
        } else {
            const filtered = currentClusteredData.filter(d => d.cluster === parseInt(filterVal));
            renderTable(filtered, true);
        }
    });

    // 5. Main Segmentation Pipeline
    function runSegmentation() {
        // UI Feedback
        runBtn.innerHTML = `
            <span class="btn-text">Processing...</span>
            <svg class="btn-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="animation: spin 1s linear infinite;"><path d="M21 12a9 9 0 1 1-6.219-8.56"></path></svg>
        `;
        
        // Add spin animation dynamically if not in CSS
        if (!document.getElementById('spin-style')) {
            const style = document.createElement('style');
            style.id = 'spin-style';
            style.textContent = `@keyframes spin { 100% { transform: rotate(360deg); } }`;
            document.head.appendChild(style);
        }

        // Run algorithm via setTimeout to allow UI to update to "Processing" state
        setTimeout(() => {
            const k = parseInt(kSlider.value);
            kmeans.k = k;
            
            // Features to cluster on
            const features = ['income', 'spendingScore', 'purchaseFrequency', 'recency'];
            
            // Execute Clustering
            const result = kmeans.cluster(data, features);
            currentClusteredData = result.clusteredData;
            
            // Update UI
            updateDashboard(result.clusters, k);
            
            // Reset Button
            runBtn.innerHTML = `
                <span class="btn-text">Update Clusters</span>
                <svg class="btn-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path><path d="M3 3v5h5"></path></svg>
            `;
            
        }, 100);
    }

    // 6. Update Dashboard with Results
    function updateDashboard(clusters, k) {
        // a. Update KPIs
        kpiSegments.textContent = k;
        
        let avgSpendAll = currentClusteredData.reduce((sum, d) => sum + d.spendingScore, 0) / currentClusteredData.length;
        kpiSpend.textContent = Math.round(avgSpendAll);
        
        let maxSize = 0;
        clusters.forEach(c => { if(c.length > maxSize) maxSize = c.length; });
        kpiTopSegment.textContent = `${maxSize} users`;

        // b. Render Charts
        dashboardCharts.renderCharts(currentClusteredData, clusters, k);

        // c. Render Segment Summary Cards
        segmentCardsContainer.innerHTML = '';
        clusters.forEach((cluster, i) => {
            if(cluster.length === 0) return;
            
            const avgInc = Math.round(cluster.reduce((s, d) => s + d.income, 0) / cluster.length);
            const avgSpd = Math.round(cluster.reduce((s, d) => s + d.spendingScore, 0) / cluster.length);
            
            const card = document.createElement('div');
            card.className = 'segment-card';
            card.style.setProperty('--cluster-color', clusterColors[i]);
            
            card.innerHTML = `
                <div class="segment-card-header">
                    <span class="segment-name" style="color: ${clusterColors[i]}">Segment ${i + 1}</span>
                    <span class="segment-count">${cluster.length} customers</span>
                </div>
                <div class="segment-stats">
                    <span>Inc: $${avgInc}k</span>
                    <span>Spd: ${avgSpd}/100</span>
                </div>
            `;
            segmentCardsContainer.appendChild(card);
        });

        // d. Update Filter Dropdown
        segmentFilter.disabled = false;
        segmentFilter.innerHTML = '<option value="all">All Segments</option>';
        for (let i = 0; i < k; i++) {
            segmentFilter.innerHTML += `<option value="${i}">Segment ${i + 1}</option>`;
        }

        // e. Render Table Data
        renderTable(currentClusteredData, true);
    }

    // 7. Render Data Table
    function renderTable(displayData, isClustered) {
        tableBody.innerHTML = '';
        
        // Only show first 50 rows to keep DOM light
        const renderLimit = Math.min(displayData.length, 50);
        
        for (let i = 0; i < renderLimit; i++) {
            const row = displayData[i];
            const tr = document.createElement('tr');
            
            let segmentHtml = '<span style="color: #9ca3af;">-</span>';
            if (isClustered && row.cluster !== undefined) {
                const c = row.cluster;
                segmentHtml = `
                    <span class="segment-badge" style="--badge-bg: ${clusterBgs[c]}; --badge-color: ${clusterColors[c]}">
                        Segment ${c + 1}
                    </span>
                `;
            }

            tr.innerHTML = `
                <td>${row.id}</td>
                <td>$${row.income}k</td>
                <td>${row.spendingScore}</td>
                <td>${segmentHtml}</td>
            `;
            tableBody.appendChild(tr);
        }

        if (displayData.length > renderLimit) {
            const tr = document.createElement('tr');
            tr.innerHTML = `<td colspan="4" style="text-align: center; color: var(--text-muted); font-size: 0.75rem;">Showing 50 of ${displayData.length} records</td>`;
            tableBody.appendChild(tr);
        }
    }
});
