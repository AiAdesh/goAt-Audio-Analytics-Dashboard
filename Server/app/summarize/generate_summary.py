
import pandas as pd

# goAt Audio - Customer Insights Summary

# Load analysis datasets
segments = pd.read_csv(
    "data/processed/segment_analysis.csv"
)

drift = pd.read_csv(
    "data/processed/drift_analysis.csv"
)

print("=" * 50)
print("goAt Audio - CUSTOMER INSIGHTS REPORT")
print("=" * 50)

print("\nCUSTOMER SEGMENT ANALYSIS")
print(segments.to_string(index=False))

print("\nSPENDING DISTRIBUTION")
print(drift.to_string(index=False))

# Save combined summary
with open(
    "data/processed/customer_insights_report.txt",
    "w",
    encoding="utf-8"
) as file:
    file.write("goAt Audio - CUSTOMER INSIGHTS REPORT\n\n")
    file.write("CUSTOMER SEGMENT ANALYSIS\n")
    file.write(segments.to_string(index=False))
    file.write("\n\nSPENDING DISTRIBUTION\n")
    file.write(drift.to_string(index=False))

print("\nCustomer insights report generated successfully!")
