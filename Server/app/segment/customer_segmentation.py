
import pandas as pd
from sklearn.preprocessing import StandardScaler
from sklearn.cluster import KMeans

# goAt Audio - Customer Segmentation

# Load customer features
customers = pd.read_csv(
    "data/processed/customer_features.csv"
)

# Select features for clustering
features = [
    "age",
    "total_spent",
    "total_orders",
    "average_order_value",
    "total_quantity"
]

X = customers[features]

# Standardize features
scaler = StandardScaler()
X_scaled = scaler.fit_transform(X)

# Apply K-Means clustering
kmeans = KMeans(
    n_clusters=4,
    random_state=42,
    n_init=10
)

customers["segment"] = kmeans.fit_predict(X_scaled)

# Save segmented customers
customers.to_csv(
    "data/processed/segmented_customers.csv",
    index=False
)

print("goAt Audio customer segmentation completed!")
print("\nCustomer segment distribution:")
print(customers["segment"].value_counts().sort_index())

print("\nSample segmented customers:")
print(customers.head())
