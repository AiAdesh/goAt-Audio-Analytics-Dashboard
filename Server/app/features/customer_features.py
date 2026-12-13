
import pandas as pd

# goAt Audio - Customer Feature Engineering

# Load datasets
customers = pd.read_csv("data/raw/customers.csv")
orders = pd.read_csv("data/raw/orders.csv")

# Calculate customer purchase features
order_features = orders.groupby("customer_id").agg(
    total_orders=("order_id", "count"),
    total_revenue=("total_amount", "sum"),
    average_order_value=("total_amount", "mean"),
    total_quantity=("quantity", "sum")
).reset_index()

# Merge features with customer data
customer_features = customers.merge(
    order_features,
    on="customer_id",
    how="left"
)

# Handle customers with no orders
customer_features = customer_features.fillna(0)

# Save processed dataset
customer_features.to_csv(
    "data/processed/customer_features.csv",
    index=False
)

print("goAt Audio customer features generated successfully!")
print(customer_features.head())
print("Dataset shape:", customer_features.shape)
