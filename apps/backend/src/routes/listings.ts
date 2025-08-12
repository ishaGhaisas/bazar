import express from "express";
import { PrismaClient } from "@prisma/client";
import { authenticateToken } from "../middleware/auth";

const router = express.Router();
const prisma = new PrismaClient();


router.get("/", async (req, res) => {
  try {
    const listings = await prisma.listing.findMany({
      where: {
        // Only show listings that don't have any paid orders
        orders: {
          none: {
            status: 'PAID'
          }
        }
      },
      orderBy: { createdAt: "desc" },
    });
    res.json(listings);
  } catch (error) {
    console.error("Error fetching listings:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/:id", async (req, res) => {
  const { id } = req.params;

  try {
    const listing = await prisma.listing.findUnique({
      where: { id },
      include: {
        orders: {
          where: {
            status: 'PAID'
          }
        }
      }
    });

    if (!listing) {
      return res.status(404).json({ error: "Listing not found" });
    }

    // Check if listing has any paid orders (is unavailable)
    if (listing.orders.length > 0) {
      return res.status(404).json({ error: "Listing is no longer available" });
    }

    // Remove orders from response since we only needed them for availability check
    const { orders, ...listingWithoutOrders } = listing;
    res.json(listingWithoutOrders);
  } catch (error) {
    console.error("Error fetching listing:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});


router.post("/", authenticateToken, async (req, res) => {
  const { title, description, price, imageUrl, category } = req.body;
  const userId = req.user!.userId; 

  if (!title || !description || !price || !imageUrl || !category) {
    return res.status(400).json({ 
      error: "Missing required fields. Please provide title, description, price, imageUrl, and category." 
    });
  }

  try {
    const newListing = await prisma.listing.create({
      data: { 
        title, 
        description, 
        price: price, 
        imageUrl, 
        category, 
        userId 
      },
    });
    res.status(201).json(newListing);
  } catch (error: any) {
    console.error("Error creating listing:", error);
    
    res.status(500).json({ 
      error: "Internal server error",
      details: error.message
    });
  }
});

router.put("/:id", authenticateToken, async (req, res) => {
  const { id } = req.params;
  const { title, description, price, imageUrl, category } = req.body;
  const userId = req.user!.userId;

  try {
    const existingListing = await prisma.listing.findUnique({
      where: { id },
    });

    if (!existingListing) {
      return res.status(404).json({ error: "Listing not found" });
    }

    if (existingListing.userId !== userId) {
      return res.status(403).json({ error: "You can only update your own listings" });
    }

    const updatedListing = await prisma.listing.update({
      where: { id },
      data: { title, description, price, imageUrl, category },
    });
    res.json(updatedListing);
  } catch (error: any) {
    console.error("Error updating listing:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/:id", authenticateToken, async (req, res) => {
  const { id } = req.params;
  const userId = req.user!.userId;

  try {
    const existingListing = await prisma.listing.findUnique({
      where: { id },
    });

    if (!existingListing) {
      return res.status(404).json({ error: "Listing not found" });
    }

    if (existingListing.userId !== userId) {
      return res.status(403).json({ error: "You can only delete your own listings" });
    }

    const deleted = await prisma.listing.delete({
      where: { id },
    });
    res.json(deleted);
  } catch (error: any) {
    console.error("Error deleting listing:", error);
    res.status(500).json({ error: "Failed to delete listing" });
  }
});

// GET /api/listings/user/:userId/stats - Get user listing statistics
router.get("/user/:userId/stats", async (req, res) => {
  const { userId } = req.params;

  try {
    // Get all user's listings
    const allUserListings = await prisma.listing.findMany({
      where: { userId },
      include: {
        orders: true
      }
    });

    // Calculate statistics
    const totalListings = allUserListings.length;
    const soldListings = allUserListings.filter(listing => 
      listing.orders.some(order => order.status === 'PAID')
    ).length;
    const availableListings = totalListings - soldListings;

    // Calculate total revenue from sold listings
    const totalRevenue = allUserListings
      .filter(listing => listing.orders.some(order => order.status === 'PAID'))
      .reduce((total, listing) => {
        const paidOrder = listing.orders.find(order => order.status === 'PAID');
        return total + (paidOrder ? paidOrder.priceAtOrder : 0);
      }, 0);

    res.json({
      totalListings,
      availableListings,
      soldListings,
      totalRevenue
    });
  } catch (error) {
    console.error("Error fetching user stats:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
