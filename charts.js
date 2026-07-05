// charts.js
class DashboardCharts {
    constructor() {
        this.charts = {};
        
        // Match CSS variables for colors
        this.colors = [
            '#14b8a6', // Teal
            '#a855f7', // Purple
            '#f97316', // Orange
            '#f43f5e', // Rose
            '#eab308', // Yellow
            '#3b82f6'  // Blue
        ];
        
        // Common chart options for dark theme
        this.commonOptions = {
            responsive: true,
            maintainAspectRatio: false,
            color: '#9ca3af', // Text color
            plugins: {
                legend: {
                    labels: { color: '#f3f4f6' }
                }
            }
        };
    }

    destroyCharts() {
        Object.values(this.charts).forEach(chart => {
            if (chart) chart.destroy();
        });
        this.charts = {};
    }

    renderCharts(clusteredData, clusters, k) {
        this.destroyCharts();
        
        this.renderScatterChart(clusteredData, k);
        this.renderBarChart(clusters, k);
        this.renderRadarChart(clusters, k);
        this.renderDoughnutChart(clusters, k);
    }

    // 1. Scatter Plot (Income vs Spending Score)
    renderScatterChart(data, k) {
        const ctx = document.getElementById('scatterChart').getContext('2d');
        
        const datasets = [];
        for (let i = 0; i < k; i++) {
            const clusterPoints = data.filter(d => d.cluster === i);
            datasets.push({
                label: `Segment ${i + 1}`,
                data: clusterPoints.map(d => ({ x: d.income, y: d.spendingScore })),
                backgroundColor: this.colors[i],
                borderColor: this.colors[i],
                borderWidth: 1,
                pointRadius: 4,
                pointHoverRadius: 6
            });
        }

        this.charts.scatter = new Chart(ctx, {
            type: 'scatter',
            data: { datasets },
            options: {
                ...this.commonOptions,
                scales: {
                    x: {
                        title: { display: true, text: 'Income ($k)', color: '#9ca3af' },
                        grid: { color: 'rgba(255, 255, 255, 0.1)' }
                    },
                    y: {
                        title: { display: true, text: 'Spending Score (1-100)', color: '#9ca3af' },
                        grid: { color: 'rgba(255, 255, 255, 0.1)' },
                        min: 0,
                        max: 100
                    }
                }
            }
        });
    }

    // 2. Bar Chart (Average Metrics per Segment)
    renderBarChart(clusters, k) {
        const ctx = document.getElementById('barChart').getContext('2d');
        
        const avgIncome = [];
        const avgSpend = [];
        const labels = [];

        for (let i = 0; i < k; i++) {
            labels.push(`Seg ${i + 1}`);
            if (clusters[i].length === 0) {
                avgIncome.push(0);
                avgSpend.push(0);
                continue;
            }
            
            const sumIncome = clusters[i].reduce((sum, d) => sum + d.income, 0);
            const sumSpend = clusters[i].reduce((sum, d) => sum + d.spendingScore, 0);
            
            avgIncome.push(sumIncome / clusters[i].length);
            avgSpend.push(sumSpend / clusters[i].length);
        }

        this.charts.bar = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [
                    {
                        label: 'Avg Income ($k)',
                        data: avgIncome,
                        backgroundColor: 'rgba(255, 255, 255, 0.5)',
                        borderRadius: 4
                    },
                    {
                        label: 'Avg Spend Score',
                        data: avgSpend,
                        backgroundColor: this.colors.slice(0, k),
                        borderRadius: 4
                    }
                ]
            },
            options: {
                ...this.commonOptions,
                scales: {
                    x: { grid: { display: false } },
                    y: { grid: { color: 'rgba(255, 255, 255, 0.1)' } }
                }
            }
        });
    }

    // 3. Radar Chart (Segment Profile Characteristics)
    renderRadarChart(clusters, k) {
        const ctx = document.getElementById('radarChart').getContext('2d');
        
        const datasets = [];
        for (let i = 0; i < k; i++) {
            if (clusters[i].length === 0) continue;
            
            const cluster = clusters[i];
            
            // Calculate normalized averages for radar
            const avgIncome = cluster.reduce((sum, d) => sum + d.income, 0) / cluster.length;
            const avgSpend = cluster.reduce((sum, d) => sum + d.spendingScore, 0) / cluster.length;
            const avgFreq = cluster.reduce((sum, d) => sum + d.purchaseFrequency, 0) / cluster.length;
            
            // Invert recency so higher is better (more recent)
            const avgRecencyRaw = cluster.reduce((sum, d) => sum + d.recency, 0) / cluster.length;
            const avgRecencyScore = Math.max(0, 100 - (avgRecencyRaw / 365 * 100)); 
            
            // Normalize roughly to 0-100 scale for visual comparison
            const normIncome = Math.min(100, (avgIncome / 150) * 100);
            const normFreq = Math.min(100, (avgFreq / 50) * 100);

            datasets.push({
                label: `Seg ${i + 1}`,
                data: [normIncome, avgSpend, normFreq, avgRecencyScore],
                backgroundColor: this.hexToRgbA(this.colors[i], 0.2),
                borderColor: this.colors[i],
                pointBackgroundColor: this.colors[i],
                borderWidth: 2
            });
        }

        this.charts.radar = new Chart(ctx, {
            type: 'radar',
            data: {
                labels: ['Income Level', 'Spending Habit', 'Purchase Freq.', 'Recency (Higher=Better)'],
                datasets: datasets
            },
            options: {
                ...this.commonOptions,
                scales: {
                    r: {
                        angleLines: { color: 'rgba(255, 255, 255, 0.1)' },
                        grid: { color: 'rgba(255, 255, 255, 0.1)' },
                        pointLabels: { color: '#f3f4f6', font: { size: 11 } },
                        ticks: { display: false, min: 0, max: 100 }
                    }
                }
            }
        });
    }

    // 4. Doughnut Chart (Segment Distribution)
    renderDoughnutChart(clusters, k) {
        const ctx = document.getElementById('doughnutChart').getContext('2d');
        
        const sizes = clusters.map(c => c.length);
        const labels = sizes.map((size, i) => `Segment ${i + 1} (${size})`);

        this.charts.doughnut = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: labels,
                datasets: [{
                    data: sizes,
                    backgroundColor: this.colors.slice(0, k),
                    borderWidth: 0,
                    hoverOffset: 4
                }]
            },
            options: {
                ...this.commonOptions,
                cutout: '70%',
                plugins: {
                    legend: { position: 'right' }
                }
            }
        });
    }

    // Helper for hex to rgba
    hexToRgbA(hex, alpha){
        let c;
        if(/^#([A-Fa-f0-9]{3}){1,2}$/.test(hex)){
            c= hex.substring(1).split('');
            if(c.length== 3){
                c= [c[0], c[0], c[1], c[1], c[2], c[2]];
            }
            c= '0x'+c.join('');
            return 'rgba('+[(c>>16)&255, (c>>8)&255, c&255].join(',')+','+alpha+')';
        }
        throw new Error('Bad Hex');
    }
}

window.DashboardCharts = DashboardCharts;
