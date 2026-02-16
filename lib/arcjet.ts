import arcjet, { tokenBucket } from "@arcjet/next";

export const aj = arcjet({
    
    key: process.env.NEXT_PUBLIC_ARCJET_API_KEY || "",
    rules: []
});

//rules for rate limit
//free users will get 10 scans per month
export const freePantryScanLimit = aj.withRule(
    tokenBucket({
        mode: "LIVE",
        characteristics: ["userID"],
        refillRate: 10,
        interval: "30d",
        capacity:10
    })
);

//free meal recommendations per day(5)
//free users will get 10 scans per month
export const freeMealRec = aj.withRule(
    tokenBucket({
        mode: "LIVE",
        characteristics: ["userID"],
        refillRate: 5,
        interval: "30d",
        capacity:5
    })
);

//For pro users, unlimited scans and meal recommendations
// Pro tier - effectively unlimited (very high limits)
// 1000 requests per day should be more than enough for any user
export const proPantryScanLimit = aj.withRule(
    tokenBucket({
        mode: "LIVE",
        characteristics: ["userID"],
        refillRate: 1000,
        interval: "1d",
        capacity:1000
    })
);