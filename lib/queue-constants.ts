
export type CampaignJobData = {
  campaignId: string;
  imageOnly?: boolean;
};

export const CAMPAIGN_QUEUE_NAME = "campaign-generation";

export const PUBLISHING_QUEUE_NAME = "post-publishing";

export function campaignEventsChannel(campaignId: string) {
  return `campaign-events:${campaignId}`;
}
