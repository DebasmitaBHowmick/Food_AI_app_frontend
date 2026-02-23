"use server";

import { checkUser } from "@/lib/checkUser";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { freePantryScanLimit, proPantryScanLimit } from "@/lib/arcjet";
import { request } from "@arcjet/next";
import { StrapiPantryItem, PantryRecipeSuggestion, GetSavedRecipesResponse, SavedRecipeRelation, StrapiRecipe, GenerateRecipeResponse  } from "./types/recipes";


const STRAPI_URL = process.env.NEXT_PUBLIC_STRAPI_API_URL || "http://localhost:1337";

const STRAPI_API_TOKEN = process.env.STRAPI_API_TOKEN || "";

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || "";

const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);

// Helper function to normalize recipe title
function normalizeTitle(title: string): string {
  return title
    .trim()
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
}

// GET OR GENERATE RECIPE
// =============================
export async function getOrGenerateRecipe(formData: FormData): Promise<GenerateRecipeResponse> {
  try {
    const user = await checkUser();
    if (!user) throw new Error("Unauthorized");

    const recipeName = formData.get("recipeName");
    if (typeof recipeName !== "string")
      throw new Error("Recipe name required");

    const normalizedTitle = normalizeTitle(recipeName);
    const isPro = user.subscriptionTier === "pro";

    // Search DB first
    const searchRes = await fetch(
      `${STRAPI_URL}/api/recipes?filters[title][$eqi]=${normalizedTitle}&populate=*`,
      {
        headers: { Authorization: `Bearer ${STRAPI_API_TOKEN}` },
        cache: "no-store",
      }
    );

    const searchData = await searchRes.json();

    //  FOUND IN DB
    if (searchData.data?.length) {
      return {
        success: true,
        recipe: searchData.data[0],
        recipeId: searchData.data[0].id,
        isSaved: false,
        fromDatabase: true,
        recommendationsLimit: isPro ? "unlimited" : 5,
        isPro,
        message: "Loaded from DB",
      };
    }

    // ✅ NOT FOUND → fallback (until AI logic added)
    return {
      success: false,
      recipe: searchData.data[0],
      recipeId: searchData.data[0].id,
      isSaved: false,
      fromDatabase: false,
      recommendationsLimit: isPro ? "unlimited" : 5,
      isPro,
      message: "Recipe not found",
    };

  } catch (error) {
    console.error(error);

    if (error instanceof Error) throw error;
    throw new Error("Failed to generate recipe");
  }
}


export async function getRecipesByPantryIngredients(): Promise<{
    success: boolean,
     message?: string, 
     recipes?: PantryRecipeSuggestion[];  
     recommendationsLimit: string | number,
    ingredientsUsed?: string; }
    >{
    try {
        const user = await checkUser();
        if(!user){
            throw new Error("User is not authenticated")
        };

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
    };

    //fetching response from ai
    const pantryResponse = await fetch(
        `${STRAPI_URL}/api/pantry-items?filters[owner][id][$eq]=${user.id}`,
        {
            headers: {
                Authorization: `Bearer ${STRAPI_API_TOKEN}`
            }, cache: "no-store"
        },
    )
    if (!pantryResponse.ok) {
      throw new Error("Failed to fetch pantry items");
    }
     const pantryData = await pantryResponse.json();

    if (!pantryData.data || pantryData.data.length === 0) {
      return {
        success: false,
        message: "Your pantry is empty. Add ingredients first!",
         recommendationsLimit:  isPro ? "unlimited" : 5,
         
      };
    };

    const ingredients = pantryData.data.map((item: StrapiPantryItem) => item.title).join(", ");

    console.log("Finding recipes for ingredients:", ingredients);

    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash-lite" });

     const prompt = `
You are a professional chef. Given these available ingredients: ${ingredients}

Suggest 5 recipes that can be made primarily with these ingredients. It's okay if the recipes need 1-2 common pantry staples (salt, pepper, oil, etc.) that aren't listed.

Return ONLY a valid JSON array (no markdown, no explanations):
[
  {
    "title": "Recipe name",
    "description": "Brief 1-2 sentence description",
    "matchPercentage": 85,
    "missingIngredients": ["ingredient1", "ingredient2"],
    "category": "breakfast|lunch|dinner|snack|dessert",
    "cuisine": "italian|chinese|mexican|etc",
    "prepTime": 20,
    "cookTime": 30,
    "servings": 4
  }
]

Rules:
- matchPercentage should be 70-100% (how many listed ingredients are used)
- missingIngredients should be common items or optional additions
- Sort by matchPercentage descending
- Make recipes realistic and delicious
`;

const result = await model.generateContent(prompt);
const response = await result.response;
const text = response.text();


let recipeSuggestion: PantryRecipeSuggestion[];
try {
    const cleanText = text
        .replace(/```json/g, "")
        .replace(/```/g, "")
        .trim();
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    recipeSuggestion = JSON.parse(cleanText);
} catch (parseError) {
    console.log("Failed to parse Gemeni response", parseError);
    throw new Error(
        "Failed to generate recipe suggestions. Please try again."
      );
}

return {
    success: true,
     recipes: recipeSuggestion,
    recommendationsLimit: isPro ? "unlimited" : 5,
    message: `Found ${recipeSuggestion.length} recipes you can make`,
    ingredientsUsed: ingredients,
};

    } catch (error) {
        console.error("❌ Error in getRecipesByPantryIngredients:", error);
    if (error instanceof Error) throw error;

    throw new Error("Scan failed");
    }
};


// Get user's saved recipes
export async function getSavedRecipes(): Promise<GetSavedRecipesResponse> {

  const user = await checkUser();
  if (!user) throw new Error("Unauthorized");

  const res = await fetch(
    `${STRAPI_URL}/api/saved-recipes?filters[user][id][$eq]=${user.id}&populate[recipe][populate]=*&sort=savedAt:desc`,
    {
      headers:{ Authorization:`Bearer ${STRAPI_API_TOKEN}` },
      cache:"no-store"
    }
  );

  const data = await res.json();

  const relations: SavedRecipeRelation[] = data.data;

  const recipes = relations
    .map(r => r.recipe.data)
    .filter(Boolean) as unknown as StrapiRecipe[];

  return {
    success:true,
    recipes,
    count:recipes.length
  };
}
