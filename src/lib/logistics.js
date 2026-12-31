import { adminDb } from "@/lib/firebase/admin";
import { pushOrderToShiprocket } from "@/lib/shiprocket";

// Not a server action: called by the verified payment route and by the admin-only action
export async function sendOrderToLogistics(orderId) {
  try {
    if (!adminDb) throw new Error("Database not connected");
    const orderRef = adminDb.collection("orders").doc(orderId);
    const doc = await orderRef.get();
    
    if (!doc.exists) throw new Error("Order not found");
    const orderData = doc.data();

    if (orderData.status !== "paid") {
      throw new Error("Only paid orders can be pushed to Shiprocket");
    }

    if (orderData.shiprocketOrderId) {
      throw new Error("Order is already pushed to Shiprocket");
    }

    const srResult = await pushOrderToShiprocket(orderId, orderData);

    if (srResult.success) {
      await orderRef.update({
        shiprocketOrderId: srResult.shiprocketOrderId ?? null,
        shiprocketShipmentId: srResult.shipmentId ?? null,
        status: "processing", // Move to processing once pushed to logistics
        pushedToLogisticsAt: new Date().toISOString()
      });
      return { success: true };
    } else {
      throw new Error(srResult.error);
    }
  } catch (error) {
    console.error("Failed to push to logistics:", error);
    return { success: false, error: error.message };
  }
}
