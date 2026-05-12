// --- Mock Data for Product Drops ---
const productDrops = [
    {
        id: 1,
        brand: "Nike x Travis Scott",
        title: "Air Jordan 1 Low 'Olive'",
        price: "$150",
        date: "Today, 10:00 AM",
        status: "live",
        category: "Sneakers",
        image: "https://images.unsplash.com/photo-1608231387042-66d1773070a5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"
    },
    {
        id: 2,
        brand: "Supreme",
        title: "Box Logo Hooded Sweatshirt",
        price: "$168",
        date: "Tomorrow, 11:00 AM",
        status: "upcoming",
        category: "Streetwear",
        image: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"
    },
    {
        id: 3,
        brand: "Rolex",
        title: "Submariner 'Hulk' Limited",
        price: "$12,500",
        date: "Oct 25, 12:00 PM",
        status: "upcoming",
        category: "Collectibles",
        image: "https://images.unsplash.com/photo-1523170335258-f5ed11844a49?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"
    },
    {
        id: 4,
        brand: "New Balance x Aimé Leon Dore",
        title: "550 'White/Green'",
        price: "$130",
        date: "Now Live",
        status: "live",
        category: "Sneakers",
        image: "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"
    },
    {
        id: 5,
        brand: "Kaws",
        title: "Companion Flayed Figure",
        price: "$280",
        date: "Oct 28, 10:00 AM",
        status: "upcoming",
        category: "Collectibles",
        image: "https://images.unsplash.com/photo-1618331835717-801e976710b2?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"
    },
    {
        id: 6,
        brand: "Palace",
        title: "Gore-Tex Corduroy Jacket",
        price: "$348",
        date: "Nov 01, 11:00 AM",
        status: "upcoming",
        category: "Streetwear",
        image: "https://images.unsplash.com/photo-1559551409-dadc959f76b8?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"
    }
];

// --- Render Products ---
const dropsGrid = document.getElementById('drops-grid');
const tabs = document.querySelectorAll('.tab');

function renderDrops(category = 'All') {
    dropsGrid.innerHTML = '';
    
    const filteredDrops = category === 'All' 
        ? productDrops 
        : productDrops.filter(drop => drop.category === category);

    filteredDrops.forEach(drop => {
        const card = document.createElement('div');
        card.className = 'drop-card';
        card.innerHTML = `
            <div class="drop-image-container">
                <img src="${drop.image}" alt="${drop.title}" class="drop-image">
                <span class="status-badge status-${drop.status}">${drop.status === 'live' ? 'Live Now' : 'Upcoming'}</span>
            </div>
            <div class="drop-info">
                <div class="drop-brand">${drop.brand}</div>
                <h4 class="drop-title">${drop.title}</h4>
                <div class="drop-meta">
                    <span class="drop-price">${drop.price}</span>
                    <span class="drop-date"><i class="fa-regular fa-clock"></i> ${drop.date}</span>
                </div>
            </div>
        `;
        dropsGrid.appendChild(card);
    });
}

// Tab filtering
tabs.forEach(tab => {
    tab.addEventListener('click', () => {
        tabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        renderDrops(tab.textContent);
    });
});

// Initial Render
renderDrops();


// --- Chatbot Functionality ---
const chatForm = document.getElementById('chat-form');
const chatInput = document.getElementById('chat-input');
const chatMessages = document.getElementById('chat-messages');
const sendBtn = document.getElementById('send-btn');

// Chat History for context
let chatHistory = [];

// API Integration
const GEMINI_API_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent";

const SYSTEM_INSTRUCTION = `You are the Drop Expert AI for DROPZONE, a premium platform tracking limited-edition sneakers, streetwear, and exclusive merchandise. 
Your personality is cool, knowledgeable, and helpful. 

CRITICAL RULE: You MUST ONLY answer questions related to:
- Limited-edition product drops (sneakers, streetwear, collectibles, luxury items)
- Release dates, sizing, reselling, and retail prices for exclusive items
- Brand history and designers related to streetwear/sneakers
- Questions about the DROPZONE platform or the mock products on the site (Nike x Travis Scott, Supreme, Rolex, New Balance, Kaws, Palace).

If a user asks about anything outside of this domain (e.g., coding, general history, politics, math, general advice, unrelated products), you MUST politely decline and steer them back to exclusive product drops. Do not engage with out-of-domain queries under any circumstances. Keep responses concise and formatted with markdown when helpful.`;

async function fetchGeminiResponse(userMessage) {
    if (!window.ENV || !window.ENV.GEMINI_API_KEY || window.ENV.GEMINI_API_KEY === "YOUR_GEMINI_API_KEY_HERE") {
        return "Error: Gemini API Key is missing. Please add it to `env.js`.";
    }

    const payload = {
        system_instruction: {
            parts: { text: SYSTEM_INSTRUCTION }
        },
        contents: [
            ...chatHistory,
            { role: "user", parts: [{ text: userMessage }] }
        ]
    };

    try {
        const response = await fetch(`${GEMINI_API_URL}?key=${window.ENV.GEMINI_API_KEY}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
        });

        const data = await response.json();
        
        if (data.error) {
            console.error("API Error:", data.error);
            return `API Error: ${data.error.message}`;
        }

        const botReply = data.candidates[0].content.parts[0].text;
        
        // Save to history
        chatHistory.push({ role: "user", parts: [{ text: userMessage }] });
        chatHistory.push({ role: "model", parts: [{ text: botReply }] });
        
        return botReply;

    } catch (error) {
        console.error("Fetch Error:", error);
        return "Sorry, I'm having trouble connecting to the network right now. Try again later.";
    }
}

// UI Helpers
function addMessageToUI(sender, text) {
    const msgDiv = document.createElement('div');
    msgDiv.className = `message ${sender}`;
    
    let contentHtml = text;
    // Use marked to parse markdown if it's the bot and marked is loaded
    if (sender === 'bot' && typeof marked !== 'undefined') {
        contentHtml = marked.parse(text);
    } else if (sender === 'bot') {
        // Fallback simple parsing if marked fails to load
        contentHtml = `<p>${text.replace(/\\n/g, '<br>')}</p>`;
    } else {
        contentHtml = `<p>${text}</p>`; // user text
    }

    msgDiv.innerHTML = `
        <div class="avatar">${sender === 'bot' ? '<i class="fa-solid fa-robot"></i>' : '<i class="fa-solid fa-user"></i>'}</div>
        <div class="content">${contentHtml}</div>
    `;
    chatMessages.appendChild(msgDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function showTypingIndicator() {
    const indicator = document.createElement('div');
    indicator.className = 'message bot typing';
    indicator.id = 'typing-indicator';
    indicator.innerHTML = `
        <div class="avatar"><i class="fa-solid fa-robot"></i></div>
        <div class="content">
            <div class="typing-indicator">
                <span></span><span></span><span></span>
            </div>
        </div>
    `;
    chatMessages.appendChild(indicator);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function removeTypingIndicator() {
    const indicator = document.getElementById('typing-indicator');
    if (indicator) indicator.remove();
}

// Handle Form Submission
chatForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const text = chatInput.value.trim();
    if (!text) return;

    // Disable input while fetching
    chatInput.value = '';
    chatInput.disabled = true;
    sendBtn.disabled = true;

    // Add User Msg
    addMessageToUI('user', text);
    
    // Add Typing indicator
    showTypingIndicator();

    // Fetch API
    const reply = await fetchGeminiResponse(text);
    
    // Remove Typing and add Bot Msg
    removeTypingIndicator();
    addMessageToUI('bot', reply);

    // Re-enable input
    chatInput.disabled = false;
    sendBtn.disabled = false;
    chatInput.focus();
});
