import { SignedIn, SignedOut, SignInButton, SignUpButton } from "@clerk/nextjs"
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import  Link  from "next/link"
import Image from "next/image"
import { Cookie, Refrigerator, Sparkles } from "lucide-react"
import UserDropdown from "./UserDropdown"
import { checkUser } from "@/lib/checkUser"
import PricingModal from "./PricingModal"



const Header = async () => {

const user = await checkUser(); // Replace with actual user authentication logic
//console.log("user in header:", user);


return (
    <header className="fixed top-0 w-full border-b border-stone-200 bg-stone-50/80 backdrop-blur-md z-50 supports-backdrop-filter:bg-stone-50/60 bg-linear-to-r from-rose-100 via-white to-rose-100"> 
         <nav className="container mx-auto px-4 h-16 flex items-center justify-between">
        
         <Link href={user ? "/dashboard" : "/"} className="flex items-center gap-2 group">Foodie
         <Image src="/logo.png"
            alt="Servd Logo"
            width={60}
            height={60}
            className="w-16"/>
         
         </Link>

          {/* Navigation Links */}
        <div className="hidden md:flex items-center space-x-8 text-sm font-medium text-stone-600">
          <Link
            href="/recipes"
            className="hover:text-orange-600 transition-colors flex gap-1.5 items-center"
          >
            <Cookie className="w-4 h-4" />
            My Recipes
          </Link>
          <Link
            href="/pantry"
            className="hover:text-orange-600 transition-colors flex gap-1.5 items-center">
            <Refrigerator className="w-4 h-4" />
            My Pantry
          </Link>
        </div>
        
   {/* Action buttons */}
          <div className="flex items-center space-x-4"> 
           {/* How to cook component */}

           {user && (<PricingModal subscriptionTier={user.subscriptionTier}>
               <Badge variant="outline"  className={`flex h-8 px-3 gap-1.5 rounded-full text-xs font-semibold transition-all ${
                    user.subscriptionTier === "pro"
                      ? "bg-linear-to-r from-orange-600 to-amber-500 text-white border-none shadow-sm"
                      : "bg-stone-200/50 text-stone-600 border-stone-200 cursor-pointer hover:bg-stone-300/50 hover:border-stone-300"
                  }`}>
                  <Sparkles
                    className={`h-3 w-3 ${
                      user.subscriptionTier === "pro"
                        ? "text-white fill-white/20"
                        : "text-stone-500"
                    }`}
                  />
                  <span>
                    {user.subscriptionTier === "pro" ? "Pro Chef" : "Free Plan"}
                  </span>
                </Badge>
               
                </PricingModal>)}
        
         <SignedIn>
          {/* user's plan and subscription modal */}

              
            <UserDropdown/>
         </SignedIn>
      
            <SignedOut>
              <SignInButton mode="modal">
               <Button variant="ghost" className=" bg-[#120a31] text-gray-500 rounded-full font-medium text-sm sm:text-base h-10 sm:h-12 px-4 sm:px-5 cursor-pointer">

               </Button>
              </SignInButton>
              <SignUpButton mode="modal">
                <Button variant="ghost" className="bg-[#6c47ff] text-white rounded-full font-medium text-sm sm:text-base h-10 sm:h-12 px-4 sm:px-5 cursor-pointer">
                  Sign Up
                </Button>
              </SignUpButton>
            </SignedOut>
              </div>
         </nav>
    </header>
  )
}

export default Header
