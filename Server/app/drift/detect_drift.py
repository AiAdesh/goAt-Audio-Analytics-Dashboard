
import pandas as pd

# goAt Audio - Customer Data Drift Detection

# Load customer data
customers = pd.read_csv(
    "data/processed/segmented_customers.csv"
)

# Compare customer spending across two groups
customers["spending_group"] = pd.cut(
    customers["total_spent"],
    bins=2,
    labels=["Low Spending", "High Spending"]
)

# Analyze spending distribution
drift_analysis = customers.groupby(
    "spending_group",
    observed=False
).agg(
    customer_count=("customer_id", "count"),
    average_spending=("total_spent", "mean")
).round(2)

print("goAt Audio - Drift Analysis")
print(drift_analysis)

# Save results
drift_analysis.to_csv(
    "data/processed/drift_analysis.csv"
)

print("\nDrift analysis saved successfully!")
