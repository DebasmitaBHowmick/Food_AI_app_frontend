"use server";
import { Meal, MealsResponse,  AreasResponse, FilteredMeal, FilterMealsResponse} from "./types/mealdb";

const MEALDB_BASE = "https://www.themealdb.com/api/json/v1/1";


// Get random recipe of the day
export async function getRecipeOftheDay() : Promise<Meal | null>{
    try {
        const response = await fetch(`${MEALDB_BASE}/random.php`, {
      next: { revalidate: 86400 }, // Cache for 24 hours
    });

    if (!response.ok) {
      throw new Error("Failed to fetch recipe of the day");
    }

    const data: MealsResponse = await response.json();
   return data.meals?.[0] ?? null;

    } catch (error) {
        console.error("Error fetching recipe of the day:", error);
    throw new Error(error instanceof Error ? error.message : "Failed to load recipe");
    }
  };    


type CategoryName = {
  strCategory: string;
};

type CategoryListResponse = {
  meals: CategoryName[] | null;
};

export async function getCategory() {
  try {
    const response = await fetch( `${MEALDB_BASE}/list.php?c=list`,
      { next: { revalidate: 604800 } }
    );

    if (!response.ok) {
      throw new Error("Failed to fetch categories");
    }

    const data: CategoryListResponse = await response.json();

    return {
      categories: data.meals ?? [],
    };

  } catch (error) {
    console.error("Error fetching categories:", error);
    throw new Error(
      error instanceof Error
        ? error.message
        : "Failed to load categories"
    );
  }
}



//api calls for areas and meals by area
  export async function getAreas() {
    try {
        const response = await fetch(`${MEALDB_BASE}/list.php?a=list`, {
      next: { revalidate: 604800 }, // Cache for 1 week 
    });

    if (!response.ok) {
      throw new Error("Failed to fetch recipe of the day");
    }

    const data: AreasResponse = await response.json();
     return data.meals || [];
    } catch (error) {
        console.error("Error fetching recipe by category:", error);
    throw new Error(error instanceof Error ? error.message : "Failed to load recipe");
    }
  };

// Get meals by category
  export async function getMealsByCategory(category: string) {
    try {
        const response = await fetch(`${MEALDB_BASE}/filter.php?c=${category}`, {
      next: { revalidate: 604800 }, // Cache for 24 hours
    });

    if (!response.ok) {
      throw new Error("Failed to fetch recipe of the day");
    }

    const data = await response.json();
    return {
      success: true,
      meals: data.meals || [],
      category
    };
    } catch (error) {
        console.error("Error fetching recipe by category:", error);
    throw new Error(error instanceof Error ? error.message : "Failed to load recipe by category");
    }
  }


  // Get meals by area
 export async function getMealsByArea(
  area: string
): Promise<{
  success: boolean;
  meals: FilteredMeal[];
  area: string;
}> {
  try {
    const response = await fetch(
      `${MEALDB_BASE}/filter.php?a=${area}`,
      { next: { revalidate: 86400 } }
    );

    if (!response.ok) {
      throw new Error("Failed to fetch meals");
    }

    const data: FilterMealsResponse = await response.json();

    return {
      success: true,
      meals: data.meals ?? [],
      area,
    };
  } catch (error) {
    console.error("Error fetching meals by area:", error);
    throw new Error(
      error instanceof Error
        ? error.message
        : "Failed to load meals by area"
    );
  }
}
