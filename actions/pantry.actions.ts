"use server";

import { checkUser } from "@/lib/checkUser";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { freePantryScanLimit, proPantryScanLimit } from "@/lib/arcjet";
import { request } from "@arcjet/next";
import { PantryIngredient , AIIngredient} from "./types/pantryds";

const STRAPI_URL =
  process.env.NEXT_PUBLIC_STRAPI_API_URL || "http://localhost:1337";

const STRAPI_API_TOKEN =
  process.env.STRAPI_API_TOKEN || "";

const GEMINI_API_KEY =
  process.env.GEMINI_API_KEY || "";

const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);



//export const runtime = "nodejs"; // Needed for Buffer


// Scan Image with AI response
export async function scanPantryImage({formData}: {formData: FormData;}) {
  try {
    const user = await checkUser();
    if (!user) throw new Error("User not authenticated");

    const isPro = user.subscriptionTier === "pro";

    const arcjetClient = isPro  ? proPantryScanLimit  : freePantryScanLimit;

    //request object from arcjet
    const req = await request();

    const decision = await arcjetClient.protect(req, {
      userID: user.clerkId,
      requested: 1,
    });

    //decision check for rate limit
    if (decision.isDenied()) {
      throw new Error("Rate limit exceeded");
    }

    const imageFile = formData.get("image");

    if (!(imageFile instanceof File)) {
      throw new Error("No image file provided");
    }

    const bytes = await imageFile.arrayBuffer();
    const base64Image = Buffer.from(bytes).toString("base64");

    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash-lite",
    });

    const prompt = `
    You are a professional chef and ingredient recognition expert. Analyze this image of a pantry/fridge and identify all visible food ingredients.

Return ONLY a valid JSON array with this exact structure (no markdown, no explanations):
[
  {
    "name": "ingredient name",
    "quantity": "estimated quantity with unit",
    "confidence": 0.95
  }
]

Rules:
- Only identify food ingredients (not containers, utensils, or packaging)
- Be specific (e.g., "Cheddar Cheese" not just "Cheese")
- Estimate realistic quantities (e.g., "3 eggs", "1 cup milk", "2 tomatoes")
- Confidence should be 0.7-1.0 (omit items below 0.7)
- Maximum 20 items
- Common pantry staples are acceptable (salt, pepper, oil)
     `

    const result = await model.generateContent([
      prompt,
      {
        inlineData: {
          mimeType: imageFile.type,
          data: base64Image,
        },
      },
    ]);

    const aiText = result.response.text();

    let ingredients: AIIngredient[];
    let mapped: PantryIngredient[];

    try {
      const cleanText = aiText
        .replace(/```json/g, "")
        .replace(/```/g, "")
        .trim();

      ingredients = JSON.parse(cleanText);  
       
      mapped = ingredients.map((i) => ({
       title: i.name,
        quantity: i.quantity,
      }));

    } catch {
      throw new Error("Failed to parse AI response");
    }

    if (!Array.isArray(ingredients)) {
      throw new Error("Invalid AI response");
    }

    return {
      success: true,
      ingredients: mapped.slice(0, 20),
      scansLimit: isPro ? "unlimited" : 10,
      message: `Found ${ingredients.length} ingredients!`,
    };

  } catch (error) {
    console.error("Scan error:", error);

    if (error instanceof Error) throw error;

    throw new Error("Scan failed");
  }
}

// ================= SAVE =================

export async function savePantryItems({formData}: {
  formData: FormData;
}) {
  try {
    const user = await checkUser();
    if (!user) throw new Error("Unauthorized");

    const ingredientsEntry =
      formData.get("ingredients");

    if (typeof ingredientsEntry !== "string") {
      throw new Error("No ingredients provided");
    }

    const ingredients: PantryIngredient[] =
      JSON.parse(ingredientsEntry);

    if (!Array.isArray(ingredients)) {
      throw new Error("Invalid ingredients");
    }

    const savedItems = await Promise.all(
      ingredients.map((i) =>
        fetch(`${STRAPI_URL}/api/pantry-items`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${STRAPI_API_TOKEN}`,
          },
          body: JSON.stringify({
            data: {
              title: i.title,
               quantity: i.quantity,
               imageUrl: "",
              owner: user.documentId,
            },
          }),
        }).then((r) => r.json())
      )
    );

    return {
      success: true,
      savedItems,
      message: `Saved ${savedItems.length} items to your pantry!`,
    };

  } catch (error) {
    console.error(error);

    if (error instanceof Error) throw error;

    throw new Error("Save failed");
  }
}

// ================= MANUAL ADD =================

export async function addPantryItemManually({
  formData,
}: {
  formData: FormData;
}) {
  try {
    const user = await checkUser();
    if (!user) throw new Error("Unauthorized");

    const title = formData.get("title");
    const quantity = formData.get("quantity");

    if (
      typeof title !== "string" ||
      typeof quantity !== "string"
    ) {
      throw new Error("Invalid input");
    }

    const res = await fetch(
      `${STRAPI_URL}/api/pantry-items`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${STRAPI_API_TOKEN}`,
        },
        body: JSON.stringify({
          data: {
            title: title,
            quantity: quantity,
            owner: user.documentId,
          },
        }),
      }
    );

    if (!res.ok) {
  const errText = await res.text();
  console.error("Strapi error:", errText);
  throw new Error("Add failed");
}

    return { success: true, 
      message: "Item added successfully!",};

  } catch (error) {
    console.error(error);

    if (error instanceof Error) throw error;

    throw new Error("Add failed");
  }
}

// ================= GET =================

export async function getPantryItems() {
  try {
    const user = await checkUser();
    if (!user) throw new Error("Unauthorized");

    const isPro = user.subscriptionTier === "pro";

    const res = await fetch(
      `${STRAPI_URL}/api/pantry-items?filters[owner][documentId][$eq]=${user.documentId}`,
      {
        headers: {
          Authorization: `Bearer ${STRAPI_API_TOKEN}`,
        },
        cache: "no-store",
      }
    );

    const data = await res.json();

    return {
      success: true,
      items: data.data || [],
      scansLimit: isPro ? "unlimited" : 10,
    };

  } catch (error) {
    console.error(error);

    if (error instanceof Error) throw error;

    throw new Error("Fetch failed");
  }
}

// ================= DELETE =================

export async function deletePantryItem(
  formData: FormData
) {
  try {
    const user = await checkUser();
    if (!user) throw new Error("Unauthorized");

    const id = formData.get("itemId");

    if (typeof id !== "string") {
      throw new Error("Invalid ID");
    }

    await fetch(
      `${STRAPI_URL}/api/pantry-items/${id}`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${STRAPI_API_TOKEN}`,
        },
      }
    );

    return { success: true , message: "Item deleted successfully!"};

  } catch (error) {
    console.error(error);

    if (error instanceof Error) throw error;

    throw new Error("Delete failed");
  }
}


//update pantry item
export async function updatePantryItem( formData: FormData ) {
  try {
    const user = await checkUser();

    if (!user) {
      throw new Error("User not authenticated");
    }

    const itemIdEntry = formData.get("itemId");
    const nameEntry = formData.get("name");
    const quantityEntry = formData.get("quantity");

    if (
      typeof itemIdEntry !== "string" ||
      typeof nameEntry !== "string" ||
      typeof quantityEntry !== "string"
    ) {
      throw new Error("Invalid form data");
    }

    const itemId = itemIdEntry.trim();
    const name = nameEntry.trim();
    const quantity = quantityEntry.trim();

    if (!itemId || !name || !quantity) {
      throw new Error("All fields are required");
    }

    const response = await fetch(
      `${STRAPI_URL}/api/pantry-items/${itemId}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${STRAPI_API_TOKEN}`,
        },
        body: JSON.stringify({
          data: {
            title: name,
            quantity,
          },
        }),
      }
    );

    if (!response.ok) {
      const text = await response.text();
      throw new Error(text || "Failed to update item");
    }

    const data = await response.json();

    return {
      success: true,
      item: data.data,
      message: "Item updated successfully",
    };

  } catch (error) {
    console.error("Error updating item:", error);

    if (error instanceof Error) {
      throw error;
    }

    throw new Error("Failed to update item");
  }
}
