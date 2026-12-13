
import numpy as np
import pandas as pd

# Generate 6000 customers
np.random.seed(42)

customers = pd.DataFrame({
    "customer_id": range(1, 6001),
    "age": np.random.randint(18, 65, 6000),
    "city": np.random.choice(
        ["Delhi", "Mumbai", "Bangalore", "Pune", "Hyderabad"],
        6000
    ),
    "total_spent": np.random.randint(500, 50000, 6000),
    "orders_count": np.random.randint(1, 20, 6000)
})

# Save dataset
customers.to_csv(
    "data/raw/customers.csv",
    index=False
)

print("Customer dataset generated successfully!")
print(customers.head())
print("Total customers:", len(customers))

import numpy as np
import pandas as pd

# Generate 6000 customers
np.random.seed(42)

customers = pd.DataFrame({
    "customer_id": range(1, 6001),
    "age": np.random.randint(18, 65, 6000),
    "city": np.random.choice(
        ["Delhi", "Mumbai", "Bangalore", "Pune", "Hyderabad"],
        6000
    ),
    "total_spent": np.random.randint(500, 50000, 6000),
    "orders_count": np.random.randint(1, 20, 6000)
})

# Save dataset
customers.to_csv(
    "data/raw/customers.csv",
    index=False
)

print("Customer dataset generated successfully!")
print(customers.head())
print("Total customers:", len(customers))
