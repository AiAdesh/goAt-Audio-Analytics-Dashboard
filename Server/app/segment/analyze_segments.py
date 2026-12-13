
import pandas as pd

# goAt Audio - Customer Segment Analysis

# Load segmented customer data
customers = pd.read_csv(
    "data/processed/segmented_customers.csv"
)

# Analyze each segment
analysis = customers.groupby("segment").agg(
    total_customers=("customer_id", "count"),
    average_age=("age", "mean"),
    average_spending=("total_spent", "mean"),
    average_orders=("total_orders", "mean"),
    average_order_value=("average_order_value", "mean"),
    average_quantity=("total_quantity", "mean")
).round(2)

print("goAt Audio - Customer Segment Analysis")
print(analysis)

# Save analysis
analysis.to_csv(
    "data/processed/segment_analysis.csv"
)

print("\nSegment analysis saved successfully!")
