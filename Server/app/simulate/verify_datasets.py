
import pandas as pd

# goAt Audio - Dataset Verification

datasets = {
    "Customers": "data/raw/customers.csv",
    "Orders": "data/raw/orders.csv",
    "Reviews": "data/raw/reviews.csv",
    "Support Tickets": "data/raw/tickets.csv"
}

for name, path in datasets.items():
    df = pd.read_csv(path)

    print("\n" + "=" * 40)
    print(name)
    print("=" * 40)

    print("Dataset shape:", df.shape)
    print("\nFirst 5 records:")
    print(df.head())

    print("\nMissing values:")
    print(df.isnull().sum())

print("\nAll goAt Audio datasets verified!")
