"use client";

import { getMealsByArea} from "@/actions/mealdb.actions";
import { useParams } from "next/navigation";
import RecipeGrid from "@/components/RecipeGrid";

export default function CuisineRecipePage() {
        const params = useParams();
        const cuisine = params.cuisine;

        return(
            //creating a common component to render cuisne/recipe category pages

            <RecipeGrid
            type="cuisine"
            value = {cuisine}
            fetchAction = {getMealsByArea}
            backlink = "/dashboard"
            />
        )
}