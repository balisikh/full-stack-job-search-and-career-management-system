import { decideOffer } from "@/app/actions/applications";
import { Button } from "@/components/ui/button";

export function OfferDecisionButtons({ applicationId }: { applicationId: string }) {
  return (
    <div className="flex flex-wrap gap-2">
      <form action={decideOffer.bind(null, applicationId, "ACCEPTED")}>
        <Button type="submit" size="sm">
          Accept
        </Button>
      </form>
      <form action={decideOffer.bind(null, applicationId, "WITHDRAWN")}>
        <Button type="submit" variant="outline" size="sm">
          Decline
        </Button>
      </form>
    </div>
  );
}
