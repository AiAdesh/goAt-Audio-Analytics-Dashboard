
import pandas as pd

# Load customer dataset
customers = pd.read_csv("data/raw/customers.csv")

# Display dataset information
print("Dataset shape:", customers.shape)

print("\nFirst 5 customers:")
print(customers.head())

print("\nColumn information:")
print(customers.info())

print("\nMissing values:")
print(customers.isnull().sum())

print("\nStatistical summary:")
print(customers.describe())
