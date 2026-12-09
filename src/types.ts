export type ServiceType =
  "mailbox" | "forwarding" | "hybrid" | "disposable" | "unknown";
export interface Provider {
  id: string;
  name: string;
  website: string;
  serviceType: ServiceType;
  registration: "public" | "restricted" | "closed" | "invite_only" | "unknown";
  pricing: "free" | "paid" | "freemium" | "unknown";
  tags?: string[];
  regions?: string[];
  sources: Record<string, { url: string; type: string; note: string }>;
}
export interface Domain {
  providerId: string;
  status: "active" | "legacy" | "deprecated" | "inactive" | "unknown";
  serviceType?: ServiceType;
  newAddresses?: boolean;
  existingAddresses?: boolean;
  matchApex?: boolean;
  subdomains?:
    | {
        mode: "allowed";
        maxDepth: number;
        labelPattern?: "alphanumeric" | "dns-label";
      }
    | { mode: "unknown" | "none" };
  normalization?: {
    stripPlusTag?: boolean;
    ignoreDots?: boolean;
    lowercaseLocalPart?: boolean;
    canonicalDomain?: string;
  };
  fieldSources?: Record<string, string[]>;
  verifiedOn: string;
  sources: string[];
}
export type Match = {
  kind: "mailbox" | "forwarding" | "other";
  serviceType: ServiceType;
  domain: string;
  matchedDomain: string;
  subdomain: boolean;
  providerId: string;
  metadata: Domain;
};
export type Result =
  Match | { kind: "invalid" } | { kind: "unknown"; domain: string };
