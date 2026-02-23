

// Used when saving to Strapi
export type PantryIngredient = {
  title: string;
  quantity: string;
  confidence: number
};

// Raw AI response from Gemini
export type AIIngredient = {
  name: string;
  quantity: string;
  confidence?: number;
};

// Server action response for scanning
export type ScanResponse = {
  success: boolean;
  ingredients: PantryIngredient[];
  scansLimit: string | number;
  message: string;
};



