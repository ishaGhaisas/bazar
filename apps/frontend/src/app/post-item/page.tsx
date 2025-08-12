"use client";

import { useState } from "react";
import { useSelector } from "react-redux";
import { useRouter } from "next/navigation";
import { RootState } from "@/store";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Upload, Tag, DollarSign, FileText, Image as ImageIcon } from "lucide-react";
import RequireAuth from "@/components/auth/RequireAuth";
import { useToast, Toast } from "@/components/Toast";
import { FormData, FormErrors, validateListingForm, isFormValid } from "@/lib/validation";

const categories = [
  "Electronics",
  "Clothing",
  "Books",
  "Home & Garden",
  "Sports",
  "Toys",
  "Automotive",
  "Health & Beauty",
  "Music",
  "Gaming",
  "Photography",
  "Other"
];

function PostItemForm() {
  const { user } = useSelector((state: RootState) => state.auth);
  const router = useRouter();
  const { toast, showToast, hideToast } = useToast();

  const [formData, setFormData] = useState<FormData>({
    title: "",
    description: "",
    price: "",
    imageUrl: "",
    category: ""
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleInputChange = (field: keyof FormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors = validateListingForm(formData);
    setErrors(newErrors);
    return isFormValid(newErrors);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    if (!user) {
      showToast("Please log in to create a listing", "error");
      router.push("/login");
      return;
    }

    setIsSubmitting(true);

    const newListing = {
      ...formData,
      price: parseFloat(formData.price),
      userId: user.id,
    };

    try {
      const response = await fetch("http://localhost:4000/api/listings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${localStorage.getItem('authToken')}`,
        },
        body: JSON.stringify(newListing),
      });

      if (!response.ok) {
        if (response.status === 401) {
          showToast("Please log in to create a listing", "error");
          router.push("/login");
          return;
        }
        throw new Error("Failed to create listing");
      }

      showToast(`${formData.title} created successfully!`, "success");
      setTimeout(() => {
        router.push("/dashboard");
      }, 1500);
    } catch (err) {
      console.error("Failed to post listing:", err);
      showToast("Failed to create listing. Please try again.", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">

        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Post a New Item</h1>
          <p className="text-xl text-gray-600">Share your item with the Bazar community</p>
        </div>

        <Card className="bg-white shadow-sm border-0">
          <CardHeader className="text-center pb-8">
            <CardTitle className="text-2xl font-semibold text-gray-900">Item Details</CardTitle>
            <p className="text-gray-600 mt-2">Fill in the details below to create your listing</p>
          </CardHeader>
          <CardContent className="p-8">
            <form onSubmit={handleSubmit} className="space-y-8">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3 flex items-center">
                  <FileText className="w-4 h-4 mr-2" />
                  Item Title
                </label>
                <Input 
                  placeholder="Enter a descriptive title for your item"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-base"
                  value={formData.title}
                  onChange={(e) => handleInputChange("title", e.target.value)}
                />
                {errors.title && (
                  <p className="text-sm text-red-500 mt-2">{errors.title}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3 flex items-center">
                  <FileText className="w-4 h-4 mr-2" />
                  Description
                </label>
                <Textarea 
                  placeholder="Describe your item in detail (condition, features, etc.)"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-base min-h-[120px]"
                  value={formData.description}
                  onChange={(e) => handleInputChange("description", e.target.value)}
                />
                {errors.description && (
                  <p className="text-sm text-red-500 mt-2">{errors.description}</p>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3 flex items-center">
                    <DollarSign className="w-4 h-4 mr-2" />
                    Price (USD)
                  </label>
                  <Input 
                    type="number" 
                    step="0.01" 
                    placeholder="0.00"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-base"
                    value={formData.price}
                    onChange={(e) => handleInputChange("price", e.target.value)}
                  />
                  {errors.price && (
                    <p className="text-sm text-red-500 mt-2">{errors.price}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3 flex items-center">
                    <Tag className="w-4 h-4 mr-2" />
                    Category
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => handleInputChange("category", e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-base bg-white"
                  >
                    <option value="">Select a category</option>
                    {categories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                  {errors.category && (
                    <p className="text-sm text-red-500 mt-2">{errors.category}</p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3 flex items-center">
                  <ImageIcon className="w-4 h-4 mr-2" />
                  Image URL
                </label>
                <Input 
                  placeholder="https://example.com/image.jpg"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-base"
                  value={formData.imageUrl}
                  onChange={(e) => handleInputChange("imageUrl", e.target.value)}
                />
                {errors.imageUrl && (
                  <p className="text-sm text-red-500 mt-2">{errors.imageUrl}</p>
                )}
                <p className="text-sm text-gray-500 mt-2">
                  Enter a direct link to an image of your item
                </p>
              </div>

              <div className="pt-6">
                <Button 
                  type="submit" 
                  disabled={isSubmitting}
                  className="w-full bg-purple-600 hover:bg-purple-700 text-white py-3 px-6 rounded-lg font-medium text-base flex items-center justify-center space-x-2 transition-colors duration-200"
                >
                  <Plus className="w-5 h-5" />
                  <span>{isSubmitting ? "Creating..." : "Create Listing"}</span>
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <Card className="bg-white shadow-sm border-0 mt-8">
          <CardHeader>
            <CardTitle className="text-xl font-semibold text-gray-900">Tips for a Great Listing</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3 text-gray-600">
              <li className="flex items-start">
                <span className="w-2 h-2 bg-purple-600 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                Use clear, high-quality images that show your item from multiple angles
              </li>
              <li className="flex items-start">
                <span className="w-2 h-2 bg-purple-600 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                Write detailed descriptions including condition, dimensions, and any defects
              </li>
              <li className="flex items-start">
                <span className="w-2 h-2 bg-purple-600 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                Set a competitive price by researching similar items
              </li>
              <li className="flex items-start">
                <span className="w-2 h-2 bg-purple-600 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                Be honest about the item's condition and history
              </li>
            </ul>
          </CardContent>
        </Card>
      </div>
      
      <Toast 
        message={toast.message} 
        type={toast.type} 
        isVisible={toast.isVisible} 
        onClose={hideToast} 
      />
    </div>
  );
}

export default function PostItemPage() {
  return (
    <RequireAuth>
      <PostItemForm />
    </RequireAuth>
  );
}
