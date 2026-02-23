import { getAreas, getCategory, getRecipeOftheDay } from "../../../actions/mealdb.actions";
import { ArrowRight, Flame, Globe } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { getCategoryEmoji, getCountryFlag } from "@/lib/data";

import type { Meal, Category, Area } from "../../../lib/types";

const DashboardPage = async () => {
  const recipeData = await getRecipeOftheDay();
  const categoriesData = await getCategory();
  const areasData = await getAreas();

  const recipeOfTheDay: Meal | null = recipeData ? { ...recipeData, strTags: recipeData.strTags ?? undefined } : null;
  const categories: Category[] = categoriesData.categories ?? [];
  const areas: Area[] = Array.isArray(areasData) ? areasData : [];

  return (
     <div className="min-h-screen bg-stone-50 py-16 px-4">
      <div className="max-w-6xl mx-auto">

        {/* Header */}
        <div className="mb-5">
          <h1 className="text-5xl md:text-7xl font-bold text-stone-900 mb-4 tracking-tight leading-tight">
            Fresh Recipes, Served Daily 🔥
          </h1>
          <p className="text-xl text-stone-600 font-light max-w-2xl">
            Discover thousands of recipes from around the world. Cook, create,
            and savor.
          </p>
        </div>

        {/* Recipe of the Day */}
        {recipeOfTheDay && (
          <section className="mb-24 relative">
            <div className="flex items-center gap-2 mb-6">
              <Flame className="w-6 h-6 text-orange-600" />
              <h2 className="text-3xl font-serif font-bold text-stone-900">
                Recipe of the Day
              </h2>
            </div>

            <Link
              href={`/recipe?cook=${encodeURIComponent(
                recipeOfTheDay.strMeal
              )}`}
            >
              <div className="relative bg-white border-2 border-stone-900 overflow-hidden hover:border-orange-600 hover:shadow-lg transition-all duration-300 group cursor-pointer">
                <div className="grid md:grid-cols-2 gap-0">

                  <div className="relative aspect-4/3 md:aspect-auto border-b-2 md:border-b-0 md:border-r-2 border-stone-900">
                    <Image
                      src={recipeOfTheDay.strMealThumb}
                      alt={recipeOfTheDay.strMeal}
                      fill 
                      className="object-cover"
                    />
                  </div>

                  <div className="p-8 md:p-12 flex flex-col justify-center">
                    <div className="flex flex-wrap gap-2 mb-6">
                      <Badge variant="outline">
                        {recipeOfTheDay.strCategory}
                      </Badge>

                      <Badge variant="outline">
                        <Globe className="w-3 h-3 mr-1" />
                        {recipeOfTheDay.strArea}
                      </Badge>
                    </div>

                    <h3 className="text-4xl md:text-5xl font-bold text-stone-900 mb-4">
                      {recipeOfTheDay.strMeal}
                    </h3>

                    <p className="text-stone-600 mb-6 line-clamp-3 font-light text-lg">
                      {recipeOfTheDay.strInstructions?.substring(0, 200)}...
                    </p>

                    {recipeOfTheDay.strTags && (
                      <div className="flex flex-wrap gap-2 mb-6">
                        {recipeOfTheDay.strTags
                          .split(",")
                          .slice(0, 3)
                          .map((tag: string, i: number) => (
                            <Badge key={i} variant="secondary">
                              {tag.trim()}
                            </Badge>
                          ))}
                      </div>
                    )}

                    <Button className="w-fit bg-orange-600 hover:bg-orange-700 text-white font-bold border-2 border-orange-700 px-6 py-5">
                      Start Cooking <ArrowRight className="w-5 h-5 ml-2" />
                    </Button>

                  </div>
                </div>
              </div>
            </Link>
          </section>
        )}

         {/* Browse by Categories */}
        <section className="mb-24">
          <div className="mb-8">
            <h2 className="text-4xl md:text-5xl font-bold text-stone-900 mb-2">
              Browse by Category
            </h2>
            <p className="text-stone-600 text-lg font-light">
              Find recipes that match your mood
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4 border-t border-b border-stone-200 py-6">
            {categories.map((category: Category) => (
              <Link
                key={category.strCategory}
                href={`/recipes/category/${category.strCategory.toLowerCase()}`}
              >
                <div>
                  {getCategoryEmoji(category.strCategory)}
                  {category.strCategory}
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Areas */}
        <section className="pb-12">
          <div className="mb-8">
            <h2 className="text-4xl md:text-5xl font-bold text-stone-900 mb-2">
              Browse by your favorite places
            </h2>
            <p className="text-stone-600 text-lg font-light">
             Great Tastes comes with great countries
            </p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 border-t border-b border-stone-200 py-6">
            {areas.map((area: Area) => (
              <Link
                key={area.strArea}
                href={`/recipes/cuisine/${area.strArea
                  .toLowerCase()
                  .replace(/\s+/g, "-")}`}
              >
                <div>
                  {getCountryFlag(area.strArea)}
                  {area.strArea}
                </div>
              </Link>
            ))}
          </div>
        </section>

      </div>
    </div>
  );
  
};

export default DashboardPage;

