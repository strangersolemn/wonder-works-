// Wonder Works - Story Weaver JavaScript
// AI-powered story generation with sensory item constraint

// ============================================
// GEMINI API CONFIGURATION
// ============================================
let GEMINI_API_KEY = localStorage.getItem('wonderworks_api_key') || '';
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent';

// Prompt for API key if not set
function checkAPIKey() {
    if (!GEMINI_API_KEY) {
        const key = prompt('Enter your Gemini API key to enable AI story generation:\n\n(Get one free at: https://aistudio.google.com/app/apikey)');
        if (key && key.trim()) {
            GEMINI_API_KEY = key.trim();
            localStorage.setItem('wonderworks_api_key', GEMINI_API_KEY);
            showNotification('API key saved!', 'success');
            return true;
        }
        return false;
    }
    return true;
}

// ============================================
// STATE MANAGEMENT
// ============================================
let selectedInterests = [];
let selectedTheme = null;
let generatedStory = null;
let storyUnlocked = false;

// Load saved story from localStorage (survives payment redirect)
const savedStory = localStorage.getItem('wonderworks_pending_story');
if (savedStory) {
    generatedStory = JSON.parse(savedStory);
}

// ============================================
// INTEREST & THEME SELECTION
// ============================================
document.addEventListener('DOMContentLoaded', () => {
    // Interest tags
    document.querySelectorAll('.interest-tag').forEach(tag => {
        tag.addEventListener('click', () => {
            const interest = tag.dataset.interest;

            if (tag.classList.contains('bg-mint')) {
                // Deselect
                tag.classList.remove('bg-mint', 'text-white', 'border-mint');
                tag.classList.add('border-gray-200');
                selectedInterests = selectedInterests.filter(i => i !== interest);
            } else if (selectedInterests.length < 3) {
                // Select
                tag.classList.add('bg-mint', 'text-white', 'border-mint');
                tag.classList.remove('border-gray-200');
                selectedInterests.push(interest);
            } else {
                showNotification('Maximum 3 interests allowed', 'error');
            }
        });
    });

    // Theme cards
    document.querySelectorAll('.theme-card').forEach(card => {
        card.addEventListener('click', () => {
            document.querySelectorAll('.theme-card').forEach(c => {
                c.classList.remove('border-mint', 'bg-mint/10');
                c.classList.add('border-gray-200');
            });
            card.classList.add('border-mint', 'bg-mint/10');
            card.classList.remove('border-gray-200');
            selectedTheme = card.dataset.theme;
        });
    });

    // Check for returning user with unlocked story
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('payment') === 'success' && savedStory) {
        generatedStory = JSON.parse(savedStory);
        storyUnlocked = true;
        showUnlockedStory();
    }
});

// ============================================
// STORY GENERATION
// ============================================
async function generateStory() {
    // Check for API key first
    if (!checkAPIKey()) {
        showNotification('API key required for story generation', 'error');
        return;
    }

    const childName = document.getElementById('child-name').value.trim();
    const childAge = document.getElementById('child-age').value;
    const specialRequest = document.getElementById('special-request').value.trim();

    // Validation
    if (!childName) {
        showNotification('Please enter your child\'s name', 'error');
        return;
    }
    if (!childAge) {
        showNotification('Please select your child\'s age', 'error');
        return;
    }
    if (selectedInterests.length === 0) {
        showNotification('Please select at least one interest', 'error');
        return;
    }
    if (!selectedTheme) {
        showNotification('Please choose a story theme', 'error');
        return;
    }

    // Show loading state
    document.getElementById('empty-state').classList.add('hidden');
    document.getElementById('story-preview').classList.add('hidden');
    document.getElementById('loading-state').classList.remove('hidden');
    document.getElementById('generate-btn').disabled = true;
    document.getElementById('generate-btn').textContent = 'Weaving...';

    // Select exactly 4 random items from the sensory collection
    const storyItems = selectStoryItems();

    // Build the AI prompt
    const prompt = buildStoryPrompt(childName, childAge, selectedInterests, selectedTheme, specialRequest, storyItems);

    try {
        // Call Gemini API
        const story = await callGeminiAPI(prompt, childName, storyItems);

        generatedStory = {
            childName,
            childAge,
            interests: selectedInterests,
            theme: selectedTheme,
            items: storyItems,
            story: story,
            createdAt: new Date().toISOString()
        };

        // Save to localStorage (survives payment redirect)
        localStorage.setItem('wonderworks_pending_story', JSON.stringify(generatedStory));

        // Show preview
        showStoryPreview();

    } catch (error) {
        console.error('Story generation failed:', error);
        showNotification('Story generation failed. Please try again.', 'error');
        document.getElementById('loading-state').classList.add('hidden');
        document.getElementById('empty-state').classList.remove('hidden');
    }

    document.getElementById('generate-btn').disabled = false;
    document.getElementById('generate-btn').textContent = '🪄 Weave My Story';
}

function selectStoryItems() {
    // Randomly select exactly 4 items from the sensory collection
    const shuffled = [...CHAMELEON_10].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, 4);
}

function buildStoryPrompt(name, age, interests, theme, special, items) {
    const itemDescriptions = items.map(i => `${i.name} (${i.description})`).join(', ');

    return `You are a children's story writer for Wonder Works, creating sensory-rich stories for children.

TASK: Write a 5-page sensory story for a ${age}-year-old child named ${name}.

THEME: ${theme}
INTERESTS: ${interests.join(', ')}
${special ? `SPECIAL REQUEST: ${special}` : ''}

CRITICAL SENSORY REQUIREMENT:
You MUST naturally incorporate these EXACT 4 sensory items into the story: ${itemDescriptions}

Each sensory item MUST have a "TOUCH MOMENT" - a specific point where the reader/parent is prompted to let the child feel the texture. Format touch moments like this:
✨ TOUCH MOMENT: [Description of what to feel and how it relates to the story]

RULES:
1. Write exactly 5 pages
2. Each page should be 3-5 short paragraphs (age-appropriate length)
3. Spread the 4 sensory items across different pages (not all on one page)
4. Use simple, engaging language appropriate for a ${age}-year-old
5. Include a gentle moral or lesson
6. Make ${name} the hero of the story
7. The story should match the ${theme} theme

OUTPUT FORMAT (use this exact JSON structure):
{
    "title": "Story Title Here",
    "pages": [
        {
            "number": 1,
            "text": "Page content here with ✨ TOUCH MOMENT if applicable",
            "sensoryItem": "Name of sensory item used on this page or null"
        },
        {
            "number": 2,
            "text": "...",
            "sensoryItem": "..."
        }
    ]
}

Write the complete story now in valid JSON format:`;
}

async function callGeminiAPI(prompt, childName, items) {
    try {
        const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                contents: [{
                    parts: [{
                        text: prompt
                    }]
                }],
                generationConfig: {
                    temperature: 0.8,
                    topK: 40,
                    topP: 0.95,
                    maxOutputTokens: 4096,
                }
            })
        });

        if (!response.ok) {
            throw new Error(`API error: ${response.status}`);
        }

        const data = await response.json();

        // Extract the text from Gemini's response
        const generatedText = data.candidates[0].content.parts[0].text;

        // Parse the JSON from the response
        const jsonMatch = generatedText.match(/\{[\s\S]*\}/);
        if (!jsonMatch) {
            throw new Error('Could not parse story JSON');
        }

        const storyData = JSON.parse(jsonMatch[0]);

        // Transform to our format
        return {
            title: storyData.title || `${childName}'s Magical Adventure`,
            pages: storyData.pages.map((page, index) => ({
                number: page.number || index + 1,
                text: page.text,
                item: page.sensoryItem
            }))
        };

    } catch (error) {
        console.error('Gemini API error:', error);
        // Fallback to demo story if API fails
        return generateFallbackStory(childName, items);
    }
}

function generateFallbackStory(name, items) {
    // Fallback story if API fails
    return {
        title: `${name}'s Magical Adventure`,
        pages: [
            {
                number: 1,
                text: `Once upon a time, there was a brave explorer named ${name}. Today was going to be a very special day—an adventure was waiting!\n\n${name} packed their special explorer bag and set off into the Enchanted Garden.\n\n✨ TOUCH MOMENT: ${getTextureDescription(items[0].name)}`,
                item: items[0].name
            },
            {
                number: 2,
                text: `In the garden, ${name} discovered a hidden path covered in magical stones.\n\n"I wonder where this leads?" ${name} whispered excitedly.\n\nThe path sparkled in the sunlight, inviting ${name} to follow.\n\n✨ TOUCH MOMENT: ${getTextureDescription(items[1].name)}`,
                item: items[1].name
            },
            {
                number: 3,
                text: `The path led to a friendly creature who needed help!\n\n"Oh dear," said the creature. "I've lost my way home. Will you help me?"\n\n${name} nodded bravely. "Of course! We'll find it together."\n\n✨ TOUCH MOMENT: ${getTextureDescription(items[2].name)}`,
                item: items[2].name
            },
            {
                number: 4,
                text: `Together, ${name} and the creature searched high and low.\n\nThey looked under bushes, behind trees, and even in hollow logs.\n\nFinally, they found a clue that would lead them home!\n\n✨ TOUCH MOMENT: ${getTextureDescription(items[3].name)}`,
                item: items[3].name
            },
            {
                number: 5,
                text: `At last, they found the creature's cozy home!\n\n"Thank you, ${name}!" the creature cheered. "You're the bravest explorer ever!"\n\n${name} smiled, knowing that helping others was the greatest adventure of all.\n\nThe End.`,
                item: null
            }
        ]
    };
}

function getTextureDescription(itemName) {
    const descriptions = {
        "Soft Faux Fur": "Run your fingers through the soft, fluffy fur. Doesn't it feel cozy and warm?",
        "Rough Sandpaper": "Feel the rough, bumpy surface. It's scratchy like a cat's tongue!",
        "Crinkly Foil": "Crinkle the shiny foil between your fingers. Listen to the magical sound it makes!",
        "Smooth River Stone": "Touch the cool, smooth stone. It feels like a secret treasure from the river.",
        "Bumpy Bubble Wrap": "Press the bumpy bubbles gently. Pop! Pop! Pop!",
        "Soft Cotton Ball": "Squeeze the fluffy cotton. It's as soft as a cloud in the sky!",
        "Stretchy Elastic Band": "Stretch the band gently and let it bounce back. Boing!",
        "Feathery Plume": "Brush the feather across your cheek. So light and tickly!",
        "Wooden Block": "Feel the warm, smooth wood. Trees made this special gift just for you.",
        "Velvet Ribbon": "Stroke the silky velvet. It's as smooth as a butterfly's wing."
    };
    return descriptions[itemName] || "Feel this special texture!";
}

// ============================================
// DISPLAY FUNCTIONS
// ============================================
function showStoryPreview() {
    document.getElementById('loading-state').classList.add('hidden');
    document.getElementById('story-preview').classList.remove('hidden');
    document.getElementById('preview-badge').classList.remove('hidden');
    document.getElementById('items-needed').classList.remove('hidden');

    // Show sensory items used
    const itemsContainer = document.getElementById('story-items');
    itemsContainer.innerHTML = generatedStory.items.map(item => `
        <span class="sensory-tag bg-mint/20 text-mint px-3 py-1 rounded-full text-sm font-semibold">
            ${item.emoji} ${item.name}
        </span>
    `).join('');

    // Show home alternatives
    const homeList = document.getElementById('home-items-list');
    homeList.innerHTML = generatedStory.items.map(item => `
        <li class="flex items-start gap-2">
            <span>${item.emoji}</span>
            <div>
                <span class="font-semibold">${item.name}:</span>
                <span class="text-gray-600">${item.homeAlt}</span>
            </div>
        </li>
    `).join('');

    // Show blurred preview (page 1 only)
    const previewContent = document.getElementById('preview-content');
    const page1 = generatedStory.story.pages[0];

    previewContent.innerHTML = `
        <h2 class="text-2xl font-bold text-purple mb-4">${generatedStory.story.title}</h2>
        <div class="bg-purple/5 rounded-xl p-4 mb-4">
            <p class="text-sm text-purple font-semibold">Page 1</p>
        </div>
        <p class="text-gray-700 leading-relaxed whitespace-pre-line">${page1.text}</p>

        <div class="mt-6 preview-blur select-none">
            <div class="bg-purple/5 rounded-xl p-4 mb-4">
                <p class="text-sm text-purple font-semibold">Page 2</p>
            </div>
            <p class="text-gray-700 leading-relaxed">The adventure continues with more exciting discoveries and sensory moments. ${generatedStory.childName} encounters new friends and learns valuable lessons along the way...</p>

            <div class="bg-purple/5 rounded-xl p-4 mb-4 mt-6">
                <p class="text-sm text-purple font-semibold">Page 3</p>
            </div>
            <p class="text-gray-700 leading-relaxed">More of the story awaits! Unlock to read the complete adventure...</p>
        </div>
    `;
}

function showUnlockedStory() {
    document.getElementById('empty-state').classList.add('hidden');
    document.getElementById('loading-state').classList.add('hidden');
    document.getElementById('story-preview').classList.add('hidden');
    document.getElementById('story-unlocked').classList.remove('hidden');
    document.getElementById('items-needed').classList.remove('hidden');

    // Show sensory items used
    const itemsContainer = document.getElementById('story-items');
    itemsContainer.innerHTML = generatedStory.items.map(item => `
        <span class="sensory-tag bg-mint/20 text-mint px-3 py-1 rounded-full text-sm font-semibold">
            ${item.emoji} ${item.name}
        </span>
    `).join('');

    // Show home alternatives
    const homeList = document.getElementById('home-items-list');
    homeList.innerHTML = generatedStory.items.map(item => `
        <li class="flex items-start gap-2">
            <span>${item.emoji}</span>
            <div>
                <span class="font-semibold">${item.name}:</span>
                <span class="text-gray-600">${item.homeAlt}</span>
            </div>
        </li>
    `).join('');

    // Show full story
    const fullContent = document.getElementById('full-story-content');
    fullContent.innerHTML = `
        <h2 class="text-2xl font-bold text-purple mb-6">${generatedStory.story.title}</h2>
        ${generatedStory.story.pages.map(page => `
            <div class="mb-8 pb-8 border-b border-gray-100 last:border-0">
                <div class="bg-purple/5 rounded-xl p-3 mb-4 inline-block">
                    <p class="text-sm text-purple font-semibold">Page ${page.number}</p>
                </div>
                <p class="text-gray-700 leading-relaxed whitespace-pre-line">${page.text}</p>
                ${page.item ? `<p class="mt-3 text-mint text-sm font-semibold">Sensory item: ${page.item}</p>` : ''}
            </div>
        `).join('')}
    `;
}

// ============================================
// PAYMENT & DOWNLOAD
// ============================================
function unlockStory() {
    if (!generatedStory) {
        showNotification('Please generate a story first', 'error');
        return;
    }

    // In production, this triggers Stripe Checkout
    // For demo, we'll simulate the flow
    showNotification('Redirecting to payment...', 'success');

    setTimeout(() => {
        // DEMO: Simulate successful payment
        const confirmPayment = confirm('DEMO MODE: Simulate successful payment of £4.99?\n\nIn production, this opens Stripe Checkout.');

        if (confirmPayment) {
            storyUnlocked = true;
            showUnlockedStory();
            showNotification('Story unlocked! You can now download your PDF.', 'success');
        }
    }, 500);
}

function downloadPDF() {
    if (!storyUnlocked || !generatedStory) {
        showNotification('Please unlock the story first', 'error');
        return;
    }

    showNotification('Generating PDF...', 'success');

    // Generate downloadable content
    setTimeout(() => {
        const content = generatePDFContent();
        const blob = new Blob([content], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${generatedStory.story.title.replace(/[^a-z0-9]/gi, '_')}.txt`;
        a.click();
        URL.revokeObjectURL(url);

        showNotification('Story downloaded!', 'success');

        // Clear saved story after download
        localStorage.removeItem('wonderworks_pending_story');
    }, 1000);
}

function generatePDFContent() {
    let content = `
╔════════════════════════════════════════════════════════════════╗
║                      WONDER WORKS                               ║
║           Sensory Stories That Bridge Imagination and Touch     ║
╚════════════════════════════════════════════════════════════════╝

${generatedStory.story.title}
${'═'.repeat(generatedStory.story.title.length)}

Created for: ${generatedStory.childName} (Age ${generatedStory.childAge})
Theme: ${generatedStory.theme}
Interests: ${generatedStory.interests.join(', ')}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

SENSORY ITEMS FOR THIS STORY:
${generatedStory.items.map(item => `  ${item.emoji} ${item.name} - ${item.homeAlt}`).join('\n')}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

`;

    generatedStory.story.pages.forEach(page => {
        content += `
┌─────────────────────────────────────────────────────────────────┐
│  PAGE ${page.number}                                                        │
└─────────────────────────────────────────────────────────────────┘

${page.text}

${page.item ? `[Sensory Item: ${page.item}]` : ''}

`;
    });

    content += `
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Thank you for choosing Wonder Works!
Visit us at wonderworks.com

© 2025 Wonder Works. All rights reserved.
`;

    return content;
}

function orderBespokeBox() {
    if (!generatedStory) {
        showNotification('Please generate a story first', 'error');
        return;
    }

    showNotification('Adding Bespoke Box to cart...', 'success');

    // Add custom story as bespoke box to cart
    addToCart(
        `bespoke-${Date.now()}`,
        `Bespoke Box: ${generatedStory.story.title}`,
        39.99
    );

    // Save story reference for fulfillment
    localStorage.setItem('wonderworks_bespoke_order', JSON.stringify(generatedStory));
}
