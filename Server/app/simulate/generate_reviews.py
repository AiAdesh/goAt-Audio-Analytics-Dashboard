
import numpy as np
import pandas as pd

# goAt Audio - Synthetic Customer Reviews

np.random.seed(42)

# Load existing datasets
customers = pd.read_csv("data/raw/customers.csv")
orders = pd.read_csv("data/raw/orders.csv")

positive_reviews = [
    "Excellent sound quality and great experience.",
    "Amazing product. Worth the money.",
    "Very good quality and fast delivery.",
    "I love this product. Highly recommended.",
    "Battery life and sound quality are excellent."
]

neutral_reviews = [
    "The product is okay for the price.",
    "Average quality. Nothing special.",
    "Product works as expected.",
    "Decent product but could be better."
]

negative_reviews = [
    "Poor sound quality. Not satisfied.",
    "Battery life is disappointing.",
    "Product stopped working after a few days.",
    "Delivery was late and packaging was damaged.",
    "Not worth the money. Very disappointed."
]

# Generate 8000 reviews
n_reviews = 8000

selected_orders = orders.sample(
    n=n_reviews,
    replace=True,
    random_state=42
).reset_index(drop=True)

ratings = np.random.choice(
    [1, 2, 3, 4, 5],
    n_reviews,
    p=[0.08, 0.12, 0.20, 0.30, 0.30]
)

review_texts = []

for rating in ratings:
    if rating >= 4:
        review_texts.append(np.random.choice(positive_reviews))
    elif rating == 3:
        review_texts.append(np.random.choice(neutral_reviews))
    else:
        review_texts.append(np.random.choice(negative_reviews))

reviews = pd.DataFrame({
    "review_id": range(1, n_reviews + 1),
    "customer_id": selected_orders["customer_id"],
    "order_id": selected_orders["order_id"],
    "product_id": selected_orders["product_id"],
    "rating": ratings,
    "review_text": review_texts
})

reviews.to_csv("data/raw/reviews.csv", index=False)

print("goAt Audio reviews generated successfully!")
print(reviews.head())
print("Total reviews:", len(reviews))
