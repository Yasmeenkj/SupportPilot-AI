
from backend.rag.vector_store import add_knowledge


knowledge_entries = [
    {
        "id": "account_access_001",
        "content": """
        Category: Account Access

        If a customer cannot log in to their account,
        even with the correct password, advise them to
        click the Forgot Password link on the login page.

        They can follow the password reset instructions
        to regain access to their account.

        If the issue continues after attempting a password
        reset, the customer should contact the support team
        for further assistance.
        """
    },
    {
        "id": "order_tracking_001",
        "content": """
        Category: Order Tracking

        Customers can track their orders using the tracking
        ID provided in their order confirmation email.

        If the customer cannot find the tracking ID,
        ask them to check their confirmation email inbox.

        If the tracking information is still unavailable,
        they should contact the support team for assistance.
        """
    },
    {
        "id": "payment_issue_001",
        "content": """
        Category: Payment Issues

        If a customer's payment fails during checkout,
        advise them to verify that their payment details
        are correct and functioning properly.

        If the payment continues to fail, the customer
        should contact the support team for further help.

        Do not promise a refund or claim that a payment
        has been processed without confirmation.
        """
    },
    {
        "id": "refund_request_001",
        "content": """
        Category: Refund Requests

        Customers requesting a refund should contact
        the support team for assistance.

        The support team can review the customer's request
        and provide information about refund eligibility
        and the next steps.

        Do not invent refund policies, eligibility rules,
        processing times, or guarantee a refund.
        """
    }
]


def seed_knowledge():

    print("\nAdding support knowledge to ChromaDB...\n")

    for entry in knowledge_entries:

        add_knowledge(
            text=entry["content"],
            knowledge_id=entry["id"]
        )

        print(f"Added successfully: {entry['id']}")

    print("\nAll knowledge-base entries added successfully!")


if __name__ == "__main__":
    seed_knowledge()
