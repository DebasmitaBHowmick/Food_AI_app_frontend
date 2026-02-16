"use client";

import { getMealsByCategory } from "@/actions/mealdb.actions";
import RecipeGrid from "@/components/RecipeGrid";
import { useParams } from "next/navigation";


export default function RecipesCategoryPage() {
        const params = useParams();
        const category = params.category;

        return(
            //creating a common component to render cuisne/recipe category pages

            <RecipeGrid
            type="category"
            value = {category}
            fetchAction = {getMealsByCategory}
            backlink = "/dashboard"
            />
        )
}