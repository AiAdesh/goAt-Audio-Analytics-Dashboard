
import numpy as np
import pandas as pd

# goAt Audio - Synthetic Support Tickets

np.random.seed(42)

customers = pd.read_csv("data/raw/customers.csv")

issue_types = [
    "Delivery Issue",
    "Product Defect",
    "Refund Request",
    "Battery Issue",
    "Sound Quality"
]

ticket_messages = {
    "Delivery Issue": [
        "My order has not arrived yet.",
        "Delivery is taking too long.",
        "My package arrived damaged."
    ],
    "Product Defect": [
        "My headphones stopped working.",
        "The product is defective.",
        "My earbuds are not connecting."
    ],
    "Refund Request": [
        "I want to request a refund.",
        "Please process my refund.",
        "I am not satisfied with the product."
    ],
    "Battery Issue": [
        "Battery drains very quickly.",
        "The battery does not last long.",
        "My device is not charging properly."
    ],
    "Sound Quality": [
        "Sound quality is disappointing.",
        "Audio is distorted.",
        "The sound is not clear."
    ]
}

n_tickets = 5000

selected_issues = np.random.choice(issue_types, n_tickets)

tickets = pd.DataFrame({
    "ticket_id": range(1, n_tickets + 1),
    "customer_id": np.random.choice(
        customers["customer_id"], n_tickets
    ),
    "issue_type": selected_issues,
    "message": [
        np.random.choice(ticket_messages[issue])
        for issue in selected_issues
    ],
    "status": np.random.choice(
        ["Open", "In Progress", "Resolved"],
        n_tickets,
        p=[0.15, 0.25, 0.60]
    ),
    "resolution_hours": np.random.randint(1, 73, n_tickets),
    "created_at": np.random.choice(
        pd.date_range("2025-01-01", "2026-12-01"),
        n_tickets
    )
})

tickets.to_csv("data/raw/tickets.csv", index=False)

print("goAt Audio support tickets generated successfully!")
print(tickets.head())
print("Total tickets:", len(tickets))
