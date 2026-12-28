
const API_URL = "http://127.0.0.1:8000";

let tickets = [];
let savedKnowledge = [];
let activeTicketFilter = "all";

// -------------------- INITIALIZATION --------------------

document.addEventListener("DOMContentLoaded", () => {
    if (window.lucide) lucide.createIcons();

    loadDashboard();

    document.querySelectorAll(".nav-item[data-page]").forEach(item => {
        item.addEventListener("click", event => {
            event.preventDefault();
            navigateTo(item.dataset.page);
        });
    });

    const createBtn = document.getElementById("createTicketBtn");

    if (createBtn) {
        createBtn.addEventListener("click", () => {
            navigateTo("tickets");
            showTicketForm();
        });
    }

    const viewAllBtn = document.getElementById("viewAllTickets");

    if (viewAllBtn) {
        viewAllBtn.addEventListener("click", () => {
            activeTicketFilter = "all";
            navigateTo("tickets");
        });
    }

    const assistantBtn = document.getElementById("openAssistant");

    if (assistantBtn) {
        assistantBtn.addEventListener("click", () => {
            navigateTo("assistant");
        });
    }

    setupDashboardCardNavigation();
});

// -------------------- DASHBOARD CARD NAVIGATION --------------------

function setupDashboardCardNavigation() {
    const cards = [
        { id: "totalTickets", filter: "all" },
        { id: "openTickets", filter: "open" },
        { id: "highPriority", filter: "high" },
        { id: "resolvedTickets", filter: "resolved" }
    ];

    cards.forEach(item => {
        const countElement = document.getElementById(item.id);

        if (!countElement) return;

        const cardElement =
            countElement.closest(
                ".stat-card, .dashboard-stat-card, .overview-card, .stat-item"
            ) ||
            countElement.parentElement?.parentElement?.parentElement ||
            countElement.parentElement?.parentElement;

        if (!cardElement) return;

        cardElement.style.cursor = "pointer";
        cardElement.title = "Click to view tickets";

        cardElement.addEventListener("click", event => {
            if (event.target.closest("button, a, input, select")) return;

            activeTicketFilter = item.filter;
            navigateTo("tickets");
        });
    });
}

// -------------------- API HELPER --------------------

async function apiRequest(endpoint, options = {}) {
    const response = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...(options.headers || {})
        }
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(
            data.detail || data.message || "Something went wrong."
        );
    }

    return data;
}

// -------------------- NAVIGATION --------------------

function navigateTo(page) {
    const dashboard = document.getElementById("dashboardPage");
    const otherPage = document.getElementById("otherPage");

    if (!dashboard || !otherPage) return;

    document.querySelectorAll(".nav-item[data-page]").forEach(item => {
        item.classList.toggle("active", item.dataset.page === page);
    });

    const breadcrumbTitle = document.querySelector(".breadcrumb strong");

    const pageNames = {
        dashboard: "Dashboard",
        tickets: "Tickets",
        assistant: "AI Assistant",
        conversations: "Conversations",
        knowledge: "Knowledge Base",
        analytics: "Analytics",
        settings: "Settings"
    };

    if (breadcrumbTitle) {
        breadcrumbTitle.textContent = pageNames[page] || "Dashboard";
    }

    if (page === "dashboard") {
        dashboard.classList.remove("hidden");
        otherPage.classList.add("hidden");

        dashboard.style.display = "block";
        otherPage.style.display = "none";

        loadDashboard();

        if (window.lucide) lucide.createIcons();
        return;
    }

    dashboard.classList.add("hidden");
    otherPage.classList.remove("hidden");

    dashboard.style.display = "none";
    otherPage.style.display = "block";

    renderPage(page);

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

    if (window.lucide) lucide.createIcons();
}

// -------------------- PAGE ROUTER --------------------

function renderPage(page) {
    switch (page) {
        case "tickets":
            displayTicketsPage();
            break;

        case "conversations":
            displayConversationsPage();
            break;

        case "knowledge":
            displayKnowledgePage();
            break;

        case "assistant":
            displayAssistantPage();
            break;

        case "analytics":
            displayAnalyticsPage();
            break;

        case "settings":
            displaySettingsPage();
            break;

        default:
            navigateTo("dashboard");
            return;
    }

    if (window.lucide) lucide.createIcons();
}

// -------------------- DASHBOARD --------------------

async function loadDashboard() {
    try {
        tickets = await apiRequest("/tickets/");

        if (!Array.isArray(tickets)) {
            tickets = [];
        }

        updateStatistics();
        displayRecentTickets();

        const count = document.getElementById("ticketNavCount");

        if (count) {
            count.textContent = tickets.length;
        }

    } catch (error) {
        console.error("Dashboard error:", error);

        const table = document.getElementById("recentTickets");

        if (table) {
            table.innerHTML = `
                <tr>
                    <td colspan="4" class="empty-state">
                        Unable to load tickets. Please check your backend.
                    </td>
                </tr>
            `;
        }
    }
}

// -------------------- DASHBOARD STATISTICS --------------------

function updateStatistics() {
    const total = tickets.length;

    const open = tickets.filter(ticket =>
        String(ticket.status || "").toLowerCase() === "open"
    ).length;

    const resolved = tickets.filter(ticket =>
        String(ticket.status || "").toLowerCase() === "resolved"
    ).length;

    const highPriority = tickets.filter(ticket =>
        String(ticket.priority || "").toLowerCase() === "high"
    ).length;

    const totalElement = document.getElementById("totalTickets");
    const openElement = document.getElementById("openTickets");
    const resolvedElement = document.getElementById("resolvedTickets");
    const priorityElement = document.getElementById("highPriority");

    if (totalElement) totalElement.textContent = total;
    if (openElement) openElement.textContent = open;
    if (resolvedElement) resolvedElement.textContent = resolved;
    if (priorityElement) priorityElement.textContent = highPriority;
}

// -------------------- RECENT TICKETS --------------------

function displayRecentTickets() {
    const table = document.getElementById("recentTickets");

    if (!table) return;

    const recent = [...tickets].reverse().slice(0, 5);

    if (!recent.length) {
        table.innerHTML = `
            <tr>
                <td colspan="4" class="empty-state">
                    No tickets available yet.
                </td>
            </tr>
        `;
        return;
    }

    table.innerHTML = recent.map(ticket => `
        <tr>
            <td>#${escapeHTML(ticket.id)}</td>
            <td>${escapeHTML(ticket.category || ticket.subject || "General")}</td>
            <td><span class="status-badge">${escapeHTML(ticket.priority || "Normal")}</span></td>
            <td><span class="status-badge">${escapeHTML(ticket.status || "Open")}</span></td>
        </tr>
    `).join("");
}

// -------------------- TICKETS PAGE --------------------

async function displayTicketsPage() {
    const container = document.getElementById("otherPageContent");

    if (!container) return;

    container.innerHTML = `
        <div class="page-header">
            <div>
                <h2>Ticket Management</h2>
                <p>Manage and track all customer support tickets.</p>
            </div>
            <button class="primary-btn" onclick="showTicketForm()">+ Create Ticket</button>
        </div>

        <div id="ticketFormContainer"></div>

        <div class="content-card">
            <div class="section-header">
                <h3>All Tickets</h3>

                <div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap;">
                    <select id="ticketFilter" onchange="applyTicketFilters()">
                        <option value="all">All Tickets</option>
                        <option value="open">Open Tickets</option>
                        <option value="high">High Priority</option>
                        <option value="resolved">Resolved Tickets</option>
                    </select>

                    <input type="text" id="ticketSearch"
                        placeholder="Search tickets..."
                        oninput="applyTicketFilters()">
                </div>
            </div>

            <div class="table-wrapper">
                <table>
                    <thead>
                        <tr>
                            <th>Ticket ID</th>
                            <th>Subject</th>
                            <th>Customer</th>
                            <th>Status</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody id="ticketsTable">
                        <tr><td colspan="5">Loading tickets...</td></tr>
                    </tbody>
                </table>
            </div>
        </div>
    `;

    const filter = document.getElementById("ticketFilter");

    if (filter) filter.value = activeTicketFilter;

    await refreshTicketsTable();
}

// -------------------- REFRESH TICKETS --------------------

async function refreshTicketsTable() {
    const table = document.getElementById("ticketsTable");

    if (!table) return;

    try {
        tickets = await apiRequest("/tickets/");

        if (!Array.isArray(tickets)) tickets = [];

        updateStatistics();
        displayRecentTickets();

        const count = document.getElementById("ticketNavCount");

        if (count) count.textContent = tickets.length;

        applyTicketFilters();

    } catch (error) {
        table.innerHTML = `
            <tr><td colspan="5">${escapeHTML(error.message)}</td></tr>
        `;
    }
}

// -------------------- RENDER TICKETS --------------------

function renderTickets(ticketList) {
    const table = document.getElementById("ticketsTable");

    if (!table) return;

    if (!ticketList.length) {
        table.innerHTML = `<tr><td colspan="5">No tickets found.</td></tr>`;
        return;
    }

    table.innerHTML = ticketList.map(ticket => `
        <tr>
            <td>#${escapeHTML(ticket.id)}</td>
            <td>${escapeHTML(ticket.subject || ticket.title || "No subject")}</td>
            <td>${escapeHTML(ticket.customer_name || ticket.customer || "Customer")}</td>
            <td><span class="status-badge">${escapeHTML(ticket.status || "Open")}</span></td>
            <td>
                <button class="action-btn" onclick="openTicket(${Number(ticket.id)})">
                    View Details
                </button>
            </td>
        </tr>
    `).join("");
}

// -------------------- FILTER TICKETS --------------------

function applyTicketFilters() {
    const searchInput = document.getElementById("ticketSearch");
    const filterInput = document.getElementById("ticketFilter");

    const search = searchInput ? searchInput.value.toLowerCase().trim() : "";
    const filter = filterInput ? filterInput.value : activeTicketFilter;

    activeTicketFilter = filter;

    const filtered = tickets.filter(ticket => {
        const searchable = [
            ticket.id,
            ticket.subject,
            ticket.title,
            ticket.customer_name,
            ticket.customer,
            ticket.status,
            ticket.category,
            ticket.priority,
            ticket.sentiment
        ].join(" ").toLowerCase();

        const matchesSearch = searchable.includes(search);

        const status = String(ticket.status || "").toLowerCase();
        const priority = String(ticket.priority || "").toLowerCase();

        let matchesFilter = true;

        if (filter === "open") matchesFilter = status === "open";
        else if (filter === "high") matchesFilter = priority === "high";
        else if (filter === "resolved") matchesFilter = status === "resolved";

        return matchesSearch && matchesFilter;
    });

    renderTickets(filtered);
}

function filterTickets(searchValue) {
    applyTicketFilters();
}

// -------------------- CREATE TICKET FORM --------------------

function showTicketForm() {
    const container = document.getElementById("ticketFormContainer");

    if (!container) return;

    container.innerHTML = `
        <div class="content-card">
            <h3>Create New Ticket</h3>

            <form onsubmit="createTicket(event)">
                <div class="form-group">
                    <label>Customer Name</label>
                    <input type="text" id="customerName" placeholder="Enter customer name" required>
                </div>

                <div class="form-group">
                    <label>Customer Email</label>
                    <input type="email" id="customerEmail" placeholder="Enter customer email" required>
                </div>

                <div class="form-group">
                    <label>Subject</label>
                    <input type="text" id="ticketSubject" placeholder="Enter ticket subject" required>
                </div>

                <div class="form-group">
                    <label>Message</label>
                    <textarea id="ticketMessage" placeholder="Describe the customer's issue" rows="4" required></textarea>
                </div>

                <div class="form-actions">
                    <button type="submit" class="primary-btn">Create Ticket</button>
                    <button type="button" class="secondary-btn" onclick="closeTicketForm()">Cancel</button>
                </div>

                <p id="ticketFormMessage"></p>
            </form>
        </div>
    `;

    container.scrollIntoView({ behavior: "smooth" });
}

function closeTicketForm() {
    const container = document.getElementById("ticketFormContainer");

    if (container) container.innerHTML = "";
}

// -------------------- CREATE TICKET API --------------------

async function createTicket(event) {
    event.preventDefault();

    const customerName = document.getElementById("customerName").value.trim();
    const customerEmail = document.getElementById("customerEmail").value.trim();
    const subject = document.getElementById("ticketSubject").value.trim();
    const message = document.getElementById("ticketMessage").value.trim();

    const messageElement = document.getElementById("ticketFormMessage");
    const button = event.target.querySelector('button[type="submit"]');

    if (!customerName || !customerEmail || !subject || !message) {
        messageElement.textContent = "Please fill in all fields.";
        return;
    }

    if (button) {
        button.disabled = true;
        button.textContent = "Creating...";
    }

    try {
        await apiRequest("/tickets/", {
            method: "POST",
            body: JSON.stringify({
                customer_name: customerName,
                customer_email: customerEmail,
                subject,
                description: message
            })
        });

        alert("Ticket created successfully!");

        activeTicketFilter = "all";

        closeTicketForm();
        await refreshTicketsTable();

    } catch (error) {
        messageElement.textContent = error.message;

    } finally {
        if (button) {
            button.disabled = false;
            button.textContent = "Create Ticket";
        }
    }
}

// -------------------- INDIVIDUAL TICKET --------------------

async function openTicket(ticketId) {
    const container = document.getElementById("otherPageContent");

    if (!container) return;

    const ticket = tickets.find(item => Number(item.id) === Number(ticketId));

    if (!ticket) {
        container.innerHTML = `
            <p class="error-message">Ticket not found.</p>
            <button class="secondary-btn" onclick="displayTicketsPage()">Back to Tickets</button>
        `;
        return;
    }

    const currentStatus = String(ticket.status || "open").toLowerCase();

    container.innerHTML = `
        <button class="secondary-btn" onclick="displayTicketsPage()">← Back to Tickets</button>

        <div class="content-card ticket-details-card">
            <div class="ticket-heading">
                <h2>Ticket #${escapeHTML(ticketId)}</h2>
                <h3>${escapeHTML(ticket.subject || ticket.title || "Ticket Details")}</h3>
                <p>${escapeHTML(ticket.description || "")}</p>
            </div>

            <div class="ticket-classification-grid">
                <div class="ticket-info-card">
                    <span class="ticket-info-label">Category</span>
                    <p>${escapeHTML(ticket.category || "Not available")}</p>
                </div>

                <div class="ticket-info-card">
                    <span class="ticket-info-label">Priority</span>
                    <p>${escapeHTML(ticket.priority || "Not available")}</p>
                </div>

                <div class="ticket-info-card">
                    <span class="ticket-info-label">Sentiment</span>
                    <p>${escapeHTML(ticket.sentiment || "Not available")}</p>
                </div>
            </div>

            <div class="ticket-meta-row">
                <div class="ticket-info-card ticket-customer-card">
                    <span class="ticket-info-label">Customer</span>
                    <p>${escapeHTML(ticket.customer_name || ticket.customer || "Customer")}</p>
                </div>

                <div class="ticket-status-management">
                    <label for="ticketStatusSelect">Ticket Status</label>

                    <select id="ticketStatusSelect" class="status-select"
                        onchange="updateTicketStatus(${Number(ticketId)}, this.value)">
                        <option value="open" ${currentStatus === "open" ? "selected" : ""}>Open</option>
                        <option value="pending" ${currentStatus === "pending" ? "selected" : ""}>Pending</option>
                        <option value="resolved" ${currentStatus === "resolved" ? "selected" : ""}>Resolved</option>
                    </select>

                    <p id="statusUpdateMessage"></p>
                </div>
            </div>

            <div class="ai-reply-section">
                <div class="ai-reply-heading">
                    <div>
                        <h3>AI Generated Reply</h3>
                        <p>Generate an intelligent response for this customer ticket.</p>
                    </div>
                </div>

                <button class="primary-btn" id="generateReplyBtn"
                    onclick="generateAIReply(${Number(ticketId)})">
                    Generate AI Reply
                </button>

                <div id="aiReplyResult"></div>
            </div>
        </div>

        <div class="content-card conversation-history-card">
            <h3>Conversation History</h3>
            <div id="conversationHistory">Loading conversation...</div>
        </div>
    `;

    await loadConversation(ticketId);

    if (window.lucide) lucide.createIcons();
}

// -------------------- UPDATE TICKET STATUS --------------------

async function updateTicketStatus(ticketId, newStatus) {
    const message = document.getElementById("statusUpdateMessage");
    const select = document.getElementById("ticketStatusSelect");

    if (!select) return;

    select.disabled = true;

    if (message) {
        message.textContent = "Updating ticket status...";
        message.style.color = "#777";
    }

    try {
        const data = await apiRequest(`/tickets/${ticketId}/status`, {
            method: "PATCH",
            body: JSON.stringify({ status: newStatus })
        });

        const ticket = tickets.find(item => Number(item.id) === Number(ticketId));

        if (ticket) ticket.status = data.status || newStatus;

        updateStatistics();
        displayRecentTickets();

        if (message) {
            message.textContent = "Status updated successfully!";
            message.style.color = "#16a36a";
        }

    } catch (error) {
        if (message) {
            message.textContent = error.message;
            message.style.color = "#dc3545";
        }

        const ticket = tickets.find(item => Number(item.id) === Number(ticketId));

        if (ticket) select.value = String(ticket.status || "open").toLowerCase();

    } finally {
        select.disabled = false;
    }
}

// -------------------- AI REPLY GENERATION --------------------

async function generateAIReply(ticketId) {
    const button = document.getElementById("generateReplyBtn");
    const result = document.getElementById("aiReplyResult");

    if (!result) return;

    if (button) {
        button.disabled = true;
        button.textContent = "Generating...";
    }

    result.innerHTML = `
        <div class="ai-loading-state">
            <div class="ai-loader"></div>
            <h4>Generating your response</h4>
            <p>Please wait while AI prepares a helpful reply.</p>
        </div>
    `;

    try {
        const data = await apiRequest(`/tickets/${ticketId}/generate-reply`, {
            method: "POST"
        });

        const reply = data.reply || data.generated_reply || data.response || data.message || "No reply was returned.";

        result.innerHTML = `
            <div class="ai-reply-card">
                <p>${escapeHTML(reply)}</p>
                <button class="secondary-btn" id="copyReplyBtn">Copy Reply</button>
            </div>
        `;

        const copyButton = document.getElementById("copyReplyBtn");

        if (copyButton) {
            copyButton.addEventListener("click", () => copyText(reply));
        }

        await loadConversation(ticketId);

    } catch (error) {
        result.innerHTML = `
            <p class="error-message">${escapeHTML(error.message)}</p>
        `;

    } finally {
        if (button) {
            button.disabled = false;
            button.textContent = "Generate AI Reply";
        }
    }
}

// -------------------- CONVERSATION HISTORY --------------------

async function loadConversation(ticketId) {
    const container = document.getElementById("conversationHistory");

    if (!container) return;

    try {
        const data = await apiRequest(`/tickets/${ticketId}/conversation`);

        const messages = Array.isArray(data) ? data : data.messages || [];

        if (!messages.length) {
            container.innerHTML = `<p>No conversation history available.</p>`;
            return;
        }

        container.innerHTML = messages.map(message => `
            <div class="conversation-message">
                <strong>${escapeHTML(message.sender || message.role || "Message")}</strong>
                <p>${escapeHTML(message.content || message.message || "")}</p>
                <small>${escapeHTML(message.created_at || "")}</small>
            </div>
        `).join("");

    } catch (error) {
        container.innerHTML = `<p>${escapeHTML(error.message)}</p>`;
    }
}

// -------------------- CONVERSATIONS PAGE --------------------

async function displayConversationsPage() {
    const container = document.getElementById("otherPageContent");

    if (!container) return;

    container.innerHTML = `
        <div class="page-header">
            <div>
                <h2>Conversations</h2>
                <p>View customer and AI support conversation histories.</p>
            </div>
        </div>

        <div id="conversationsContainer" class="content-card">
            Loading conversations...
        </div>
    `;

    const list = document.getElementById("conversationsContainer");

    try {
        tickets = await apiRequest("/tickets/");

        if (!Array.isArray(tickets)) tickets = [];

        const conversations = await Promise.all(
            tickets.map(async ticket => {
                try {
                    const data = await apiRequest(`/tickets/${ticket.id}/conversation`);
                    const messages = Array.isArray(data) ? data : data.messages || [];
                    return { ticket, messages };
                } catch {
                    return { ticket, messages: [] };
                }
            })
        );

        const available = conversations.filter(item => item.messages.length > 0);

        if (!available.length) {
            list.innerHTML = `<p>No conversations available yet.</p>`;
            return;
        }

        list.innerHTML = available.map(item => `
            <div class="conversation-card">
                <div>
                    <h3>Ticket #${escapeHTML(item.ticket.id)}</h3>
                    <p>${escapeHTML(item.ticket.subject || "Customer conversation")}</p>
                    <small>${item.messages.length} messages</small>
                </div>

                <button class="action-btn" onclick="openTicket(${Number(item.ticket.id)})">
                    View Conversation
                </button>
            </div>
        `).join("");

    } catch (error) {
        list.innerHTML = `<p>${escapeHTML(error.message)}</p>`;
    }
}

// -------------------- KNOWLEDGE BASE PAGE --------------------

async function displayKnowledgePage() {
    const container = document.getElementById("otherPageContent");

    if (!container) return;

    container.innerHTML = `
        <div class="page-header">
            <div>
                <h2>Knowledge Base</h2>
                <p>Manage your AI assistant's knowledge and FAQs.</p>
            </div>
        </div>

        <div class="content-card">
            <h3>Add Knowledge</h3>
            <p>Add information that your AI assistant can use to answer customers.</p>

            <form onsubmit="addKnowledge(event)">
                <div class="form-group">
                    <label>Knowledge ID</label>
                    <input type="text" id="knowledgeId"
                        placeholder="Example: faq_password_001" required>
                </div>

                <div class="form-group">
                    <label>Knowledge Content</label>
                    <textarea id="knowledgeContent" rows="5"
                        placeholder="Enter FAQ, company information, policies, or support instructions..."
                        required></textarea>
                </div>

                <button type="submit" class="primary-btn" id="addKnowledgeBtn">
                    Add to Knowledge Base
                </button>

                <p id="knowledgeMessage"></p>
            </form>
        </div>

        <div class="content-card">
            <h3>Search Knowledge</h3>
            <p>Search information stored in your AI knowledge base.</p>

            <div class="search-container">
                <input type="text" id="knowledgeSearch"
                    placeholder="Ask something or enter a search query...">

                <button class="primary-btn" onclick="searchKnowledge()">Search</button>
            </div>

            <div id="knowledgeSearchResults"></div>
        </div>

        <div class="content-card">
            <div class="section-header">
                <h3>Saved Knowledge Entries</h3>
                <button class="secondary-btn" onclick="loadKnowledgeEntries()">
                    ↻ Refresh
                </button>
            </div>

            <p id="knowledgeCount">Loading saved entries...</p>

            <div id="recentKnowledge">
                <p>Loading knowledge entries...</p>
            </div>
        </div>
    `;

    await loadKnowledgeEntries();
}

// -------------------- LOAD KNOWLEDGE ENTRIES --------------------

async function loadKnowledgeEntries() {
    const container = document.getElementById("recentKnowledge");
    const countElement = document.getElementById("knowledgeCount");

    if (!container) return;

    container.innerHTML = `<p>Loading saved knowledge...</p>`;

    try {
        const data = await apiRequest("/knowledge/");

        savedKnowledge = (data.knowledge || []).map(item => ({
            id: item.knowledge_id,
            content: item.content
        }));

        displayRecentKnowledge();

        if (countElement) {
            countElement.textContent =
                `${savedKnowledge.length} saved knowledge entries`;
        }

    } catch (error) {
        container.innerHTML = `
            <p class="error-message">
                Unable to load knowledge: ${escapeHTML(error.message)}
            </p>
        `;

        if (countElement) {
            countElement.textContent = "Unable to load entries.";
        }
    }
}

// -------------------- ADD KNOWLEDGE WITH VALIDATION --------------------

async function addKnowledge(event) {
    event.preventDefault();

    const idInput = document.getElementById("knowledgeId");
    const contentInput = document.getElementById("knowledgeContent");
    const message = document.getElementById("knowledgeMessage");
    const button = document.getElementById("addKnowledgeBtn");

    const knowledgeId = idInput.value.trim();
    const content = contentInput.value.trim();

    message.textContent = "";
    message.style.color = "#dc3545";

    if (!knowledgeId || !content) {
        message.textContent = "Please fill in both fields.";
        return;
    }

    if (knowledgeId.length < 3 || knowledgeId.length > 100) {
        message.textContent =
            "Knowledge ID must be between 3 and 100 characters.";
        return;
    }

    if (content.length < 10) {
        message.textContent =
            "Knowledge content must contain at least 10 characters.";
        return;
    }

    if (content.length > 10000) {
        message.textContent =
            "Knowledge content cannot exceed 10,000 characters.";
        return;
    }

    const duplicate = savedKnowledge.some(
        item => item.id.toLowerCase() === knowledgeId.toLowerCase()
    );

    if (duplicate) {
        message.textContent =
            "This Knowledge ID already exists. Please use another ID.";
        return;
    }

    button.disabled = true;
    button.textContent = "Adding...";

    try {
        const data = await apiRequest("/knowledge/", {
            method: "POST",
            body: JSON.stringify({
                knowledge_id: knowledgeId,
                content: content
            })
        });

        message.style.color = "#16a36a";
        message.textContent =
            data.message || "Knowledge added successfully!";

        idInput.value = "";
        contentInput.value = "";

        await loadKnowledgeEntries();

    } catch (error) {
        message.style.color = "#dc3545";
        message.textContent = error.message;

    } finally {
        button.disabled = false;
        button.textContent = "Add to Knowledge Base";
    }
}

// -------------------- DISPLAY RECENT KNOWLEDGE --------------------

function displayRecentKnowledge() {
    const container = document.getElementById("recentKnowledge");

    if (!container) return;

    if (!savedKnowledge.length) {
        container.innerHTML = `
            <p>No knowledge entries found. Add your first entry above.</p>
        `;
        return;
    }

    container.innerHTML = savedKnowledge.map(item => `
        <div class="knowledge-item">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:15px;">
                <h4>${escapeHTML(item.id)}</h4>

                <button
                    class="secondary-btn"
                    onclick="deleteKnowledge('${escapeHTML(item.id)}')"
                    style="color:#dc3545;"
                >
                    Delete
                </button>
            </div>

            <p>${escapeHTML(item.content)}</p>
        </div>
    `).join("");
}

// -------------------- DELETE KNOWLEDGE --------------------

async function deleteKnowledge(knowledgeId) {
    const confirmed = confirm(
        `Are you sure you want to delete "${knowledgeId}"?`
    );

    if (!confirmed) return;

    try {
        const data = await apiRequest(
            `/knowledge/${encodeURIComponent(knowledgeId)}`,
            { method: "DELETE" }
        );

        alert(data.message || "Knowledge deleted successfully!");

        await loadKnowledgeEntries();

    } catch (error) {
        alert(`Unable to delete knowledge: ${error.message}`);
    }
}

// -------------------- SEARCH KNOWLEDGE --------------------

async function searchKnowledge() {
    const query = document.getElementById("knowledgeSearch").value.trim();
    const resultsContainer = document.getElementById("knowledgeSearchResults");

    if (!query) {
        resultsContainer.innerHTML = `<p>Please enter something to search.</p>`;
        return;
    }

    resultsContainer.innerHTML = `<p>Searching knowledge base...</p>`;

    try {
        const data = await apiRequest("/knowledge/search", {
            method: "POST",
            body: JSON.stringify({ query })
        });

        const results = data.results || [];

        if (!results.length) {
            resultsContainer.innerHTML = `
                <div class="knowledge-result"><p>No matching knowledge found.</p></div>
            `;
            return;
        }

        resultsContainer.innerHTML = `
            <div class="knowledge-results">
                <h4>Search Results</h4>

                ${results.map((item, index) => {
                    const content = typeof item === "string"
                        ? item
                        : item.content || item.text || JSON.stringify(item);

                    return `
                        <div class="knowledge-result">
                            <strong>Result ${index + 1}</strong>
                            <p>${escapeHTML(content)}</p>
                        </div>
                    `;
                }).join("")}
            </div>
        `;

    } catch (error) {
        resultsContainer.innerHTML = `
            <p class="error-message">${escapeHTML(error.message)}</p>
        `;
    }
}

// -------------------- AI ASSISTANT PAGE --------------------

function displayAssistantPage() {
    const container = document.getElementById("otherPageContent");

    if (!container) return;

    container.innerHTML = `
        <div class="page-header">
            <div>
                <h2>AI Assistant</h2>
                <p>Generate intelligent responses for customer support tickets.</p>
            </div>
        </div>

        <div class="content-card">
            <h3>AI-Powered Support</h3>

            <p>
                SupportPilot AI uses artificial intelligence and your knowledge
                base to help generate customer support replies.
            </p>

            <button class="primary-btn" onclick="navigateTo('tickets')">View Tickets</button>
            <button class="secondary-btn" onclick="navigateTo('knowledge')">Manage Knowledge</button>
        </div>
    `;
}

// -------------------- ANALYTICS PAGE --------------------

async function displayAnalyticsPage() {
    const container = document.getElementById("otherPageContent");

    if (!container) return;

    container.innerHTML = `
        <div class="page-header">
            <div>
                <h2>Analytics Overview</h2>
                <p>Monitor your customer support performance and AI activity.</p>
            </div>
        </div>

        <div class="analytics-loading">Loading analytics data...</div>
    `;

    try {
        const data = await apiRequest("/tickets/analytics/overview");

        const total = data.total_tickets || 0;
        const statuses = data.status_distribution || {};
        const categories = data.category_distribution || {};
        const priorities = data.priority_distribution || {};
        const sentiments = data.sentiment_distribution || {};
        const aiReplies = data.ai_generated_replies || 0;

        const getCount = (items, name) => {
            const key = Object.keys(items).find(
                item => item.toLowerCase() === name.toLowerCase()
            );

            return key ? Number(items[key]) : 0;
        };

        const open = getCount(statuses, "open");
        const pending = getCount(statuses, "pending");
        const resolved = getCount(statuses, "resolved");

        const positive = getCount(sentiments, "positive");
        const neutral = getCount(sentiments, "neutral");
        const negative = getCount(sentiments, "negative");

        function createBars(items, type) {
            const entries = Object.entries(items);

            if (!entries.length) {
                return `<p class="analytics-empty">No data available yet.</p>`;
            }

            const maximum = Math.max(...entries.map(item => Number(item[1])), 1);

            return entries.map(([name, count]) => {
                const percentage = Math.round((Number(count) / maximum) * 100);

                return `
                    <div class="analytics-bar-item">
                        <div class="analytics-bar-label">
                            <span>${escapeHTML(name)}</span>
                            <strong>${count}</strong>
                        </div>

                        <div class="analytics-bar-track">
                            <div class="analytics-bar-fill ${type}"
                                style="width: ${percentage}%"></div>
                        </div>
                    </div>
                `;
            }).join("");
        }

        container.innerHTML = `
            <div class="page-header">
                <div>
                    <h2>Analytics Overview</h2>
                    <p>Monitor your customer support performance and AI activity.</p>
                </div>

                <button class="secondary-btn" onclick="displayAnalyticsPage()">
                    ↻ Refresh
                </button>
            </div>

            <div class="analytics-stats-grid">
                <div class="analytics-stat-card">
                    <div class="analytics-stat-icon blue">T</div>
                    <p>Total Tickets</p>
                    <h2>${total}</h2>
                    <span>All registered tickets</span>
                </div>

                <div class="analytics-stat-card">
                    <div class="analytics-stat-icon orange">O</div>
                    <p>Open Tickets</p>
                    <h2>${open}</h2>
                    <span>Awaiting resolution</span>
                </div>

                <div class="analytics-stat-card">
                    <div class="analytics-stat-icon green">R</div>
                    <p>Resolved Tickets</p>
                    <h2>${resolved}</h2>
                    <span>Successfully resolved</span>
                </div>

                <div class="analytics-stat-card">
                    <div class="analytics-stat-icon purple">AI</div>
                    <p>AI Generated Replies</p>
                    <h2>${aiReplies}</h2>
                    <span>Replies saved in conversations</span>
                </div>
            </div>

            <div class="sentiment-section">
                <div class="section-header">
                    <div>
                        <h3>Customer Sentiment Analysis</h3>
                        <p>Understand how customers feel about their support experience.</p>
                    </div>
                </div>

                <div class="sentiment-stats-grid">

                    <div class="sentiment-stat-card positive">
                        <div class="sentiment-card-top">
                            <span class="sentiment-icon">☺</span>
                            <span class="sentiment-label">Positive</span>
                        </div>
                        <h2>${positive}</h2>
                        <p>Positive customer feedback</p>
                    </div>

                    <div class="sentiment-stat-card neutral">
                        <div class="sentiment-card-top">
                            <span class="sentiment-icon">😐</span>
                            <span class="sentiment-label">Neutral</span>
                        </div>
                        <h2>${neutral}</h2>
                        <p>Neutral customer feedback</p>
                    </div>

                    <div class="sentiment-stat-card negative">
                        <div class="sentiment-card-top">
                            <span class="sentiment-icon">☹</span>
                            <span class="sentiment-label">Negative</span>
                        </div>
                        <h2>${negative}</h2>
                        <p>Negative customer feedback</p>
                    </div>

                </div>
            </div>

            <div class="analytics-charts-grid">

                <div class="content-card analytics-chart-card">
                    <h3>Ticket Categories</h3>
                    <p class="analytics-description">
                        Distribution of customer support requests.
                    </p>
                    <div class="analytics-bars">
                        ${createBars(categories, "category")}
                    </div>
                </div>

                <div class="content-card analytics-chart-card">
                    <h3>Priority Distribution</h3>
                    <p class="analytics-description">
                        Tickets grouped by priority level.
                    </p>
                    <div class="analytics-bars">
                        ${createBars(priorities, "priority")}
                    </div>
                </div>

                <div class="content-card analytics-chart-card">
                    <h3>Ticket Status</h3>
                    <p class="analytics-description">
                        Current status of all support tickets.
                    </p>
                    <div class="analytics-bars">
                        ${createBars(statuses, "status")}
                    </div>
                </div>

                <div class="content-card analytics-chart-card">
                    <h3>Sentiment Distribution</h3>
                    <p class="analytics-description">
                        Distribution of customer emotions.
                    </p>
                    <div class="analytics-bars">
                        ${createBars(sentiments, "sentiment")}
                    </div>
                </div>

                <div class="content-card analytics-chart-card">
                    <h3>Support Performance</h3>
                    <p class="analytics-description">
                        Overview of your ticket handling activity.
                    </p>

                    <div class="analytics-performance">
                        <div>
                            <span>Open Tickets</span>
                            <strong>${open}</strong>
                        </div>

                        <div>
                            <span>Pending Tickets</span>
                            <strong>${pending}</strong>
                        </div>

                        <div>
                            <span>Resolved Tickets</span>
                            <strong>${resolved}</strong>
                        </div>

                        <div>
                            <span>AI Replies</span>
                            <strong>${aiReplies}</strong>
                        </div>
                    </div>
                </div>

            </div>
        `;

        if (window.lucide) lucide.createIcons();

    } catch (error) {
        container.innerHTML = `
            <div class="page-header">
                <div>
                    <h2>Analytics Overview</h2>
                    <p>Monitor your customer support performance.</p>
                </div>
            </div>

            <div class="content-card">
                <p class="error-message">
                    Unable to load analytics: ${escapeHTML(error.message)}
                </p>

                <button class="primary-btn" onclick="displayAnalyticsPage()">
                    Try Again
                </button>
            </div>
        `;
    }
}

// -------------------- SETTINGS PAGE --------------------

function displaySettingsPage() {
    const container = document.getElementById("otherPageContent");

    if (!container) return;

    container.innerHTML = `
        <div class="page-header">
            <div>
                <h2>Settings</h2>
                <p>Application configuration and system information.</p>
            </div>
        </div>

        <div class="content-card">
            <h3>Application Information</h3>

            <p><strong>Application:</strong> SupportPilot AI</p>
            <p><strong>Backend:</strong> FastAPI</p>
            <p><strong>AI:</strong> Ollama</p>
            <p><strong>Knowledge Retrieval:</strong> ChromaDB</p>
            <p><strong>API URL:</strong> ${escapeHTML(API_URL)}</p>
        </div>
    `;
}

// -------------------- COPY TEXT --------------------

async function copyText(value) {
    try {
        await navigator.clipboard.writeText(value);
        alert("Copied successfully!");
    } catch (error) {
        alert("Unable to copy text.");
    }
}

// -------------------- HTML ESCAPE --------------------

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}
