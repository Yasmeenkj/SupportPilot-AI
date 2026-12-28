
from typing import Literal

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import sessionmaker
from sqlalchemy import func

from backend.database.connection import engine
from backend.database.models import Customer, Ticket, Conversation, Message
from backend.services.ticket_classifier import classify_ticket
from backend.services.reply_generator import generate_reply

router = APIRouter(prefix="/tickets", tags=["Support Tickets"])

SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)


class TicketCreate(BaseModel):
    customer_name: str
    customer_email: str
    subject: str
    description: str
    priority: str = "medium"


class TicketStatusUpdate(BaseModel):
    status: Literal["open", "pending", "resolved"]


@router.post("/")
def create_ticket(data: TicketCreate):
    db = SessionLocal()

    try:
        classification = classify_ticket(
            data.subject,
            data.description
        )

        customer = db.query(Customer).filter(
            Customer.email == data.customer_email
        ).first()

        if not customer:
            customer = Customer(
                name=data.customer_name,
                email=data.customer_email
            )
            db.add(customer)
            db.flush()
        else:
            customer.name = data.customer_name

        ticket = Ticket(
            subject=data.subject,
            description=data.description,
            priority=classification["priority"],
            category=classification["category"],
            sentiment=classification["sentiment"],
            customer_id=customer.id
        )

        db.add(ticket)
        db.commit()
        db.refresh(ticket)

        return {
            "message": "Support ticket created successfully!",
            "ticket_id": ticket.id,
            "customer_id": customer.id,
            "category": ticket.category,
            "priority": ticket.priority,
            "sentiment": ticket.sentiment,
            "status": ticket.status
        }

    except Exception as error:
        db.rollback()
        print("Ticket creation error:", error)

        raise HTTPException(
            status_code=500,
            detail="Unable to create ticket"
        )

    finally:
        db.close()


@router.get("/")
def get_tickets():
    db = SessionLocal()

    try:
        tickets = db.query(Ticket).all()

        return [
            {
                "id": ticket.id,
                "subject": ticket.subject,
                "description": ticket.description,
                "status": ticket.status,
                "priority": ticket.priority,
                "category": ticket.category,
                "sentiment": ticket.sentiment,
                "customer_id": ticket.customer_id,
                "customer_name": (
                    ticket.customer.name if ticket.customer else "Customer"
                ),
                "customer_email": (
                    ticket.customer.email if ticket.customer else ""
                )
            }
            for ticket in tickets
        ]

    finally:
        db.close()


@router.post("/{ticket_id}/generate-reply")
def generate_ticket_reply(ticket_id: int):
    db = SessionLocal()

    try:
        ticket = db.query(Ticket).filter(
            Ticket.id == ticket_id
        ).first()

        if not ticket:
            raise HTTPException(
                status_code=404,
                detail="Ticket not found"
            )

        conversation = db.query(Conversation).filter(
            Conversation.ticket_id == ticket.id
        ).first()

        if not conversation:
            conversation = Conversation(
                ticket_id=ticket.id
            )
            db.add(conversation)
            db.flush()

        existing_customer_message = db.query(Message).filter(
            Message.conversation_id == conversation.id,
            Message.sender == "customer",
            Message.content == ticket.description
        ).first()

        if not existing_customer_message:
            customer_message = Message(
                conversation_id=conversation.id,
                sender="customer",
                content=ticket.description
            )
            db.add(customer_message)
            db.flush()

        existing_ai_reply = db.query(Message).filter(
            Message.conversation_id == conversation.id,
            Message.sender == "ai"
        ).order_by(Message.created_at.desc()).first()

        if existing_ai_reply:
            return {
                "ticket_id": ticket.id,
                "conversation_id": conversation.id,
                "generated_reply": existing_ai_reply.content,
                "status": "existing_reply_returned"
            }

        customer_name = (
            ticket.customer.name
            if ticket.customer and ticket.customer.name
            else "Customer"
        )

        reply = generate_reply(
            subject=ticket.subject,
            description=ticket.description,
            category=ticket.category or "Other",
            priority=ticket.priority or "medium",
            customer_name=customer_name
        )

        if not reply:
            raise HTTPException(
                status_code=500,
                detail="AI returned an empty response"
            )

        ai_message = Message(
            conversation_id=conversation.id,
            sender="ai",
            content=reply
        )

        db.add(ai_message)
        db.commit()

        return {
            "ticket_id": ticket.id,
            "conversation_id": conversation.id,
            "generated_reply": reply,
            "status": "reply_saved"
        }

    except HTTPException:
        db.rollback()
        raise

    except Exception as error:
        db.rollback()
        print("Reply generation error:", error)

        raise HTTPException(
            status_code=500,
            detail="Unable to generate and save customer reply"
        )

    finally:
        db.close()


@router.get("/{ticket_id}/conversation")
def get_ticket_conversation(ticket_id: int):
    db = SessionLocal()

    try:
        ticket = db.query(Ticket).filter(
            Ticket.id == ticket_id
        ).first()

        if not ticket:
            raise HTTPException(
                status_code=404,
                detail="Ticket not found"
            )

        conversation = db.query(Conversation).filter(
            Conversation.ticket_id == ticket_id
        ).first()

        if not conversation:
            return {
                "ticket_id": ticket_id,
                "messages": []
            }

        messages = db.query(Message).filter(
            Message.conversation_id == conversation.id
        ).order_by(Message.created_at).all()

        return {
            "ticket_id": ticket_id,
            "conversation_id": conversation.id,
            "messages": [
                {
                    "sender": message.sender,
                    "content": message.content,
                    "created_at": message.created_at
                }
                for message in messages
            ]
        }

    finally:
        db.close()



@router.get("/analytics/overview")
def get_ticket_analytics():
    db = SessionLocal()

    try:
        total_tickets = db.query(Ticket).count()

        status_results = db.query(
            Ticket.status,
            func.count(Ticket.id)
        ).group_by(Ticket.status).all()

        status_distribution = {
            str(status or "Unknown"): count
            for status, count in status_results
        }

        category_results = db.query(
            Ticket.category,
            func.count(Ticket.id)
        ).group_by(Ticket.category).all()

        category_distribution = {
            str(category or "Unclassified"): count
            for category, count in category_results
        }

        priority_results = db.query(
            Ticket.priority,
            func.count(Ticket.id)
        ).group_by(Ticket.priority).all()

        priority_distribution = {
            str(priority or "Unknown"): count
            for priority, count in priority_results
        }

        sentiment_results = db.query(
            Ticket.sentiment,
            func.count(Ticket.id)
        ).group_by(Ticket.sentiment).all()

        sentiment_distribution = {
            str(sentiment or "Unknown"): count
            for sentiment, count in sentiment_results
        }

        ai_replies = db.query(Message).filter(
            Message.sender == "ai"
        ).count()

        return {
            "total_tickets": total_tickets,
            "status_distribution": status_distribution,
            "category_distribution": category_distribution,
            "priority_distribution": priority_distribution,
            "sentiment_distribution": sentiment_distribution,
            "ai_generated_replies": ai_replies
        }

    except Exception as error:
        print("Analytics error:", error)

        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve ticket analytics"
        )

    finally:
        db.close()


@router.patch("/{ticket_id}/status")
def update_ticket_status(
    ticket_id: int,
    data: TicketStatusUpdate
):
    db = SessionLocal()

    try:
        ticket = db.query(Ticket).filter(
            Ticket.id == ticket_id
        ).first()

        if not ticket:
            raise HTTPException(
                status_code=404,
                detail="Ticket not found"
            )

        ticket.status = data.status

        db.commit()
        db.refresh(ticket)

        return {
            "message": "Ticket status updated successfully!",
            "ticket_id": ticket.id,
            "status": ticket.status
        }

    except HTTPException:
        db.rollback()
        raise

    except Exception as error:
        db.rollback()
        print("Status update error:", error)

        raise HTTPException(
            status_code=500,
            detail="Unable to update ticket status"
        )

    finally:
        db.close()
