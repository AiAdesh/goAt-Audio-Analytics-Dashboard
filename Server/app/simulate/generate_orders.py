
import numpy as np
import pandas as pd

np.random.seed(42)

# Load existing customers
customers = pd.read_csv("data/raw/customers.csv")

# Product catalogue
products = {
    "product_id": ["P101", "P102", "P103", "P104", "P105"],
    "product_name": [
        "Wireless Headphones",
        "Bluetooth Earbuds",
        "Smart Speaker",
        "Gaming Headset",
        "Portable Speaker"
    ],
    "unit_price": [2999, 1499, 3999, 2499, 1999]
}

products = pd.DataFrame(products)

# Generate 16000 orders
n_orders = 16000

product_indices = np.random.randint(0, len(products), n_orders)
selected_products = products.iloc[product_indices].reset_index(drop=True)

orders = pd.DataFrame({
    "order_id": range(1, n_orders + 1),
    "customer_id": np.random.choice(
        customers["customer_id"], n_orders
    ),
    "product_id": selected_products["product_id"],
    "product_name": selected_products["product_name"],
    "order_date": pd.to_datetime(
        np.random.choice(
            pd.date_range("2025-01-01", "2026-12-01"),
            n_orders
        )
    ),
    "quantity": np.random.randint(1, 4, n_orders),
    "unit_price": selected_products["unit_price"]
})

orders["total_amount"] = (
    orders["quantity"] * orders["unit_price"]
)

# Save dataset
orders.to_csv("data/raw/orders.csv", index=False)

print("Orders dataset generated successfully!")
print(orders.head())
print("Total orders:", len(orders))
