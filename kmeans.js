// kmeans.js
class KMeans {
    constructor(k = 4, maxIterations = 100) {
        this.k = k;
        this.maxIterations = maxIterations;
        this.centroids = [];
        this.clusters = []; // Array of arrays of data indices
    }

    // Helper to calculate Euclidean distance
    distance(pointA, pointB) {
        let sum = 0;
        for (let key in pointA) {
            sum += Math.pow(pointA[key] - pointB[key], 2);
        }
        return Math.sqrt(sum);
    }

    // Normalize data (Min-Max scaling) to ensure fair weighting of features
    normalize(data, features) {
        const normalized = [];
        const minMax = {};

        // Find min and max for each feature
        features.forEach(feat => {
            minMax[feat] = {
                min: Math.min(...data.map(d => d[feat])),
                max: Math.max(...data.map(d => d[feat]))
            };
        });

        // Normalize
        data.forEach(item => {
            const normItem = {};
            features.forEach(feat => {
                const range = minMax[feat].max - minMax[feat].min;
                // Avoid division by zero
                normItem[feat] = range === 0 ? 0 : (item[feat] - minMax[feat].min) / range;
            });
            normalized.push(normItem);
        });

        return { normalized, minMax };
    }

    // Un-normalize a centroid back to original scale
    denormalizeCentroid(normCentroid, minMax, features) {
        const denormCentroid = {};
        features.forEach(feat => {
            denormCentroid[feat] = normCentroid[feat] * (minMax[feat].max - minMax[feat].min) + minMax[feat].min;
        });
        return denormCentroid;
    }

    cluster(data, features) {
        if (data.length === 0 || features.length === 0) return { clusters: [], centroids: [] };

        const { normalized, minMax } = this.normalize(data, features);

        // Initialize centroids randomly from the dataset
        this.centroids = [];
        const usedIndices = new Set();
        while (this.centroids.length < this.k) {
            const index = Math.floor(Math.random() * normalized.length);
            if (!usedIndices.has(index)) {
                usedIndices.add(index);
                this.centroids.push({ ...normalized[index] });
            }
        }

        let iterations = 0;
        let centroidsChanged = true;

        while (centroidsChanged && iterations < this.maxIterations) {
            // Assign points to closest centroid
            this.clusters = Array.from({ length: this.k }, () => []);
            
            normalized.forEach((point, i) => {
                let minDistance = Infinity;
                let closestCentroidIndex = 0;

                this.centroids.forEach((centroid, j) => {
                    const dist = this.distance(point, centroid);
                    if (dist < minDistance) {
                        minDistance = dist;
                        closestCentroidIndex = j;
                    }
                });

                this.clusters[closestCentroidIndex].push(i);
            });

            // Recalculate centroids
            centroidsChanged = false;
            for (let i = 0; i < this.k; i++) {
                const clusterIndices = this.clusters[i];
                if (clusterIndices.length === 0) continue;

                const newCentroid = {};
                features.forEach(feat => {
                    const sum = clusterIndices.reduce((acc, idx) => acc + normalized[idx][feat], 0);
                    newCentroid[feat] = sum / clusterIndices.length;
                });

                // Check for convergence
                let dist = this.distance(this.centroids[i], newCentroid);
                if (dist > 0.0001) {
                    centroidsChanged = true;
                }

                this.centroids[i] = newCentroid;
            }

            iterations++;
        }

        // Prepare return format
        const denormCentroids = this.centroids.map(c => this.denormalizeCentroid(c, minMax, features));
        
        // Add cluster assignment to original data copy
        const resultData = data.map((item, i) => {
            let assignedCluster = -1;
            for(let c = 0; c < this.k; c++){
                if(this.clusters[c].includes(i)){
                    assignedCluster = c;
                    break;
                }
            }
            return { ...item, cluster: assignedCluster };
        });

        // Group final results
        const finalClusters = Array.from({length: this.k}, () => []);
        resultData.forEach(item => {
            if(item.cluster !== -1) {
                finalClusters[item.cluster].push(item);
            }
        });

        return {
            clusteredData: resultData,
            clusters: finalClusters,
            centroids: denormCentroids,
            iterations
        };
    }
}

window.KMeans = KMeans;
