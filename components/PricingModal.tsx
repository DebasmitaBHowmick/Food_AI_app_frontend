"use client"

import { Dialog } from "@radix-ui/react-dialog"
import { DialogContent, DialogTitle, DialogTrigger } from "./ui/dialog"
import { useState } from "react";
import PricingSection from "./PricingSection";
import { ReactNode } from "react";


interface PricingModalProps {
  children: ReactNode;
  subscriptionTier?: "free" | "pro" ;

}

const PricingModal = ({children, subscriptionTier = "free", }: PricingModalProps) => {
    const [isOpen, setIsOpen] = useState<boolean>(false);

    const canOpen = subscriptionTier === "free";
  return (
   <Dialog open={isOpen} onOpenChange={canOpen ? setIsOpen : undefined}>
      <DialogTrigger asChild disabled={!canOpen}>
        {children}
      </DialogTrigger>

      <DialogContent className="p-8 pt-4 sm:max-w-4xl">
        <DialogTitle />
        <div>
           <PricingSection
            subscriptionTier={subscriptionTier}
            isModal={true}
            onClose={() => setIsOpen(false)}
          /> 
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default PricingModal




