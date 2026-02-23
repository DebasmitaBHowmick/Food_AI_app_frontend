import { auth, currentUser } from "@clerk/nextjs/server";

const STRAPI_URL =
  process.env.NEXT_PUBLIC_STRAPI_API_URL || "http://localhost:1337";
const STRAPI_API_TOKEN = process.env.STRAPI_API_TOKEN || "";

export const checkUser = async () => {
  try {
    // 1️⃣ Get Clerk user
    const clerkUser = await currentUser();
    console.log("CLERK USER:", clerkUser?.id);
    if (!clerkUser?.id) return null;

    if (!STRAPI_API_TOKEN) {
      console.log("Missing STRAPI_API_TOKEN");
      return null;
    }

    // 2️⃣ Get subscription from Clerk
    const { has } = await auth();
    const subscriptionTier = has({ plan: "pro" }) ? "pro" : "free";

    // 3️⃣ Check if AppUser exists in Strapi
    const findRes = await fetch(
      `${STRAPI_URL}/api/app-users?filters[clerkId][$eq]=${clerkUser.id}`,
      {
        headers: {
          Authorization: `Bearer ${STRAPI_API_TOKEN}`,
        },
        cache: "no-store",
      }
    );

    const findData = await findRes.json();

    // ============================
    // ✅ USER EXISTS
    // ============================
    if (findData?.data?.length > 0) {
      const existingUser = findData.data[0];

      const currentTier =
        existingUser.subscriptionTier || "free";

      // 4️⃣ Auto-update tier if changed
      if (currentTier !== subscriptionTier) {
        await fetch(
          `${STRAPI_URL}/api/app-users/${existingUser.id}`,
          {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${STRAPI_API_TOKEN}`,
            },
            body: JSON.stringify({
              data: { subscriptionTier },
            }),
          }
        );

        existingUser.subscriptionTier =
          subscriptionTier;
      }

      return existingUser;
    }

    // ============================
    // 🆕 CREATE NEW USER
    // ============================
    const createRes = await fetch(
      `${STRAPI_URL}/api/app-users`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${STRAPI_API_TOKEN}`,
        },
        body: JSON.stringify({
          data: {
           username: clerkUser.username || clerkUser.emailAddresses[0].emailAddress,
        email: clerkUser.emailAddresses[0].emailAddress,
        password: `clerk_${clerkUser.id}`,
        clerkId: clerkUser.id,
        firstName: clerkUser.firstName || "",
        lastName: clerkUser.lastName || "",
        imageUrl: clerkUser.imageUrl || "",
        subscriptionTier,
        confirmed: true
          },
        }),
      }
    );

    const newUser = await createRes.json();

    return newUser.data;
  } catch (error) {
    console.log("checkUser error:", error);
    return null;
  }
};



