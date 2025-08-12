"use client";

import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useParams, notFound } from "next/navigation";
import { RootState } from "@/store";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MessageCircle, CreditCard, ArrowLeft, Tag, MapPin, Calendar, User } from "lucide-react";
import { createOrder, createCheckoutSession } from "@/lib/api";
import { useToast, Toast } from "@/components/Toast";

type UnifiedListing = {
  id: string | number;
  title: string;
  description?: string;
  price: number;
  imageUrl: string;
  category: string;
  userId?: string;
  createdAt?: string;
};

export default function ListingDetailPage() {
  const { id } = useParams();
  const { user } = useSelector((state: RootState) => state.auth);
  const [listing, setListing] = useState<UnifiedListing | null>(null);
  const [loading, setLoading] = useState(true);
  const [processingPayment, setProcessingPayment] = useState(false);
  const { toast, showToast, hideToast } = useToast();

  useEffect(() => {
    const findListing = async () => {
      try {
        const response = await fetch(`http://localhost:4000/api/listings/${id}`);
        
        if (response.ok) {
          const listing = await response.json();
          setListing(listing);
        } else if (response.status === 404) {
          const errorData = await response.json();
          if (errorData.error === "Listing is no longer available") {
            showToast('This item has been sold and is no longer available.', 'error');
          } else {
            console.error("Listing not found");
          }
          setListing(null);
        } else {
          console.error("Failed to fetch listing");
          setListing(null);
        }
      } catch (error) {
        console.error("Failed to fetch listing from backend:", error);
        setListing(null);
      } finally {
        setLoading(false);
      }
    };

    findListing();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading listing...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!listing) return notFound();

  const handleBuyNow = async () => {
    if (!user || !listing) return;
    
    setProcessingPayment(true);
    try {
      const order = await createOrder({
        listingId: listing.id.toString(),
        priceAtOrder: listing.price,
        quantity: 1,
        status: 'PENDING'
      });

      const { url } = await createCheckoutSession(order.id);
      
      if (url) {
        window.location.href = url;
      }
    } catch (error) {
      console.error('Payment error:', error);
      showToast('Failed to process payment. Please try again.', 'error');
    } finally {
      setProcessingPayment(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <Link href="/browse" className="inline-flex items-center text-purple-600 hover:text-purple-700 font-medium">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Browse
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div>
            <div className="relative w-full h-96 lg:h-[500px] rounded-lg overflow-hidden bg-white shadow-sm">
              <Image
                src={listing.imageUrl}
                alt={listing.title}
                layout="fill"
                objectFit="cover"
              />
            </div>
          </div>

          <div className="space-y-8">
            <div>
              <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">{listing.title}</h1>
              <p className="text-4xl lg:text-5xl font-bold text-purple-600 mb-6">
                ${listing.price.toFixed(2)}
              </p>
            </div>

            <Card className="bg-white shadow-sm border-0">
              <CardContent className="p-6">
                <div className="space-y-4">
                  <div className="flex items-center">
                    <Tag className="w-5 h-5 text-gray-400 mr-3" />
                    <span className="text-gray-600">Category:</span>
                    <span className="ml-2 font-medium text-gray-900 capitalize">{listing.category}</span>
                  </div>
                  
                  {listing.createdAt && (
                    <div className="flex items-center">
                      <Calendar className="w-5 h-5 text-gray-400 mr-3" />
                      <span className="text-gray-600">Posted:</span>
                      <span className="ml-2 font-medium text-gray-900">
                        {new Date(listing.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  )}
                  
                  {listing.userId && (
                    <div className="flex items-center">
                      <User className="w-5 h-5 text-gray-400 mr-3" />
                      <span className="text-gray-600">Seller ID:</span>
                      <span className="ml-2 font-mono text-sm text-gray-900">{listing.userId}</span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {listing.description && (
              <Card className="bg-white shadow-sm border-0">
                <CardHeader>
                  <CardTitle className="text-lg font-semibold text-gray-900">Description</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-700 leading-relaxed">{listing.description}</p>
                </CardContent>
              </Card>
            )}

            <div className="space-y-4">
              {user ? (
                <>
                   {listing.userId && (
                    <Button
                      onClick={handleBuyNow}
                      disabled={processingPayment}
                      className="w-full bg-green-600 hover:bg-green-700 text-white py-4 px-6 rounded-lg font-medium text-lg flex items-center justify-center space-x-2"
                    >
                      {processingPayment ? (
                        <>
                          <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                          <span>Processing...</span>
                        </>
                      ) : (
                        <>
                          <CreditCard className="w-5 h-5" />
                          <span>Buy Now</span>
                        </>
                      )}
                    </Button>
                  )}
                  
                  <Button
                    
                    className="w-full bg-purple-600 hover:bg-purple-700 text-white py-4 px-6 rounded-lg font-medium text-lg flex items-center justify-center space-x-2"
                  >
                    <MessageCircle className="w-5 h-5" />
                    <span>Contact Seller</span>
                  </Button>
                  
                  
                </>
              ) : (
                <Link href="/login">
                  <Button 
                    variant="outline" 
                    className="w-full border-purple-300 text-purple-600 hover:bg-purple-50 py-4 px-6 rounded-lg font-medium text-lg"
                  >
                    Login to Buy or Contact Seller
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </div>

      </div>
      
      {/* Toast Component */}
      <Toast 
        message={toast.message} 
        type={toast.type} 
        isVisible={toast.isVisible} 
        onClose={hideToast} 
      />
    </div>
  );
}
