import { useMutation } from "@tanstack/react-query";
import { useActor } from "./useActor";

interface ShoppingItem {
  currency: string;
  productName: string;
  productDescription: string;
  priceInCents: bigint;
  quantity: bigint;
}

interface CheckoutSession {
  id: string;
  url: string;
}

export function useCreateCheckoutSession() {
  const { actor } = useActor();
  return useMutation({
    mutationFn: async ({
      items,
      successUrl,
      cancelUrl,
    }: {
      items: ShoppingItem[];
      successUrl: string;
      cancelUrl: string;
    }): Promise<CheckoutSession> => {
      if (!actor) throw new Error("Not connected");
      const jsonStr = await (actor as any).createCheckoutSession(
        items,
        successUrl,
        cancelUrl,
      );
      const session = JSON.parse(jsonStr);
      if (!session?.url) throw new Error("No checkout URL returned");
      return { id: session.id ?? "", url: session.url };
    },
  });
}
