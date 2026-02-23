// ==============================
// AI / Recipe Types
// ==============================

// Ingredient returned by AI
export type RecipeIngredient = {
  item: string;
  amount: string;
  category: "Protein" | "Vegetable" | "Spice" | "Dairy" | "Grain" | "Other";
};

// Step in recipe instructions
export type RecipeInstruction = {
  step: number;
  title: string;
  instruction: string;
  tip?: string;
};

// Nutrition info
export type RecipeNutrition = {
  calories: string;
  protein: string;
  carbs: string;
  fat: string;
};

// Substitutions
export type RecipeSubstitution = {
  original: string;
  alternatives: string[];
};

// Full recipe from AI
export type AIRecipe = {
  title: string;
  description: string;
  category: "breakfast" | "lunch" | "dinner" | "snack" | "dessert";
  cuisine: string;

  prepTime: number;
  cookTime: number;
  servings: number;

  ingredients: RecipeIngredient[];
  instructions: RecipeInstruction[];
  nutrition: RecipeNutrition;

  tips: string[];
  substitutions: RecipeSubstitution[];

  imageUrl?: string;
};

// Response when generating recipe
export type GenerateRecipeResponse = {
  success: boolean;
  recipe: AIRecipe;
  recipeId: number;
  isSaved: boolean;
  fromDatabase: boolean;
  recommendationsLimit: string | number;
  isPro: boolean;
  message: string;
};

// Suggested recipe from pantry
export type PantryRecipeSuggestion = {
  title: string;
  description: string;
  matchPercentage: number;
  missingIngredients: string[];
  recommendationsLimit: string | number;
  category: string;
  cuisine: string;
  prepTime: number;
  cookTime: number;
  servings: number;
  imageUrl?: string;
};


export type StrapiPantryItem = {
  id: number;
    title: string;
    quantity: string;
    imageUrl?: string
  
};

export type StrapiRecipe = {
  id: number;
  attributes: {
    title: string;
    description?: string;
    cuisine?: string;
    category?: string;
    prepTime?: number;
    cookTime?: number;
    servings?: number;
    imageUrl?: string;
  };
};


export type SavedRecipeRelation = {
  id: number;
    recipe: {
      data: StrapiPantryItem | null;
    };
  
};


export type GetSavedRecipesResponse = {
  success: boolean;
  recipes: StrapiRecipe[];
  count: number;
};