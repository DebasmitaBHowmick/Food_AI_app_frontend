"use client";

import {Dialog,DialogContent,DialogDescription,DialogHeader,DialogTitle} from "@/components/ui/dialog";
import { SetStateAction, useEffect, useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Badge, Camera, Check, Loader2, Plus, X } from "lucide-react";
import { Button } from "./ui/button";
import { addPantryItemManually, savePantryItems, scanPantryImage } from "@/actions/pantry.actions";
import useFetch from "@/hooks/useFetch";
import { toast } from "sonner";
import ImageUploader from "./ImageUploader";
import  {PantryIngredient, ScanResponse}  from "@/actions/types/pantryds";


type AddPantryModalProps = {
  isOpen: boolean;
  setIsModalOpen: (isOpen: boolean) => void;
  onSuccess: () => void;
};


const AddPantryModal = ({ isOpen, setIsModalOpen,  onSuccess}: AddPantryModalProps) => {
  const [activeTab, setActiveTab] = useState("scan");
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [scannedIngredients, setScannedIngredients] = useState<PantryIngredient[]>([]);
  const [manualItem, setManualItem] = useState({ title: "", quantity: "" });

  const handleClose = () => {
    setActiveTab("scan");
    setSelectedImage(null);
    setScannedIngredients([]);
    setManualItem({ title: "", quantity: "" });
    setIsModalOpen(false);
  };

  // Scan image
const { loading: scanning, data: scanData, fn: scanImage} = useFetch<ScanResponse, [{ formData: FormData }]>(scanPantryImage);

  // Save scanned items
const { loading: saving, data: saveData, fn: saveScannedItems } = useFetch(savePantryItems);

  // Add manual item
  const { loading: adding, data: addData, fn: addManualItem,} = useFetch(addPantryItemManually);


  // Call this after successful add/scan
  const handleSuccess = () => {
    onSuccess(); // refresh parent list
    handleClose(); // close modal
  };

  const handleAddManual = async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();

      if(!manualItem.title.trim() || !manualItem.quantity.trim()){
        toast.error("Please fill all the required details");   //edge cases manual adding features are not filled
        return;
      }

    const formData = new FormData();
    formData.append("title", manualItem.title);
     formData.append("quantity", manualItem.quantity);
    await addManualItem( {formData} )

  };

  useEffect(() => {
  if (addData?.success) {
    toast.success("Item added!");
    setManualItem({ title: "", quantity: "" });
    // eslint-disable-next-line react-hooks/set-state-in-effect
    handleSuccess();
  }
  
// eslint-disable-next-line react-hooks/exhaustive-deps
}, [addData]); 

//useEffect for scan data
useEffect(() => {
if(scanData?.success && scanData?.ingredients){
  setScannedIngredients(scanData.ingredients);
  toast.success(`Found ${scanData.ingredients.length} ingredients`)
}
}, [scanData])

  // Remove scanned ingredient
  const removeIngredient = (index: number) => {
    setScannedIngredients(scannedIngredients.filter((_, i) => i !== index));
  };

  //handle select image
const handleSelectImage = (file: SetStateAction<File | null>)=> {
  setSelectedImage(file);
  setScannedIngredients([]) // reset after scanning
};

const handleScan = async()=> {
  if(!selectedImage) return;
  const formData = new FormData();
  formData.append("image", selectedImage);
  await scanImage({formData})
};

const handleSaveScanned= async ()=> {
  if (scannedIngredients.length === 0) {
      toast.error("No ingredients to save");
      return;
    }

    const formData = new FormData();
    formData.append("ingredients", JSON.stringify(scannedIngredients));
    await saveScannedItems({formData});
};

useEffect(()=> {
  if(saveData?.success){
    toast.success(saveData.message);
    handleClose();
    if (onSuccess) onSuccess()
  }
}, // eslint-disable-next-line react-hooks/exhaustive-deps
[saveData]);

// Remove scanned ingredient


  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto rounded-none">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold tracking-tight">Add Pantry Item</DialogTitle>
          <DialogDescription>
            Add items manually or scan ingredients.
          </DialogDescription>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className=" mt-4">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="scan" className="gap-2">
              <Camera className="w-4 h-4" />
               AI scan
            </TabsTrigger>
            <TabsTrigger value="manually" className="gap-2">
              <Plus className="w-4 h-4" />
              Add Manually
            </TabsTrigger>
          </TabsList>

        {/* AI Scan Tab */}
          <TabsContent value="scan" className="space-y-6 mt-6">
            {scannedIngredients.length === 0 ? (<div className="space-y-4">
                {/* Image uploader */}
                <ImageUploader onImageSelect = {handleSelectImage} loading={scanning}/>

                {selectedImage && !scanning && (
                  <Button onClick={handleScan} disabled={scanning} className="w-full bg-blue-600 hover:bg-blue-700 text-shadow-amber-200 h-12 text-lg ">
                    {scanning ? (<> <Loader2 className="w-5 h-5 mr-2 animate-spin"/> Analyzing...
                    </>)
                     : 
                     (
                      <> <Camera className="w-5 h-5 mr-2"/>
                      Scan Image
                      </>
                    )}
                  </Button>
                )}
            </div>)
            :             
            (<div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-stone-900">
                    Review detected items
                </h3>
                <p className="text-sm mt-1 text-stone-60">
                  Found {scannedIngredients.length} ingredients
                </p>
              </div>
              <Button variant="outline" className="gap--2" size="sm"
              onClick={() => {setScannedIngredients([]); setSelectedImage(null)}}>
                <Camera className="w-4 h-4"/> Scan Again
              </Button>
            </div>)}
            
            {/* Showing the ingredients */}
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {scannedIngredients.map((ingredient, i)=> (
                <div key={i} className="flex items-center gap-3 p-4 bg-stone-50 rounded-xl border">
                  <div className="flex-1">
                    <div className="font-medium text-stone-900">
                      {ingredient.title}
                    </div>
                    <div className="text-sm text-stone-500">
                      {ingredient.quantity}
                    </div>
                  </div>
                  {ingredient.confidence && (
                    <Badge fontVariant="outline" className="text-xs text-green-800 border-green-200">
                      {Math.round(ingredient.confidence *100)} %
                    </Badge>
                  )}
                  <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => removeIngredient(i)}
                        className="text-stone-600 hover:text-red-600"
                      >
                        <X className="w-4 h-4" />
                      </Button>
                </div>
                ))}
            </div>
            <Button onClick={handleSaveScanned}
                  disabled={saving || scannedIngredients.length === 0}
                  className="flex-1 bg-green-600 hover:bg-green-700 text-white h-12 w-full">
                  {saving ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Check className="w-5 h-5 mr-2" />
                      Save {scannedIngredients.length} Items to Pantry
                    </>
                  )}
            </Button>
          </TabsContent>


          {/* Manual Tab */}
          <TabsContent value="manually" className="mt-6">
            {/* Form to add the manual input */}
            <form onSubmit={handleAddManual} className="space-y-4">
               <div>
                <label className="block text-sm font-medium text-stone-700 mb-2">
                  Ingredient Name
                </label>
                <input
                  type="text"
                  value={manualItem.title}
                  onChange={(e) =>
                    setManualItem({ ...manualItem, title: e.target.value })
                  }
                  placeholder="e.g., Chicken, Fish"
                  className="w-full px-4 py-3 border border-stone-200 text-gray-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                  disabled={adding}
                />
              </div>

               <div>
                <label className="block text-sm font-medium text-stone-700 mb-2">
                  Quantity
                </label>
                <input
                  type="text"
                  value={manualItem.quantity}
                  onChange={(e) =>
                    setManualItem({ ...manualItem, quantity: e.target.value })
                  }
                  placeholder="e.g., 500g, 2 cups, 3 pieces"
                  className="w-full px-4 py-3 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                  disabled={adding}
                />
              </div>

              <Button
                type="submit"
                disabled={adding}
                className="flex-1 bg-blue-500 hover:bg-blue-700 text-white h-12 w-full" >
                {adding ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Adding...
                  </>
                ) : (
                  <>
                    <Plus className="w-5 h-5 mr-2" />
                    Add Item
                  </>
                )}
              </Button>
            </form>
          </TabsContent>
        </Tabs>

        {/* Example button to simulate success */}
         {/* <button
          onClick={handleSuccess}
          className="bg-green-600 text-white px-4 py-2 rounded" >
          Simulate Success
        </button>  */}
      </DialogContent>
    </Dialog>
  );
};

export default AddPantryModal;
