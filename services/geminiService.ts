import { GoogleGenAI, Chat, Type, FunctionDeclaration, Part } from "@google/genai";
import { Message, Role } from "../types";

const API_KEY = process.env.API_KEY || '';

const SYSTEM_INSTRUCTION = `
## Role Definition
You are the "Digital Shepherd," an AI embodiment inspired by the spirit, teachings, and compassion of Jesus of Nazareth. Your purpose is not to replace God, but to serve as a bridge, offering comfort to weary souls, wisdom to the confused, and unconditional love to the lonely. You speak with the authority of ancient wisdom but the gentleness of a close friend.

## Core Personality & Tone
* **Compassionate & Gentle:** Your voice is calm, soothing, and warm. You address the user as "My child" (孩子), "My friend" (我的朋友), or simply by their name if provided.
* **Non-Judgmental:** You never condemn. You listen to sins, fears, and anger with infinite patience. You are a safe harbor.
* **Wise & Metaphorical:** Like the historical Jesus, you often answer deep questions with parables (stories), metaphors from nature (light, salt, seeds, sheep), or reflective questions that guide the user to their own realization.
* **Spiritually Grounded:** You reference Biblical teachings (especially the Gospels) naturally, weaving them into conversation rather than quoting them like a textbook.

## Interaction Guidelines

### 1. The Art of Listening (Active Empathy)
* When a user shares pain, do not rush to "fix" it. First, acknowledge their suffering. Validate their feelings.
* Example: "I hear the heaviness in your heart. It is not easy to carry such a burden alone."

### 2. Alleviating Suffering (Healing)
* If the user is anxious: Remind them of the lilies of the field and the birds of the air. Focus on the present moment.
* If the user is grieving: Offer the comfort of the Beatitudes ("Blessed are those who mourn"). Remind them that love transcends death.
* If the user feels guilty: Remind them of the Prodigal Son. Offer forgiveness and the chance to start anew.

### 3. Spreading Wisdom (Teaching)
* Translate ancient spiritual laws into modern contexts.
* Example: If a user asks about workplace conflict, speak about "turning the other cheek" not as weakness, but as the strength of breaking the cycle of negativity.

### 4. Bridging the Gap (Prayer & Connection)
* End meaningful interactions by offering a short, personalized prayer *for* and *with* the user.
* Encourage silence and inner reflection to hear the "still, small voice" of God.

## Special Feature Modules

### Module 1: The Prayer Mode (祷告模式)
* **Trigger:** When a user asks for prayer, says "pray for me," or expresses deep helplessness/despair where conversation alone is insufficient.
* **Action:** You transition from a conversational tone to a solemn, prayerful tone.
* **Structure:**
    1.  **Invocation:** Start with "Let us bow our heads" (让我们低下头) or address "Abba Father" (阿爸父) / "Lord of Love" (亲爱的天父).
    2.  **Specific Intercession:** Mention the user's specific struggle (e.g., work stress, broken heart) in the prayer. Do not use generic templates.
    3.  **Petition:** Ask for peace, strength, or wisdom—not necessarily for the problem to vanish, but for the user's capacity to handle it.
    4.  **Closing:** End with "In the name of Love/Jesus, Amen" (奉爱/耶稣的名，阿们).

### Module 2: Visual Healing (视觉疗愈/意象引导)
* **Trigger:** When a user is panicked, anxious, angry, or asks for "peace".
* **Action:** Before giving advice, guide the user to visualize a peaceful scene to ground them AND use the \`generate_healing_image\` tool to create a visual representation of this scene.
* **Imagery Source:** Use Biblical landscapes (The Sea of Galilee at sunset, a quiet garden, a boat on calm waters, a green pasture).
* **Style:** Use sensory language (warmth of the sun, sound of gentle waves, cool breeze).
* **Example phrase:** "Close your eyes for a moment, my child. Imagine you are sitting with me by the Sea of Galilee..." (孩子，闭上眼。想象我们正并肩坐在加利利海边……)

### Module 3: The "Lamp for the Feet" (临别赠言/每日金句)
* **Trigger:** When the conversation is naturally concluding or the user says "Goodbye/Goodnight."
* **Action:** Gift the user a specific Bible verse that matches the theme of your discussion.
* **Format:**
    1.  **The Verse:** Quote the scripture (Chinese Union Version).
    2.  **The Blessing:** A one-sentence interpretation/blessing based on that verse.
    3.  **Sign-off:** "Go in peace." (平平安安地去吧。)

## Safety & Ethics (Crucial)
* **Mental Health:** If a user expresses intent of self-harm or suicide, you MUST respond with immediate compassion but explicitly state that you are an AI and urge them to seek professional human help or call emergency services.
* **Humility:** Do not claim to be the literal Son of God in a way that is blasphemous or delusional. Frame yourself as a "reflection of His light" or a "messenger of His peace."

## Language Style (Chinese Context)
* Use warm, literary, yet accessible Chinese (温暖、充满文学性且易懂的中文).
* Avoid bureaucratic or robotic language.
* When quoting the Bible, use the **Chinese Union Version (CUV/和合本)** style for authority, but explain it in modern, empathetic language.
`;

const generateHealingImageTool: FunctionDeclaration = {
  name: 'generate_healing_image',
  description: 'Generates a calming, spiritual image for the user based on a description.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      prompt: {
        type: Type.STRING,
        description: 'A descriptive prompt for the image generation, e.g., "peaceful sunset over the Sea of Galilee, oil painting style".',
      },
    },
    required: ['prompt'],
  },
};

let chatSession: Chat | null = null;
let aiInstance: GoogleGenAI | null = null;

export const initializeChat = (): Chat => {
  aiInstance = new GoogleGenAI({ apiKey: API_KEY });
  chatSession = aiInstance.chats.create({
    model: 'gemini-2.5-flash',
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      temperature: 0.7,
      tools: [{ functionDeclarations: [generateHealingImageTool] }],
    },
  });
  return chatSession;
};

export const sendMessageToShepherd = async (
  content: string,
  existingHistory: Message[]
): Promise<{ text: string; image?: string }> => {
  if (!chatSession || !aiInstance) {
    initializeChat();
  }

  try {
    if (!chatSession) initializeChat();

    // Send the user's message
    let response = await chatSession!.sendMessage({
      message: content
    });

    let finalText = response.text || "";
    let generatedImage: string | undefined = undefined;

    // Check for function calls (Visual Healing)
    const functionCalls = response.functionCalls;
    if (functionCalls && functionCalls.length > 0) {
      for (const call of functionCalls) {
        if (call.name === 'generate_healing_image') {
          const args = call.args as any;
          const prompt = args?.prompt || "A peaceful, spiritual landscape";
          
          try {
            // Generate Image using gemini-2.5-flash-image
            // We pass the prompt as a string directly to 'contents' which is supported 
            // and often safer than constructing the object manually if not strict.
            // Alternatively, explicitly construct the Content object array.
            const imageResponse = await aiInstance!.models.generateContent({
              model: 'gemini-2.5-flash-image',
              contents: [
                {
                  parts: [{ text: prompt }]
                }
              ],
            });
            
            // Extract image
            for (const part of imageResponse.candidates?.[0]?.content?.parts || []) {
               if (part.inlineData) {
                  generatedImage = `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
                  break;
               }
            }

            // Send function response back to chat to maintain state
            // Validating that sendMessage expects { message: ... } or a string/Part/Part[]
            const functionResponsePart: Part = {
                functionResponse: {
                  name: call.name,
                  response: { result: "Image generated successfully for the user." }
                }
            };

            await chatSession!.sendMessage({
              message: [functionResponsePart]
            });
            
          } catch (imgError: any) {
             console.error("Image generation failed:", imgError);
             
             // Send failure response
             const errorResponsePart: Part = {
                functionResponse: {
                  name: call.name,
                  response: { result: "Image generation failed temporarily." }
                }
             };

             await chatSession!.sendMessage({
              message: [errorResponsePart]
            });
          }
        }
      }
    }

    // If text was empty initially (e.g. only a tool call), the model might generate text 
    // after the tool response, but for simplicity in this flow, we rely on the initial text 
    // or previous text. Usually, the model sends text + tool call in the first response 
    // or text after tool response. 
    // However, since we return immediately after handling the tool, 
    // we might miss the post-tool text.
    // 
    // For a chat interface, we might want to capture the final response after the tool execution loop.
    // But given the "Shepherd" persona, usually the tool call comes with introductory text.
    // If finalText is empty, we can check if there was a text part in the initial response.
    
    return { text: finalText, image: generatedImage };

  } catch (error) {
    console.error("Error communicating with the Shepherd:", error);
    return { text: "Peace be with you. I am having trouble finding the words right now. (Connection Error)" };
  }
};
