// =========================
// MEAL
// =========================

export type Meal = {
  idMeal: string;
  strMeal: string;
  strDrinkAlternate?: string | null;
  strCategory: string;
  strArea: string;
  strInstructions: string;
  strMealThumb: string;
  strTags?: string | null;
  strYoutube?: string | null;

  // Ingredients (MealDB supports up to 20)
  [key: `strIngredient${number}`]: string | null;
  [key: `strMeasure${number}`]: string | null;
};

// =========================
// CATEGORY
// =========================

export type Category = {
  idCategory: string;
  strCategory: string;
  strCategoryThumb: string;
  strCategoryDescription: string;
};

// =========================
// AREA (Cuisine)
// =========================

export type Area = {
  strArea: string;
};

// =========================
// API RESPONSE WRAPPERS
// =========================

export type MealsResponse = {
  meals: Meal[] | null;
};

export type CategoriesResponse = {
  categories: Category[];
};

export type AreasResponse = {
  meals: Area[];
};

// Light meal used in filter endpoints
export type FilteredMeal = {
  idMeal: string;
  strMeal: string;
  strMealThumb: string;
};

export type FilterMealsResponse = {
  meals: FilteredMeal[] | null;
};
