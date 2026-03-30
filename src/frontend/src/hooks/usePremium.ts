import { useQuery } from "@tanstack/react-query";
import { useActor } from "./useActor";

export function usePremium() {
  const { actor, isFetching } = useActor();
  const query = useQuery<boolean>({
    queryKey: ["premium"],
    queryFn: async () => {
      if (!actor) return false;
      return (actor as any).hasPremium();
    },
    enabled: !!actor && !isFetching,
  });
  return {
    isPremium: query.data ?? false,
    isPremiumLoading: query.isLoading || isFetching,
  };
}
